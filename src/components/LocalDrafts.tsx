"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { listDrafts, removeDraft, type LocalProject } from "@/lib/drafts";

function draftPath(draft: LocalProject) {
  return ("level" in draft ? "/arcade#edit=" : "/draft/") + draft.projectId;
}

export default function LocalDrafts({
  latest,
  children,
}: {
  latest?: "code" | "levels";
  children?: ReactNode;
}) {
  const [drafts, setDrafts] = useState<LocalProject[]>([]);
  const [levelsOnly, setLevelsOnly] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    function refresh() {
      try {
        setDrafts(listDrafts());
      } catch {
        setError(true);
      }
    }
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, []);

  async function discard(draft: LocalProject) {
    if (!confirm(`Delete “${draft.name}” from this browser? This cannot be undone.`)) return;
    try {
      if (!(await removeDraft(draft)))
        toast.error("This draft changed in another tab. Review it before deleting.");
      setDrafts(listDrafts());
    } catch {
      toast.error("Could not delete the draft. Check browser storage.");
    }
  }

  if (error)
    return (
      <>
        <p role="alert">Browser storage unavailable. Download your work before leaving.</p>
        {children}
      </>
    );
  const levels = drafts.filter((d) => "level" in d);
  const code = drafts.filter((d) => !("level" in d));
  const showLevels = levelsOnly && levels.length > 0;
  if (latest) {
    const recent = (latest === "levels" ? levels : code)[0];
    return recent ? (
      <a href={draftPath(recent)} className="mt-4 block truncate text-teal-200 underline">
        Continue · {recent.name}
      </a>
    ) : null;
  }
  return (
    <>
      <section className="mx-auto w-full max-w-[1500px] px-4 py-6">
        <h2 className="mb-3 text-lg font-semibold">Saved in this browser</h2>
        {levels.length > 0 && (
          <div className="mb-4 flex gap-2 text-sm" role="group" aria-label="Project type">
            {[false, true].map((level) => (
              <button
                key={String(level)}
                aria-pressed={showLevels === level}
                onClick={() => setLevelsOnly(level)}
                className="rounded-lg border border-white/15 px-4 py-2 aria-pressed:border-[#c5afff] aria-pressed:bg-[#312a47]"
              >
                {level ? "Levels" : "Code"} · {level ? levels.length : code.length}
              </button>
            ))}
          </div>
        )}
        {!showLevels && !code.length && (
          <p>
            No drafts yet.{" "}
            <Link className="underline" href="/project/new">
              Start with the counter
            </Link>
          </p>
        )}
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(showLevels ? levels : code).map((draft) => (
            <li key={draft.projectId} className="relative min-w-0">
              <Link
                prefetch={false}
                href={draftPath(draft)}
                className="block rounded-lg border border-white/10 bg-[#1a1b25] p-4 pr-12 hover:border-[#c0adff]"
              >
                <h3 className="truncate font-medium">{draft.name}</h3>
                <p className="text-sm text-slate-400">
                  {"level" in draft ? "Arcade level" : draft.unpublished ? "Draft" : "Published"} ·{" "}
                  {new Date(draft.updated).toLocaleString()}
                </p>
              </Link>
              {("level" in draft || (!draft.publishedBy && draft.unpublished)) && (
                <button
                  type="button"
                  aria-label={`Delete draft ${draft.name}`}
                  title="Delete draft from this browser"
                  className="absolute right-1 top-1 rounded-lg p-3 text-slate-400 hover:bg-white/10 hover:text-rose-300"
                  onClick={() => discard(draft)}
                >
                  <Trash2 size={16} />
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>
      {!showLevels && children}
    </>
  );
}
