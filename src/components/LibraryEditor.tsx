"use client";

import { useEffect, useState } from "react";
import Editor, { type Monaco } from "@/components/MonacoEditor";

export default function LibraryEditor({
  library,
  value,
  onChange,
}: {
  library: "dayjs" | "lodash";
  value: string;
  onChange: (value?: string) => void;
}) {
  const [monaco, setMonaco] = useState<Monaco>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!monaco) return;
    const defaults = monaco.languages.typescript.javascriptDefaults;
    const options = defaults.getCompilerOptions();
    const diagnostics = defaults.getDiagnosticsOptions();
    const controller = new AbortController();
    let declaration: { dispose: () => void } | undefined;
    const prefix = process.env.NEXT_PUBLIC_ASSET_PREFIX || "";
    fetch(`${prefix}/types/${library}.d.ts`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Missing declarations");
        return response.text();
      })
      .then((types) => {
        if (controller.signal.aborted) return;
        declaration = defaults.addExtraLib(types, `file:///types/${library}.d.ts`);
        defaults.setCompilerOptions({ ...options, checkJs: true });
        defaults.setDiagnosticsOptions({ ...diagnostics, noSemanticValidation: false });
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => {
      controller.abort();
      declaration?.dispose();
      defaults.setCompilerOptions(options);
      defaults.setDiagnosticsOptions(diagnostics);
    };
  }, [monaco, library]);

  return (
    <>
      {failed && <p role="alert">Library types unavailable</p>}
      <Editor
        height="100%"
        defaultLanguage="javascript"
        value={value}
        onChange={onChange}
        theme="vs-dark"
        onMount={(_, instance) => setMonaco(instance)}
      />
    </>
  );
}
