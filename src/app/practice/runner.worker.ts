import { QuickJSFFI } from "@jitl/quickjs-singlefile-browser-release-sync/ffi";
import { newQuickJSWASMModuleFromVariant, type QuickJSWASMModule } from "quickjs-emscripten-core";
import { problems, type Slug } from "./problems";
import versions from "./versions.generated.json";

async function fetchEngine(url: string, signal?: AbortSignal) {
  const response = await fetch(url, { integrity: process.env.QUICKJS_INTEGRITY, signal });
  if (!response.ok) throw new Error(`QuickJS download failed (${response.status})`);
  return response.blob();
}

async function importModuleLoader() {
  const cdn = process.env.QUICKJS_CDN;
  const mirror = process.env.QUICKJS_MIRROR!;
  const blob = cdn
    ? await fetchEngine(cdn, AbortSignal.timeout(2500)).catch(() => fetchEngine(mirror))
    : await fetchEngine(mirror);
  // Only execute the bytes verified against the installed npm package.
  const url = URL.createObjectURL(blob);
  try {
    return (await import(url)).default;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export type Result = { ok: boolean; actual: string; ms: number; error?: string };
export type Sample = { n: number; ms: number; budgetKiB?: number };
export type Profile = { samples: Sample[]; note?: string };
export type RunRequest = { slug: Slug; source: string; version: string };
export type Report = { version: string } & Outcome;
type Outcome =
  | { type: "tests"; results: Result[] }
  | { type: "profile"; profile: Profile }
  | { type: "error"; message: string };

const memoryLimit = 16 * 1024 * 1024;
const hashMapAdapter = `ops => {
  const map = new HashMap();
  const output = [];
  for (const [method, ...args] of ops) {
    const value = map[method](...args);
    if (method !== "set") output.push(value);
  }
  return output;
}`;

function errorText(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  if (/interrupted/i.test(message)) return "Time limit exceeded. Check your loop conditions.";
  if (/out of memory/i.test(message)) return "Memory limit exceeded (16 MiB).";
  return message.slice(0, 300);
}

// Create the inputs before starting the timer. Each test and each probe has a fresh runtime.
function execute(
  engine: QuickJSWASMModule,
  code: string,
  args: unknown[],
  {
    repeats = 1,
    budget,
    preserveInput = false,
  }: { repeats?: number; budget?: number; preserveInput?: boolean } = {},
) {
  const vm = engine.newContext();
  try {
    const end = performance.now() + 350;
    vm.runtime.setInterruptHandler(() => performance.now() > end);
    vm.runtime.setMemoryLimit(memoryLimit);
    vm.runtime.setMaxStackSize(512 * 1024);
    const input = JSON.stringify(JSON.stringify(args));
    const inputs = preserveInput
      ? `Array(${repeats}).fill(JSON.parse(${input}))`
      : `Array.from({length: ${repeats}}, () => JSON.parse(${input}))`;
    const fn = vm.unwrapResult(
      vm.evalCode(`
      "use strict";
      const inputs = ${inputs};
      const solve = (() => {
        ${code}
      })();
      () => {
        let result;
        for (const args of inputs) result = solve(...args);
        return result;
      }
    `),
    );
    try {
      if (budget !== undefined) vm.runtime.setMemoryLimit(budget);
      const start = performance.now();
      const result = vm.callFunction(fn, vm.undefined);
      const ms = (performance.now() - start) / repeats;
      vm.runtime.setMemoryLimit(memoryLimit);
      if (result.error && budget !== undefined) {
        result.error.dispose();
        return { actual: "", ms, fits: false };
      }
      const value = vm.unwrapResult(result);
      try {
        // Check the shared array outside the measured interval, before awarding credit.
        if (preserveInput) {
          const after = vm.unwrapResult(vm.evalCode("JSON.stringify(inputs[0])"));
          if (after.consume((handle) => vm.getString(handle)) !== JSON.stringify(args)) {
            throw new Error("Do not modify the input array.");
          }
        }
        // Preserve undefined inside arrays instead of silently turning it into null.
        vm.setProp(vm.global, "__answer", value);
        const serialized = vm.unwrapResult(
          vm.evalCode(`
          JSON.stringify(__answer, (_, v) => {
            if (v === undefined) return "<undefined>";
            if (typeof v === "number" && !Number.isFinite(v)) return String(v);
            return v;
          })
        `),
        );
        const actual = serialized.consume((handle) => vm.getString(handle));
        return { actual, ms, fits: true };
      } finally {
        value.dispose();
      }
    } finally {
      fn.dispose();
    }
  } finally {
    vm.dispose();
  }
}

type Rules = {
  benchmark: (n: number) => { args: unknown[]; expected: unknown };
  batchLimit?: (n: number) => number;
  preserveInput?: boolean;
  restrict?: string;
  adapter?: string;
};

const sequence = (n: number) => Array.from({ length: n }, (_, i) => i);

const rules: Record<Slug, Rules> = {
  "count-occurrences": {
    benchmark: (n) => ({ args: [sequence(n), -1], expected: 0 }),
  },
  "build-a-word": {
    benchmark: (n) => ({ args: ["abcd".repeat(n / 4), "dcba".repeat(n / 4)], expected: true }),
  },
  "first-unique": {
    benchmark: (n) => ({ args: ["ab".repeat(n / 2)], expected: -1 }),
  },
  "pair-sum": {
    benchmark: (n) => ({ args: [sequence(n), -1], expected: [] }),
  },
  "binary-search": {
    benchmark: (n) => ({ args: [sequence(n), n], expected: -1 }),
    preserveInput: true,
    batchLimit: () => 4096,
  },
  "sort-numbers": {
    benchmark: (n) => {
      const seq = sequence(n);
      return { args: [seq.map((i) => (i * 197 + 31) % n)], expected: seq };
    },
    restrict: "delete Array.prototype.sort; delete Array.prototype.toSorted;",
  },
  "hash-map": {
    benchmark: (n) => {
      const keys = sequence(n / 2);
      const ops = [...keys.map((i) => ["set", i, i]), ...keys.map((i) => ["get", i])];
      return { args: [ops], expected: keys };
    },
    batchLimit: (n) => 8192 / n,
    restrict: "globalThis.Map = undefined;",
    adapter: hashMapAdapter,
  },
  "maze-path": {
    benchmark: (n) => {
      const side = Math.sqrt(n);
      return { args: [Array.from({ length: side }, () => Array(side).fill(0))], expected: 2 * side - 2 };
    },
    batchLimit: (n) => 8192 / n,
  },
};

function measure(engine: QuickJSWASMModule, code: string, rule: Rules): Profile {
  const { benchmark, preserveInput, batchLimit } = rule;
  const samples: Sample[] = [];
  try {
    for (const n of [64, 256, 1024, 4096]) {
      const { args, expected } = benchmark(n);
      const target = JSON.stringify(expected);
      const once = execute(engine, code, args, { preserveInput });
      if (once.actual !== target) throw new Error("The larger input returned a different answer.");
      // Batch sub-millisecond calls to get above the browser timer's precision.
      const maxBatch = Math.floor(batchLimit?.(n) ?? 65536 / n);
      const repeats = once.ms < 0.15 ? maxBatch : Math.max(1, Math.min(maxBatch, Math.round(6 / once.ms)));
      const times: number[] = [];
      for (let i = 0; i < 3; i++) {
        const run = execute(engine, code, args, { repeats, preserveInput });
        if (run.actual !== target) throw new Error("Repeated calls returned different answers.");
        times.push(run.ms);
      }
      const sample: Sample = { n, ms: times.sort((a, b) => a - b)[1] };
      samples.push(sample);
      if (sample.ms < 35) {
        // Binary search the smallest passing VM heap budget for one already prepared call.
        let low = 0,
          high = memoryLimit / 1024;
        while (high - low > 1) {
          const mid = Math.floor((high + low) / 2);
          const run = execute(engine, code, args, { budget: mid * 1024, preserveInput });
          if (run.fits && run.actual === target) high = mid;
          else low = mid;
        }
        sample.budgetKiB = high;
      }
    }
    return { samples };
  } catch (error) {
    return { samples, note: errorText(error) };
  }
}

self.onmessage = async ({ data }: MessageEvent<RunRequest>) => {
  const version = versions[data.slug];
  function send(outcome: Outcome) {
    self.postMessage({ ...outcome, version });
  }
  try {
    const problem = problems.find((p) => p.slug === data.slug);
    if (!problem || data.version !== version) {
      return send({
        type: "error",
        message: "This exercise has changed. Reload the page and run the tests again.",
      });
    }
    const engine = await newQuickJSWASMModuleFromVariant({
      type: "sync",
      importFFI: async () => QuickJSFFI,
      importModuleLoader,
    });
    const rule = rules[problem.slug];
    const { restrict = "", adapter = problem.entry, preserveInput } = rule;
    const code = `${restrict}\nconst console = { log() {}, warn() {}, error() {} };\n${data.source}\nreturn ${adapter};`;
    const results = problem.tests.map(({ args, expected }): Result => {
      try {
        const { actual, ms } = execute(engine, code, args, { preserveInput });
        return { ok: actual === JSON.stringify(expected), actual: actual.slice(0, 500), ms };
      } catch (error) {
        return { ok: false, actual: "", ms: 0, error: errorText(error) };
      }
    });
    send({ type: "tests", results });
    if (results.every((r) => r.ok)) send({ type: "profile", profile: measure(engine, code, rule) });
  } catch (error) {
    send({ type: "error", message: errorText(error) });
  }
};
