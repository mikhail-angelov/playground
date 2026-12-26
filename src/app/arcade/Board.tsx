import { useEffect, useMemo, useRef, type Touch } from "react";
import { boardCSS } from "./art";
import { exit, neighbour, size, worlds, type Level } from "./level";

const arrows: Record<string, number> = { ArrowUp: -size, ArrowDown: size, ArrowLeft: -1, ArrowRight: 1 };

interface Props {
  level: Level;
  path: number[];
  editing: boolean;
  selected: number | null;
  onCell: (cell: number) => void;
}

export default function Board({ level, path, editing, selected, onCell }: Props) {
  const touch = useRef<Touch | null>(null);
  const css = useMemo(() => boardCSS(level.world), [level.world]);
  const world = worlds[level.world];
  const player = path[path.length - 1];

  useEffect(() => {
    if (editing) return;
    function keyboard(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || !arrows[event.key]) return;
      if (event.target instanceof HTMLInputElement) return;
      event.preventDefault();
      onCell(player + arrows[event.key]);
    }
    window.addEventListener("keydown", keyboard);
    return () => window.removeEventListener("keydown", keyboard);
  }, [editing, onCell, player]);

  return (
    <div
      className="trail"
      role="group"
      aria-label={editing ? "Level editor" : "Game board"}
      onTouchStart={(event) => {
        touch.current = !editing && event.touches.length === 1 ? event.touches[0] : null;
      }}
      onTouchEnd={(event) => {
        if (!touch.current) return;
        const x = event.changedTouches[0].clientX - touch.current.clientX;
        const y = event.changedTouches[0].clientY - touch.current.clientY;
        touch.current = null;
        if (Math.max(Math.abs(x), Math.abs(y)) < 20) return;
        event.preventDefault();
        onCell(player + (Math.abs(x) > Math.abs(y) ? Math.sign(x) : size * Math.sign(y)));
      }}
    >
      <style>{css}</style>
      {[...level.map].map((tile, cell) => {
        const kind =
          player === cell
            ? "hero"
            : cell === exit
              ? "home"
              : tile === "X"
                ? "rock"
                : tile === "*" && !path.includes(cell)
                  ? "item"
                  : "path";
        const label = { hero: "Player", home: world.home, rock: "Wall", item: world.item, path: "Path" }[
          kind
        ];
        const near = !editing && tile !== "X" && neighbour(player, cell - player);
        return (
          <button
            key={cell}
            data-kind={kind}
            data-near={near}
            data-path={path.includes(cell)}
            tabIndex={editing || near ? 0 : -1}
            aria-label={`${label}, row ${Math.floor(cell / size) + 1}, column ${(cell % size) + 1}`}
            aria-pressed={editing && kind === "item" ? selected === cell : undefined}
            onClick={() => onCell(cell)}
          />
        );
      })}
    </div>
  );
}
