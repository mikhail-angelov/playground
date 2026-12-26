import { publishProject, type PublicationOptions } from "@/lib/publishProject";
import { createStore } from "zustand/vanilla";
import { contentFiles, type Content } from "@/dto/project.dto";
import { readDraft, saveDraft, withDraftLock, type Draft } from "@/lib/drafts";

export type ProjectStore = {
  draft: Draft;
  saveStatus: "idle" | "saving" | "saved" | "failed" | "conflict";
  publicationConflict: boolean;
  saveForSignIn: () => Promise<boolean>;
  editable: boolean;
  setContent: (files: Partial<Content>) => void;
  rename: (name: string) => void;
  publishDraft: (userId: number, options: PublicationOptions) => ReturnType<typeof publishProject>;
};

export function createProjectStore(draft: Draft, editable: boolean, saved: boolean) {
  let version = saved ? draft.updated : undefined;
  return createStore<ProjectStore>()((set, get) => {
    function save(next: Draft, checkOnly = false) {
      return withDraftLock(next.projectId, () => {
        if (get().draft !== next) return;
        if (readDraft(next.projectId)?.updated !== version) {
          set({ saveStatus: "conflict" });
          return;
        }
        if (checkOnly) return;
        if (!saveDraft(next)) throw new Error("Cannot save draft");
        version = next.updated;
        set({ saveStatus: "saved" });
      }).catch(() => {
        if (get().draft === next) set({ saveStatus: "failed" });
      });
    }

    function update(changes: Partial<Draft>) {
      if (!editable) return;
      const current = get().draft;
      const next = {
        ...current,
        unpublished: true,
        ...changes,
        updated: Math.max(Date.now(), current.updated + 1),
      };
      set({ draft: next, saveStatus: "saving" });
      return save(next);
    }

    return {
      draft,
      editable,
      publicationConflict: !!draft.publicationConflict,
      saveStatus: saved ? "saved" : "idle",
      saveForSignIn: async () => {
        const current = get().draft;
        if (!editable) return false;
        // Recheck even a previously saved draft before leaving for sign-in.
        await save(current, get().saveStatus === "saved");
        return get().draft === current && get().saveStatus === "saved";
      },
      setContent: (files) => {
        const current = get().draft.fileContents;
        if (contentFiles.every((file) => files[file] === undefined || files[file] === current[file])) return;
        update({ fileContents: { ...current, ...files } });
      },
      rename: (name) => update({ name }),
      publishDraft: async (publishedBy, options) => {
        const snapshot = get().draft;
        const result = await publishProject(snapshot, publishedBy, options);
        if (result.ok) {
          set({ publicationConflict: false });
          await update({
            publicationConflict: false,
            publishedBy,
            tags: result.tags,
            publishedRevision: result.revision,
            unpublished: get().draft !== snapshot,
          });
        } else if (result.conflict) {
          set({ publicationConflict: true });
          await update({ publicationConflict: true });
        }
        return result;
      },
    };
  });
}
