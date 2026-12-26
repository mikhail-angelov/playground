export const size = 7;
export const start = 42;
export const exit = 6;
export const endings = ["You lit the way!", "Now beat my score!", "Your turn to build!"];
export const worlds = {
  garden: { name: "Garden", title: "Firefly Trail", item: "firefly", items: "fireflies", home: "lantern" },
  space: { name: "Space", title: "Stardust Run", item: "star", items: "stars", home: "planet" },
  reef: { name: "Reef", title: "Pearl Dive", item: "pearl", items: "pearls", home: "shell" },
};

export type World = keyof typeof worlds;
export type Level = { world: World; limit: number; ending: number; map: string };

export const initial: Level = {
  world: "garden",
  limit: 18,
  ending: 0,
  map: ["...X...", "X..X.*.", "..*XX.X", ".X.....", "...X*..", "X.X.XX.", "..X...."].join(""),
};

export function neighbour(cell: number, step: number) {
  const next = cell + step;
  if (next < 0 || next >= size * size) return false;
  return (
    Math.abs(step) === size || (Math.abs(step) === 1 && Math.floor(next / size) === Math.floor(cell / size))
  );
}

// Visiting the same square with a different set of collectibles opens a different route.
export function shortestRoute(map: string): number | null {
  const bits = new Map<number, number>();
  for (let i = 0; i < map.length; i++) {
    if (map[i] === "*") bits.set(i, 1 << bits.size);
  }
  const queue = [{ cell: start, mask: 0, distance: 0 }];
  const seen = new Set([start]);
  for (let i = 0; i < queue.length; i++) {
    const { cell, mask, distance } = queue[i];
    if (cell === exit && mask === 7) return distance;
    for (const step of [-size, size, -1, 1]) {
      const next = cell + step;
      if (!neighbour(cell, step) || map[next] === "X") continue;
      const collected = mask | (bits.get(next) ?? 0);
      const key = collected * map.length + next;
      if (seen.has(key)) continue;
      seen.add(key);
      queue.push({ cell: next, mask: collected, distance: distance + 1 });
    }
  }
  return null;
}

export function encodeLevel(level: Level) {
  return [level.world, level.limit, level.ending, level.map].join("-");
}

export function decodeLevel(value: string): Level | null {
  const match = /^(garden|space|reef)-([1-9]\d{0,2})-([012])-([.X*]{49})$/.exec(value);
  if (!match) return null;
  const [, world, limit, ending, map] = match;
  if (map[start] !== "." || map[exit] !== "." || map.split("*").length !== 4) return null;
  return { world: world as World, limit: Number(limit), ending: Number(ending), map };
}
