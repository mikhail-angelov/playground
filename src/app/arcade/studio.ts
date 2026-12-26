import type { Content } from "@/dto/project.dto";
import { boardCSS } from "./art";
import { endings, exit, size, start, worlds, type Level } from "./level";

export function studioFiles(level: Level): Content {
  const world = worlds[level.world];
  const rows = Array.from({ length: size }, (_, i) => level.map.slice(i * size, (i + 1) * size));
  return {
    "index.html": `<main>
  <h1>${world.title}</h1>
  <p>Collect all 3 ${world.items} and reach the ${world.home}.</p>
  <div class="trail"></div>
  <p role="status"></p>
  <button id="restart">Play again</button>
</main>`,
    "style.css": `body {
  margin: 0;
  background: #101117;
  color: #fafaff;
  font: 16px system-ui;
  text-align: center;
}
main { width: min(94vw, 480px); margin: 1rem auto; }
#restart {
  background: #cabbff;
  color: #101117;
  border: none;
  border-radius: 12px;
  padding: 12px 24px;
  cursor: pointer;
}
${boardCSS(level.world)}`,
    "script.js": `// X = wall, * = collectible, . = path
const map = [
${rows.map((row) => '  "' + row + '",').join("\n")}
].join("");
const size = ${size};
const exit = ${exit};
const limit = ${level.limit};
const board = document.querySelector(".trail");
const message = document.querySelector("[role=status]");
const total = map.split("*").length - 1;
let player, moves, collected, finished;

function reset() {
  player = ${start};
  moves = 0;
  collected = new Set();
  finished = false;
  draw();
}

function draw() {
  board.replaceChildren();
  [...map].forEach((tile, i) => {
    const button = document.createElement("button");
    const kind = i === player ? "hero" : i === exit ? "home"
      : tile === "X" ? "rock"
      : tile === "*" && !collected.has(i) ? "item" : "path";
    button.dataset.kind = kind;
    button.setAttribute("aria-label", kind + " " + (i + 1));
    button.onclick = () => move(i - player);
    board.append(button);
  });
  const won = player === exit && collected.size === total;
  finished = won || moves >= limit;
  message.textContent = won ? "${endings[level.ending]}"
    : finished ? "Out of moves. Try again!"
    : collected.size + " / " + total + " collected · " + (limit - moves) + " moves left";
}

function move(step) {
  const next = player + step;
  if (finished || !map[next] || map[next] === "X") return;
  if (Math.abs(step) !== size &&
      !(Math.abs(step) === 1 && Math.floor(next / size) === Math.floor(player / size))) return;
  player = next;
  moves++;
  if (map[next] === "*") collected.add(next);
  draw();
}

const keys = { ArrowUp: -size, ArrowDown: size, ArrowLeft: -1, ArrowRight: 1 };
addEventListener("keydown", (event) => {
  if (!keys[event.key]) return;
  event.preventDefault();
  move(keys[event.key]);
});

let touch;
board.ontouchstart = event => { touch = event.touches[0]; };
board.ontouchend = event => {
  const x = event.changedTouches[0].clientX - touch.clientX;
  const y = event.changedTouches[0].clientY - touch.clientY;
  if (Math.max(Math.abs(x), Math.abs(y)) < 20) return;
  event.preventDefault();
  move(Math.abs(x) > Math.abs(y) ? Math.sign(x) : size * Math.sign(y));
};
document.querySelector("#restart").onclick = reset;
reset();`,
  };
}
