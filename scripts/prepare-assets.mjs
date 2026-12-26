import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { basename } from "node:path";
import { build } from "esbuild";
import { problems } from "../src/app/practice/problems.ts";
import "./prepare-monaco.mjs";

const require = createRequire(import.meta.url);
for (const library of ["dayjs", "lodash"]) {
  const { version } = require(`${library}/package.json`);
  const dir = `public/libraries/${library}/${version}`;
  await mkdir(dir, { recursive: true });
  await copyFile(require.resolve(`${library}/${library}.min.js`), `${dir}/${library}.min.js`);
  await copyFile(require.resolve(`${library}/LICENSE`), `${dir}/LICENSE.txt`);
}

const { name, version } = require("@jitl/quickjs-singlefile-browser-release-sync/package.json");
const file = require.resolve(`${name}/emscripten-module`);
const engine = await readFile(file);
const path = `/quickjs/${version}/${basename(file)}`;
const cdn = `https://cdn.jsdelivr.net/npm/${name}@${version}/dist/${basename(file)}`;
const integrity = "sha384-" + createHash("sha384").update(engine).digest("base64");
const prefix = process.env.NEXT_PUBLIC_ASSET_PREFIX || "";
await mkdir(`public/quickjs/${version}`, { recursive: true });
await writeFile(`public${path}`, engine);

// Updating a single exercise keeps the other exercises' credits valid.
const runner = "src/app/practice/runner.worker.ts";
const checker = createHash("sha256")
  .update(await readFile(runner))
  .update(await readFile(require.resolve("quickjs-emscripten-core")))
  .update(integrity)
  .update(version);
const versions = Object.fromEntries(
  problems.map((problem) => [
    problem.slug,
    checker.copy().update(JSON.stringify(problem)).digest("hex").slice(0, 24),
  ]),
);
await writeFile("src/app/practice/versions.generated.json", JSON.stringify(versions));

await build({
  entryPoints: [runner],
  bundle: true,
  minify: true,
  platform: "browser",
  define: {
    "process.env.QUICKJS_CDN": JSON.stringify(prefix && cdn),
    "process.env.QUICKJS_MIRROR": JSON.stringify(prefix + path),
    "process.env.QUICKJS_INTEGRITY": JSON.stringify(integrity),
  },
  outfile: "public/practice-worker.js",
});
