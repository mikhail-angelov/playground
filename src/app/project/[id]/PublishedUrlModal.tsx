import { goal } from "@/lib/analytics";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { toast } from "sonner";
import { useProjectStore } from "@/components/providers/ProjectStoreProvider";
import { Button } from "@/components/ui/button";
import getCroppedImg from "@/lib/cropImage";
import { optimizeImage, dataUrlToImage } from "@/lib/optimizeImage";

type Point = { x: number; y: number };

export default function PublishedUrlModal({
  userId,
  busy,
  setBusy,
}: {
  userId: number;
  busy: boolean;
  setBusy: (busy: boolean) => void;
}) {
  const { draft, published, saveForSignIn } = useProjectStore((state) => state);
  const [telegram, setTelegram] = useState(draft.tags.includes("telegram"));
  const [cover, setCover] = useState<HTMLImageElement>();
  const [start, setStart] = useState<Point>();
  const [end, setEnd] = useState<Point>();
  const [error, setError] = useState("");
  const [signIn, setSignIn] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const changed = draft.unpublished || !!cover || telegram !== draft.tags.includes("telegram");

  useEffect(() => {
    if (!canvas.current || !cover) return;
    const ctx = canvas.current.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(cover, 0, 0);
    if (start && end) {
      ctx.strokeStyle = "#2dd4bf";
      ctx.lineWidth = 4;
      ctx.strokeRect(start.x, start.y, end.x - start.x, end.y - start.y);
    }
  }, [start, end, cover]);

  function point(event: PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    return { x: x * event.currentTarget.width, y: y * event.currentTarget.height };
  }

  async function publish() {
    setBusy(true);
    setError("");
    try {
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
      const response = await fetch("/api/project/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: draft.projectId,
          name: draft.name,
          content: draft.fileContents,
          image,
          tags,
        }),
      });
      if (!response.ok) {
        goal("publish_error");
        setSignIn(response.status === 401);
        const result = await response.json().catch(() => null);
        setError(result?.error ?? "Publishing failed. Please retry.");
        return;
      }
      published(userId, tags);
      goal("project_publish");
      setCover(undefined);
      toast.success("Project published");
    } catch {
      goal("publish_error");
      setError("Could not publish. Check your connection and retry.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {draft.publishedBy && (
        <div className="grid gap-2">
          <p role="status">
            {changed ? "Unpublished changes. Links show the last published version." : "Published"}
          </p>
          {["view", "project"].map((path) => {
            const link = `${location.origin}/${path}/${draft.projectId}`;
            const title = path === "view" ? "result" : "code";
            return (
              <div key={path} className="flex items-center gap-2">
                <a
                  href={link}
                  target="_blank"
                  rel="noreferrer"
                  className="min-w-0 flex-1 truncate text-sm underline"
                >
                  {link}
                </a>
                <Button
                  variant="outline"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(link);
                      goal("share_copy");
                      toast.success("Link copied");
                    } catch {
                      toast.error("Select and copy the link manually.");
                    }
                  }}
                >
                  Copy {title} link
                </Button>
              </div>
            );
          })}
        </div>
      )}
      <details>
        <summary className="cursor-pointer">Optional cover and Telegram</summary>
        <fieldset disabled={busy} className="mt-3 grid min-w-0 gap-3 text-sm">
          <label>
            Upload cover
            <input
              className="block w-full"
              type="file"
              accept="image/*"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                event.target.value = "";
                setBusy(true);
                try {
                  setCover(await dataUrlToImage(await optimizeImage(file)));
                  setStart(undefined);
                  setEnd(undefined);
                } catch {
                  setError("Could not open this image. You can publish without a cover.");
                } finally {
                  setBusy(false);
                }
              }}
            />
          </label>
          {cover && (
            <>
              <canvas
                ref={canvas}
                width={cover.width}
                height={cover.height}
                className="w-full touch-none cursor-crosshair"
                onPointerDown={(event) => {
                  event.currentTarget.setPointerCapture(event.pointerId);
                  setStart(point(event));
                  setEnd(undefined);
                }}
                onPointerMove={(event) => {
                  if (event.currentTarget.hasPointerCapture(event.pointerId)) setEnd(point(event));
                }}
              />
              Drag to crop, or tap to reset the crop.
              <Button variant="outline" onClick={() => setCover(undefined)}>
                Remove selection
              </Button>
            </>
          )}
          <label>
            <input
              type="checkbox"
              checked={telegram}
              onChange={(event) => setTelegram(event.target.checked)}
            />{" "}
            Add to Telegram Hub
          </label>
        </fieldset>
      </details>
      {error && (
        <p role="alert" className="text-rose-300">
          {error}
        </p>
      )}
      {signIn && (
        <a
          className="underline"
          onClick={(event) => {
            if (!saveForSignIn()) event.preventDefault();
          }}
          href={"/signup?returnTo=" + encodeURIComponent("/draft/" + draft.projectId + "?share=1")}
        >
          Sign in again
        </a>
      )}
      {changed && (
        <Button disabled={busy} onClick={publish}>
          {busy ? "Working…" : draft.publishedBy ? "Update publication" : "Publish Project"}
        </Button>
      )}
    </>
  );
}
