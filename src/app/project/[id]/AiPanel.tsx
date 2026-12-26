import { useAiChanges } from "./useAiChanges";
import React from "react";
import { Button } from "@/components/ui/button";
import { Copy, SparklesIcon } from "lucide-react";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";

const generationStatus = {
  idle: "Ready to generate",
  generating: "Generating application",
  completed: "Generation completed",
  error: "Generation failed",
};

const AiPanel = ({ onPreview, explanation }: { onPreview: () => void; explanation?: { prompt: string } }) => {
  const {
    status,
    generationError,
    isLoading,
    response,
    history,
    applyFeedback,
    files,
    canUndo,
    changedSinceApply,
    request,
    clear,
    restore,
    apply,
  } = useAiChanges();
  const [text, setText] = React.useState("");
  const [historyIndex, setHistoryIndex] = React.useState<number | null>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const markdownRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!explanation) return;
    setText(explanation.prompt);
    textareaRef.current?.focus();
  }, [explanation]);

  // Scroll to bottom when response changes
  React.useEffect(() => {
    if (markdownRef.current) {
      markdownRef.current.scrollTop = markdownRef.current.scrollHeight;
    }
  }, [response]);

  const handleRequestAi = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!text.trim() || isLoading) return;
    request(text);
    setText("");
    setHistoryIndex(null);
  };

  // Copy code to clipboard helper
  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success("Copied to clipboard");
  };

  // Handle Arrow Up for prompt history
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const userPrompts = history.filter((m) => m.role === "user").map((m) => m.content);
    if (
      e.key === "ArrowUp" &&
      text.trim() === "" &&
      document.activeElement === textareaRef.current &&
      userPrompts.length > 0
    ) {
      e.preventDefault();
      const newIndex = historyIndex === null ? userPrompts.length - 1 : Math.max(0, historyIndex - 1);
      setText(userPrompts[newIndex] || "");
      setHistoryIndex(newIndex);
    } else if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      e.currentTarget.form?.requestSubmit();
    } else if (e.key === "ArrowDown" && historyIndex !== null) {
      e.preventDefault();
      if (historyIndex < userPrompts.length - 1) {
        const newIndex = historyIndex + 1;
        setText(userPrompts[newIndex] || "");
        setHistoryIndex(newIndex);
      } else {
        setText("");
        setHistoryIndex(null);
      }
    }
  };

  // Reset history index if user types
  React.useEffect(() => {
    const userPrompts = history.filter((m) => m.role === "user").map((m) => m.content);
    if (text !== (userPrompts[historyIndex ?? -1] || "")) {
      setHistoryIndex(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  return (
    <ResizablePanelGroup tagName="section" aria-label="AI assistant" direction="vertical">
      <ResizablePanel defaultSize={80} className="flex flex-col !overflow-y-auto">
        <div className="flex flex-wrap items-center gap-2 p-2 text-xs">
          {files.length > 0 && <span>Replace {files.join(", ")}</span>}
          {canUndo && (
            <>
              <Button size="sm" onClick={onPreview}>
                Run result
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  if (
                    changedSinceApply &&
                    !confirm(
                      "You have edited the files since applying AI code. Restore all three files anyway?",
                    )
                  )
                    return;
                  restore();
                }}
              >
                Undo AI changes
              </Button>
            </>
          )}
        </div>
        <p className="px-3 pb-2 text-xs text-slate-400">
          Sending a prompt shares your three source files and this chat with the configured provider.
        </p>
        <p id="ai-status" role="status" className="sr-only">
          {generationStatus[status]}
        </p>
        <p role="status" className="sr-only">
          {applyFeedback?.status === "applied" && applyFeedback.message}
        </p>
        <p role="alert" className="sr-only">
          {generationError}
        </p>
        <p role="alert" className="sr-only">
          {applyFeedback?.status === "error" && applyFeedback.message}
        </p>
        <div
          ref={markdownRef}
          className="flex-1 p-4 text-gray-300 whitespace-pre-wrap overflow-x-auto"
          style={{ minHeight: 0, height: "100%", overflowY: "auto" }}
        >
          <div id="ai-conversation" role="log" aria-label="Conversation" aria-busy={isLoading}>
            {history.map((msg, i) => (
              <div key={i} className={`mb-6 ${msg.role === "user" ? "opacity-80" : ""}`}>
                <div className="text-xs font-bold mb-1 uppercase tracking-wider text-gray-500">
                  {msg.role === "user" ? "👤 User" : "🤖 Vibe Coder"}
                </div>
                <ReactMarkdown
                  components={{
                    pre: ({ children }) => <>{children}</>,
                    code({ className, children }) {
                      if (!className) return <code>{children}</code>;
                      return (
                        <div className="relative group">
                          <button
                            type="button"
                            className="absolute top-2 left-2 z-10 opacity-70 hover:opacity-100 bg-[#232323] rounded p-1 transition"
                            onClick={() => handleCopy(String(children).trim())}
                            title="Copy to clipboard"
                            aria-label="Copy to clipboard"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                          <pre className="overflow-x-auto rounded bg-[#18181b] p-3 my-2 border border-gray-800">
                            <code className={className}>{children}</code>
                          </pre>
                        </div>
                      );
                    },
                  }}
                >
                  {msg.content}
                </ReactMarkdown>
              </div>
            ))}
          </div>

          {isLoading && (
            <div className="mb-6">
              <div className="text-xs font-bold mb-1 uppercase tracking-wider text-blue-500 animate-pulse">
                🪄 Thinking...
              </div>
              <ReactMarkdown
                components={{
                  pre: ({ children }) => <>{children}</>,
                  code({ className, children }) {
                    if (!className) return <code>{children}</code>;
                    return (
                      <div className="relative group">
                        <pre className="overflow-x-auto rounded bg-[#18181b] p-3 my-2 border border-blue-900/30">
                          <code className={className}>{children}</code>
                        </pre>
                      </div>
                    );
                  },
                }}
              >
                {response}
              </ReactMarkdown>
            </div>
          )}

          {!isLoading && history.length === 0 && (
            <div className="h-full flex items-center justify-center text-gray-500 italic">
              What application do you want to build?
            </div>
          )}
        </div>
      </ResizablePanel>
      <ResizableHandle aria-label="Resize conversation and prompt" />
      <ResizablePanel defaultSize={20} minSize={16}>
        <form aria-label="Generate application" className="flex h-full" onSubmit={handleRequestAi}>
          <label htmlFor="ai-prompt" className="sr-only">
            Application prompt
          </label>
          <textarea
            id="ai-prompt"
            name="prompt"
            ref={textareaRef}
            className="w-full h-full p-2 bg-gray-900 text-white"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={isLoading ? "Processing..." : "Describe your application idea..."}
            rows={3}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            spellCheck="false"
            autoCapitalize="off"
            autoCorrect="off"
            style={{ resize: "none" }}
          />
          <div className="grid grid-cols-2 gap-2 m-1">
            <Button
              id="ai-generate"
              type="submit"
              aria-label="Generate application"
              aria-controls="ai-conversation"
              disabled={isLoading}
            >
              <SparklesIcon className="w-6 h-6" />
            </Button>
            <Button
              id="ai-apply-code"
              type="button"
              aria-label="Apply generated code"
              aria-controls="source-editor"
              onClick={apply}
              disabled={isLoading || !files.length}
              title="Patch generated code to project"
            >
              Apply
            </Button>
            <Button
              id="ai-clear-history"
              type="button"
              aria-label="Clear history"
              aria-controls="ai-conversation"
              className="bg-red-900/20 hover:bg-red-900/40 text-red-500 border border-red-900/50"
              onClick={clear}
              disabled={isLoading}
              title="Clear history and start new session"
            >
              <SparklesIcon className="w-6 h-6 rotate-180" />
            </Button>
          </div>
        </form>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
};

export default AiPanel;
