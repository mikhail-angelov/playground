import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { useUnsavedChanges } from "@/components/useUnsavedChanges";
import { goal } from "@/lib/analytics";
import { changeLevel, chooseCell, enterMode, gameStatus, newGame, type GameState, type Mode } from "./game";
import { encodeLevel, shortestRoute, worlds, type Level } from "./level";
import { openStudio, saveLevel, type Source } from "./levelDraft";

export function useGame(source: Source) {
  const [game, setGame] = useState(() => newGame(source.level, source.draft ? "edit" : "play"));
  const [draft, setDraft] = useState(source.draft);
  const [link, setLink] = useState("");
  const [warning, setWarning] = useState("");
  const [saving, setSaving] = useState(false);
  const [nativeShare, setNativeShare] = useState(false);
  const changedRules = useRef(false);
  const lastSave = useRef(Promise.resolve(source.draft));
  const pending = useRef(0);
  const { level, mode } = game;
  const world = worlds[level.world];
  const encoded = encodeLevel(level);
  const minimum = useMemo(() => shortestRoute(level.map), [level.map]);
  const playable = minimum !== null && minimum <= level.limit;
  const status = gameStatus(game);
  useUnsavedChanges(saving || !!warning);

  useEffect(() => {
    setNativeShare(typeof navigator.share === "function");
  }, []);

  useEffect(
    () => () => {
      pending.current++;
    },
    [],
  );

  function persist(next: Level) {
    const id = ++pending.current;
    setSaving(true);
    lastSave.current = lastSave.current.then(async (previous) => {
      try {
        const { updated, conflict } = await saveLevel(next, previous);
        if (id !== pending.current) return updated;
        if (conflict) toast.info("This level changed in another tab. Saved your work as a copy.");
        setDraft(updated);
        setWarning("");
        if (updated.projectId !== draft?.projectId) {
          window.history.replaceState(null, "", "/arcade#edit=" + updated.projectId);
        }
        return updated;
      } catch {
        if (id === pending.current) setWarning("Browser storage unavailable. Changes are only in this tab.");
        return previous;
      } finally {
        if (id === pending.current) setSaving(false);
      }
    });
  }

  function apply(next: GameState) {
    if (next.level !== level) {
      if (!changedRules.current && (next.level.map !== level.map || next.level.limit !== level.limit)) {
        goal("level_edit");
        changedRules.current = true;
      }
      persist(next.level);
      setLink("");
    } else if (next.path !== game.path && mode === "play") {
      if (status.moves === 0) goal(source.challenge ? "challenge_start" : "game_start");
      if (gameStatus(next).won) goal("game_win");
    }
    setGame(next);
  }

  function open(mode: Mode) {
    setGame(enterMode(game, mode));
    setLink("");
    if (mode === "test") goal("level_test");
  }

  async function share(useSystemMenu: boolean) {
    const url = location.origin + "/arcade#" + encoded;
    if (useSystemMenu) {
      try {
        await navigator.share({
          title: world.title,
          text: `Can you beat my maze in ${level.limit} moves?`,
          url,
        });
        goal("level_share");
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }
    setLink(url);
    try {
      await navigator.clipboard.writeText(url);
      goal("level_share");
      toast.success("Challenge link copied");
    } catch {
      toast.info("Select and copy the link below.");
    }
  }

  return {
    ...game,
    ...status,
    world,
    encoded,
    minimum,
    playable,
    editing: mode === "edit",
    draft,
    warning,
    link,
    nativeShare,
    saving,
    share,
    open,
    onCell: (cell: number) => apply(chooseCell(game, cell)),
    change: (level: Level) => apply(changeLevel(game, level)),
    undo: () => apply(changeLevel(game, game.history[game.history.length - 1], true)),
    studio: () => openStudio(level),
  };
}
