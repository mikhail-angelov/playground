"use client";

import { useState } from "react";
import { ArrowUpRight, Play } from "lucide-react";
import { contentFiles, type Content } from "@/dto/project.dto";
import { composePreview } from "@/lib/actions/preview";
import { goal } from "@/lib/analytics";
import { createDraft, saveDraft } from "@/lib/drafts";

const example: Content = {
  "index.html": '<canvas aria-label="Waves of colored lines"></canvas>',
  "style.css": "body { margin: 0; background: #171728; }\ncanvas { display: block; }",
  "script.js": `const layers = 64;
const amplitude = 0.21;
const violet = '#a588ff';
const mint = '#86faca';
drawWaves();

function drawWaves() {
  const canvas = document.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const w = innerWidth, h = innerHeight;
  canvas.width = 2 * w;
  canvas.height = 2 * h;
  canvas.style.width = w + "px";
  canvas.style.height = h + "px";
  ctx.scale(2, 2);
  const gradient = ctx.createLinearGradient(0, 0, w, h);
  gradient.addColorStop(0, violet);
  gradient.addColorStop(0.55, "#f3c7ff");
  gradient.addColorStop(1, mint);
  ctx.strokeStyle = gradient;
  ctx.lineWidth = 0.85;
  for (let i = 0; i < layers; i++) {
    const t = i / layers;
    ctx.beginPath();
    for (let x = 0; x <= w; x++) {
      const u = x / w;
      const y = 0.29 + t * 0.42
        + amplitude * Math.sin(u * 7 + t * 3.1)
        + 0.09 * Math.cos(u * 11 - t * 3);
      ctx.lineTo(x, h * y);
    }
    ctx.stroke();
  }
}
window.onresize = drawWaves;`,
};

export default function Playground() {
  const [file, select] = useState<keyof Content>("script.js");
  const [files, edit] = useState(example);
  const [preview, show] = useState({ html: composePreview(example).html, id: 0 });
  const [failed, setFailed] = useState(false);

  function openStudio() {
    const draft = { ...createDraft("blank"), name: "Wave studies", fileContents: files };
    if (!saveDraft(draft)) return setFailed(true);
    location.assign("/draft/" + draft.projectId);
  }

  return (
    <section
      aria-label="Interactive example"
      className="min-w-0 overflow-hidden rounded-[20px] border border-[#454252] bg-[#1a1b25] shadow-[0_12px_80px_#5947ad33]"
    >
      <div className="flex items-center justify-between px-4 py-3 font-mono text-xs">
        <h2 className="text-[#cecddd]">Wave studies</h2>
        <button onClick={openStudio} className="flex items-center gap-1.5 text-[#b1f1cc] hover:underline">
          Open in Studio <ArrowUpRight size={14} />
        </button>
      </div>
      {failed && (
        <p role="alert" className="px-4 pb-2 text-sm text-amber-100">
          Enable browser storage to move this example to Studio.
        </p>
      )}
      <iframe
        key={preview.id}
        title="Wave studies preview"
        className="block h-[clamp(185px,21vw,280px)] w-full border-0"
        sandbox="allow-scripts"
        srcDoc={preview.html}
      />
      <div className="flex items-center gap-0.5 border-y border-white/10 px-2 font-mono text-[11px] sm:text-xs">
        {contentFiles.map((key) => (
          <button
            key={key}
            aria-pressed={file === key}
            onClick={() => select(key)}
            className="border-b-2 border-transparent px-1.5 py-3 text-[#a6a8bb] aria-pressed:border-[#baacf6] aria-pressed:text-white sm:px-2"
          >
            {key}
          </button>
        ))}
        <button
          className="ml-auto flex items-center gap-1 rounded-md bg-[#b1f1cc] px-2 py-1.5 font-bold text-[#141519]"
          onClick={() => {
            goal("preview_run");
            show({ html: composePreview(files).html, id: preview.id + 1 });
          }}
        >
          <Play size={12} />
          Run
        </button>
      </div>
      <textarea
        key={file}
        aria-label={"Example " + file}
        spellCheck={false}
        wrap="off"
        className="block h-[151px] w-full resize-none bg-[#181923] px-5 py-4 font-mono text-[13px] leading-6 text-[#ddceff] outline-offset-[-3px]"
        value={files[file]}
        onChange={(event) => edit({ ...files, [file]: event.target.value })}
      />
    </section>
  );
}
