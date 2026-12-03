// Generates 6 matching face illustrations for the cube (site violet accent #8b5cf6).
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const out = process.argv[2] || "public/images/cube";
mkdirSync(out, { recursive: true });

const C = {
  bg0: "#000000",
  bg1: "#070410",
  bg2: "#140A28",
  line: "#2E1A4A",
  acc: "#8B5CF6",
  acc2: "#A78BFA",
  hi: "#DDD6FE",
};

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function texture(seed) {
  const r = rng(seed);
  let s = "";
  // faint cipher characters
  const HEX = "0123456789ABCDEF";
  for (let y = 40; y < 1024; y += 46)
    for (let x = 24; x < 1024; x += 58) {
      if (r() < 0.55) continue;
      const d = Math.hypot(x - 512, y - 512);
      const op = d < 300 ? 0.03 : 0.075;
      s += `<text x="${x}" y="${y}" fill="${C.acc}" fill-opacity="${op}" font-family="Consolas, monospace" font-size="17">${HEX[(r() * 16) | 0]}${HEX[(r() * 16) | 0]}</text>`;
    }
  // circuit traces from the edges
  for (let i = 0; i < 22; i++) {
    const side = (r() * 4) | 0;
    let x, y, dx, dy;
    const t = 60 + r() * 904;
    if (side === 0) { x = t; y = 0; dx = 0; dy = 1; }
    else if (side === 1) { x = 1024; y = t; dx = -1; dy = 0; }
    else if (side === 2) { x = t; y = 1024; dx = 0; dy = -1; }
    else { x = 0; y = t; dx = 1; dy = 0; }
    let pts = [[x, y]];
    const len1 = 60 + r() * 120;
    x += dx * len1; y += dy * len1; pts.push([x, y]);
    // 45° bend
    const bend = r() < 0.5 ? 1 : -1;
    const len2 = 30 + r() * 60;
    x += (dx + (dy ? bend : 0)) * len2; y += (dy + (dx ? bend : 0)) * len2; pts.push([x, y]);
    const len3 = 30 + r() * 80;
    x += dx * len3; y += dy * len3; pts.push([x, y]);
    s += `<polyline points="${pts.map((p) => p.map((v) => v.toFixed(0)).join(",")).join(" ")}" fill="none" stroke="${C.line}" stroke-width="3" stroke-opacity="0.9"/>`;
    s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="7" fill="${C.bg1}" stroke="${C.acc}" stroke-opacity="0.45" stroke-width="3"/>`;
  }
  return s;
}

const defs = `
<defs>
  <radialGradient id="bg" cx="50%" cy="50%" r="72%">
    <stop offset="0" stop-color="${C.bg2}"/><stop offset="0.5" stop-color="${C.bg1}"/><stop offset="1" stop-color="${C.bg0}"/>
  </radialGradient>
  <radialGradient id="halo" cx="50%" cy="50%" r="50%">
    <stop offset="0" stop-color="${C.acc}" stop-opacity="0.32"/><stop offset="0.6" stop-color="${C.acc}" stop-opacity="0.08"/><stop offset="1" stop-color="${C.acc}" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="st" gradientUnits="userSpaceOnUse" x1="420" y1="230" x2="620" y2="800">
    <stop offset="0" stop-color="${C.hi}"/><stop offset="0.55" stop-color="${C.acc2}"/><stop offset="1" stop-color="${C.acc}"/>
  </linearGradient>
  <linearGradient id="fillg" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${C.acc}" stop-opacity="0.22"/><stop offset="1" stop-color="${C.acc}" stop-opacity="0.04"/>
  </linearGradient>
  <filter id="glow" x="-40%" y="-40%" width="180%" height="180%">
    <feGaussianBlur stdDeviation="10" result="b"/>
    <feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <filter id="soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="24"/></filter>
</defs>`;

const ICON_ATTR = `fill="none" stroke="url(#st)" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"`;
const dot = (x, y, r = 17) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.hi}" stroke="none"/>`;

const icons = {
  ai: () => {
    let s = `<rect x="322" y="322" width="380" height="380" rx="46" fill="url(#fillg)"/>`;
    for (const p of [402, 462, 522, 582, 642].map((v) => v - 10)) {
      s += `<line x1="${p}" y1="322" x2="${p}" y2="262"/><line x1="${p}" y1="702" x2="${p}" y2="762"/>`;
      s += `<line x1="322" y1="${p}" x2="262" y2="${p}"/><line x1="702" y1="${p}" x2="762" y2="${p}"/>`;
    }
    const L = [[412, [422, 512, 602]], [512, [462, 562]], [612, [422, 512, 602]]];
    let edges = "";
    for (const a of L[0][1]) for (const b of L[1][1]) edges += `<line x1="412" y1="${a}" x2="512" y2="${b}" stroke-width="7" stroke-opacity="0.8"/>`;
    for (const a of L[1][1]) for (const b of L[2][1]) edges += `<line x1="512" y1="${a}" x2="612" y2="${b}" stroke-width="7" stroke-opacity="0.8"/>`;
    let nodes = "";
    for (const [x, ys] of L) for (const y of ys) nodes += dot(x, y, 19);
    return s + `<rect x="322" y="322" width="380" height="380" rx="46"/>` + edges + nodes;
  },
  "cloud-security": () => {
    const cloud = "M330 650 C238 650 228 506 330 494 C344 380 498 340 566 420 C630 366 744 402 736 506 C822 516 822 650 720 650 Z";
    const shield = "M512 468 L596 500 V562 C596 616 560 648 512 668 C464 648 428 616 428 562 V500 Z";
    return `<path d="${cloud}" fill="url(#fillg)"/><path d="${cloud}"/>` +
      `<path d="${shield}" fill="${C.bg1}" fill-opacity="0.85"/><path d="${shield}" stroke-width="14"/>` +
      dot(512, 548, 16) + `<line x1="512" y1="560" x2="512" y2="604" stroke-width="12"/>`;
  },
  quantum: () => {
    let s = `<circle cx="512" cy="512" r="84" fill="url(#fillg)" stroke-width="12"/>`;
    for (const a of [0, 60, 120]) s += `<ellipse cx="512" cy="512" rx="310" ry="112" transform="rotate(${a} 512 512)" stroke-width="13"/>`;
    s += `<circle cx="512" cy="512" r="46" fill="${C.hi}" stroke="none"/>`;
    for (const [a, t] of [[0, 30], [60, 200], [120, 320]]) {
      const rad = (t * Math.PI) / 180, ar = (a * Math.PI) / 180;
      const ex = 310 * Math.cos(rad), ey = 112 * Math.sin(rad);
      s += dot((512 + ex * Math.cos(ar) - ey * Math.sin(ar)).toFixed(0), (512 + ex * Math.sin(ar) + ey * Math.cos(ar)).toFixed(0), 20);
    }
    return s;
  },
  "zero-trust": () => {
    const shield = "M512 236 L752 320 V516 C752 652 650 744 512 796 C374 744 272 652 272 516 V320 Z";
    return `<path d="${shield}" fill="url(#fillg)"/><path d="${shield}"/>` +
      `<path d="M446 494 V444 A66 66 0 0 1 578 444 V494"/>` +
      `<rect x="412" y="494" width="200" height="164" rx="26" fill="${C.bg1}" fill-opacity="0.9"/><rect x="412" y="494" width="200" height="164" rx="26" stroke-width="16"/>` +
      dot(512, 562, 17) + `<line x1="512" y1="572" x2="512" y2="616" stroke-width="13"/>`;
  },
  iot: () => {
    let s = "";
    const R = 300;
    const nodes = [0, 1, 2, 3, 4, 5].map((k) => {
      const a = ((30 + 60 * k) * Math.PI) / 180;
      return [512 + R * Math.cos(a), 512 + R * Math.sin(a)];
    });
    for (const [x, y] of nodes) {
      const d = Math.hypot(x - 512, y - 512), ux = (x - 512) / d, uy = (y - 512) / d;
      s += `<line x1="${(512 + ux * 100).toFixed(0)}" y1="${(512 + uy * 100).toFixed(0)}" x2="${(x - ux * 62).toFixed(0)}" y2="${(y - uy * 62).toFixed(0)}" stroke-width="9" stroke-dasharray="2 22"/>`;
      s += `<rect x="${(x - 50).toFixed(0)}" y="${(y - 50).toFixed(0)}" width="100" height="100" rx="22" fill="url(#fillg)" stroke-width="13"/>`;
      s += dot(x.toFixed(0), y.toFixed(0), 14);
    }
    s += `<circle cx="512" cy="512" r="96" fill="${C.bg1}" fill-opacity="0.9"/><circle cx="512" cy="512" r="96" stroke-width="15"/>`;
    s += dot(512, 556, 14);
    for (const r of [40, 76]) {
      const a1 = (-140 * Math.PI) / 180, a2 = (-40 * Math.PI) / 180;
      s += `<path d="M${(512 + r * Math.cos(a1)).toFixed(1)} ${(556 + r * Math.sin(a1)).toFixed(1)} A${r} ${r} 0 0 1 ${(512 + r * Math.cos(a2)).toFixed(1)} ${(556 + r * Math.sin(a2)).toFixed(1)}" stroke-width="13"/>`;
    }
    return s;
  },
  blockchain: () => {
    const cube = (cx, cy, s) => {
      const k = 0.866;
      const hex = [[cx, cy - s], [cx + k * s, cy - s / 2], [cx + k * s, cy + s / 2], [cx, cy + s], [cx - k * s, cy + s / 2], [cx - k * s, cy - s / 2]];
      const p = hex.map((q) => q.map((v) => v.toFixed(1)).join(",")).join(" ");
      return `<polygon points="${p}" fill="url(#fillg)" stroke-width="14"/>` +
        `<path d="M${cx - k * s} ${cy - s / 2} L${cx} ${cy} L${cx + k * s} ${cy - s / 2} M${cx} ${cy} V${cy + s}" stroke-width="10"/>`;
    };
    const xs = [298, 512, 726], s = 104;
    let out = "";
    for (let i = 0; i < 2; i++) {
      const x1 = xs[i] + 0.866 * s - 6, x2 = xs[i + 1] - 0.866 * s + 6;
      out += `<rect x="${x1}" y="${512 - 16}" width="${x2 - x1}" height="32" rx="16" stroke-width="10"/>`;
    }
    for (const x of xs) out += cube(x, 512, s);
    for (const x of xs) out += dot(x, 512, 13);
    return out;
  },
};

let seed = 7;
for (const [name, fn] of Object.entries(icons)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">${defs}
  <rect width="1024" height="1024" fill="url(#bg)"/>
  ${texture(seed++ * 977)}
  <circle cx="512" cy="512" r="420" fill="url(#halo)"/>
  <circle cx="512" cy="512" r="452" fill="none" stroke="${C.acc}" stroke-opacity="0.22" stroke-width="3" stroke-dasharray="4 14"/>
  <circle cx="512" cy="512" r="412" fill="none" stroke="${C.line}" stroke-width="3"/>
  <g transform="translate(512 512) scale(1.28) translate(-512 -512)">
  <g ${ICON_ATTR} filter="url(#soft)" opacity="0.55">${fn()}</g>
  <g ${ICON_ATTR} filter="url(#glow)">${fn()}</g>
  </g>
</svg>`;
  await sharp(Buffer.from(svg))
    .jpeg({ quality: 92, mozjpeg: true })
    .toFile(join(out, `${name}.jpg`));
}
console.log("ok");
