import getCroppedImg from "@/lib/cropImage";
import type { Draft } from "@/lib/drafts";

export type Point = { x: number; y: number };
export type PublicationOptions = {
  telegram: boolean;
  cover?: HTMLImageElement;
  start?: Point;
  end?: Point;
};

export async function publishProject(draft: Draft, accountId: number, { telegram, cover, start, end }: PublicationOptions) {
  const crop =
    start && end && Math.abs(start.x - end.x) >= 1 && Math.abs(start.y - end.y) >= 1
      ? {
          x: Math.min(start.x, end.x),
          y: Math.min(start.y, end.y),
          width: Math.abs(start.x - end.x),
          height: Math.abs(start.y - end.y),
        }
      : undefined;
  const image = cover
    ? getCroppedImg(cover, crop ?? { x: 0, y: 0, width: cover.width, height: cover.height })
    : undefined;
  const tags = draft.tags.filter((tag) => tag !== "telegram");
  if (telegram) tags.push("telegram");
  const body = {
    accountId,
    projectId: draft.projectId,
    previousRevision: draft.publishedRevision ?? null,
    name: draft.name,
    content: draft.fileContents,
    image,
    tags,
  };

  async function submit(reconcileOnly: boolean) {
    const response = await fetch("/api/project/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...body, reconcileOnly }),
    });
    const result = await response.json().catch(() => null);
    if (response.ok && result?.revision && result.projectId === draft.projectId) {
      return { ok: true as const, revision: result.revision as string, tags };
    }
    if (response.ok || response.status >= 500) throw new Error("Publication unconfirmed.");
    return {
      ok: false as const,
      signIn: response.status === 401,
      conflict: response.status === 409,
      error: result?.error ?? "Publishing failed. Please retry.",
    };
  }

  try {
    return await submit(false);
  } catch {
    return submit(true);
  }
}
