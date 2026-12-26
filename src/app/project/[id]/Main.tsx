"use client";

import { useSignIn } from "./useSignIn";
import { goal } from "@/lib/analytics";
import { use, useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronUp,
  Columns2,
  PanelLeft,
  PanelRight,
  Play,
  Square,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { useAuth } from "@/components/providers/AuthProvider";
import { useProjectStore } from "@/components/providers/ProjectStoreProvider";
import { contentFiles, type Content } from "@/dto/project.dto";
import dynamic from "next/dynamic";
import type { ImperativePanelHandle } from "react-resizable-panels";
import EditorPanel, { type Problem } from "./EditorPanel";
import PreviewPanel from "./PreviewPanel";

const AiPanel = dynamic(() => import("./AiPanel"), { loading: () => <p className="p-4">Opening AI…</p> });

const layouts = [
  { id: "code", title: "Expand code", Icon: PanelLeft },
  { id: "split", title: "Split view", Icon: Columns2 },
  { id: "output", title: "Expand output", Icon: PanelRight },
] as const;

export type Position = {
  file: keyof Content;
  line: number;
  column: number;
  endLine?: number;
  endColumn?: number;
};

export default function Main({ fresh }: { fresh: boolean }) {
  const projectId = useProjectStore((state) => state.draft.projectId);
  const editable = useProjectStore((state) => state.editable);
  const signInClick = useSignIn();
  const user = use(useAuth().userPromise);
  const files = useProjectStore((state) => state.draft.fileContents);
  const [file, select] = useState<keyof Content>("index.html");
  const [tab, setTab] = useState<"code" | "preview" | "ai">("code");
  const [layout, setLayout] = useState<"code" | "split" | "output">("split");
  const [aiOpened, setAiOpened] = useState(false);
  const problemsPanel = useRef<ImperativePanelHandle>(null);
  const [problemsOpen, setProblemsOpen] = useState(false);
  const [position, setPosition] = useState<Position>();
  const [problems, setProblems] = useState<Problem[]>([]);
  const [explanation, setExplanation] = useState<{ prompt: string }>();
  const [auto, setAuto] = useState(fresh);
  const [run, setRun] = useState({ files, number: fresh ? 1 : 0 });
  const changed = run.files !== files;

  function showAI() {
    setAiOpened(true);
    setLayout((current) => (current === "code" ? "split" : current));
    setTab("ai");
  }

  const showPreview = useCallback(() => {
    setLayout((current) => (current === "code" ? "split" : current));
    setTab("preview");
  }, []);

  const start = useCallback(() => {
    setRun((last) => ({ files, number: last.number + 1 }));
    showPreview();
  }, [files, showPreview]);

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
    setLayout((current) => (current === "output" ? "split" : current));
    setTab("code");
  }

  return (
    <main aria-label="Project workspace" className="flex min-h-0 flex-1 flex-col">
      <nav
        aria-label="Workspace views"
        className="flex shrink-0 items-center gap-0.5 border-b border-[#303441] bg-[#161920] px-1 py-1.5 text-xs sm:gap-1 sm:px-3 sm:text-sm [&_button]:rounded-md [&_button]:px-1.5 [&_button]:py-2 sm:[&_button]:px-2.5 [&_button[aria-pressed=true]]:bg-[#303443]"
      >
        <div
          role="group"
          aria-label="Panel layout"
          className="mr-3 hidden items-center border-r border-white/10 pr-3 md:flex"
        >
          {layouts.map(({ id, title, Icon }) => (
            <button
              key={id}
              title={title}
              aria-label={title}
              aria-pressed={layout === id}
              className="text-[#bec2d2] hover:text-white aria-pressed:text-[#b3efb1]"
              onClick={() => setLayout(id)}
            >
              <Icon size={16} />
            </button>
          ))}
        </div>
        <button className="md:hidden" aria-pressed={tab === "code"} onClick={() => setTab("code")}>
          Code
        </button>
        <button id="preview-tab" aria-pressed={tab === "preview"} onClick={showPreview}>
          Preview
        </button>
        {user.hasAi && editable ? (
          <button id="ai-tab" aria-pressed={tab === "ai"} onClick={showAI}>
            <Sparkles className="mr-1 hidden size-4 sm:inline" />
            AI
          </button>
        ) : (
          editable && (
            <a
              className="px-1 text-slate-300"
              href={user.id ? "/profile" : "/signup?returnTo=/draft/" + projectId}
              onClick={user.id ? undefined : signInClick}
              title="Connect AI"
            >
              AI setup
            </a>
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
          className="bg-[#b3efb1] font-semibold text-[#11141a] hover:bg-[#ccffca]"
          aria-controls="application-preview"
          title="Run (Ctrl/⌘ + Enter)"
          onClick={runManually}
        >
          <Play className="mr-1 hidden size-4 sm:inline" />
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
          minSize={20}
          className={`${tab === "code" ? "max-md:!flex-1" : "max-md:hidden"} ${layout === "code" ? "md:!flex-1" : layout === "output" ? "md:hidden" : ""}`}
        >
          <ResizablePanelGroup direction="vertical" autoSaveId="studio-source">
            <ResizablePanel defaultSize={100} minSize={30} className="flex flex-col">
              <section
                aria-label="Project files"
                className="flex shrink-0 items-center overflow-x-auto border-b border-[#303441] bg-[#191c25] px-1 font-mono text-xs"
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
                      className="shrink-0 border-b-2 border-transparent px-3 py-3 text-[#acb1c3] hover:text-white aria-pressed:border-[#b3efb1] aria-pressed:bg-[#222633] aria-pressed:text-white"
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
              <button
                className="flex shrink-0 items-center gap-2 border-t border-white/10 bg-[#181b24] px-3 py-2 text-xs"
                aria-expanded={problemsOpen}
                aria-controls="studio-issues"
                onClick={() =>
                  problemsOpen ? problemsPanel.current?.collapse() : problemsPanel.current?.expand(25)
                }
              >
                <TriangleAlert size={14} className={problems.length ? "text-amber-300" : "text-slate-400"} />
                Problems ({problems.length})
                <ChevronUp size={15} className={problemsOpen ? "ml-auto rotate-180" : "ml-auto"} />
              </button>
            </ResizablePanel>
            <ResizableHandle aria-label="Resize editor and problems" withHandle={problemsOpen} />
            <ResizablePanel
              ref={problemsPanel}
              collapsible
              minSize={14}
              defaultSize={0}
              onCollapse={() => setProblemsOpen(false)}
              onExpand={() => setProblemsOpen(true)}
            >
              <div id="studio-issues" className="h-full overflow-y-auto text-sm">
                {!problems.length && <p className="p-3 text-slate-400">No problems detected.</p>}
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
                          showAI();
                        }}
                      >
                        Explain
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
        <ResizableHandle
          className={layout === "split" ? "max-md:hidden" : "hidden"}
          aria-label="Resize source editor"
          withHandle
        />
        <ResizablePanel
          defaultSize={47}
          minSize={20}
          className={`${tab === "code" ? "max-md:hidden" : "max-md:!flex-1"} ${layout === "output" ? "md:!flex-1" : layout === "code" ? "md:hidden" : ""}`}
        >
          <div className={tab === "ai" ? "hidden" : "h-full"}>
            <PreviewPanel
              runId={run.number}
              files={run.files}
              running={!!run.number}
              stale={changed}
              onJump={jump}
              onStart={runManually}
            />
          </div>
          {user.hasAi && editable && aiOpened && (
            <div className={tab === "ai" ? "h-full" : "hidden"}>
              <AiPanel explanation={explanation} onPreview={runManually} />
            </div>
          )}
        </ResizablePanel>
      </ResizablePanelGroup>
    </main>
  );
}
