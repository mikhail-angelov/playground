"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { contentFiles, type Content } from "@/dto/project.dto";
import { composePreview } from "@/lib/actions/preview";
import { goal } from "@/lib/analytics";
import { createDraft, saveDraft } from "@/lib/drafts";
import { showcase } from "@/lib/showcase";

type Example = keyof typeof showcase;
const examples = Object.keys(showcase) as Example[];
const control = "grid size-9 place-items-center rounded-full text-[#cecddd] hover:bg-white/10 hover:text-white";

export default function Playground() {
  const panel = useRef<HTMLElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [file, select] = useState<keyof Content>("script.js");
  const [edits, setEdits] = useState<Partial<Record<Example, Content>>>({});
  const [run, setRun] = useState<{ files: Content; number: number }>();
  const [failed, setFailed] = useState(false);
  const id = examples[index];
  const { name, fileContents } = showcase[id];
  const files = edits[id] ?? fileContents;
  const html = useMemo(() => composePreview(run?.files ?? fileContents).html, [run, fileContents]);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const respectMotion = () => {
      if (motion.matches) setPlaying(false);
    };
    respectMotion();
    motion.addEventListener("change", respectMotion);
    return () => motion.removeEventListener("change", respectMotion);
  }, []);

  useEffect(() => {
    if (!playing || hovered || !panel.current) return;
    let visible = false;
    let timer: number;
    function schedule() {
      clearInterval(timer);
      if (!visible || document.hidden) return;
      timer = window.setInterval(() => {
        setIndex((current) => (current + 1) % examples.length);
        setRun(undefined);
        select("script.js");
      }, 9000);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.5;
      schedule();
    }, { threshold: 0.5 });
    observer.observe(panel.current);
    document.addEventListener("visibilitychange", schedule);
    return () => {
      clearInterval(timer);
      observer.disconnect();
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [playing, hovered]);

  function choose(next: number) {
    setPlaying(false);
    setFailed(false);
    setIndex((next + examples.length) % examples.length);
    setRun(undefined);
    select("script.js");
  }

  function openStudio() {
    setPlaying(false);
    if (contentFiles.every((key) => files[key] === fileContents[key])) {
      location.assign("/project/new?template=" + id);
      return;
    }
    const draft = { ...createDraft(id), fileContents: files };
    if (!saveDraft(draft)) return setFailed(true);
    location.assign("/draft/" + draft.projectId);
  }

  return (
    <section
      ref={panel}
      aria-label="Interactive examples"
      aria-roledescription="carousel"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onFocus={(event) => {
        if (event.target.matches(":focus-visible")) setPlaying(false);
      }}
      className="min-w-0 overflow-hidden rounded-[20px] border border-[#454252] bg-[#1a1b25] shadow-[0_12px_80px_#5947ad33]"
    >
      <div className="flex items-center justify-between px-3 py-3 font-mono text-xs sm:px-4">
        <h2 aria-live={playing ? "off" : "polite"} className="text-[#cecddd]">{name}</h2>
        <button onClick={openStudio} className="flex items-center gap-1 text-[#b1f1cc] hover:underline">
          Open in Studio <ArrowUpRight size={14} />
        </button>
      </div>
      {failed && (
        <p role="alert" className="px-4 pb-2 text-sm text-amber-100">
          Enable browser storage to move this example to Studio.
        </p>
      )}
      <div
        className="touch-pan-y overflow-hidden bg-[#171728]"
        onTouchStart={({ touches }) => {
          touch.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null;
        }}
        onTouchEnd={({ changedTouches }) => {
          if (!touch.current) return;
          const dx = changedTouches[0].clientX - touch.current.x;
          const dy = changedTouches[0].clientY - touch.current.y;
          touch.current = null;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) choose(index + (dx < 0 ? 1 : -1));
        }}
      >
        <iframe
          key={id + (run?.number ?? 0)}
          title={name + " preview"}
          className="example-preview block h-[clamp(185px,21vw,280px)] w-full border-0"
          style={{ pointerEvents: run ? "auto" : "none" }}
          sandbox="allow-scripts"
          srcDoc={html}
        />
      </div>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center bg-[#151620] px-3 py-0.5">
        <span className="pl-1 font-mono text-xs text-[#b9b6ca]">0{index + 1} / 0{examples.length}</span>
        <div
          className="flex items-center"
          role="group"
          aria-label="Choose example"
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") choose(index - 1);
            if (event.key === "ArrowRight") choose(index + 1);
          }}
        >
          <button className={control} aria-label="Previous example" onClick={() => choose(index - 1)}>
            <ChevronLeft size={17} />
          </button>
          {examples.map((key, i) => (
            <button
              key={key}
              aria-label={showcase[key].name}
              aria-current={index === i ? "true" : undefined}
              onClick={() => choose(i)}
              className="group grid h-9 w-6 place-items-center"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#87869e] group-hover:bg-white group-aria-current:w-5 group-aria-current:bg-[#bcacff] motion-safe:transition-all" />
            </button>
          ))}
          <button className={control} aria-label="Next example" onClick={() => choose(index + 1)}>
            <ChevronRight size={17} />
          </button>
        </div>
        <button
          className={control + " justify-self-end"}
          aria-label={playing ? "Pause slideshow" : "Play slideshow"}
          onClick={() => setPlaying(!playing)}
        >
          {playing ? <Pause size={14} /> : <Play size={14} />}
        </button>
      </div>
      <div className="flex items-center gap-0.5 border-y border-white/10 px-2 font-mono text-[11px] sm:text-xs">
        {contentFiles.map((key) => (
          <button
            key={key}
            aria-pressed={file === key}
            onClick={() => {
              setPlaying(false);
              select(key);
            }}
            className="border-b-2 border-transparent px-1 py-3 text-[#a6a8bb] aria-pressed:border-[#baacf6] aria-pressed:text-white min-[360px]:px-1.5 sm:px-2"
          >
            {key}
          </button>
        ))}
        <button
          className="ml-auto flex items-center gap-1 rounded-md bg-[#b1f1cc] px-2 py-1.5 font-bold text-[#141519]"
          onClick={() => {
            setPlaying(false);
            goal("preview_run");
            setRun({ files, number: (run?.number ?? 0) + 1 });
          }}
        >
          <Play size={12} />
          Run
        </button>
      </div>
      <textarea
        key={id + file}
        aria-label={"Example " + file}
        spellCheck={false}
        wrap="off"
        className="block h-[128px] w-full resize-none bg-[#181923] px-5 py-4 font-mono text-[13px] leading-6 text-[#ddceff] outline-offset-[-3px]"
        value={files[file]}
        onFocus={() => setPlaying(false)}
        onChange={(event) => setEdits({ ...edits, [id]: { ...files, [file]: event.target.value } })}
      />
    </section>
  );
}
