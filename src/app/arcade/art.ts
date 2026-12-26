import { size, type World } from "./level";

const eyes = '<path stroke="#102237" stroke-width="3" stroke-linecap="round" d="M26 31v4m12-4v4"/>';
const shine = '<path stroke="white" stroke-width="3" stroke-linecap="round" fill="none" d="M22 30q1-6 7-8"/>';
const art = {
  garden: {
    rock: `<path fill="#102532" d="M27 29h10v30H27z"/>
      <path fill="#146050" d="M32 6 13 32h6L7 48q25 12 50 0L45 32h6z"/>
      <path fill="#25816a" d="M32 6 12 31l9 1-7 10 18-5 18 5-7-10 9-1z"/>
      <path fill="#4ba17a" d="M32 6 18 26l14-5 14 5z"/>
      <path fill="#163d45" d="m32 21 20 10-9 1 14 16-25-10z" opacity=".55"/>`,
    item: `<g fill="#eaffce"><ellipse cx="20" cy="24" rx="8" ry="14" transform="rotate(-45 20 24)"/>
      <ellipse cx="44" cy="24" rx="8" ry="14" transform="rotate(45 44 24)"/></g>
      <ellipse cx="32" cy="35" rx="12" ry="16" fill="#ffb940"/><circle cx="32" cy="39" r="11" fill="#fff671"/>
      <circle cx="29" cy="36" r="4" fill="white"/>`,
    hero: `<path fill="#91f3ae" d="M32 19Q14 19 10 7q16-2 22 12Q37 3 55 5 50 20 32 19"/>
      <path fill="#c6ff8c" d="M32 12C14 12 9 29 9 41l-4 9 13-1 1 10 10-4h6l10 4 1-10 13 1-4-9c0-12-5-29-23-29"/>
      <rect x="14" y="23" width="36" height="22" rx="11" fill="#fffde5"/>${eyes}
      <path stroke="#ff8c5c" stroke-width="5" stroke-linecap="round" d="M16 45q16 6 32 0m-8 2 10 8"/>`,
    home: `<circle cx="32" cy="13" r="8" fill="none" stroke="#ffd086" stroke-width="4"/>
      <rect x="15" y="21" width="34" height="31" rx="6" fill="#ffd357" stroke="#ad6045" stroke-width="4"/>
      <path fill="#ff9356" d="m10 24 11-12h22l11 12zM12 49h40l3 8H9z"/>
      <path fill="#fffbd2" d="M32 27q19 15 0 20-16-3 0-20"/>`,
  },
  space: {
    rock: `<path fill="#615b9f" d="m6 29 8-15 24-7 15 10 5 21-14 17-22 1L7 45z"/>
      <path fill="#a49ae5" d="m6 29 8-15 24-7 15 10-19-3-18 10-7 21z"/>
      <g fill="#383365"><circle cx="26" cy="31" r="8"/><circle cx="41" cy="43" r="5"/><circle cx="42" cy="22" r="4"/></g>`,
    item: '<path fill="#ffe59f" stroke="#fff9ee" stroke-width="3" d="m32 5 8 17 19 3-14 13 4 18-17-9-17 9 4-18L5 25l19-3z"/>',
    hero: `<path stroke="#fdd182" stroke-width="4" d="M32 5v10"/><circle cx="32" cy="5" r="4" fill="#ff9898"/>
      <rect x="12" y="13" width="40" height="46" rx="16" fill="#dbe9ff"/>
      <rect x="6" y="10" width="52" height="37" rx="17" fill="#ffffff"/>
      <rect x="12" y="16" width="40" height="26" rx="13" fill="#544985"/>${shine}
      <path fill="#9c8bf6" d="M24 50h16v6H24z"/>`,
    home: `<circle cx="32" cy="32" r="21" fill="#ff8d8a"/><path fill="#ffbc9b" d="M12 28Q24 1 48 18z"/>
      <ellipse cx="32" cy="32" rx="31" ry="8" transform="rotate(-25 32 32)" fill="none" stroke="#ffe8b1" stroke-width="5"/>`,
  },
  reef: {
    rock: `<path stroke="#da6a83" stroke-width="7" stroke-linecap="round" fill="none" d="M31 55V10m0 34Q8 44 9 24m21 4Q18 28 20 14m11 21q17 0 16-20m-10 31q17 0 18-15"/>
      <path stroke="#ffbb91" stroke-width="6" stroke-linecap="round" d="M9 24v-2m11-8v-2m11-2V8m16 7v-2m8 18v-2"/>
      <ellipse cx="31" cy="54" rx="23" ry="6" fill="#324c70"/>`,
    item: `<circle cx="32" cy="32" r="18" fill="#dabfff"/><circle cx="30" cy="29" r="15" fill="#fff1ed"/>${shine}`,
    hero: `<path fill="#ffaf58" d="m6 17 16 11v9L6 49zM22 26 26 8l17 12-4 27-16 9z"/>
      <ellipse cx="36" cy="33" rx="24" ry="17" fill="#ff955c"/>
      <path fill="none" stroke="#fff7dc" stroke-width="7" d="M35 17q-7 15 0 32"/>
      <circle cx="47" cy="31" r="4" fill="#142947"/>`,
    home: `<path fill="#f3a5cc" stroke="#ffe1df" stroke-width="3" d="M21 52 6 32q-6-10 5-10-1-12 11-9 10-13 20 0 12-3 11 9 11 0 5 10L43 52z"/>
      <path stroke="#ffebe4" stroke-width="3" d="m11 22 15 25m-4-34 7 34m3-40v40m10-34-7 34m18-25L38 47"/>
      <path fill="#ffc48b" d="M19 48h26l2 8H17z"/>`,
  },
};

const colors = {
  garden: ["#102b30", "#214549", "#bfff90", "#ffe674"],
  space: ["#1a173b", "#363462", "#c5afff", "#ffba88"],
  reef: ["#092b49", "#175572", "#7bf4e5", "#ffbfdd"],
};

function image(paths: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${paths}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

// The visual builder and the editable Studio copy share the same board artwork.
export function boardCSS(world: World) {
  const [base, tile, mint, glow] = colors[world];
  const icons = art[world];
  return `
.trail {
  --tile: ${tile};
  --mint: ${mint};
  --glow: ${glow};
  display: grid;
  grid-template-columns: repeat(${size}, 1fr);
  aspect-ratio: 1;
  gap: 1%;
  padding: 2%;
  box-sizing: border-box;
  background: ${base};
  border-radius: 5%;
  box-shadow: inset 0 0 0 1px #ffffff26, 0 8px 0 #070e20a1, 0 20px 48px #02081960;
  touch-action: none;
  user-select: none;
  container-type: inline-size;
}
.trail button {
  position: relative;
  padding: 0;
  border: none;
  border-radius: 22%;
  background: linear-gradient(145deg, #ffffff08, transparent), var(--tile);
  box-shadow: inset 0 1px 0 #ffffff12, inset 0 -3px 0 #0002;
  cursor: pointer;
}
.trail button:nth-child(even) { background-color: color-mix(in srgb, var(--tile), black 8%); }
.trail button::after {
  content: "";
  position: absolute;
  inset: 3%;
  background: radial-gradient(circle, #ffffff25 5%, transparent 6%);
  background-size: contain;
  pointer-events: none;
}
.trail button[data-kind=rock] { background: #04132350; box-shadow: inset 0 3px 0 #0003; }
.trail button[data-kind=rock]::after { background-image: ${image(icons.rock)}; }
.trail button[data-kind=item]::after {
  background-image: ${image(icons.item)};
  filter: drop-shadow(0 0 6px var(--glow));
}
.trail button[data-kind=home]::after {
  background-image: ${image(icons.home)};
  filter: drop-shadow(0 0 5px var(--glow));
}
.trail button[data-kind=hero]::after {
  background-image: ${image(icons.hero)};
  filter: drop-shadow(0 3px 2px #060e2066);
}
.trail button[data-near=true] { box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--mint), transparent 50%); }
.trail button[data-path=true] { background-color: color-mix(in srgb, var(--tile), var(--mint) 20%); }
.trail button[aria-pressed=true], .trail button:focus-visible { outline: 3px solid var(--mint); z-index: 1; }
@media (hover: hover) {
  .trail button:hover { outline: 2px solid #fff9; }
}
@media (prefers-reduced-motion: no-preference) {
  .trail button[data-kind=item]::after { animation: flicker 2.4s ease-in-out infinite alternate; }
  .trail button:nth-child(odd)::after { animation-delay: -1s; }
  .trail button[data-kind=hero]::after { animation: land .16s ease-out; }
  @keyframes flicker { to { transform: translateY(-6%) scale(.91); opacity: .8; } }
  @keyframes land { from { transform: scale(.8); } }
}`;
}
