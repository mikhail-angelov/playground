import { createStore } from "zustand/vanilla";
import type { Content } from "@/dto/project.dto";
import { readDraft, saveDraft, type Draft } from "@/lib/drafts";

export type ProjectStore = {
  draft: Draft;
  saved: boolean;
  conflict: boolean;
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
            return { draft: next, saved: false, conflict: true };
          }
          if (saveDraft(next)) {
            version = next.updated;
            return { draft: next, saved: true, conflict: false };
          }
        } catch {
          // Keep the text available for export even if the browser blocks storage.
        }
        return { draft: next, saved: false };
      });
    }
    return {
      draft,
      editable,
      saved,
      conflict: false,
      setContent: (files) => {
        const current = get().draft.fileContents;
        update({ fileContents: { ...current, ...files } });
      },
      rename: (name) => update({ name }),
      published: (publishedBy, tags) => update({ publishedBy, tags, unpublished: false }),
    };
  });
}
