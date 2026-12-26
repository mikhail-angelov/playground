import { localWrite } from "./localWrite";
import { showcase } from "@/lib/showcase";
import { v4 } from "uuid";
import { contentFiles, type Content } from "@/dto/project.dto";

export interface Draft {
  projectId: string;
  name: string;
  fileContents: Content;
  tags: string[];
  publishedBy?: number;
  publishedRevision?: string | null;
  publicationConflict?: boolean;
  fromArcade?: boolean;
  unpublished: boolean;
  updated: number;
}

export type ArcadeDraft = Pick<Draft, "projectId" | "name" | "updated"> & { level: string };
export type LocalProject = Draft | ArcadeDraft;

const prefix = "js2go:draft:";

const examples = {
  ...showcase,
  counter: {
    name: "Click counter",
    fileContents: {
      "index.html": `<button type="button">Clicks: 0</button>`,
      "style.css": `body {
  margin: 0;
  display: grid;
  min-height: 100vh;
  place-items: center;
  background: #101629;
}

button {
  background: #b6f4df;
  color: #122335;
  font: 600 20px system-ui;
  padding: 18px 32px;
  border: none;
  border-radius: 12px;
  cursor: pointer;
}
button:active { transform: scale(.96); }`,
      "script.js": `const button = document.querySelector("button");
let clicks = 0;

button.addEventListener("click", () => {
  clicks += 1;
  button.textContent = "Clicks: " + clicks;
  console.log(clicks);
});`,
    },
  },
  blank: {
    name: "Untitled project",
    fileContents: {
      "index.html": "",
      "style.css": "",
      "script.js": "",
    },
  },
  canvas: {
    name: "Canvas sketch",
    fileContents: {
      "index.html": `<canvas width="600" height="400"></canvas>`,
      "style.css": `body { margin: 0; background: #101629; }
canvas { width: 100%; touch-action: none; cursor: crosshair; }`,
      "script.js": `const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");

function dot(x, y, radius) {
  ctx.fillStyle = "#b6f4df";
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

dot(300, 200, 36);
canvas.addEventListener("pointermove", event => {
  dot(event.offsetX * canvas.width / canvas.clientWidth,
      event.offsetY * canvas.height / canvas.clientHeight, 6);
});`,
    },
  },
  card: {
    name: "CSS card",
    fileContents: {
      "index.html": `<article>
  <small>WEEKEND NOTES</small>
  <h1>Out of office.</h1>
  <p>Back on Monday.</p>
</article>`,
      "style.css": `body {
  margin: 0;
  display: grid;
  min-height: 100vh;
  place-items: center;
  font: 16px system-ui;
  background: #edeae4;
}
article {
  padding: 2rem;
  color: #faf6f0;
  background: #23594c;
  border-radius: 18px;
  box-shadow: 6px 6px #f4bc64;
  transition: transform .2s ease;
}
article:hover { transform: rotate(-3deg); }
small { letter-spacing: .15em; }`,
      "script.js": "",
    },
  },
};

export type Template = keyof typeof examples;

export function isTemplate(value: unknown): value is Template {
  return typeof value === "string" && Object.hasOwn(examples, value);
}

export function createDraft(template: Template = "counter"): Draft {
  return {
    ...examples[template],
    projectId: v4(),
    tags: [],
    unpublished: true,
    updated: Date.now(),
  };
}

export function readLocalProject(id: string): LocalProject | null {
  const raw = localStorage.getItem(prefix + id);
  if (!raw) return null;
  const draft: LocalProject = JSON.parse(raw);
  if (draft.projectId !== id || !Number.isFinite(draft.updated) || typeof draft.name !== "string") {
    throw new Error("Unreadable draft.");
  }
  if ("level" in draft) {
    if (typeof draft.level !== "string") throw new Error("Unreadable level.");
    return draft;
  }
  if (
    !Array.isArray(draft.tags) ||
    !contentFiles.every((file) => typeof draft.fileContents[file] === "string")
  ) {
    throw new Error("Unreadable draft.");
  }
  return draft;
}

export function readDraft(id: string): Draft | null {
  const draft = readLocalProject(id);
  return draft && "fileContents" in draft ? draft : null;
}

export function saveDraft(draft: LocalProject) {
  try {
    localStorage.setItem(prefix + draft.projectId, JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}

export function withDraftLock<T>(id: string, operation: () => T) {
  return localWrite(prefix + id, operation);
}

export function removeDraft(draft: LocalProject) {
  return withDraftLock(draft.projectId, () => {
    if (readLocalProject(draft.projectId)?.updated !== draft.updated) return false;
    localStorage.removeItem(prefix + draft.projectId);
    return true;
  });
}

export function listDrafts() {
  const drafts: LocalProject[] = [];
  for (const key of Object.keys(localStorage)) {
    if (!key.startsWith(prefix)) continue;
    try {
      const draft = readLocalProject(key.slice(prefix.length));
      if (draft) drafts.push(draft);
    } catch {
      // A damaged record must not hide the rest of the drafts.
    }
  }
  return drafts.sort((a, b) => b.updated - a.updated);
}
