import { copyFile, cp, mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname } from "node:path";

const require = createRequire(import.meta.url);
const root = dirname(require.resolve("monaco-editor/package.json"));
const { version } = require("monaco-editor/package.json");
const target = `public/monaco/${version}`;

await mkdir(target, { recursive: true });
await cp(`${root}/min/vs`, `${target}/vs`, { recursive: true });
await copyFile(`${root}/LICENSE`, `${target}/LICENSE.txt`);
await copyFile(`${root}/ThirdPartyNotices.txt`, `${target}/ThirdPartyNotices.txt`);
