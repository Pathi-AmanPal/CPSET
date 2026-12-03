"use client";

import { useEffect, useRef } from "react";

/*
  ENCRYPTION CUBE — 3×3 Rubik's cube on a 2D canvas.
  Six faces = six emerging technologies.

  States
  - idle  ("Decrypted"):  solved, slow auto-rotation, images whole.
  - hover ("Encrypting"): smooth eased layer turns (outer + middle slices)
                          with a cipher shimmer on the turning stickers.
  - leave ("Decrypting"): reverses every move, then a glow pulse.
  - drag rotates the whole cube (>6px total = drag, else click).
  - tap / Enter / Space toggles encrypt ↔ decrypt (touch + keyboard).

  Rendering
  - Light is fixed in view space, so shading changes as the cube spins.
  - Draw order: cubies grouped by slab along the turning axis (slabs are
    separated by planes, so groups never interpenetrate), then sorted far→near
    by distance to the camera; only camera-facing faces are drawn.
  - Each sticker draws a pre-cut ninth of its face image (with a small bleed,
    clipped to the sticker), so no gaps and no full-size image per sticker.
*/

type V3 = [number, number, number];
type M3 = [V3, V3, V3];
type Axis = "X" | "Y" | "Z";

const FACE_IMAGES = [
  "/images/cube/ai.jpg", // AI
  "/images/cube/cloud-security.jpg", // Cloud Security
  "/images/cube/quantum.jpg", // Quantum Computing
  "/images/cube/zero-trust.jpg", // Zero-Trust / Cybersecurity
  "/images/cube/iot.jpg", // IoT
  "/images/cube/blockchain.jpg", // Blockchain
];

// Fallback colours (used while images load or if one fails) + face labels.
const FACE_THEME = [
  { primary: "#A78BFA", secondary: "#140A28", name: "Artificial Intelligence" },
  { primary: "#8B5CF6", secondary: "#0B0616", name: "Cloud Security" },
  { primary: "#DDD6FE", secondary: "#140A28", name: "Quantum Computing" },
  { primary: "#8B5CF6", secondary: "#070410", name: "Zero-Trust Cybersecurity" },
  { primary: "#A78BFA", secondary: "#0B0616", name: "Internet of Things" },
  { primary: "#8B5CF6", secondary: "#140A28", name: "Blockchain" },
];

// Face order: 0 front(+Z) 1 back(-Z) 2 right(+X) 3 left(-X) 4 top(+Y) 5 bottom(-Y)
const LOCAL_NORMALS: V3[] = [
  [0, 0, 1], [0, 0, -1],
  [1, 0, 0], [-1, 0, 0],
  [0, 1, 0], [0, -1, 0],
];

// u = image right, v = image down, for each face
const FACE_UV: { u: V3; v: V3 }[] = [
  { u: [1, 0, 0], v: [0, -1, 0] },
  { u: [-1, 0, 0], v: [0, -1, 0] },
  { u: [0, 0, -1], v: [0, -1, 0] },
  { u: [0, 0, 1], v: [0, -1, 0] },
  { u: [1, 0, 0], v: [0, 0, 1] },
  { u: [1, 0, 0], v: [0, 0, -1] },
];

const id3 = (): M3 => [[1, 0, 0], [0, 1, 0], [0, 0, 1]];

function mv(m: M3, v: V3): V3 {
  return [
    m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2],
    m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2],
    m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2],
  ];
}

function mm(a: M3, b: M3): M3 {
  const r: M3 = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++)
      r[i][j] = a[i][0] * b[0][j] + a[i][1] * b[1][j] + a[i][2] * b[2][j];
  return r;
}

function axRot(axis: Axis, a: number): M3 {
  const c = Math.cos(a), s = Math.sin(a);
  if (axis === "X") return [[1, 0, 0], [0, c, -s], [0, s, c]];
  if (axis === "Y") return [[c, 0, s], [0, 1, 0], [-s, 0, c]];
  return [[c, -s, 0], [s, c, 0], [0, 0, 1]];
}

function ry(p: V3, a: number): V3 {
  const c = Math.cos(a), s = Math.sin(a);
  return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c];
}

function rxf(p: V3, a: number): V3 {
  const c = Math.cos(a), s = Math.sin(a);
  return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c];
}

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const clamp = (v: number, min = 0, max = 1) =>
  Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : min;

const AXIS_IDX: Record<Axis, 0 | 1 | 2> = { X: 0, Y: 1, Z: 2 };

const CUBIE_S = 0.56;
const GAP = 0.012;
const STRIDE = CUBIE_S + GAP;
const HS = CUBIE_S / 2;
const STICKER = 0.9; // sticker size relative to the cubie face
const BLEED = 0.06; // image bleed around each sticker crop (fraction of a ninth)
const CROP_PX = 192;
const CAM_DIST = 4.6;

const SCRAMBLE_N = 16;
const SCRAMBLE_MS = 340;
const SOLVE_MS = 280;
const DRAG_THRESHOLD = 6;

const HEX = "0123456789ABCDEF";

interface Sticker { fi: number; ui: number; vi: number }

interface Cubie {
  id: number;
  gp: V3;
  rm: M3;
  st: (Sticker | null)[];
}

interface Move { axis: Axis; layer: -1 | 0 | 1; dir: 1 | -1 }

function cropIdx(fi: number, [x, y, z]: V3): { ui: number; vi: number } {
  let col = 0, row = 0;
  if (fi === 0) { col = x; row = -y; }
  else if (fi === 1) { col = -x; row = -y; }
  else if (fi === 2) { col = -z; row = -y; }
  else if (fi === 3) { col = z; row = -y; }
  else if (fi === 4) { col = x; row = z; }
  else { col = x; row = -z; }
  return { ui: col + 1, vi: row + 1 };
}

function makeCubies(): Cubie[] {
  const out: Cubie[] = [];
  let id = 0;
  for (let x = -1; x <= 1; x++)
    for (let y = -1; y <= 1; y++)
      for (let z = -1; z <= 1; z++) {
        const p: V3 = [x, y, z];
        const st: (Sticker | null)[] = [
          z === 1 ? { fi: 0, ...cropIdx(0, p) } : null,
          z === -1 ? { fi: 1, ...cropIdx(1, p) } : null,
          x === 1 ? { fi: 2, ...cropIdx(2, p) } : null,
          x === -1 ? { fi: 3, ...cropIdx(3, p) } : null,
          y === 1 ? { fi: 4, ...cropIdx(4, p) } : null,
          y === -1 ? { fi: 5, ...cropIdx(5, p) } : null,
        ];
        out.push({ id: id++, gp: p, rm: id3(), st });
      }
  return out;
}

function applyMove(cubies: Cubie[], m: Move) {
  const r90 = axRot(m.axis, (m.dir * Math.PI) / 2);
  const idx = AXIS_IDX[m.axis];
  for (const c of cubies) {
    if (c.gp[idx] !== m.layer) continue;
    const rp = mv(r90, c.gp);
    c.gp = [Math.round(rp[0]), Math.round(rp[1]), Math.round(rp[2])];
    // Quarter turns keep every entry in {-1,0,1}; round to kill float drift.
    c.rm = mm(r90, c.rm).map((row) => row.map((v) => Math.round(v))) as M3;
  }
}

function randomMove(prev: Move | undefined): Move {
  const axes: Axis[] = ["X", "Y", "Z"];
  const layers: (-1 | 0 | 1)[] = [-1, 0, 1];
  for (;;) {
    const m: Move = {
      axis: axes[(Math.random() * 3) | 0],
      layer: layers[(Math.random() * 3) | 0],
      dir: Math.random() < 0.5 ? 1 : -1,
    };
    // Never immediately undo the previous move.
    if (prev && prev.axis === m.axis && prev.layer === m.layer && prev.dir !== m.dir) continue;
    return m;
  }
}

interface RubiksCubeProps {
  /** Kept for backwards compatibility; the cube now sizes to its container. */
  width?: number;
  height?: number;
  className?: string;
}

export default function RubiksCube({ className = "" }: RubiksCubeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const stateRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ── Sizing ──
    let size = 400, cx = 200, cy = 200, fov = 380, dpr = 1;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      size = Math.max(160, Math.round(Math.min(rect.width, rect.height) || 400));
      cx = size / 2;
      cy = size / 2;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const t = Math.round(size * dpr);
      if (canvas.width !== t || canvas.height !== t) {
        canvas.width = t;
        canvas.height = t;
      }
      fov = size * 1.14;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // ── Pause when off-screen ──
    let onScreen = true;
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      if (onScreen && !rafId) { lastTs = 0; rafId = requestAnimationFrame(loop); }
    });
    io.observe(canvas);

    // ── Images → 9 pre-cut crops per face ──
    const crops: (HTMLCanvasElement[] | null)[] = Array(6).fill(null);
    FACE_IMAGES.forEach((src, fi) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        const cell = img.naturalWidth / 3;
        const cellH = img.naturalHeight / 3;
        const list: HTMLCanvasElement[] = [];
        for (let vi = 0; vi < 3; vi++)
          for (let ui = 0; ui < 3; ui++) {
            const c = document.createElement("canvas");
            c.width = CROP_PX;
            c.height = CROP_PX;
            const g = c.getContext("2d")!;
            g.fillStyle = FACE_THEME[fi].secondary;
            g.fillRect(0, 0, CROP_PX, CROP_PX);
            const sw = cell * (1 + 2 * BLEED), sh = cellH * (1 + 2 * BLEED);
            const sx = (ui - BLEED) * cell, sy = (vi - BLEED) * cellH;
            const x0 = Math.max(0, sx), y0 = Math.max(0, sy);
            const x1 = Math.min(img.naturalWidth, sx + sw), y1 = Math.min(img.naturalHeight, sy + sh);
            g.drawImage(
              img, x0, y0, x1 - x0, y1 - y0,
              ((x0 - sx) / sw) * CROP_PX, ((y0 - sy) / sh) * CROP_PX,
              ((x1 - x0) / sw) * CROP_PX, ((y1 - y0) / sh) * CROP_PX,
            );
            list.push(c);
          }
        crops[fi] = list;
      };
      img.src = src;
    });

    // ── State ──
    const cubies = makeCubies();
    let yaw = 0.62, pitch = 0.42;
    let velYaw = 0, velPitch = 0;
    const spinIdle = reduceMotion ? 0 : 0.00022; // rad / ms
    const spinHover = reduceMotion ? 0 : 0.00006;
    let hovered = false;
    let dragging = false, dragged = false;
    let downX = 0, downY = 0, lastX = 0, lastY = 0, lastT = 0;

    type Mode = "idle" | "scramble" | "solve";
    let mode: Mode = "idle";
    const history: Move[] = [];
    let active: { m: Move; t: number; dur: number; fromSolve: boolean } | null = null;
    let pulse = 0; // glow pulse after decrypting
    let encLevel = 0; // 0 = decrypted look, 1 = encrypted look
    let elapsed = 0;

    const encrypt = () => { mode = "scramble"; };
    const decrypt = () => { mode = history.length || active ? "solve" : "idle"; };
    const toggle = () => (mode === "scramble" ? decrypt() : encrypt());

    const startNextMove = () => {
      if (mode === "scramble" && history.length < SCRAMBLE_N) {
        active = { m: randomMove(history[history.length - 1]), t: 0, dur: reduceMotion ? 160 : SCRAMBLE_MS, fromSolve: false };
      } else if (mode === "solve") {
        const last = history.pop();
        if (last) {
          active = { m: { ...last, dir: (last.dir * -1) as 1 | -1 }, t: 0, dur: reduceMotion ? 120 : SOLVE_MS, fromSolve: true };
        } else {
          mode = "idle";
          pulse = 1;
        }
      }
    };

    // Light fixed in view space (upper-left, toward viewer).
    const LV: V3 = (() => { const l: V3 = [-0.45, 0.65, 0.75]; const n = Math.hypot(...l); return [l[0] / n, l[1] / n, l[2] / n]; })();
    const view = (p: V3): V3 => rxf(ry(p, yaw), pitch);

    // ── UI label ──
    let shownLabel = "", shownState = "";
    const updateLabels = (faceName: string) => {
      const scrambled = history.length > 0 || !!active;
      const s =
        mode === "scramble" ? (history.length >= SCRAMBLE_N && !active ? "Encrypted" : "Encrypting…")
        : mode === "solve" ? "Decrypting…"
        : scrambled ? "Encrypted" : "Decrypted";
      if (s !== shownState && stateRef.current) { stateRef.current.textContent = s; shownState = s; }
      if (faceName !== shownLabel && labelRef.current) { labelRef.current.textContent = faceName; shownLabel = faceName; }
    };

    type P2 = { x: number; y: number };
    const project = (v: V3): P2 => {
      const sc = fov / Math.max(0.1, CAM_DIST - v[2]);
      return { x: cx + v[0] * sc, y: cy - v[1] * sc };
    };

    const quadPath = (q: P2[]) => {
      ctx.beginPath();
      ctx.moveTo(q[0].x, q[0].y);
      ctx.lineTo(q[1].x, q[1].y);
      ctx.lineTo(q[2].x, q[2].y);
      ctx.lineTo(q[3].x, q[3].y);
      ctx.closePath();
    };

    function draw(dt: number) {
      elapsed += dt;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, size, size);

      // Camera motion
      if (!dragging) {
        const target = hovered ? spinHover : spinIdle;
        const k = 1 - Math.exp(-dt / 700);
        velYaw += (target - velYaw) * k;
        velPitch *= Math.exp(-dt / 350);
        yaw += velYaw * dt;
        pitch = clamp(pitch + velPitch * dt, -1.2, 1.2);
      }

      // Move scheduler
      if (active) {
        active.t += dt / active.dur;
        if (active.t >= 1) {
          applyMove(cubies, active.m);
          if (!active.fromSolve) history.push(active.m);
          active = null;
          if (mode === "solve" && history.length === 0) { mode = "idle"; pulse = 1; }
        }
      }
      if (!active) startNextMove();

      encLevel += ((history.length > 0 || active ? 1 : 0) - encLevel) * (1 - Math.exp(-dt / 250));
      pulse = Math.max(0, pulse - dt / 1100);

      // Background haze (+ pulse)
      const haze = ctx!.createRadialGradient(cx, cy, size * 0.05, cx, cy, size * 0.55);
      haze.addColorStop(0, `rgba(139,92,246,${(0.16 + pulse * 0.32).toFixed(3)})`);
      haze.addColorStop(0.5, `rgba(46,26,74,${(0.08 + pulse * 0.12).toFixed(3)})`);
      haze.addColorStop(1, "rgba(0,0,0,0)");
      ctx!.fillStyle = haze;
      ctx!.fillRect(0, 0, size, size);

      const ang = active ? easeInOutCubic(clamp(active.t)) : 0;
      const sliceMat = active ? axRot(active.m.axis, (active.m.dir * Math.PI) / 2 * ang) : id3();
      const aIdx = active ? AXIS_IDX[active.m.axis] : 0;

      // Camera position in cube space (inverse view)
      const camW = ry(rxf([0, 0, CAM_DIST], -pitch), -yaw);
      const plane = STRIDE / 2;

      // Order cubies: slab groups along the turning axis, then far → near.
      const order = cubies.map((c) => {
        const inSlice = !!active && c.gp[aIdx] === active.m.layer;
        const bp: V3 = [c.gp[0] * STRIDE, c.gp[1] * STRIDE, c.gp[2] * STRIDE];
        const pos = inSlice ? mv(sliceMat, bp) : bp;
        let rank = 0;
        if (active) {
          const key = c.gp[aIdx];
          const cc = camW[aIdx];
          rank = cc > plane ? key : cc < -plane ? -key : key === 0 ? 1 : 0;
        }
        const d = Math.hypot(camW[0] - pos[0], camW[1] - pos[1], camW[2] - pos[2]);
        return { c, inSlice, pos, rank, d };
      });
      order.sort((a, b) => a.rank - b.rank || b.d - a.d);

      const glitch = !reduceMotion && mode === "scramble" && active ? Math.sin(Math.PI * clamp(active.t)) : 0;
      const tick = Math.floor(elapsed / 90);

      for (const { c, inSlice, pos } of order) {
        const mat = inSlice ? mm(sliceMat, c.rm) : c.rm;
        for (let fi = 0; fi < 6; fi++) {
          const nW = mv(mat, LOCAL_NORMALS[fi]);
          const centerW: V3 = [pos[0] + nW[0] * HS, pos[1] + nW[1] * HS, pos[2] + nW[2] * HS];
          // Perspective-correct back-face test in cube space
          if (nW[0] * (camW[0] - centerW[0]) + nW[1] * (camW[1] - centerW[1]) + nW[2] * (camW[2] - centerW[2]) <= 0) continue;

          const nV = view(nW);
          const diff = Math.max(0, nV[0] * LV[0] + nV[1] * LV[1] + nV[2] * LV[2]);
          const lum = 0.32 + 0.68 * diff;

          const uW = mv(mat, FACE_UV[fi].u);
          const vW = mv(mat, FACE_UV[fi].v);
          const corners = (s: number): P2[] =>
            ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([su, sv]) =>
              project(view([
                centerW[0] + (uW[0] * su + vW[0] * sv) * s,
                centerW[1] + (uW[1] * su + vW[1] * sv) * s,
                centerW[2] + (uW[2] * su + vW[2] * sv) * s,
              ])),
            );

          // Cubie body face
          const body = corners(HS);
          quadPath(body);
          ctx!.fillStyle = `rgb(${(9 + 14 * lum) | 0},${(6 + 9 * lum) | 0},${(20 + 28 * lum) | 0})`;
          ctx!.fill();
          ctx!.strokeStyle = `rgba(139,92,246,${(0.18 + 0.32 * lum).toFixed(3)})`;
          ctx!.lineWidth = 0.8;
          ctx!.stroke();

          const st = c.st[fi];
          if (!st) continue;

          // Sticker
          const q = corners(HS * STICKER);
          const crop = crops[st.fi]?.[st.vi * 3 + st.ui];
          ctx!.save();
          quadPath(q);
          ctx!.clip();
          if (crop) {
            const Ux = (q[1].x - q[0].x + q[2].x - q[3].x) / 2, Uy = (q[1].y - q[0].y + q[2].y - q[3].y) / 2;
            const Vx = (q[3].x - q[0].x + q[2].x - q[1].x) / 2, Vy = (q[3].y - q[0].y + q[2].y - q[1].y) / 2;
            const mx = (q[0].x + q[1].x + q[2].x + q[3].x) / 4, my = (q[0].y + q[1].y + q[2].y + q[3].y) / 4;
            const k = (1 + 2 * BLEED) / CROP_PX;
            const ox = mx - (Ux + Vx) * (0.5 + BLEED), oy = my - (Uy + Vy) * (0.5 + BLEED);
            ctx!.transform(Ux * k, Uy * k, Vx * k, Vy * k, ox, oy);
            ctx!.drawImage(crop, 0, 0);
          } else {
            const th = FACE_THEME[st.fi];
            const g = ctx!.createLinearGradient(q[0].x, q[0].y, q[2].x, q[2].y);
            g.addColorStop(0, th.primary);
            g.addColorStop(1, th.secondary);
            ctx!.fillStyle = g;
            ctx!.fill();
          }
          ctx!.restore();

          // Shading + encrypted tint
          quadPath(q);
          const shade = (1 - lum) * 0.6 + encLevel * 0.18;
          ctx!.fillStyle = `rgba(4,6,9,${clamp(shade).toFixed(3)})`;
          ctx!.fill();
          if (diff > 0.75) {
            ctx!.fillStyle = `rgba(255,255,255,${((diff - 0.75) * 0.35).toFixed(3)})`;
            ctx!.fill();
          }

          // Cipher shimmer on stickers of the turning slice
          if (glitch > 0.05 && inSlice) {
            const a = glitch;
            ctx!.fillStyle = `rgba(11,6,22,${(0.5 * a).toFixed(3)})`;
            ctx!.fill();
            const h = (c.id * 31 + fi * 7 + tick * 13) & 0xff;
            const r = ((h * 37) % 100) / 100;
            const lx0 = q[0].x + (q[3].x - q[0].x) * r, ly0 = q[0].y + (q[3].y - q[0].y) * r;
            const lx1 = q[1].x + (q[2].x - q[1].x) * r, ly1 = q[1].y + (q[2].y - q[1].y) * r;
            ctx!.strokeStyle = `rgba(221,214,254,${(0.85 * a).toFixed(3)})`;
            ctx!.lineWidth = 1;
            ctx!.beginPath();
            ctx!.moveTo(lx0, ly0);
            ctx!.lineTo(lx1, ly1);
            ctx!.stroke();
            const mx = (q[0].x + q[2].x) / 2, my = (q[0].y + q[2].y) / 2;
            const fs = Math.max(8, Math.round(Math.hypot(q[1].x - q[0].x, q[1].y - q[0].y) * 0.32));
            ctx!.font = `600 ${fs}px ui-monospace, SFMono-Regular, Menlo, monospace`;
            ctx!.textAlign = "center";
            ctx!.textBaseline = "middle";
            ctx!.fillStyle = `rgba(221,214,254,${(0.95 * a).toFixed(3)})`;
            ctx!.fillText(HEX[h & 15] + HEX[(h >> 4) & 15], mx, my);
            quadPath(q);
          }

          // Border (+ glow pulse once decrypted)
          ctx!.strokeStyle = `rgba(${pulse > 0 ? 221 : 167},${pulse > 0 ? 214 : 139},${pulse > 0 ? 254 : 250},${clamp(0.32 + 0.42 * lum + pulse * 0.6).toFixed(3)})`;
          ctx!.lineWidth = 1 + pulse * 1.5;
          ctx!.stroke();
        }
      }

      // Label: technology on the face nearest the viewer (via its centre piece)
      let best = -Infinity, bestFi = 0;
      for (const c of cubies) {
        const nz = Math.abs(c.gp[0]) + Math.abs(c.gp[1]) + Math.abs(c.gp[2]);
        if (nz !== 1) continue; // centre pieces only
        const dirV = view([c.gp[0], c.gp[1], c.gp[2]]);
        if (dirV[2] <= best) continue;
        for (let fi = 0; fi < 6; fi++) {
          const st = c.st[fi];
          if (!st) continue;
          const n = mv(c.rm, LOCAL_NORMALS[fi]);
          if (n[0] === c.gp[0] && n[1] === c.gp[1] && n[2] === c.gp[2]) { best = dirV[2]; bestFi = st.fi; }
        }
      }
      updateLabels(FACE_THEME[bestFi].name);
    }

    let rafId = 0;
    let lastTs = 0;
    function loop(ts: number) {
      const dt = lastTs ? Math.min(ts - lastTs, 50) : 16;
      lastTs = ts;
      draw(dt);
      rafId = onScreen ? requestAnimationFrame(loop) : 0;
    }
    rafId = requestAnimationFrame(loop);

    // ── Input ──
    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      dragged = false;
      downX = lastX = e.clientX;
      downY = lastY = e.clientY;
      lastT = e.timeStamp;
      velYaw = 0;
      velPitch = 0;
      try { canvas.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      if (!dragged && Math.hypot(e.clientX - downX, e.clientY - downY) > DRAG_THRESHOLD) {
        dragged = true;
        canvas.style.cursor = "grabbing";
      }
      if (!dragged) return;
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      const dtE = Math.max(8, e.timeStamp - lastT);
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = e.timeStamp;
      const k = 0.008;
      yaw += dx * k;
      pitch = clamp(pitch + dy * k, -1.2, 1.2);
      velYaw = clamp((dx * k) / dtE, -0.01, 0.01);
      velPitch = clamp((dy * k) / dtE, -0.01, 0.01);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      canvas.style.cursor = "grab";
      try { canvas.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
      // Tap toggles on touch/pen (no hover there); mouse uses hover.
      if (!dragged && e.pointerType !== "mouse") toggle();
      // If the mouse was released outside the cube, treat it as leaving.
      if (e.pointerType === "mouse") {
        const r = canvas.getBoundingClientRect();
        const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        if (!inside && hovered) { hovered = false; decrypt(); }
      }
    };

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      hovered = true;
      encrypt();
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || dragging) return;
      hovered = false;
      decrypt();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);
    canvas.addEventListener("pointerenter", onEnter);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("keydown", onKey);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      canvas.removeEventListener("pointerenter", onEnter);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div className={`relative ${className}`}>
      <canvas
        ref={canvasRef}
        tabIndex={0}
        role="img"
        aria-label="Encryption cube. Each face is an emerging technology. Hover or press Enter to encrypt, move away or press Enter again to decrypt. Drag to rotate."
        className="block w-full h-full rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]/60"
        style={{ aspectRatio: "1 / 1", cursor: "grab", touchAction: "none", userSelect: "none" }}
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-[3%] flex flex-col items-center gap-1 text-center"
        aria-live="polite"
      >
        <span ref={stateRef} className="font-mono text-[10px] uppercase tracking-[0.32em] text-[#A78BFA]/90" />
        <span ref={labelRef} className="font-heading text-sm sm:text-base font-semibold text-white" />
      </div>
    </div>
  );
}
