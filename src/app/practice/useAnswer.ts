import { useCallback, useEffect, useRef, useState } from "react";
import { useUnsavedChanges } from "@/components/useUnsavedChanges";
import { localWrite } from "@/lib/localWrite";
import type { Slug } from "./problems";
import { answerKey, readAnswer, saveAnswer, saveResult } from "./progress";

export function useAnswer(slug: Slug, starter: string, reset: () => void) {
  const revision = useRef<string | null>(null);
  const unsavedEdit = useRef(false);
  const [code, setCode] = useState<string>(starter);
  const [ready, setReady] = useState(false);
  const [passed, setPassed] = useState(false);
  const [storage, setStorage] = useState<"saved" | "saving" | "failed" | "conflict">("saved");
  const [stale, setStale] = useState(false);
  const editId = useRef(0);
  useUnsavedChanges(storage !== "saved");

  const conflict = useCallback(() => {
    reset();
    setPassed(false);
    setStorage("conflict");
  }, [reset]);

  useEffect(() => {
    try {
      const answer = readAnswer(slug);
      if (answer) {
        revision.current = answer.revision;
        setCode(answer.code);
        setPassed(answer.passed);
        setStale(answer.stale);
      }
    } catch {
      setStorage("failed");
    }
    setReady(true);

    function refresh(event: StorageEvent | PageTransitionEvent) {
      if ("key" in event && event.key !== null && !event.key.startsWith(answerKey(slug))) return;
      try {
        const answer = readAnswer(slug);
        if ((answer?.revision ?? null) !== revision.current) return conflict();
        // A failed write leaves the previous revision in storage, not the editor.
        if (unsavedEdit.current) return;
        setPassed(!!answer?.passed);
        setStale(!!answer?.stale);
      } catch {
        setStorage("failed");
      }
    }
    window.addEventListener("storage", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, [slug, conflict]);

  function edit(value: string) {
    if (value === code) return;
    reset();
    setCode(value);
    unsavedEdit.current = true;
    setPassed(false);
    setStale(false);
    if (storage === "conflict") return;
    setStorage("saving");
    const id = ++editId.current;
    void localWrite(answerKey(slug), () => {
      if (id !== editId.current) return;
      const saved = saveAnswer(slug, value, revision.current);
      if (!saved) return conflict();
      revision.current = saved;
      unsavedEdit.current = false;
      setStorage("saved");
    }).catch(() => {
      if (id === editId.current) setStorage("failed");
    });
  }

  function grade(ok: boolean) {
    setPassed(ok);
    setStale(false);
    const checked = revision.current;
    if (!checked || unsavedEdit.current) return;
    const id = editId.current;
    void localWrite(answerKey(slug), () => {
      if (id !== editId.current) return;
      if (!saveResult(slug, checked, ok)) return conflict();
    }).catch(() => {
      if (id === editId.current) setStorage("failed");
    });
  }

  return { code, ready, passed, storage, stale, edit, grade };
}
