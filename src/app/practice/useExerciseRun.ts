import { useCallback, useEffect, useRef, useState } from "react";
import { goal } from "@/lib/analytics";
import type { Slug } from "./problems";
import versions from "./versions.generated.json";
import type { Profile, Report as Message, Result, RunRequest } from "./runner.worker";

export function useExerciseRun(problem: { slug: Slug; tests: readonly unknown[] }) {
  const version = versions[problem.slug];
  const [results, setResults] = useState<Result[]>([]);
  const [profile, setProfile] = useState<Profile>();
  const [error, setError] = useState("");
  const [running, setRunning] = useState(false);
  const worker = useRef<Worker | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const stop = useCallback(() => {
    clearTimeout(timer.current);
    worker.current?.terminate();
    worker.current = null;
    setRunning(false);
  }, []);

  const reset = useCallback(() => {
    stop();
    setResults([]);
    setProfile(undefined);
    setError("");
  }, [stop]);

  useEffect(
    () => () => {
      worker.current?.terminate();
      worker.current = null;
      clearTimeout(timer.current);
    },
    [],
  );

  function run(code: string, grade: (passed: boolean) => void) {
    if (worker.current) return;
    setResults([]);
    setProfile(undefined);
    setError("");
    setRunning(true);
    goal("practice_run");
    function fail(message: string) {
      stop();
      setError(message);
    }
    try {
      const task = new Worker("/practice-worker.js?v=" + version);
      worker.current = task;
      timer.current = window.setTimeout(
        () => fail("Run stopped after 10 seconds. Check for an infinite loop or retry."),
        10000,
      );
      task.onerror = () => {
        if (worker.current === task) fail("Could not run the local test worker. Reload and try again.");
      };
      task.onmessage = ({ data }: MessageEvent<Message>) => {
        if (worker.current !== task) return;
        if (data.version !== version) {
          return fail("The exercise or tests changed. Reload this page and run the tests again.");
        }
        if (data.type === "error") return fail(data.message);
        if (data.type === "profile") {
          setProfile(data.profile);
          stop();
          return;
        }
        if (data.results.length !== problem.tests.length) return fail("Tests changed. Reload this page.");
        const ok = data.results.every((result) => result.ok);
        grade(ok);
        setResults(data.results);
        if (ok) goal("practice_pass");
        else stop();
      };
      task.postMessage({ slug: problem.slug, source: code, version } satisfies RunRequest);
    } catch {
      fail("The browser could not start a worker.");
    }
  }

  return { results, profile, running, error, run, stop, reset };
}
