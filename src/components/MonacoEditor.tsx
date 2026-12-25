"use client";

import Editor, { loader } from "@monaco-editor/react";
import monaco from "monaco-editor/package.json";

if (typeof window !== "undefined") {
  // Monaco's blob workers need an absolute URL even on the same origin.
  const prefix = process.env.NEXT_PUBLIC_ASSET_PREFIX || window.location.origin;
  loader.config({ paths: { vs: `${prefix}/monaco/${monaco.version}/vs` } });
}

export default Editor;
export type { Monaco, OnMount } from "@monaco-editor/react";
