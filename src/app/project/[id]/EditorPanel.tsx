import { goal } from "@/lib/analytics";
import { useEffect, useRef, useState } from "react";
import Editor, { type Monaco, type OnMount } from "@/components/MonacoEditor";
import type { editor } from "monaco-editor";
import { useProjectStore } from "@/components/providers/ProjectStoreProvider";
import { contentFiles, type Content } from "@/dto/project.dto";
import type { Position } from "./Main";

export type Problem = Position & { message: string; error: boolean };

const languages = { "index.html": "html", "style.css": "css", "script.js": "javascript" };

export default function EditorPanel({
  file,
  position,
  onProblems,
}: {
  file: keyof Content;
  position?: Position;
  onProblems: (problems: Problem[]) => void;
}) {
  const projectId = useProjectStore((state) => state.draft.projectId);
  const editable = useProjectStore((state) => state.editable);
  const setContent = useProjectStore((state) => state.setContent);
  const files = useProjectStore((state) => state.draft.fileContents);
  const fromArcade = useProjectStore((state) => state.draft.fromArcade);
  const root = `file:///projects/${projectId}/`;
  const [instance, setInstance] = useState<Monaco>();
  const [checked, setChecked] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const edited = useRef(false);
  const view = useRef<editor.IStandaloneCodeEditor | null>(null);
  const mount: OnMount = (editor, monaco) => {
    view.current = editor;
    goal("editor_open");
    setInstance(monaco);
  };

  useEffect(() => {
    if (!instance) return;
    const { editor, Uri, MarkerSeverity } = instance;
    const js = instance.languages.typescript.javascriptDefaults;
    const diagnostics = js.getDiagnosticsOptions();
    const compiler = js.getCompilerOptions();
    js.setDiagnosticsOptions({ ...diagnostics, noSemanticValidation: false });
    const models = contentFiles.map((key) => {
      const uri = Uri.parse(root + key);
      const model = editor.getModel(uri) ?? editor.createModel(files[key], languages[key], uri);
      return { key, model };
    });
    function update() {
      const problems: Problem[] = [];
      for (const { key, model } of models) {
        for (const marker of editor.getModelMarkers({ resource: model.uri })) {
          if (marker.severity < MarkerSeverity.Warning) continue;
          problems.push({
            file: key,
            message: marker.message,
            line: marker.startLineNumber,
            column: marker.startColumn,
            endLine: marker.endLineNumber,
            endColumn: marker.endColumn,
            error: marker.severity === MarkerSeverity.Error,
          });
        }
      }
      onProblems(problems);
    }
    update();
    const listener = editor.onDidChangeMarkers(update);
    return () => {
      listener.dispose();
      js.setDiagnosticsOptions(diagnostics);
      js.setCompilerOptions(compiler);
      models.forEach(({ model }) => model.dispose());
    };
    // Models live for the project. Later edits sync separately.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instance, root, onProblems]);

  useEffect(() => {
    if (!instance) return;
    const ts = instance.languages.typescript;
    const js = ts.javascriptDefaults;
    js.setCompilerOptions({ ...js.getCompilerOptions(), checkJs: checked });
    let active = true;
    ts.getJavaScriptWorker()
      .then((worker) => worker(instance.Uri.parse(root + "script.js")))
      .then(() => {
        if (active) setUnavailable(false);
      })
      .catch(() => {
        if (active) setUnavailable(true);
      });
    return () => {
      active = false;
    };
  }, [instance, checked, root]);

  useEffect(() => {
    if (!instance) return;
    for (const key of contentFiles) {
      const model = instance.editor.getModel(instance.Uri.parse(root + key));
      if (model && model.getValue() !== files[key]) model.setValue(files[key]);
    }
  }, [files, instance, root]);

  useEffect(() => {
    if (!position || position.file !== file) return;
    const frame = requestAnimationFrame(() => {
      const target = { lineNumber: position.line, column: position.column };
      view.current?.setSelection({
        startLineNumber: position.line,
        startColumn: position.column,
        endLineNumber: position.endLine ?? position.line,
        endColumn: position.endColumn ?? position.column,
      });
      view.current?.revealPositionInCenter(target);
      view.current?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [position, file, instance]);

  return (
    <section id="source-editor" aria-label="Source editor" className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1">
        <Editor
          theme="vs-dark"
          path={root + file}
          language={languages[file]}
          keepCurrentModel
          value={files[file]}
          onMount={mount}
          onChange={(value) => {
            if (
              value !== undefined &&
              view.current?.getModel()?.uri.toString() === root + file &&
              value !== files[file]
            ) {
              if (!edited.current) {
                edited.current = goal("code_edit");
                if (fromArcade) goal("arcade_code_edit");
              }
              setContent({ [file]: value });
            }
          }}
          options={{
            readOnly: !editable,
            ariaLabel: "Source code for " + file,
            automaticLayout: true,
            minimap: { enabled: false },
            fontSize: 14,
            lineNumbersMinChars: 3,
            wordWrap: "on",
            scrollBeyondLastLine: false,
          }}
        />
      </div>
      <div className="flex justify-between gap-2 px-3 py-1 text-xs text-slate-300">
        <label>
          <input
            type="checkbox"
            className="accent-teal-300"
            checked={checked}
            onChange={(event) => setChecked(event.target.checked)}
          />{" "}
          Check JS types
        </label>
        {unavailable && <span role="alert">JS diagnostics unavailable</span>}
      </div>
    </section>
  );
}
