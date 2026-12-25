"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { goal, pageView, startAnalytics, stopAnalytics } from "@/lib/analytics";

const storageKey = "js2go:analytics";

export default function Analytics({ id }: { id: number }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!id || location.hostname !== "js2go.ru") return;
    function applyChoice() {
      let choice: string | null = null;
      try { choice = localStorage.getItem(storageKey); } catch { /* Ask without persisting. */ }
      setOpen(!choice);
      if (choice === "allow") {
        startAnalytics(id);
        pageView(location.pathname);
      } else {
        stopAnalytics();
      }
    }
    function sync(event: StorageEvent) {
      if (!event.key || event.key === storageKey) applyChoice();
    }
    const show = () => setOpen(true);
    applyChoice();
    const url = new URL(location.href);
    if (url.searchParams.get("signed_in") === "1") {
      goal("login_success");
      url.searchParams.delete("signed_in");
      history.replaceState(null, "", url);
    }
    window.addEventListener("analytics-settings", show);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("analytics-settings", show);
      window.removeEventListener("storage", sync);
    };
  }, [id]);

  useEffect(() => { pageView(path); }, [path]);

  function choose(allow: boolean) {
    try { localStorage.setItem(storageKey, allow ? "allow" : "decline"); } catch { /* Session only. */ }
    if (allow) {
      startAnalytics(id);
      pageView(location.pathname);
    } else {
      stopAnalytics();
    }
    setOpen(false);
  }

  if (!open) return null;
  return (
    <aside aria-label="Optional analytics" className="fixed inset-x-3 bottom-3 z-50 max-w-lg rounded-xl border border-slate-600 bg-slate-950 p-4 text-sm text-slate-100 shadow-xl sm:left-auto">
      <p>Allow Yandex Metrica cookies to measure page visits and actions like running or publishing code? We don’t record sessions or send your code or prompts.</p>
      <div className="mt-3 flex items-center justify-end gap-3">
        <a className="mr-auto underline" href="https://yandex.com/legal/confidential/" target="_blank" rel="noreferrer">Yandex privacy</a>
        <button className="rounded border px-3 py-1.5" onClick={() => choose(false)}>Decline</button>
        <button className="rounded border px-3 py-1.5" onClick={() => choose(true)}>Allow</button>
      </div>
    </aside>
  );
}

export function AnalyticsSettings() {
  const [available, setAvailable] = useState(false);
  useEffect(() => { setAvailable(location.hostname === "js2go.ru"); }, []);
  return available ? <button className="underline" onClick={() => window.dispatchEvent(new Event("analytics-settings"))}>Analytics settings</button> : null;
}
