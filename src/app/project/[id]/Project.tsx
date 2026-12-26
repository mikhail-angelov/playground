"use client";

import { goal } from "@/lib/analytics";
import { use, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Download, Plus } from "lucide-react";
import { useUnsavedChanges } from "@/components/useUnsavedChanges";
import Brand from "@/components/Brand";
import { useAuth } from "@/components/providers/AuthProvider";
import { ProjectStoreProvider, useProjectStore } from "@/components/providers/ProjectStoreProvider";
import { createDraft, readDraft, type Draft, type Template } from "@/lib/drafts";
import Main from "./Main";
import PublishButton from "./PublishButton";

type Published = Pick<Draft, "projectId" | "fileContents" | "name" | "tags" | "publishedRevision"> & {
  isMy: boolean;
};

export default function Project({
  draftId,
  published,
  template,
}: {
  draftId?: string;
  published?: Published;
  template?: Template;
}) {
  const user = use(useAuth().userPromise);
  const [initial, setInitial] = useState<{ draft: Draft; saved: boolean }>();
  const [warning, setWarning] = useState("");
  const [error, setError] = useState("");
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    try {
      if (draftId) {
        const draft = readDraft(draftId);
        if (!draft)
          return setError(
            "This draft lives in the browser where you created it. Open it there or ask for a published link.",
          );
        setInitial({ draft, saved: true });
        goal("draft_restore");
      } else if (published) {
        let local: Draft | null = null;
        if (published.isMy) {
          try {
            local = readDraft(published.projectId);
          } catch {
            setWarning("Could not read the draft. Showing the published version.");
          }
        }
        const url = new URL(location.href);
        const copiedVersion = url.searchParams.get("published");
        if (copiedVersion !== null) {
          url.searchParams.delete("published");
          history.replaceState(history.state, "", url);
          if (local && copiedVersion !== String(local.updated)) {
            setWarning("Another tab saved recent edits. Open the latest publication again to copy those edits first.");
          }
        }
        const ownDraft = local?.publishedBy && local.publishedBy !== user.id ? null : local;
        const draft =
          ownDraft?.unpublished && copiedVersion !== String(ownDraft.updated)
            ? { ...ownDraft, publicationConflict: ownDraft.publishedRevision !== published.publishedRevision }
            : {
                ...published,
                publishedBy: published.isMy ? user.id : undefined,
                unpublished: false,
                updated: Date.now(),
              };
        if (ownDraft) draft.updated = ownDraft.updated;
        setInitial({ draft, saved: !!ownDraft });
      } else {
        setInitial({ draft: createDraft(template), saved: false });
      }
    } catch {
      setError("Could not read this draft. Check browser storage and try again.");
    }
  }, [template, draftId, published, user]);

  if (error)
    return (
      <main className="mx-auto max-w-lg p-10">
        <p role="alert">{error}</p>
        <Link className="underline" href="/my">
          My projects
        </Link>
      </main>
    );
  if (!initial) return <p className="p-6">Opening editor…</p>;
  const editable = published
    ? published.isMy
    : !initial.draft.publishedBy || initial.draft.publishedBy === user.id;
  return (
    <ProjectStoreProvider {...initial} editable={editable}>
      {warning && <p role="alert">{warning}</p>}
      <Workspace fresh={!published && !draftId} />
    </ProjectStoreProvider>
  );
}

function Workspace({ fresh }: { fresh: boolean }) {
  const draft = useProjectStore((state) => state.draft);
  const editable = useProjectStore((state) => state.editable);
  const saveStatus = useProjectStore((state) => state.saveStatus);
  const rename = useProjectStore((state) => state.rename);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(draft.name);
  const conflict = saveStatus === "conflict";
  const failed = conflict || saveStatus === "failed";

  useEffect(() => {
    if (fresh && saveStatus === "saved") history.replaceState(null, "", "/draft/" + draft.projectId);
  }, [fresh, saveStatus, draft.projectId]);

  useUnsavedChanges(failed || saveStatus === "saving");

  function download() {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([JSON.stringify(draft.fileContents, null, 2)], { type: "application/json" }),
    );
    link.download = draft.name + ".json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#11141a] text-slate-100">
      <header className="flex min-h-16 items-center gap-2 border-b border-[#303441] px-2 sm:gap-4 sm:px-5">
        <div className="flex items-center gap-3 max-sm:[&_a>span:last-child]:hidden">
          <Brand />
          <span className="hidden border-l border-white/15 pl-3 font-mono text-xs tracking-widest text-[#aeb3c3] lg:block">
            STUDIO
          </span>
        </div>
        <div className="min-w-0 flex-1">
          {editing ? (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (name.trim() && name.trim() !== draft.name) rename(name.trim());
                setEditing(false);
              }}
            >
              <input
                id="project-name"
                autoFocus
                aria-label="Project name"
                className="w-full max-w-sm rounded border px-1"
                value={name}
                onChange={(event) => setName(event.target.value)}
                onBlur={(event) => event.currentTarget.form?.requestSubmit()}
                onKeyDown={(event) => {
                  if (event.key === "Escape") setEditing(false);
                }}
              />
            </form>
          ) : (
            <button
              disabled={!editable}
              className="block max-w-full truncate text-sm font-medium hover:underline"
              aria-label={editable ? draft.name + ", rename project" : draft.name}
              onClick={() => {
                setName(draft.name);
                setEditing(true);
              }}
            >
              {draft.name}
            </button>
          )}
          <div className="truncate text-xs text-slate-400" role="status">
            {!editable
              ? "Read only"
              : failed
                ? "Not saved"
                : saveStatus === "saving"
                  ? "Saving…"
                  : !draft.unpublished
                    ? "Published"
                    : saveStatus === "idle"
                      ? "Autosaves on first edit"
                      : "Saved in this browser"}
          </div>
        </div>
        <button
          title="Download source"
          aria-label="Download source"
          className="rounded-lg p-2 text-[#c5c9d6] hover:bg-white/10"
          onClick={download}
        >
          <Download size={17} />
        </button>
        <Link prefetch={false} className="text-sm text-[#d8dce8] hover:text-white" href="/my">
          Projects
        </Link>
        <button
          id="new-project"
          aria-label="New project"
          title="New project"
          className="flex items-center gap-1 rounded-lg border border-white/15 p-2 text-sm hover:bg-white/10 sm:px-3"
          onClick={() => location.assign("/project/new")}
        >
          <Plus size={16} />
          <span className="hidden sm:inline">New</span>
        </button>
        <PublishButton />
      </header>
      {failed && (
        <div role="alert" className="bg-amber-950 p-2 text-sm">
          {conflict
            ? "Another tab saved a different version. Make a copy to keep your edits."
            : "Storage unavailable."}{" "}
          <button className="underline" onClick={download}>
            Download source
          </button>
        </div>
      )}
      <Main fresh={fresh} />
    </div>
  );
}
