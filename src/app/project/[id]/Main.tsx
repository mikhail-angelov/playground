"use client";

import { goal } from "@/lib/analytics";
import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Play, Square, Sparkles } from "lucide-react";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { useAuth } from "@/components/providers/AuthProvider";
import { useProjectStore } from "@/components/providers/ProjectStoreProvider";
import { contentFiles, type Content } from "@/dto/project.dto";
import AiPanel from "./AiPanel";
import EditorPanel, { type Problem } from "./EditorPanel";
import PreviewPanel from "./PreviewPanel";

export type Position = {
  file: keyof Content;
  line: number;
  column: number;
  endLine?: number;
  endColumn?: number;
};

export default function Main({ fresh }: { fresh: boolean }) {
  const { draft, editable } = useProjectStore((state) => state);
  const user = use(useAuth().userPromise);
  const files = draft.fileContents;
  const [file, select] = useState<keyof Content>("index.html");
  const [tab, setTab] = useState<"code" | "preview" | "ai">("code");
  const [position, setPosition] = useState<Position>();
  const [problems, setProblems] = useState<Problem[]>([]);
  const [explanation, setExplanation] = useState<{ prompt: string }>();
  const [auto, setAuto] = useState(fresh);
  const [run, setRun] = useState({ files, number: fresh ? 1 : 0 });
  const changed = run.files !== files;

  const start = useCallback(() => {
    setRun((last) => ({ files, number: last.number + 1 }));
    setTab("preview");
  }, [files]);

  const runManually = useCallback(() => {
    goal("preview_run");
    start();
  }, [start]);

  useEffect(() => {
    if (!auto || !changed) return;
    const timeout = setTimeout(() => setRun((last) => ({ files, number: last.number + 1 })), 600);
    return () => clearTimeout(timeout);
  }, [files, changed, auto]);

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter" && tab !== "ai") {
        event.preventDefault();
        runManually();
      }
    }
    window.addEventListener("keydown", shortcut, true);
    return () => window.removeEventListener("keydown", shortcut, true);
  }, [runManually, tab]);

  function jump(target: Position) {
    select(target.file);
    setPosition({ ...target });
    setTab("code");
  }

  return (
    <main aria-label="Project workspace" className="flex min-h-0 flex-1 flex-col">
      <nav
        aria-label="Workspace views"
        className="flex items-center gap-1 border-b border-slate-700 px-2 py-1 text-sm [&_button]:rounded-md [&_button]:px-2 [&_button]:py-2 [&_button[aria-pressed=true]]:bg-slate-700"
      >
        <button className="md:hidden" aria-pressed={tab === "code"} onClick={() => setTab("code")}>
          Code
        </button>
        <button id="preview-tab" aria-pressed={tab === "preview"} onClick={() => setTab("preview")}>
          Preview
        </button>
        {user.hasAi && editable ? (
          <button id="ai-tab" aria-pressed={tab === "ai"} onClick={() => setTab("ai")}>
            <Sparkles className="mr-1 inline size-4" />
            AI
          </button>
        ) : (
          editable && (
            <Link
              className="px-1 text-slate-300"
              href={user.id ? "/profile" : "/signup?returnTo=/draft/" + draft.projectId}
              title="Connect AI"
            >
              AI setup
            </Link>
          )
        )}
        <span className="ml-auto hidden text-xs text-amber-200 sm:block">
          {changed && !auto ? "Changes not run" : ""}
        </span>
        <label className="ml-auto flex items-center gap-1 sm:ml-2">
          <input
            type="checkbox"
            className="accent-teal-300"
            checked={auto}
            onChange={(event) => {
              setAuto(event.target.checked);
              if (event.target.checked) start();
            }}
          />
          Auto
        </label>
        <button
          id="preview-run"
          className="bg-teal-200 font-semibold text-slate-950"
          aria-controls="application-preview"
          title="Run (Ctrl/⌘ + Enter)"
          onClick={runManually}
        >
          <Play className="mr-1 inline size-4" />
          Run
        </button>
        <button
          title="Stop"
          aria-label="Stop"
          disabled={!run.number}
          className="disabled:opacity-40"
          onClick={() => {
            setAuto(false);
            setRun({ files, number: 0 });
          }}
        >
          <Square className="size-4" />
        </button>
      </nav>
      {changed && !auto && (
        <p role="status" className="px-3 py-1 text-xs text-amber-200 sm:hidden">
          Changes not run
        </p>
      )}
      <ResizablePanelGroup direction="horizontal" autoSaveId="workspace">
        <ResizablePanel
          defaultSize={53}
          minSize={30}
          className={tab === "code" ? "max-md:!flex-1" : "max-md:hidden"}
        >
          <div className="flex h-full flex-col">
            <section
              aria-label="Project files"
              className="flex items-center gap-1 border-b border-slate-700 px-1 text-sm"
            >
              {contentFiles.map((key) => {
                const count = problems.filter((problem) => problem.file === key).length;
                return (
                  <button
                    key={key}
                    aria-label={key}
                    aria-describedby={count ? key + "-issues" : undefined}
                    aria-pressed={key === file}
                    aria-controls="source-editor"
                    className="border-b-2 border-transparent px-2 py-2.5 text-slate-400 aria-pressed:border-teal-300 aria-pressed:text-white"
                    onClick={() => {
                      select(key);
                      setPosition(undefined);
                    }}
                  >
                    {key}{" "}
                    {count > 0 && (
                      <span id={key + "-issues"} className="text-amber-300">
                        {count}
                        <span className="sr-only"> problems</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </section>
            <EditorPanel file={file} position={position} onProblems={setProblems} />
            <details className="max-h-[36%] shrink-0 overflow-y-auto border-t border-slate-700 text-sm">
              <summary className="sticky top-0 cursor-pointer bg-slate-900 px-3 py-2">
                Problems ({problems.length})
              </summary>
              {problems.map(({ message, error, ...target }, index) => (
                <div key={index} className="flex items-center gap-1">
                  <button
                    className="min-w-0 flex-1 px-3 py-2 text-left hover:bg-slate-800"
                    onClick={() => jump(target)}
                  >
                    <span className={error ? "text-rose-300" : "text-amber-200"}>
                      {error ? "Error" : "Warning"} · {target.file}:{target.line}{" "}
                    </span>
                    {message}
                  </button>
                  {user.hasAi && editable && (
                    <button
                      className="px-2 py-1 text-teal-200"
                      onClick={() => {
                        setExplanation({
                          prompt: `Explain this error in ${target.file} at line ${target.line} and suggest a fix: ${message}`,
                        });
                        setTab("ai");
                      }}
                    >
                      Explain
                    </button>
                  )}
                </div>
              ))}
            </details>
          </div>
        </ResizablePanel>
        <ResizableHandle className="max-md:hidden" aria-label="Resize source editor" withHandle />
        <ResizablePanel
          defaultSize={47}
          minSize={30}
          className={tab === "code" ? "max-md:hidden" : "max-md:!flex-1"}
        >
          <div className={tab === "ai" ? "hidden" : "h-full"}>
            <PreviewPanel
              key={run.number}
              files={run.files}
              running={!!run.number}
              stale={changed}
              onJump={jump}
              onStart={runManually}
            />
          </div>
          {user.hasAi && editable && (
            <div className={tab === "ai" ? "h-full" : "hidden"}>
              <AiPanel explanation={explanation} onPreview={runManually} />
            </div>
          )}
        </ResizablePanel>
      </ResizablePanelGroup>
    </main>
  );
}
