import { useAuth } from "@/components/providers/AuthProvider";
import { use, useMemo, useState } from "react";
import { toast } from "sonner";
import { useProjectStore } from "@/components/providers/ProjectStoreProvider";
import { createAiStore } from "@/components/stores/useAi";
import type { Content } from "@/dto/project.dto";
import { extractProjectFiles } from "@/lib/aiFiles";
import { goal } from "@/lib/analytics";

export function useAiChanges() {
  const user = use(useAuth().userPromise);
  const [useAiStore] = useState(createAiStore);
  const setContent = useProjectStore((state) => state.setContent);
  const fileContents = useProjectStore((state) => state.draft.fileContents);
  const [undo, setUndo] = useState<{ before: Content; applied: Content }>();
  const status = useAiStore((state) => state.status);
  const generationError = useAiStore((state) => state.error);
  const isLoading = status === "generating";
  const response = useAiStore((state) => state.response);
  const requestAi = useAiStore((state) => state.requestAi);
  const clearHistory = useAiStore((state) => state.clearHistory);
  const history = useAiStore((state) => state.history);
  const [applyFeedback, setApplyFeedback] = useState<{
    status: "applied" | "error";
    message: string;
  } | null>(null);
  const codeSummary = useMemo(
    () => (status === "completed" ? extractProjectFiles(response) : {}),
    [status, response],
  );

  const copyCodeToProject = () => {
    const files = Object.keys(codeSummary);
    if (files.length === 0) {
      const message = "No generated code to apply";
      setApplyFeedback({ status: "error", message });
      toast.error(message);
      return;
    }
    setUndo({ before: fileContents, applied: { ...fileContents, ...codeSummary } });
    setContent(codeSummary);
    goal("ai_apply");
    const message = `Code applied to ${files.join(", ")}`;
    setApplyFeedback({ status: "applied", message });
    toast.success(message);
  };

  function request(text: string) {
    goal("ai_request");
    requestAi(text, user.id, fileContents);
    setApplyFeedback(null);
  }

  function restore() {
    if (!undo) return;
    setContent(undo.before);
    setUndo(undefined);
    setApplyFeedback(null);
  }

  function clear() {
    clearHistory();
    setApplyFeedback(null);
  }

  return {
    status,
    generationError,
    isLoading,
    response,
    history,
    applyFeedback,
    files: Object.keys(codeSummary),
    canUndo: !!undo,
    changedSinceApply: !!undo && JSON.stringify(fileContents) !== JSON.stringify(undo.applied),
    request,
    clear,
    restore,
    apply: copyCodeToProject,
  };
}
