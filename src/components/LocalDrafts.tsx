"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { listDrafts, type Draft } from "@/lib/drafts";

export default function LocalDrafts({ latest = false }: { latest?: boolean }) {
  const [drafts, setDrafts] = useState<Draft[]>([]);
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
  if (error) return <p role="alert">Browser storage unavailable. Download your work before leaving.</p>;
  if (latest)
    return drafts[0] ? (
      <Link
        prefetch={false}
        href={"/draft/" + drafts[0].projectId}
        className="mt-4 block truncate text-teal-200 underline"
      >
        Continue · {drafts[0].name}
      </Link>
    ) : null;
  return (
    <section className="mx-auto w-full max-w-[1500px] px-4 py-6">
      <h2 className="mb-3 text-lg font-semibold">Saved in this browser</h2>
      {!drafts.length && (
        <p>
          No drafts yet.{" "}
          <Link className="underline" href="/project/new">
            Start with the counter
          </Link>
        </p>
      )}
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {drafts.map((draft) => (
          <li key={draft.projectId} className="min-w-0">
            <Link
              prefetch={false}
              href={"/draft/" + draft.projectId}
              className="block rounded-lg border border-white/10 bg-[#1a1b25] p-4 hover:border-[#c0adff]"
            >
              <h3 className="truncate font-medium">{draft.name}</h3>
              <p className="text-sm text-slate-400">
                {draft.unpublished ? "Draft" : "Published"} · {new Date(draft.updated).toLocaleString()}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
