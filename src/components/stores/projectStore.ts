import { createStore } from "zustand/vanilla";
import { contentFiles, type Content } from "@/dto/project.dto";
import { readDraft, saveDraft, type Draft } from "@/lib/drafts";

export type ProjectStore = {
  draft: Draft;
  saveStatus: "idle" | "saved" | "failed" | "conflict";
  saveForSignIn: () => boolean;
  editable: boolean;
  setContent: (files: Partial<Content>) => void;
  rename: (name: string) => void;
  published: (userId: number, tags: string[]) => void;
};

export function createProjectStore(draft: Draft, editable: boolean, saved: boolean) {
  let version = saved ? draft.updated : undefined;
  return createStore<ProjectStore>()((set, get) => {
    function update(changes: Partial<Draft>) {
      if (!editable) return;
      set((state) => {
        const next = {
          ...state.draft,
          unpublished: true,
          ...changes,
          updated: Math.max(Date.now(), state.draft.updated + 1),
        };
        try {
          if (readDraft(next.projectId)?.updated !== version) {
            return { draft: next, saveStatus: "conflict" };
          }
          if (saveDraft(next)) {
            version = next.updated;
            return { draft: next, saveStatus: "saved" };
          }
        } catch {
          // Keep the text available for export even if the browser blocks storage.
        }
        return { draft: next, saveStatus: "failed" };
      });
    }
    return {
      draft,
      editable,
      saveStatus: saved ? "saved" : "idle",
      saveForSignIn: () => {
        if (get().saveStatus === "idle") update({ unpublished: get().draft.unpublished });
        return get().saveStatus === "saved";
      },
      setContent: (files) => {
        const current = get().draft.fileContents;
        if (contentFiles.every((file) => files[file] === undefined || files[file] === current[file])) return;
        update({ fileContents: { ...current, ...files } });
      },
      rename: (name) => update({ name }),
      published: (publishedBy, tags) => update({ publishedBy, tags, unpublished: false }),
    };
  });
}
