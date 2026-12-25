import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Maximize2, Minimize2, Terminal } from "lucide-react";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { composePreview } from "@/lib/actions/preview";
import type { Content } from "@/dto/project.dto";
import type { Position } from "./Main";

type Message = { message: string; level: string; line?: number };

export default function PreviewPanel({
  files,
  runId,
  running,
  stale,
  onJump,
  onStart,
}: {
  files: Content;
  runId: number;
  running: boolean;
  stale: boolean;
  onJump: (position: Position) => void;
  onStart: () => void;
}) {
  const iframe = useRef<HTMLIFrameElement>(null);
  const [view, setView] = useState<"both" | "preview" | "console">("both");
  const [messages, setMessages] = useState<Message[]>([]);
  const { html, offset } = useMemo(() => composePreview(files), [files]);

  useLayoutEffect(() => {
    setMessages([]);
  }, [runId]);

  useLayoutEffect(() => {
    function receive(event: MessageEvent) {
      if (!iframe.current || event.source !== iframe.current.contentWindow || event.data?.type !== "console")
        return;
      const { message, level, line } = event.data;
      if (typeof message !== "string" || !["log", "info", "error", "warn"].includes(level)) return;
      const relative = Number.isInteger(line) ? line - offset : 0;
      const sourceLine =
        relative > 0 && relative <= files["script.js"].split(/\r\n?|\n/).length ? relative : undefined;
      setMessages((previous) => [
        ...previous.slice(-199),
        { message: message.slice(0, 4000), level, line: sourceLine },
      ]);
    }
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [offset, files]);

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-[42px] shrink-0 items-center justify-between border-b border-[#303441] bg-[#191c25] px-3 font-mono text-xs">
        <span className="flex items-center gap-2">
          <span className={`size-2 rounded-full ${running ? "bg-[#b3efb1]" : "bg-slate-500"}`} />
          Preview
        </span>
        <button
          className="flex items-center gap-2 text-slate-300 hover:text-white"
          aria-controls="preview-console"
          aria-expanded={view !== "preview"}
          onClick={() => setView(view === "both" ? "preview" : "both")}
        >
          <Terminal size={15} />
          {view === "console" ? "Restore preview" : "Console"}
          <ChevronDown size={14} className={view === "preview" ? "rotate-180" : ""} />
        </button>
      </div>
      <ResizablePanelGroup
        tagName="section"
        aria-label="Application preview"
        direction="vertical"
        autoSaveId="output"
      >
        <ResizablePanel
          defaultSize={77}
          minSize={15}
          className={view === "console" ? "hidden" : view === "preview" ? "!flex-1" : ""}
        >
          {running ? (
            <iframe
              key={runId}
              id="application-preview"
              ref={iframe}
              title="Application preview"
              sandbox="allow-scripts"
              className="h-full w-full bg-white"
              srcDoc={html}
            />
          ) : (
            <div className="grid h-full place-content-center gap-3 text-center">
              <p className="text-slate-400">Preview paused</p>
              <button className="rounded border px-3 py-2" onClick={onStart}>
                Start preview
              </button>
            </div>
          )}
        </ResizablePanel>
        <ResizableHandle
          aria-label="Resize preview and console"
          withHandle
          className={view === "both" ? "" : "hidden"}
        />
        <ResizablePanel
          defaultSize={23}
          minSize={14}
          className={view === "preview" ? "hidden" : view === "console" ? "!flex-1" : ""}
        >
          <div className="flex h-full flex-col text-sm">
            <div className="flex items-center gap-4 border-b border-white/10 bg-[#191c25] px-3 py-2 text-xs">
              <h3 id="preview-console-title" className="mr-auto">
                Console {stale && "· Previous run"}
              </h3>
              <button
                aria-label={view === "console" ? "Restore console" : "Expand console"}
                onClick={() => setView(view === "console" ? "both" : "console")}
              >
                {view === "console" ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
              </button>
              <button aria-label="Clear console output" onClick={() => setMessages([])}>
                Clear
              </button>
            </div>
            <div
              id="preview-console"
              role="log"
              aria-labelledby="preview-console-title"
              className="flex-1 overflow-auto break-words p-2 font-mono text-xs"
            >
              {messages.map(({ message, level, line }, index) => (
                <div
                  key={index}
                  className={level === "error" ? "text-rose-300" : level === "warn" ? "text-amber-200" : ""}
                >
                  {line && !stale && (
                    <button
                      className="mr-2 underline"
                      onClick={() => onJump({ file: "script.js", line, column: 1 })}
                    >
                      script.js:{line}
                    </button>
                  )}
                  {message}
                </div>
              ))}
            </div>
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
