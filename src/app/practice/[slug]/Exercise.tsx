"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, Lightbulb, Play, RotateCcw, Square } from "lucide-react";
import Brand from "@/components/Brand";
import Editor from "@/components/MonacoEditor";
import { problems } from "../problems";
import { useExerciseRun } from "../useExerciseRun";
import { useAnswer } from "../useAnswer";
import Report from "./Report";
import styles from "../practice.module.css";

export default function Exercise({ index }: { index: number }) {
  const problem = problems[index];
  const next = problems[index + 1];
  const { results, profile, running, error, run: start, stop, reset } = useExerciseRun(problem);
  const { code, ready, passed, storage, stale, edit, grade } = useAnswer(
    problem.slug,
    problem.starter,
    reset,
  );
  const [plain, setPlain] = useState(false);
  const output = useRef<HTMLDivElement>(null);
  const score = results.filter((r) => r.ok).length;
  const canRun = ready && storage !== "conflict" && storage !== "saving";
  const run = () => {
    if (canRun) start(code, grade);
  };

  useEffect(() => {
    if (results.length && output.current) output.current.scrollTop = 0;
  }, [results]);

  function download() {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([code], { type: "text/javascript" }));
    link.download = problem.slug + ".js";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  return (
    <div
      className={styles.page}
      onKeyDown={(event) => {
        if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
          event.preventDefault();
          run();
        }
      }}
    >
      <header className={styles.nav}>
        <Brand />
        <Link prefetch={false} href="/practice">
          <ChevronLeft /> All problems
        </Link>
        <span className="ml-auto">
          {index + 1} / {problems.length}
        </span>
        {next && (
          <Link prefetch={false} href={"/practice/" + next.slug} className={styles.next}>
            Next <ArrowRight />
          </Link>
        )}
      </header>
      <main className={styles.workspace}>
        <aside className={styles.description}>
          <div className={styles.tags}>
            <span className={styles.difficulty} data-level={problem.difficulty}>
              {problem.difficulty}
            </span>
            <span>{problem.topic}</span>
            {passed && <span className={styles.green}>✓ Solved</span>}
          </div>
          <h1>{problem.title}</h1>
          <p>{problem.prompt}</p>
          <a className="mt-4 inline-block text-[#cabbff] underline min-[761px]:hidden" href="#solution">
            Jump to editor ↓
          </a>
          <code className={styles.signature}>
            {problem.entry === "HashMap" ? "class HashMap" : problem.starter.split(" {")[0]}
          </code>
          {problem.tests.slice(0, 2).map((test, i) => (
            <div className={styles.example} key={i}>
              <h2>Example {i + 1}</h2>
              <dl>
                <dt>Input</dt>
                <dd>{test.args.map((arg) => JSON.stringify(arg)).join(", ")}</dd>
                <dt>Output</dt>
                <dd>{JSON.stringify(test.expected)}</dd>
              </dl>
            </div>
          ))}
          <h2>Constraints</h2>
          <p>{problem.constraints}</p>
          <details className={styles.hint}>
            <summary>
              <Lightbulb /> Show a hint
            </summary>
            <p>{problem.hint}</p>
          </details>
          <div className={styles.target}>
            <h2>Target complexity</h2>
            <p>
              Time <strong>{problem.time}</strong>
            </p>
            <p>
              Extra space <strong>{problem.space}</strong>
            </p>
            {passed && <p>{problem.analysis}</p>}
          </div>
          {problem.slug === "maze-path" && (
            <Link prefetch={false} href="/arcade" className={styles.next}>
              Try a playable maze <ArrowRight />
            </Link>
          )}
        </aside>
        <section id="solution" className={styles.lab} aria-label="Solution">
          <div className={styles.toolbar}>
            <span className={styles.js}>JS</span>
            <span>solution.js</span>
            <button type="button" className="ml-auto" onClick={() => setPlain(!plain)}>
              {plain ? "Monaco" : "Plain text"}
            </button>
            <button
              title="Reset starter code"
              aria-label="Reset starter code"
              disabled={code === problem.starter}
              onClick={() => {
                if (confirm("Replace this answer with the starter code?")) edit(problem.starter);
              }}
            >
              <RotateCcw />
            </button>
          </div>
          <div className={styles.editor}>
            {ready &&
              (plain ? (
                <textarea
                  aria-label="JavaScript solution"
                  spellCheck={false}
                  value={code}
                  onChange={(event) => edit(event.target.value)}
                />
              ) : (
                <Editor
                  height="100%"
                  defaultLanguage="javascript"
                  theme="practice-dark"
                  beforeMount={(monaco) =>
                    monaco.editor.defineTheme("practice-dark", {
                      base: "vs-dark",
                      inherit: true,
                      rules: [{ token: "comment", foreground: "91BE85" }],
                      colors: {},
                    })
                  }
                  path={"file:///practice/" + problem.slug + ".js"}
                  value={code}
                  onChange={(value) => {
                    if (value !== undefined) edit(value);
                  }}
                  options={{
                    ariaLabel: "JavaScript solution",
                    automaticLayout: true,
                    minimap: { enabled: false },
                    fontSize: 14,
                    tabSize: 2,
                    scrollBeyondLastLine: false,
                    wordWrap: "on",
                    padding: { top: 14 },
                    lineNumbersMinChars: 3,
                  }}
                />
              ))}
          </div>
          <div className={styles.run}>
            {storage === "saving" ? (
              <span>Saving…</span>
            ) : storage === "saved" ? (
              <span>{stale ? "Tests updated. Run again to confirm your solution." : "Saved locally"}</span>
            ) : (
              <span role="alert">
                {storage === "conflict"
                  ? "Changed in another tab. Download your code, then reload for the saved version."
                  : "Could not save your work."}{" "}
                <button className="underline" onClick={download}>
                  Download code
                </button>
              </span>
            )}
            <kbd>Ctrl / ⌘ + Enter</kbd>
            <button disabled={!canRun} className={styles.primary} onClick={running ? stop : run}>
              {running ? (
                <>
                  <Square /> Stop
                </>
              ) : (
                <>
                  <Play /> Run all tests
                </>
              )}
            </button>
          </div>
          <div className={styles.summary} role="status">
            {results.length ? (
              <strong className={passed ? styles.green : styles.red}>
                {score}/{results.length} passed
              </strong>
            ) : (
              <strong>{running ? "Running tests…" : problem.tests.length + " test cases"}</strong>
            )}
            {running && passed && results.length > 0 && <span>Profiling…</span>}
            {passed && (
              <Link
                prefetch={false}
                className={styles.next}
                href={next ? "/practice/" + next.slug : "/practice"}
              >
                {next ? "Next problem" : "View progress"} <ArrowRight />
              </Link>
            )}
          </div>
          <div className={styles.results} ref={output}>
            {error && <p role="alert">{error}</p>}
            <Report problem={problem} results={results} profile={profile} />
          </div>
        </section>
      </main>
    </div>
  );
}
