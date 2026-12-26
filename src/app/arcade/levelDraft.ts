import { v4 } from "uuid";
import { toast } from "sonner";
import { goal } from "@/lib/analytics";
import { createDraft, readLocalProject, saveDraft, withDraftLock, type ArcadeDraft } from "@/lib/drafts";
import { decodeLevel, encodeLevel, initial, shortestRoute, worlds, type Level } from "./level";
import { studioFiles } from "./studio";

export type Source = { level: Level; draft?: ArcadeDraft; challenge?: boolean; error?: string };

export function openLevel(hash: string): Source {
  if (!hash) return { level: initial };
  if (hash.startsWith("#edit=")) {
    try {
      const draft = readLocalProject(hash.slice(6));
      if (draft && "level" in draft) {
        const level = decodeLevel(draft.level);
        if (level) return { level, draft };
      }
    } catch {
      return { level: initial, error: "Could not read this level. Check browser storage." };
    }
    return { level: initial, error: "This level is only available in the browser where you built it." };
  }
  const level = decodeLevel(hash.slice(1));
  if (level && (shortestRoute(level.map) ?? Infinity) <= level.limit) return { level, challenge: true };
  return { level: initial, error: "This challenge link is invalid or the level cannot be completed." };
}

export function saveLevel(level: Level, draft?: ArcadeDraft) {
  const id = draft?.projectId ?? v4();
  return withDraftLock(id, () => {
    const conflict = readLocalProject(id)?.updated !== draft?.updated;
    const updated: ArcadeDraft = {
      projectId: conflict ? v4() : id,
      name: worlds[level.world].title + " · " + level.limit + " moves",
      level: encodeLevel(level),
      updated: Math.max(Date.now(), (draft?.updated ?? 0) + 1),
    };
    if (!saveDraft(updated)) throw new Error("Cannot save level");
    return { updated, conflict };
  });
}

export function openStudio(level: Level) {
  const copy = {
    ...createDraft("blank"),
    fromArcade: true,
    name: worlds[level.world].title,
    fileContents: studioFiles(level),
  };
  if (!saveDraft(copy)) return toast.error("Check browser storage to open a copy.");
  goal("project_fork");
  location.assign("/draft/" + copy.projectId);
}
