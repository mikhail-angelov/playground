import { v4 } from "uuid";
import type { Slug } from "./problems";
import versions from "./versions.generated.json";

export const answerKey = (slug: Slug) => "js2go:practice:" + slug;
const resultPrefix = (slug: Slug, revision: string) => answerKey(slug) + ":result:" + revision + ":";
const resultKey = (slug: Slug, revision: string) => resultPrefix(slug, revision) + versions[slug];

function resultKeys(slug: Slug, revision: string) {
  const prefix = resultPrefix(slug, revision);
  return Object.keys(localStorage).filter((key) => key.startsWith(prefix));
}

function readDraft(slug: Slug) {
  const raw = localStorage.getItem(answerKey(slug));
  if (!raw) return null;
  const draft: { code?: unknown; revision?: unknown } | null = JSON.parse(raw);
  if (typeof draft?.code !== "string") return null;
  const revision = typeof draft.revision === "string" ? draft.revision : null;
  return { code: draft.code, revision };
}

export function readAnswer(slug: Slug) {
  const draft = readDraft(slug);
  if (!draft) return null;
  const { revision } = draft;
  const passed = !!revision && localStorage.getItem(resultKey(slug, revision)) === "passed";
  const stale = !passed && !!revision && resultKeys(slug, revision).length > 0;
  return { ...draft, passed, stale };
}

export function saveAnswer(slug: Slug, code: string, previous: string | null) {
  if ((readDraft(slug)?.revision ?? null) !== previous) return null;
  const revision = v4();
  localStorage.setItem(answerKey(slug), JSON.stringify({ code, revision }));
  if (previous) {
    for (const key of resultKeys(slug, previous)) localStorage.removeItem(key);
  }
  return revision;
}

// Concurrent releases may grade the same draft. Each owns only its own result.
export function saveResult(slug: Slug, revision: string, passed: boolean) {
  if (readDraft(slug)?.revision !== revision) return false;
  const key = resultKey(slug, revision);
  if (passed) localStorage.setItem(key, "passed");
  else localStorage.removeItem(key);
  return true;
}
