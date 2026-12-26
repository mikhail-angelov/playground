"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, ChevronRight } from "lucide-react";
import { problems } from "./problems";
import { readAnswer } from "./progress";
import styles from "./practice.module.css";

export default function Course() {
  const [progress, setProgress] = useState<Record<string, string>>({});
  const [filter, setFilter] = useState("All");
  const [error, setError] = useState(false);
  useEffect(() => {
    function refresh() {
      const status: Record<string, string> = {};
      for (const p of problems) {
        try {
          const answer = readAnswer(p.slug);
          if (answer?.passed) status[p.slug] = "Solved";
          else if (answer?.stale) status[p.slug] = "Retest";
          else if (answer && answer.code !== p.starter) status[p.slug] = "In progress";
        } catch {
          setError(true);
        }
      }
      setProgress(status);
    }
    refresh();
    window.addEventListener("pageshow", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("pageshow", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  const solved = problems.filter((p) => progress[p.slug] === "Solved").length;
  const next =
    problems.find((p) => progress[p.slug] === "In progress" || progress[p.slug] === "Retest") ??
    problems.find((p) => !progress[p.slug]);
  return (
    <>
      <div className={styles.progress}>
        <div>
          <strong>
            {solved} / {problems.length} solved
          </strong>
          <progress aria-label="Course progress" value={solved} max={problems.length} />
        </div>
        {next ? (
          <Link prefetch={false} className={styles.primary} href={"/practice/" + next.slug}>
            {Object.keys(progress).length ? "Continue" : "Start practice"} <ArrowRight />
          </Link>
        ) : (
          <strong>Course complete!</strong>
        )}
      </div>
      {error && <p role="alert">Some progress could not be loaded from browser storage.</p>}
      <div className={styles.filters} role="group" aria-label="Filter by difficulty">
        {["All", "Easy", "Medium", "Hard"].map((level) => (
          <button key={level} aria-pressed={filter === level} onClick={() => setFilter(level)}>
            {level}
          </button>
        ))}
      </div>
      <ol className={styles.lessons}>
        {problems.map((p, index) =>
          filter !== "All" && p.difficulty !== filter ? null : (
            <li key={p.slug}>
              <Link href={"/practice/" + p.slug} prefetch={false}>
                <span className={styles.number} data-done={progress[p.slug] === "Solved"}>
                  {progress[p.slug] === "Solved" ? <Check /> : String(index + 1).padStart(2, "0")}
                </span>
                <span>
                  <strong>{p.title}</strong>
                  <small>
                    {p.topic} · {p.tests.length} tests
                  </small>
                </span>
                <small>{progress[p.slug]}</small>
                <span className={styles.difficulty} data-level={p.difficulty}>
                  {p.difficulty}
                </span>
                <ChevronRight />
              </Link>
            </li>
          ),
        )}
      </ol>
    </>
  );
}
