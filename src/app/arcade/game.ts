import { encodeLevel, exit, neighbour, start, worlds, type Level } from "./level";

export type Mode = "play" | "edit" | "test";
export type GameState = {
  level: Level;
  mode: Mode;
  history: Level[];
  path: number[];
  selected: number | null;
  tested: string;
  hint: string;
};

export function newGame(level: Level, mode: Mode): GameState {
  return { level, mode, path: [start], history: [], selected: null, tested: "", hint: "" };
}

export function gameStatus({ level, path }: GameState) {
  const player = path[path.length - 1];
  const collected = new Set(path.filter((cell) => level.map[cell] === "*")).size;
  const moves = path.length - 1;
  const won = player === exit && collected === 3;
  return { player, collected, moves, won, lost: !won && moves === level.limit };
}

export function enterMode(game: GameState, mode: Mode): GameState {
  return { ...game, mode, path: [start], selected: null, hint: "" };
}

export function changeLevel(game: GameState, level: Level, undo = false): GameState {
  if (encodeLevel(level) === encodeLevel(game.level)) return game;
  const history = undo ? game.history.slice(0, -1) : [...game.history.slice(-49), game.level];
  return { ...game, level, history, selected: null, hint: "", path: [start] };
}

function editCell(game: GameState, cell: number): GameState {
  const { level, selected } = game;
  if (cell === start || cell === exit) return { ...game, hint: "Start and finish stay in place." };
  const map = [...level.map];
  if (map[cell] === "*") return { ...game, selected: selected === cell ? null : cell, hint: "" };
  if (selected !== null) {
    if (map[cell] === "X")
      return { ...game, hint: "Pick an empty tile for the " + worlds[level.world].item + "." };
    map[selected] = ".";
    map[cell] = "*";
  } else {
    map[cell] = map[cell] === "X" ? "." : "X";
  }
  return changeLevel(game, { ...level, map: map.join("") });
}

export function chooseCell(game: GameState, cell: number): GameState {
  if (game.mode === "edit") return editCell(game, cell);
  const { player, won, lost, collected } = gameStatus(game);
  if (won || lost) return game;
  if (!neighbour(player, cell - player) || game.level.map[cell] === "X") {
    return { ...game, hint: "Move one tile at a time. Follow the outlined path." };
  }
  const home = cell === exit;
  return {
    ...game,
    path: [...game.path, cell],
    hint: home && collected < 3 ? "Collect all three " + worlds[game.level.world].items + " first." : "",
    tested: home && collected === 3 ? encodeLevel(game.level) : game.tested,
  };
}
