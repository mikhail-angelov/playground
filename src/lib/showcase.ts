import type { Content } from "@/dto/project.dto";

const waves: Content = {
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
    for (let x = 0; x <= w; x += 2) {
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

const sunset: Content = {
  "index.html": '<canvas aria-label="Coral sunset over layered violet mountains"></canvas>',
  "style.css": "body { margin: 0; background: #422672; }\ncanvas { display: block; }",
  "script.js": `const sun = '#fff1aa';
const peaks = ['#b65587', '#783d79', '#422764', '#221839'];
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');

function paint() {
  const w = canvas.width = innerWidth * 2;
  const h = canvas.height = innerHeight * 2;
  canvas.style.width = innerWidth + 'px';
  canvas.style.height = innerHeight + 'px';

  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#48277e');
  sky.addColorStop(0.39, '#fa7184');
  sky.addColorStop(0.62, '#ffb36b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = sun;
  for (let i = 1; i < 80; i++) {
    ctx.fillRect(i * 173 % w, i * i * 41 % (h * 0.35), 2, 2);
  }
  ctx.beginPath();
  ctx.arc(w * 0.62, h * 0.45, h * 0.22, 0, Math.PI * 2);
  ctx.fill();

  peaks.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 2) {
      const t = x / w * 9 + i * 4;
      const ridge = Math.sin(t) + 0.4 * Math.cos(3 * t)
        + 0.2 * Math.sin(7 * t) + 0.07 * Math.cos(18 * t);
      ctx.lineTo(x, h * (0.54 + i * 0.1 + 0.09 * ridge));
    }
    ctx.lineTo(w, h);
    ctx.fill();
  });
}
paint();
window.onresize = paint;`,
};

const orbit: Content = {
  "index.html": '<div class="orbit" aria-label="A spinning halo of luminous petals"></div>',
  "style.css": `body {
  margin: 0;
  display: grid;
  place-items: center;
  height: 100vh;
  background: radial-gradient(ellipse, #293270, #100e2c 68%);
}
.orbit {
  position: relative;
  width: 82vmin;
  aspect-ratio: 1;
}
.orbit i {
  position: absolute;
  inset: 0 29%;
  border: 0.8vmin solid;
  border-radius: 50%;
  mix-blend-mode: screen;
}
@media (prefers-reduced-motion: no-preference) {
  .orbit { animation: turn 28s linear infinite; }
}
@keyframes turn { to { transform: rotate(360deg); } }`,
  "script.js": `const petals = 28;
const twist = 180 / petals;
const orbit = document.querySelector('.orbit');

for (let i = 0; i < petals; i++) {
  const ring = document.createElement('i');
  ring.style.transform = 'rotate(' + i * twist + 'deg)';
  ring.style.color = 'hsl(' + (165 + i * 6) + ' 95% 64%)';
  orbit.append(ring);
}`,
};

const mosaic: Content = {
  "index.html": '<div class="tiles" aria-label="A patchwork of geometric tiles"></div>',
  "style.css": `body { margin: 0; background: #1a1933; }
.tiles {
  display: grid;
  grid-template-columns: repeat(10, 1fr);
  height: 100vh;
  overflow: hidden;
  align-content: center;
}
.tiles i {
  aspect-ratio: 1;
  background: currentColor;
  border-radius: 100% 0 0;
}
.tiles i:nth-child(5n) { border-radius: 50%; }
.tiles i:nth-child(7n) { border-radius: 50% 0; }`,
  "script.js": `const palette = ['#ff784e', '#ffe4ad', '#8480ff', '#65e6bc'];
const tiles = document.querySelector('.tiles');

function pattern() {
  const rows = Math.ceil(10 * innerHeight / Math.max(1, innerWidth));
  tiles.replaceChildren();
  for (let i = 0; i < rows * 10; i++) {
    const tile = document.createElement('i');
    tile.style.color = palette[(i * 3 + Math.floor(i / 10)) % 4];
    tile.style.transform = 'rotate(' + (i * i + i * 3) * 90 + 'deg)';
    tiles.append(tile);
  }
}
pattern();
window.onresize = pattern;`,
};

export const showcase = {
  waves: { name: "Wave studies", fileContents: waves },
  sunset: { name: "Sunset ridges", fileContents: sunset },
  orbit: { name: "Neon orbit", fileContents: orbit },
  mosaic: { name: "Bauhaus tiles", fileContents: mosaic },
};
