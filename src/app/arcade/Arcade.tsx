"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  CodeXml,
  Copy,
  Pencil,
  Play,
  RotateCcw,
  Share2,
  Sparkles,
  Undo2,
} from "lucide-react";
import LocalDrafts from "@/components/LocalDrafts";
import Brand from "@/components/Brand";
import Board from "./Board";
import { encodeLevel, endings, initial, worlds, type World } from "./level";
import { openLevel, type Source } from "./levelDraft";
import { useGame } from "./useGame";
import styles from "./arcade.module.css";

export default function Arcade() {
  const [source, setSource] = useState<Source>({ level: initial });
  useEffect(() => {
    const load = () => setSource(openLevel(location.hash));
    load();
    window.addEventListener("hashchange", load);
    return () => window.removeEventListener("hashchange", load);
  }, []);
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Brand />
        <span>Arcade</span>
        <Link prefetch={false} href="/my">
          My projects
        </Link>
      </header>
      {source.error ? (
        <main className={styles.error}>
          <h1>Can’t open this level</h1>
          <p>{source.error}</p>
          <a className={styles.primary} href="/arcade">
            Play Firefly Trail
          </a>
        </main>
      ) : (
        <Game
          key={source.draft?.projectId ?? (source.challenge ? encodeLevel(source.level) : "starter")}
          source={source}
        />
      )}
    </div>
  );
}

function Game({ source }: { source: Source }) {
  const {
    level,
    mode,
    path,
    history,
    selected,
    tested,
    hint,
    world,
    encoded,
    minimum,
    playable,
    editing,
    collected,
    moves,
    won,
    lost,
    draft,
    warning,
    link,
    nativeShare,
    saving,
    share,
    open,
    onCell,
    change,
    undo,
    studio,
  } = useGame(source);

  const shareButton = (
    <div className="flex gap-2">
      <button className={styles.primary + " flex-1"} onClick={() => share(false)}>
        <Copy /> Copy challenge link
      </button>
      {nativeShare && (
        <button
          className={styles.secondary}
          aria-label="Share challenge"
          title="Share challenge"
          onClick={() => share(true)}
        >
          <Share2 />
        </button>
      )}
    </div>
  );

  return (
    <main className={styles.game} data-world={level.world}>
      <div className={styles.intro}>
        <p className={styles.eyebrow}>
          <Sparkles />{" "}
          {editing
            ? "Level builder"
            : mode === "test"
              ? "Test run"
              : source.challenge
                ? "Friend challenge"
                : "Maze challenge"}
        </p>
        <h1>{world.title}</h1>
        <p>
          {editing
            ? "Tap a tile to add or clear a wall. Tap a " + world.item + ", then an empty tile to move it."
            : `Collect all 3 ${world.items} and reach the ${world.home} in ${level.limit} moves.`}
        </p>
      </div>
      <section className={styles.scene} aria-label="Maze">
        <div className={styles.hud}>
          {editing ? (
            <>
              <span>{minimum === null ? "No route" : "Shortest path · " + minimum}</span>
              <button onClick={undo} disabled={!history.length}>
                <Undo2 /> Undo
              </button>
            </>
          ) : (
            <>
              <span className={styles.lights} aria-label={collected + " of 3 collected"}>
                {[0, 1, 2].map((n) => (
                  <i key={n} data-lit={collected > n} />
                ))}
                {collected}/3
              </span>
              <span role="status">{level.limit - moves} moves left</span>
              <button aria-label="Restart level" title="Restart" onClick={() => open(mode)}>
                <RotateCcw />
              </button>
            </>
          )}
        </div>
        <Board level={level} path={path} editing={editing} selected={selected} onCell={onCell} />
        <p className={styles.hint} role="status">
          {won
            ? endings[level.ending]
            : lost
              ? "Out of moves. Try a shorter route."
              : hint ||
                (editing
                  ? selected !== null
                    ? "Choose an empty tile"
                    : saving
                      ? "Saving…"
                      : warning
                        ? "Not saved"
                        : draft
                          ? "Saved in My projects"
                          : "Saves on your first edit"
                  : "Tap a nearby tile, swipe or use arrow keys")}
        </p>
      </section>
      <section className={styles.controls} aria-label={editing ? "Level settings" : "Game actions"}>
        {warning && <p role="alert">{warning}</p>}
        {editing ? (
          <>
            <fieldset>
              <legend>World</legend>
              <div className={styles.themes}>
                {(Object.keys(worlds) as World[]).map((key) => (
                  <button
                    key={key}
                    data-world={key}
                    aria-pressed={key === level.world}
                    onClick={() => change({ ...level, world: key })}
                  >
                    <i /> {worlds[key].name}
                  </button>
                ))}
              </div>
            </fieldset>
            <div className={styles.limit}>
              <span>Move limit</span>
              <button
                aria-label="Fewer moves"
                disabled={level.limit <= 1}
                onClick={() => change({ ...level, limit: level.limit - 1 })}
              >
                −
              </button>
              <strong>{level.limit}</strong>
              <button
                aria-label="More moves"
                disabled={level.limit >= 999}
                onClick={() => change({ ...level, limit: level.limit + 1 })}
              >
                +
              </button>
            </div>
            <label>
              Victory message
              <select
                value={level.ending}
                onChange={(event) => change({ ...level, ending: Number(event.target.value) })}
              >
                {endings.map((line, i) => (
                  <option key={line} value={i}>
                    {line}
                  </option>
                ))}
              </select>
            </label>
            {!playable && (
              <p role="alert">
                {minimum === null ? (
                  "A wall blocks the route. Clear a path to all three " +
                  world.items +
                  " and the " +
                  world.home +
                  "."
                ) : (
                  <>
                    This route needs {minimum} moves.{" "}
                    <button className={styles.text} onClick={() => change({ ...level, limit: minimum })}>
                      Set to {minimum}
                    </button>
                  </>
                )}
              </p>
            )}
            {tested === encoded && shareButton}
            <button
              disabled={!playable}
              className={tested === encoded ? styles.secondary : styles.primary}
              onClick={() => open("test")}
            >
              <Play /> Test level
            </button>
            {tested !== encoded && playable && <p>Beat your level to share it with a friend.</p>}
          </>
        ) : (
          <>
            {(won || lost) && (
              <div className={styles.outcome} role="status">
                <strong>{won ? "Level complete!" : "So close!"}</strong>
                <span>
                  {won
                    ? `${moves} moves · ${moves === minimum ? "Perfect route" : "Best possible " + minimum}`
                    : `${collected} of 3 ${world.items} collected`}
                </span>
              </div>
            )}
            {mode === "play" && !lost && (
              <button className={styles.primary} onClick={() => open("edit")}>
                <Pencil /> Make your own level
              </button>
            )}
            {won && shareButton}
            {(won || lost) && (
              <button className={lost ? styles.primary : styles.secondary} onClick={() => open(mode)}>
                <RotateCcw /> Play again
              </button>
            )}
            {mode === "test" && (
              <button className={styles.secondary} onClick={() => open("edit")}>
                <ArrowLeft /> Back to builder
              </button>
            )}
            {lost && mode === "play" && (
              <button className={styles.secondary} onClick={() => open("edit")}>
                <Pencil /> Make your own level
              </button>
            )}
            {!won && !lost && mode === "play" && (
              <p>Build a maze and send it to a friend. No account needed.</p>
            )}
          </>
        )}
        {link && (
          <input
            readOnly
            aria-label="Challenge link"
            value={link}
            onFocus={(event) => event.target.select()}
          />
        )}
        {mode === "play" && !source.challenge && <LocalDrafts latest="levels" />}
        <button className={styles.studio} onClick={studio} disabled={!playable}>
          <CodeXml /> Open a copy in Studio <ArrowUpRight />
        </button>
      </section>
    </main>
  );
}
