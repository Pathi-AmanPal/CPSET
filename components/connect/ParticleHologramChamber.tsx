"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import { GPUComputationRenderer } from "three/examples/jsm/misc/GPUComputationRenderer.js";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { ExternalLink, Volume2, VolumeX } from "lucide-react";
import { CPSET_LINKS } from "@/lib/contact";

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * CONFIG: Centralized configuration object containing all tunable values.
 * No magic numbers inside loops or shaders.
 * ═══════════════════════════════════════════════════════════════════════════
 */
export const CONFIG = {
  // Theme & Appearance (CHANGE 6)
  theme: "dark" as "light" | "dark", // 'dark' matches CPSET cyber branding; 'light' matches igloo misty-grey room
  bloom: true,                       // Toggle post-processing bloom for high performance
  particleCount: 102400,             // Number of particles on desktop (320x320 grid = 102,400)
  particleCountMobile: 50176,        // Number of particles on mobile (224x224 grid = 50,176)
  texDim: 320,                       // 320 x 320 GPGPU texture
  texDimMobile: 224,                 // 224 x 224 GPGPU texture on mobile
  baseSize: 0.042,                   // Base bead size in world units (~0.042)
  particleColor: [0.43, 0.56, 0.68] as [number, number, number], // CPSET signature steel-blue (#6E8EAE) bead color

  // 3D Geometry Extrusion & Slabs (CHANGE 1)
  logoDepth: 0.45,                   // Solid 3D slab thickness (world units)
  logoHeight: 2.6,                   // Normalized bounding box height (world units)
  bevelThickness: 0.06,              // Edge bevel depth
  bevelSize: 0.05,                   // Edge bevel width
  turntableSpeed: 0.35,              // Base turntable rotation speed (rad/s)

  // Energy & White-Hot Excitation (CHANGE 3)
  energyGain: 9.0,                   // Energy injection rate on cursor hit
  energyDecay: 0.9,                  // Energy dissipation rate per second

  // Cursor Interaction & Local Sharp Forces (CHANGE 4)
  cursorRadius: 0.9,                 // World-space influence radius (~12% viewport height)
  pushStrength: 9.0,                 // Radial blast impulse strength
  swirlStrength: 7.0,                // Rotational vortex impulse around cursor
  maxSpeed: 12.0,                    // Hard velocity safety clamp (units/s)

  // Spring Physics, Drag & Staggered Return (CHANGE 5)
  baseSpring: 14.0,                  // Base spring stiffness pulling particles home
  stiffnessMin: 0.7,                 // Per-particle stiffness variation minimum
  stiffnessMax: 1.3,                 // Per-particle stiffness variation maximum
  dampingRatio: 0.55,                // Under-damped return (c = 2 * sqrt(k) * 0.55, allows slight organic overshoot)
  dragCoeff: 3.2,                    // Global air drag viscosity
  flowAmp: 0.35,                     // Curl-noise flow force amplitude when energy is high

  // Dissolve & Re-form Morph Transitions (CHANGE 8)
  dissolveTime: 0.55,                // Duration of white-hot explosion and scatter (seconds)
  reformTime: 1.4,                   // Duration of staggered particle homecoming (seconds)
  maxDelay: 0.6,                     // Maximum individual particle spring delay (seconds)
  dissolveImpulse: 4.0,              // Radial outward explosion force on tab switch
  dissolveSpin: 2.0,                 // Turntable speed burst on tab switch (rad/s)

  // Chamber Dimensions
  cylinderRadius: 1.95,              // Glass cylinder radius
  cylinderHeight: 4.6,               // Glass cylinder height
  floorY: -0.25,                     // Top pedestal surface height
  ceilingY: 4.35,                    // Top chamber boundary
};

export type HologramChannel = "instagram" | "linkedin" | "membership";

interface ChannelConfig {
  id: HologramChannel;
  label: string;
  sublabel: string;
  tag: string;
  handle: string;
  url: string;
  themeColor: string;
}

const CHANNELS: ChannelConfig[] = [
  {
    id: "instagram",
    label: "Instagram",
    sublabel: "Student Community, VAC & CTF Stories",
    tag: "Media Node // 01",
    handle: "@cpset_ait",
    url: CPSET_LINKS.instagram,
    themeColor: "#91A9C2", // CPSET Secondary Accent (Ice-Steel Silver Blue)
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    sublabel: "CPSET Cyphoria Chapter & Research Publications",
    tag: "Chapter Node // 02",
    handle: "CPSET Cyphoria Chapter",
    url: CPSET_LINKS.linkedin,
    themeColor: "#6E8EAE", // CPSET Primary Signature Accent (Steel Blue)
  },
  {
    id: "membership",
    label: "Membership",
    sublabel: "Official CoE Student Registration & Verification",
    tag: "Portal Node // 03",
    handle: "Official Registration",
    url: CPSET_LINKS.membership,
    themeColor: "#C9D5E1", // CPSET Highlight (Pale Metallic Platinum)
  },
];

// ── SVG Path Definitions for 3D Extrusion ────────────────────────────────────

const LOGO_SVGS: Record<HologramChannel, string> = {
  instagram: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
    </svg>`,
  linkedin: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
    </svg>`,
  membership: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
      <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 2.18l7 3.12v4.7c0 4.54-3.08 8.8-7 9.88-3.92-1.08-7-5.34-7-9.88V6.3l7-3.12zm-1 5.82v6l5-3-5-3z"/>
    </svg>`,
};

/**
 * CHANGE 1: Give every logo real 3D thickness with ExtrudeGeometry and MeshSurfaceSampler.
 * Normalizes bounding box height to CONFIG.logoHeight (2.6), centers on origin, and
 * samples N points on surface with tiny random normal jitter. Sorts spatially for morphing.
 */
function create3DLogoPointCloud(channel: HologramChannel, count: number): { positions: Float32Array; normals: Float32Array } {
  const loader = new SVGLoader();
  const svgData = loader.parse(LOGO_SVGS[channel]);
  const shapes: THREE.Shape[] = [];

  for (const path of svgData.paths) {
    shapes.push(...SVGLoader.createShapes(path));
  }

  const geom = new THREE.ExtrudeGeometry(shapes, {
    depth: CONFIG.logoDepth,
    bevelEnabled: true,
    bevelThickness: CONFIG.bevelThickness,
    bevelSize: CONFIG.bevelSize,
    bevelSegments: 3,
    curveSegments: 24,
  });

  geom.computeBoundingBox();
  const center = new THREE.Vector3();
  geom.boundingBox!.getCenter(center);
  geom.translate(-center.x, -center.y, -center.z);

  const size = new THREE.Vector3();
  geom.boundingBox!.getSize(size);
  const scale = CONFIG.logoHeight / (size.y || 1);
  geom.scale(scale, -scale, scale); // Flip Y axis so SVG renders right side up
  geom.computeVertexNormals();

  const mesh = new THREE.Mesh(geom);
  const sampler = new MeshSurfaceSampler(mesh).build();

  const rawPositions = new Float32Array(count * 3);
  const rawNormals = new Float32Array(count * 3);
  const tempPos = new THREE.Vector3();
  const tempNorm = new THREE.Vector3();

  for (let i = 0; i < count; i++) {
    sampler.sample(tempPos, tempNorm);
    // Add tiny random jitter along normal (±0.01) so surface looks like packed beads
    tempPos.addScaledVector(tempNorm, (Math.random() - 0.5) * 0.02);

    rawPositions[i * 3] = tempPos.x;
    rawPositions[i * 3 + 1] = tempPos.y;
    rawPositions[i * 3 + 2] = tempPos.z;

    rawNormals[i * 3] = tempNorm.x;
    rawNormals[i * 3 + 1] = tempNorm.y;
    rawNormals[i * 3 + 2] = tempNorm.z;
  }

  // CHANGE 8 (Step 1): Spatially coherent sorting (sort by Y, then X, then Z)
  const indices = Array.from({ length: count }, (_, idx) => idx);
  indices.sort((a, b) => {
    const ya = rawPositions[a * 3 + 1];
    const yb = rawPositions[b * 3 + 1];
    if (Math.abs(ya - yb) > 0.03) return ya - yb;
    const xa = rawPositions[a * 3];
    const xb = rawPositions[b * 3];
    if (Math.abs(xa - xb) > 0.03) return xa - xb;
    return rawPositions[a * 3 + 2] - rawPositions[b * 3 + 2];
  });

  const positions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const src = indices[i];
    positions[i * 3] = rawPositions[src * 3];
    positions[i * 3 + 1] = rawPositions[src * 3 + 1];
    positions[i * 3 + 2] = rawPositions[src * 3 + 2];
    normals[i * 3] = rawNormals[src * 3];
    normals[i * 3 + 1] = rawNormals[src * 3 + 1];
    normals[i * 3 + 2] = rawNormals[src * 3 + 2];
  }

  geom.dispose();

  // Acceptance: Console-log the final point count per logo
  console.log(`[Logo Point Cloud] Generated ${channel} with ${count} 3D surface-sampled points. Depth: ${CONFIG.logoDepth}, Height: ${CONFIG.logoHeight}`);
  return { positions, normals };
}

// ── GPGPU Simulation Shaders ─────────────────────────────────────────────────

const simVelocityShader = `
uniform float uTime;
uniform float uDelta;
uniform float uTurntableAngle;
uniform vec3 uRayOrigin;
uniform vec3 uRayDir;
uniform vec3 uMouseWorld;
uniform vec3 uMouseVel;
uniform float uMouseSpeed;
uniform float uIsHovered;
uniform float uCursorRadius;
uniform float uPushStrength;
uniform float uSwirlStrength;
uniform float uBaseSpring;
uniform float uStiffnessMin;
uniform float uStiffnessMax;
uniform float uDampingRatio;
uniform float uDragCoeff;
uniform float uFlowAmp;
uniform float uMaxSpeed;
uniform float uDissolveProgress;
uniform float uDissolveImpulse;
uniform float uDissolveSpin;
uniform float uClickBurst;
uniform float uCylinderRadius;
uniform float uFloorY;
uniform float uCeilingY;
uniform sampler2D uTargetPosTexture;

// Pseudo-random hash
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

// 3D Simplex noise
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0/6.0, 1.0/3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - 0.5;
  i = mod289(i);
  vec4 p = permute(permute(permute(
             i.z + vec4(0.0, i1.z, i2.z, 1.0))
           + i.y + vec4(0.0, i1.y, i2.y, 1.0))
           + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3  ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ *ns.x + ns.yyyy;
  vec4 y = y_ *ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0)*2.0 + 1.0;
  vec4 s1 = floor(b1)*2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}

vec3 curlNoise(vec3 p) {
  float e = 0.08;
  float dx = snoise(p + vec3(e, 0.0, 0.0)) - snoise(p - vec3(e, 0.0, 0.0));
  float dy = snoise(p + vec3(0.0, e, 0.0)) - snoise(p - vec3(0.0, e, 0.0));
  float dz = snoise(p + vec3(0.0, 0.0, e)) - snoise(p - vec3(0.0, 0.0, e));
  return vec3(dy - dz, dz - dx, dx - dy) / (2.0 * e);
}

void main() {
  vec2 uv = gl_FragCoord.xy / resolution.xy;
  vec4 posData = texture2D(texturePosition, uv);
  vec4 velData = texture2D(textureVelocity, uv);

  vec3 pos = posData.xyz;
  float energy = posData.w; // [0, 1] per-particle energy
  vec3 vel = velData.xyz;
  float id = hash(uv);

  // Turntable rotated target position around Y axis
  vec3 targetBase = texture2D(uTargetPosTexture, uv).xyz;
  float cA = cos(uTurntableAngle);
  float sA = sin(uTurntableAngle);
  vec3 targetRot = vec3(
    targetBase.x * cA + targetBase.z * sA,
    targetBase.y,
    -targetBase.x * sA + targetBase.z * cA
  );

  // ── CHANGE 5: Staggered, Under-Damped Springy Return ───────────────────────
  float stiff = mix(uStiffnessMin, uStiffnessMax, hash(uv * 13.7));
  float k = uBaseSpring * stiff * (1.0 - 0.75 * energy);

  // Re-join delay: spring stays at 40% strength until energy cools down
  float rejoinThreshold = 0.25 + 0.3 * hash(uv * 29.3);
  if (energy > rejoinThreshold) {
    k *= 0.40;
  }

  // Under-damped spring damping: c = 2 * sqrt(k) * dampingRatio
  float cDamp = 2.0 * sqrt(max(0.1, k)) * uDampingRatio;
  vec3 springAcc = (targetRot - pos) * k - vel * cDamp;

  // ── CHANGE 5: Gentle Curl-Noise Flow Force (strong only when energy is high) ──
  float flowAmp = uFlowAmp * (0.3 + 3.0 * energy);
  vec3 curlAcc = curlNoise(pos * 1.1 + vec3(0.0, uTime * 0.35, 0.0)) * flowAmp;

  // ── CHANGE 4: Local, Sharp Cursor Force (Screen Plane Distance + Small Z Term) ──
  vec3 fCursor = vec3(0.0);
  if (uIsHovered > 0.5 && uMouseWorld.x < 500.0) {
    vec3 dVec = pos - uMouseWorld;
    // Screen plane distance (x,y) plus a small z term: d2 = dx*dx + dy*dy + 0.15*dz*dz
    float d2 = dVec.x * dVec.x + dVec.y * dVec.y + 0.15 * dVec.z * dVec.z;
    float r = uCursorRadius;

    if (d2 < r * r && d2 > 0.0001) {
      float d = sqrt(d2);
      float f = 1.0 - (d / r);
      float ff = f * f; // Sharp quadratic falloff

      vec3 radialDir = dVec / (d + 0.001);
      // Tangent swirl direction: (-dy, dx, 0) / d gives crisp in-plane vortex
      vec3 tangentDir = vec3(-dVec.y, dVec.x, 0.0) / (length(dVec.xy) + 0.001);

      // Force = ff * dt * 14 * (radialDir * pushStrength + tangentDir * swirlStrength + mouseVel * 0.15)
      vec3 impulse = (radialDir * uPushStrength + tangentDir * uSwirlStrength + uMouseVel * 0.15);
      
      // Per-particle random z impulse makes neighbours separate instead of stretching like a sheet
      float randomZ = (hash(uv * 47.1) - 0.5) * uPushStrength * 0.8;
      impulse.z += randomZ;

      // Scale by mouse speed: resting cursor nudges lightly, fast swipe throws hard
      float speedFactor = clamp(0.35 + uMouseSpeed / 4.0, 0.35, 1.0);
      fCursor = impulse * (ff * 14.0 * speedFactor);
    }
  }

  // ── Quantum EMP Singularity Collapse + Supersonic Shockwave ────────────────
  if (uClickBurst != 0.0) {
    vec3 coreCenter = vec3(0.0, 1.55, 0.0);
    vec3 toCore = coreCenter - pos;
    float distToCore = length(toCore) + 0.001;

    if (uClickBurst < 0.0) {
      // Phase 1: Singularity Gravitational Collapse (inward pull + spiral)
      float collapseRate = -uClickBurst; // [0, 1]
      vec3 inwardDir = toCore / distToCore;
      vec3 spiral = vec3(-toCore.z, 0.0, toCore.x) / distToCore;
      vel += (inwardDir * 26.0 + spiral * 14.0) * collapseRate * uDelta;
    } else {
      // Phase 2: Supersonic EMP Shockwave (violent outward detonation)
      float blastRate = uClickBurst; // [0, 1]
      vec3 burstDir = -toCore / distToCore;
      float impulse = (0.7 + hash(uv * 73.1)) * 18.0 * blastRate;
      vec3 blastSwirl = vec3(-toCore.z, 0.0, toCore.x) / distToCore * (6.0 * blastRate);
      vel += (burstDir * impulse + blastSwirl) * uDelta * 8.0;
    }
  }

  // ── CHANGE 8: Dissolve Transition Impulse & Turntable Spin ──────────────────
  if (uDissolveProgress > 0.0) {
    k *= 0.10; // Reduce spring to 10% during dissolve
    vec3 fromCenter = normalize(pos - vec3(0.0, 1.55, 0.0) + vec3(0.001));
    float dissolveForce = (0.5 + hash(uv * 91.3)) * uDissolveImpulse * (1.0 - uDissolveProgress);
    vec3 swirlY = vec3(-fromCenter.z, 0.0, fromCenter.x) * uDissolveSpin;
    vel += (fromCenter * dissolveForce + swirlY) * uDelta * 8.0;
  }

  // Integrate acceleration
  vel += (springAcc + curlAcc + fCursor) * uDelta;

  // Global air drag viscosity: vel *= exp(-dragCoeff * dt)
  vel *= exp(-uDragCoeff * uDelta);

  // Hard safety: clamp particle speed to maxSpeed (12 units/s)
  float spd = length(vel);
  if (spd > uMaxSpeed) {
    vel = (vel / spd) * uMaxSpeed;
  }

  // Glass cylinder boundary bounce & containment
  float rCyl = length(pos.xz);
  if (rCyl > uCylinderRadius) {
    vec2 n2D = pos.xz / rCyl;
    float vDot = dot(vel.xz, n2D);
    if (vDot > 0.0) {
      vel.xz -= 1.5 * vDot * n2D;
    }
  }

  gl_FragColor = vec4(vel, stiff);
}
`;

const simPositionShader = `
uniform float uDelta;
uniform float uEnergyGain;
uniform float uEnergyDecay;
uniform vec3 uMouseWorld;
uniform float uCursorRadius;
uniform float uIsHovered;
uniform float uClickBurst;
uniform float uDissolveProgress;
uniform float uCylinderRadius;
uniform float uFloorY;
uniform float uCeilingY;

void main() {
  vec2 uv = gl_FragCoord.xy / resolution.xy;
  vec4 posData = texture2D(texturePosition, uv);
  vec4 velData = texture2D(textureVelocity, uv);

  vec3 pos = posData.xyz;
  float energy = posData.w;
  vec3 vel = velData.xyz;

  // Integrate position
  pos += vel * uDelta;

  // ── CHANGE 3: Energy White-Hot Injection & Decay ───────────────────────────
  if (uIsHovered > 0.5 && uMouseWorld.x < 500.0) {
    vec3 dVec = pos - uMouseWorld;
    float d2 = dVec.x * dVec.x + dVec.y * dVec.y + 0.15 * dVec.z * dVec.z;
    float r = uCursorRadius;
    if (d2 < r * r) {
      float f = 1.0 - (sqrt(d2) / r);
      // Raise it: energy = min(1, energy + falloff * dt * 9.0)
      energy = min(1.0, energy + f * uDelta * uEnergyGain);
    }
  }

  // EMP Singularity or dissolve sets energy = 1
  if (abs(uClickBurst) > 0.001 || uDissolveProgress > 0.0) {
    energy = 1.0;
  }

  // Decay it every frame: energy = max(0, energy - dt * 0.9)
  energy = max(0.0, energy - uDelta * uEnergyDecay);

  // Clamp position within cylinder bounds
  float rCyl = length(pos.xz);
  if (rCyl > uCylinderRadius) {
    pos.xz = (pos.xz / rCyl) * uCylinderRadius;
  }
  pos.y = clamp(pos.y, uFloorY, uCeilingY);

  gl_FragColor = vec4(pos, energy);
}
`;

// ── Particle Visualization Shaders (CHANGE 2) ────────────────────────────────

const renderVertexShader = `
uniform sampler2D uPosTexture;
uniform sampler2D uVelTexture;
uniform float uTurntableAngle;
uniform vec3 uLightDir;
uniform float uBaseSize;
uniform float uPixelRatio;
uniform float uScale;

attribute vec2 aSimUv;
attribute vec3 aNormal;
attribute float aSeed;

varying vec3 vNormal;
varying float vShade;
varying float vEnergy;
varying float vSpeed;

float hash(float n) { return fract(sin(n) * 43758.5453123); }

void main() {
  vec4 posData = texture2D(uPosTexture, aSimUv);
  vec4 velData = texture2D(uVelTexture, aSimUv);

  vec3 pos = posData.xyz;
  vEnergy = posData.w;
  vSpeed = length(velData.xyz);

  // Rotate aNormal by the same turntable rotation as the target position
  float cA = cos(uTurntableAngle);
  float sA = sin(uTurntableAngle);
  vec3 n = vec3(
    aNormal.x * cA + aNormal.z * sA,
    aNormal.y,
    -aNormal.x * sA + aNormal.z * cA
  );
  vNormal = normalize(n);

  // Half-lambert shading: float l = dot(n, normalize(uLightDir)) * 0.5 + 0.5
  float l = dot(vNormal, normalize(uLightDir)) * 0.5 + 0.5;
  vShade = mix(0.25, 0.95, l * l) + (hash(aSeed * 73.1) - 0.5) * 0.08;

  vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
  vec3 viewDir = normalize(-mvPos.xyz);

  // Weak rim term: rim = pow(1.0 - abs(dot(n, viewDir)), 3.0) * 0.15
  float rim = pow(1.0 - abs(dot(vNormal, viewDir)), 3.0) * 0.15;
  vShade += rim;

  gl_Position = projectionMatrix * mvPos;

  // Perspective size attenuation with energy expansion
  float pSize = uBaseSize * uPixelRatio * (uScale / -mvPos.z);
  pSize *= (1.0 + 0.35 * vEnergy);
  gl_PointSize = clamp(pSize, 1.5, 14.0);
}
`;

const renderFragmentShader = `
uniform vec3 uBaseColor;
uniform vec3 uChannelColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec3 vNormal;
varying float vShade;
varying float vEnergy;
varying float vSpeed;

void main() {
  // Sphere impostor: discard outside unit circle
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float r2 = dot(p, p);
  if (r2 > 1.0) discard;

  // Fake sphere normal
  vec3 sn = vec3(p.x, -p.y, sqrt(max(0.0, 1.0 - r2)));
  float bead = dot(sn, normalize(vec3(0.32, 0.68, 0.75))) * 0.5 + 0.5;

  // Base metallic titanium-steel tinted with channel accent (#6E8EAE / #91A9C2 / #C9D5E1)
  vec3 tintedBase = mix(uBaseColor, uChannelColor, 0.35);
  vec3 shadedColor = tintedBase * vShade * mix(0.70, 1.30, bead);

  // High-precision specular glint on micro-sphere (polished titanium bead)
  vec3 halfVec = normalize(normalize(vec3(0.35, 0.7, 0.6)) + vec3(0.0, 0.0, 1.0));
  float spec = pow(max(0.0, dot(sn, halfVec)), 22.0);
  shadedColor += vec3(0.85, 0.92, 1.0) * (spec * 0.65);

  // Holographic metallic rim sheen in steel-blue
  float rim = pow(1.0 - max(0.0, sn.z), 2.5);
  shadedColor += mix(vec3(0.57, 0.66, 0.76), uChannelColor, 0.55) * (rim * 0.45);

  // White-hot laser energy excitation: laser cyan-steel (#38bdf8 / #6E8EAE) -> diamond-white core (#ffffff)
  vec3 electricAura = mix(vec3(0.25, 0.75, 0.98), uChannelColor, 0.40);
  vec3 whiteCore = vec3(1.0, 1.0, 1.0);
  vec3 hotColor = mix(electricAura, whiteCore, smoothstep(0.28, 0.80, vEnergy));

  vec3 color = mix(shadedColor, hotColor, smoothstep(0.03, 0.60, vEnergy));
  color *= (1.0 + 1.25 * vEnergy); // Blazing emission for UnrealBloom

  // Soft anti-aliased edge
  float alpha = 1.0 - smoothstep(0.82, 1.0, r2);

  gl_FragColor = vec4(color, alpha);
}
`;

// ── React Component ──────────────────────────────────────────────────────────

export default function ParticleHologramChamber() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [channelIndex, setChannelIndex] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [reticle, setReticle] = useState<{ x: number; y: number; visible: boolean; isClicking: boolean }>({
    x: 0,
    y: 0,
    visible: false,
    isClicking: false,
  });

  const audioCtxRef = useRef<AudioContext | null>(null);
  const queuedChannelRef = useRef<number | null>(null);
  const currentCfg = CHANNELS[channelIndex];

  // Synthesizer chime sound
  const playSynthesizerChime = useCallback((freq = 587.33) => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const now = ctx.currentTime;

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.8, now + 0.28);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.46);
    } catch (_) {}
  }, [soundEnabled]);

  // EMP Singularity & Shockwave sonic resonance sweep
  const playEmpSound = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") ctx.resume();

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.18);
      osc.frequency.exponentialRampToValueAtTime(32, now + 0.48);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.18);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.54);
    } catch (_) {}
  }, [soundEnabled]);

  const cycleChannel = useCallback((delta: number) => {
    if (isTransitioning) {
      queuedChannelRef.current = (channelIndex + delta + CHANNELS.length) % CHANNELS.length;
      return;
    }
    const nextIdx = (channelIndex + delta + CHANNELS.length) % CHANNELS.length;
    setChannelIndex(nextIdx);
  }, [channelIndex, isTransitioning]);

  // Touch swipe start point (horizontal swipe on the scene switches channel)
  const swipeRef = useRef<{ x: number; y: number; t: number } | null>(null);

  // ← / → keys switch channel (ignored while typing in a field)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.key === "ArrowRight") cycleChannel(1);
      else if (e.key === "ArrowLeft") cycleChannel(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cycleChannel]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Detect mobile device
    const isMobile = window.innerWidth < 768;
    const N = isMobile ? CONFIG.particleCountMobile : CONFIG.particleCount;
    const texDim = isMobile ? CONFIG.texDimMobile : CONFIG.texDim;

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;

    // ── CHANGE 6: Scene, Fog & Renderer ──────────────────────────────────────
    const scene = new THREE.Scene();
    const isDark = CONFIG.theme === "dark";
    const fogColor = isDark ? 0x080a0d : 0x9aa3b0;
    scene.fog = new THREE.Fog(fogColor, 7, 16);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
    camera.position.set(0, 1.0, 9.8);
    camera.lookAt(0, 1.55, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(fogColor, 1.0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    // Environment map with PMREMGenerator
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();
    const roomEnv = new RoomEnvironment();
    scene.environment = pmremGenerator.fromScene(roomEnv, 0.04).texture;

    // ── Lighting: CPSET Cyber Atmosphere ─────────────────────────────────────
    const hemiLight = new THREE.HemisphereLight(0x91a9c2, 0x080a0d, 1.4);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xf2f4f5, 2.2);
    dirLight.position.set(0, 6, 3);
    scene.add(dirLight);

    // ── Vibrant Electric-Purple Platform Under-Glow (#A855F7 / #B026FF) ──────
    const underPointLight = new THREE.PointLight(0xa855f7, 8.5, 10.0);
    underPointLight.position.set(0, 0.45, 0);
    scene.add(underPointLight);

    // ── Concentric Stepped Pedestal in Electric Purple & Glowing Neons ─────────
    const pedestalGroup = new THREE.Group();
    scene.add(pedestalGroup);

    // Central circular stage (top pedestal) in dark electric-violet obsidian
    const stageGeo = new THREE.CylinderGeometry(1.9, 2.0, 0.25, 64);
    const stageMat = new THREE.MeshStandardMaterial({
      color: 0x110726,
      emissive: 0x3b0764,
      emissiveIntensity: 0.50,
      roughness: 0.14,
      metalness: 0.95,
    });
    const stageMesh = new THREE.Mesh(stageGeo, stageMat);
    stageMesh.position.y = -0.125;
    pedestalGroup.add(stageMesh);

    // Glowing electric-purple laser ring on pedestal top edge
    const stageTorusGeo = new THREE.TorusGeometry(1.95, 0.03, 16, 80);
    const stageTorusMat = new THREE.MeshBasicMaterial({ color: 0xc084fc });
    const stageTorus = new THREE.Mesh(stageTorusGeo, stageTorusMat);
    stageTorus.rotation.x = Math.PI / 2;
    stageTorus.position.y = 0.001;
    pedestalGroup.add(stageTorus);

    // ── Platform Glowing Flare Corona Shader (Electric Purple Flare & Rays) ──
    const flareVertexShader = `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;

    const flareFragmentShader = `
      uniform float uTime;
      uniform vec3 uColorCore;
      uniform vec3 uColorEdge;
      varying vec2 vUv;

      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        if (r > 1.0) discard;

        // Dynamic multi-frequency pulse
        float pulse = 0.88 + 0.12 * sin(uTime * 2.8);

        // Radiant electric purple rim corona
        float ringDist = abs(r - 0.78);
        float ringGlow = exp(-ringDist * 16.0) * 1.6;

        // Volumetric center glow
        float centerMist = exp(-r * 3.2) * 0.95;

        // Starburst flare rays (8 diffraction spikes rotating slowly)
        float angle = atan(p.y, p.x);
        float rays = 0.5 + 0.5 * cos(angle * 8.0 + uTime * 0.5);
        rays = pow(rays, 3.5) * exp(-r * 2.0) * 0.80;

        // Anamorphic horizontal flare streak across the platform
        float streak = exp(-abs(p.y) * 22.0) * exp(-abs(p.x) * 1.6) * 1.5;

        float totalIntensity = (ringGlow + centerMist + rays + streak) * pulse;

        vec3 col = mix(uColorEdge, uColorCore, clamp(ringGlow * 0.5 + centerMist * 0.8, 0.0, 1.0));
        col += vec3(0.96, 0.88, 1.0) * pow(streak, 2.0); // Bright lavender-white core on streak

        gl_FragColor = vec4(col * totalIntensity, clamp(totalIntensity, 0.0, 0.95));
      }
    `;

    const flareGeo = new THREE.PlaneGeometry(4.8, 4.8);
    const flareMat = new THREE.ShaderMaterial({
      vertexShader: flareVertexShader,
      fragmentShader: flareFragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uColorCore: { value: new THREE.Color(0xd8b4fe) }, // Bright lavender electric core
        uColorEdge: { value: new THREE.Color(0xa855f7) }, // Vivid electric purple neon
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const flareMesh = new THREE.Mesh(flareGeo, flareMat);
    flareMesh.rotation.x = -Math.PI / 2;
    flareMesh.position.y = 0.005; // Just above top stage surface
    pedestalGroup.add(flareMesh);

    // 4 Concentric stepped discs at lower heights (electric purple stepped gradient)
    const floorRings = [
      { r: 2.75, y: -0.25, col: 0x180930, rimCol: 0xc084fc, op: 0.95 },
      { r: 3.80, y: -0.45, col: 0x120624, rimCol: 0xa855f7, op: 0.80 },
      { r: 5.30, y: -0.70, col: 0x0c0418, rimCol: 0x9333ea, op: 0.55 },
      { r: 7.40, y: -0.95, col: 0x070210, rimCol: 0x6b21a8, op: 0.35 },
    ];

    floorRings.forEach((ring) => {
      const discGeo = new THREE.CylinderGeometry(ring.r, ring.r + 0.1, 0.12, 64);
      const discMat = new THREE.MeshStandardMaterial({
        color: ring.col,
        roughness: 0.35,
        metalness: 0.85,
      });
      const discMesh = new THREE.Mesh(discGeo, discMat);
      discMesh.position.y = ring.y - 0.06;
      pedestalGroup.add(discMesh);

      const edgeTorusGeo = new THREE.TorusGeometry(ring.r, 0.03, 16, 80);
      const edgeTorusMat = new THREE.MeshBasicMaterial({
        color: ring.rimCol,
        transparent: true,
        opacity: ring.op,
      });
      const edgeTorus = new THREE.Mesh(edgeTorusGeo, edgeTorusMat);
      edgeTorus.rotation.x = Math.PI / 2;
      edgeTorus.position.y = ring.y;
      pedestalGroup.add(edgeTorus);
    });

    // Overhead halo light (#C9D5E1 metallic pale blue)
    const haloGeo = new THREE.TorusGeometry(1.5, 0.08, 16, 80);
    const haloMat = new THREE.MeshBasicMaterial({ color: 0xc9d5e1 });
    const overheadHalo = new THREE.Mesh(haloGeo, haloMat);
    overheadHalo.rotation.x = Math.PI / 2;
    overheadHalo.position.set(0, 4.5, 0);
    scene.add(overheadHalo);

    // Ambient floating dust specks in CPSET accent-light
    const dustCount = 450;
    const dustGeo = new THREE.BufferGeometry();
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 8.0;
      dustPos[i * 3 + 1] = Math.random() * 4.5;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 8.0;
    }
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      size: 0.024,
      color: 0xc9d5e1,
      transparent: true,
      opacity: 0.65,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // ── GPGPU Particle Simulation Setup ──────────────────────────────────────
    const gpuCompute = new GPUComputationRenderer(texDim, texDim, renderer);
    if (!renderer.capabilities.isWebGL2 || !renderer.getContext().getExtension("EXT_color_buffer_float")) {
      gpuCompute.setDataType(THREE.HalfFloatType);
    }

    const dtPosition = gpuCompute.createTexture();
    const dtVelocity = gpuCompute.createTexture();

    // Generate 3D point datasets for all logos
    const pointClouds: Record<HologramChannel, { positions: Float32Array; normals: Float32Array }> = {
      instagram: create3DLogoPointCloud("instagram", N),
      linkedin: create3DLogoPointCloud("linkedin", N),
      membership: create3DLogoPointCloud("membership", N),
    };

    const initialShape = pointClouds[CHANNELS[channelIndex].id];

    // Seed initial position and velocity
    const posArr = dtPosition.image.data;
    const velArr = dtVelocity.image.data;
    for (let i = 0; i < N; i++) {
      const i4 = i * 4;
      const i3 = i * 3;
      posArr[i4] = initialShape.positions[i3];
      posArr[i4 + 1] = initialShape.positions[i3 + 1] + 1.55; // Centered at y=1.55
      posArr[i4 + 2] = initialShape.positions[i3 + 2];
      posArr[i4 + 3] = 0.0; // initial energy

      velArr[i4] = 0.0;
      velArr[i4 + 1] = 0.0;
      velArr[i4 + 2] = 0.0;
      velArr[i4 + 3] = Math.random(); // random seed in w
    }
    dtPosition.needsUpdate = true;
    dtVelocity.needsUpdate = true;

    const posVariable = gpuCompute.addVariable("texturePosition", simPositionShader, dtPosition);
    const velVariable = gpuCompute.addVariable("textureVelocity", simVelocityShader, dtVelocity);

    gpuCompute.setVariableDependencies(posVariable, [posVariable, velVariable]);
    gpuCompute.setVariableDependencies(velVariable, [posVariable, velVariable]);

    // Target position DataTexture passed as uniform
    const dtTarget = new THREE.DataTexture(
      new Float32Array(N * 4),
      texDim,
      texDim,
      THREE.RGBAFormat,
      THREE.FloatType
    );
    const targetData = dtTarget.image.data;
    for (let i = 0; i < N; i++) {
      targetData[i * 4] = initialShape.positions[i * 3];
      targetData[i * 4 + 1] = initialShape.positions[i * 3 + 1] + 1.55;
      targetData[i * 4 + 2] = initialShape.positions[i * 3 + 2];
      targetData[i * 4 + 3] = 1.0;
    }
    dtTarget.needsUpdate = true;

    // Set GPGPU simulation uniforms
    const velUniforms = velVariable.material.uniforms;
    velUniforms["uTime"] = { value: 0 };
    velUniforms["uDelta"] = { value: 0.016 };
    velUniforms["uTurntableAngle"] = { value: 0 };
    velUniforms["uMouseWorld"] = { value: new THREE.Vector3(999, 999, 999) };
    velUniforms["uMouseVel"] = { value: new THREE.Vector3(0, 0, 0) };
    velUniforms["uMouseSpeed"] = { value: 0 };
    velUniforms["uIsHovered"] = { value: 0 };
    velUniforms["uCursorRadius"] = { value: CONFIG.cursorRadius };
    velUniforms["uPushStrength"] = { value: CONFIG.pushStrength };
    velUniforms["uSwirlStrength"] = { value: CONFIG.swirlStrength };
    velUniforms["uBaseSpring"] = { value: CONFIG.baseSpring };
    velUniforms["uStiffnessMin"] = { value: CONFIG.stiffnessMin };
    velUniforms["uStiffnessMax"] = { value: CONFIG.stiffnessMax };
    velUniforms["uDampingRatio"] = { value: CONFIG.dampingRatio };
    velUniforms["uDragCoeff"] = { value: CONFIG.dragCoeff };
    velUniforms["uFlowAmp"] = { value: CONFIG.flowAmp };
    velUniforms["uMaxSpeed"] = { value: CONFIG.maxSpeed };
    velUniforms["uDissolveProgress"] = { value: 0 };
    velUniforms["uDissolveImpulse"] = { value: CONFIG.dissolveImpulse };
    velUniforms["uDissolveSpin"] = { value: CONFIG.dissolveSpin };
    velUniforms["uClickBurst"] = { value: 0 };
    velUniforms["uCylinderRadius"] = { value: CONFIG.cylinderRadius };
    velUniforms["uFloorY"] = { value: CONFIG.floorY };
    velUniforms["uCeilingY"] = { value: CONFIG.ceilingY };
    velUniforms["uTargetPosTexture"] = { value: dtTarget };

    const posUniforms = posVariable.material.uniforms;
    posUniforms["uDelta"] = { value: 0.016 };
    posUniforms["uEnergyGain"] = { value: CONFIG.energyGain };
    posUniforms["uEnergyDecay"] = { value: CONFIG.energyDecay };
    posUniforms["uMouseWorld"] = { value: new THREE.Vector3(999, 999, 999) };
    posUniforms["uCursorRadius"] = { value: CONFIG.cursorRadius };
    posUniforms["uIsHovered"] = { value: 0 };
    posUniforms["uClickBurst"] = { value: 0 };
    posUniforms["uDissolveProgress"] = { value: 0 };
    posUniforms["uCylinderRadius"] = { value: CONFIG.cylinderRadius };
    posUniforms["uFloorY"] = { value: CONFIG.floorY };
    posUniforms["uCeilingY"] = { value: CONFIG.ceilingY };

    gpuCompute.init();

    // ── Particle Visualization Points & Shaders (CHANGE 2) ───────────────────
    const renderGeometry = new THREE.BufferGeometry();
    const uvs = new Float32Array(N * 2);
    const normals = new Float32Array(N * 3);
    const seeds = new Float32Array(N);

    let pIdx = 0;
    for (let j = 0; j < texDim; j++) {
      for (let i = 0; i < texDim; i++) {
        uvs[pIdx * 2] = i / (texDim - 1);
        uvs[pIdx * 2 + 1] = j / (texDim - 1);

        normals[pIdx * 3] = initialShape.normals[pIdx * 3] || 0;
        normals[pIdx * 3 + 1] = initialShape.normals[pIdx * 3 + 1] || 1;
        normals[pIdx * 3 + 2] = initialShape.normals[pIdx * 3 + 2] || 0;

        seeds[pIdx] = Math.random();
        pIdx++;
      }
    }

    renderGeometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    renderGeometry.setAttribute("aSimUv", new THREE.BufferAttribute(uvs, 2));
    renderGeometry.setAttribute("aNormal", new THREE.BufferAttribute(normals, 3));
    renderGeometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));

    const renderMaterial = new THREE.ShaderMaterial({
      vertexShader: renderVertexShader,
      fragmentShader: renderFragmentShader,
      uniforms: {
        uPosTexture: { value: null },
        uVelTexture: { value: null },
        uTurntableAngle: { value: 0 },
        uLightDir: { value: new THREE.Vector3(0.2, 1.0, 0.5) },
        uBaseSize: { value: CONFIG.baseSize },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
        uScale: { value: 340.0 },
        uBaseColor: { value: new THREE.Vector3(...CONFIG.particleColor) },
        uChannelColor: { value: new THREE.Color(CHANNELS[channelIndex].themeColor) },
      },
      transparent: true,
      depthWrite: true,
    });

    const particleMesh = new THREE.Points(renderGeometry, renderMaterial);
    scene.add(particleMesh);

    // ── Post-Processing Pipeline (CHANGE 6) ──────────────────────────────────
    let composer: EffectComposer | null = null;
    if (CONFIG.bloom) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      const bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        0.42, // Bloom strength
        0.55, // Bloom radius
        0.82  // Bloom threshold
      );
      composer.addPass(bloomPass);
      composer.addPass(new OutputPass());
    }

    // ── Cursor Interaction & Smooth Mouse Raycasting (CHANGE 4) ──────────────
    const pointer = {
      x: 0,
      y: 0,
      targetWorld: new THREE.Vector3(999, 999, 999),
      smoothWorld: new THREE.Vector3(999, 999, 999),
      velocity: new THREE.Vector3(0, 0, 0),
      prevPos: new THREE.Vector3(999, 999, 999),
      speed: 0,
      isHovered: false,
      lastMoveTime: performance.now(),
    };

    const raycaster = new THREE.Raycaster();
    const logoCenterPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0); // Plane through logo center facing camera
    const intersectionPoint = new THREE.Vector3();

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      pointer.lastMoveTime = now;

      const rect = renderer.domElement.getBoundingClientRect();
      const ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);

      pointer.x = ndcX;
      pointer.y = ndcY;

      // Check if cursor is over the active canvas area
      const isInside = e.clientX >= rect.left && e.clientX <= rect.right &&
                       e.clientY >= rect.top && e.clientY <= rect.bottom;
      pointer.isHovered = isInside;

      if (isInside) {
        setReticle({ x: e.clientX, y: e.clientY, visible: true, isClicking: clickBurstTimer > 0 });
        raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);
        if (raycaster.ray.intersectPlane(logoCenterPlane, intersectionPoint)) {
          pointer.targetWorld.copy(intersectionPoint);
        }
      } else {
        setReticle((prev) => ({ ...prev, visible: false }));
        pointer.targetWorld.set(999, 999, 999);
      }
    };

    // EMP Singularity & Shockwave trigger on click/tap
    let clickBurstTimer = 0;
    const onPointerDown = () => {
      clickBurstTimer = 0.58; // Trigger EMP Singularity & Supersonic Shockwave
      playEmpSound();
      setReticle((prev) => ({ ...prev, isClicking: true }));
      setTimeout(() => setReticle((prev) => ({ ...prev, isClicking: false })), 550);
    };

    const onMouseLeave = () => {
      setReticle((prev) => ({ ...prev, visible: false, isClicking: false }));
      pointer.isHovered = false;
      pointer.targetWorld.set(999, 999, 999);
      pointer.smoothWorld.set(999, 999, 999);
      pointer.velocity.set(0, 0, 0);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave, { passive: true });

    // ── Responsive UI Framing & Distance Calculation (CHANGE 7) ──────────────
    const onResize = () => {
      if (!container) return;
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || window.innerHeight;

      // 1. Measure real UI bounds: nav and tabs
      const navEl = document.querySelector("header") || document.querySelector("nav");
      const navHeight = navEl ? navEl.getBoundingClientRect().height : 64;
      // Dock height: caption + stacked tabs + open button on phones, single row from sm
      const tabsHeight = width < 640 ? 200 : 130;
      const padding = 24;
      const availableHeight = Math.max(300, height - navHeight - tabsHeight - 2 * padding);

      // 2. Compute camera distance so logo occupies ~62% of availableHeight
      const worldHeight = CONFIG.logoHeight + 0.4;
      const fovRad = THREE.MathUtils.degToRad(camera.fov);
      const targetDist = (worldHeight / 0.62 * (height / availableHeight)) / (2 * Math.tan(fovRad / 2));
      camera.position.z = Math.max(7.5, targetDist);

      // Shift camera look-at Y so logo is centered in available area
      const centerRatio = (navHeight + availableHeight / 2) / height;
      const lookAtY = 1.55 - (centerRatio - 0.5) * 1.2;
      camera.lookAt(0, lookAtY, 0);

      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

      if (composer) {
        composer.setSize(width, height);
      }
    };

    const ro = new ResizeObserver(onResize);
    ro.observe(container);
    onResize();

    // ── Animation Loop & State Machine (CHANGE 8) ─────────────────────────────
    let rafId: number;
    let clock = new THREE.Clock();
    let currentChannel = CHANNELS[channelIndex].id;
    let turntableAngle = 0;
    let currentTurntableSpeed = CONFIG.turntableSpeed;

    // State machine for logo transition: HOLD -> DISSOLVE -> REFORM -> HOLD
    let morphState: "HOLD" | "DISSOLVE" | "REFORM" = "HOLD";
    let stateElapsed = 0;
    let targetChannel = currentChannel;

    const startLogoTransition = (newChannelId: HologramChannel) => {
      if (morphState !== "HOLD") return;
      targetChannel = newChannelId;
      morphState = "DISSOLVE";
      stateElapsed = 0;
      setIsTransitioning(true);
      playSynthesizerChime(587.33);

      // Optional hook: dispatch custom event 'logo:change'
      window.dispatchEvent(new CustomEvent("logo:change", { detail: { channel: newChannelId } }));
    };

    // Watch channelIndex changes from props / state
    const activeChannelId = CHANNELS[channelIndex].id;
    if (activeChannelId !== currentChannel && morphState === "HOLD") {
      startLogoTransition(activeChannelId);
    }

    // Adaptive performance monitor (CHANGE 7 Step 7)
    let frameTimes: number[] = [];
    let isQualityReduced = false;

    const render = () => {
      rafId = requestAnimationFrame(render);
      const dt = Math.min(clock.getDelta(), 0.033);
      const elapsed = clock.getElapsedTime();

      // Adaptive quality monitoring
      frameTimes.push(dt);
      if (frameTimes.length > 60) {
        frameTimes.shift();
        const avgDt = frameTimes.reduce((a, b) => a + b, 0) / 60;
        if (avgDt > 0.020 && !isQualityReduced) {
          isQualityReduced = true;
          if (composer) composer = null; // Disable bloom on low-end
        }
      }

      // Check queued transitions
      if (morphState === "HOLD" && queuedChannelRef.current !== null) {
        const next = queuedChannelRef.current;
        queuedChannelRef.current = null;
        setChannelIndex(next);
      }

      // ── CHANGE 8: State Machine Execution ──────────────────────────────────
      let dissolveProgress = 0.0;
      if (morphState === "DISSOLVE") {
        stateElapsed += dt;
        dissolveProgress = Math.min(1.0, stateElapsed / CONFIG.dissolveTime);
        currentTurntableSpeed = THREE.MathUtils.lerp(CONFIG.dissolveSpin, CONFIG.turntableSpeed, dissolveProgress);

        // Camera subtle push-in (-6% distance) at peak of dissolve
        camera.position.z = THREE.MathUtils.lerp(camera.position.z, camera.position.z * 0.94, 0.08);

        // At t = 0.35s: swap home positions and normals to target logo
        if (stateElapsed >= 0.35 && currentChannel !== targetChannel) {
          currentChannel = targetChannel;
          const newShape = pointClouds[targetChannel];
          const normAttr = renderGeometry.attributes.aNormal as THREE.BufferAttribute;

          for (let i = 0; i < N; i++) {
            targetData[i * 4] = newShape.positions[i * 3];
            targetData[i * 4 + 1] = newShape.positions[i * 3 + 1] + 1.55;
            targetData[i * 4 + 2] = newShape.positions[i * 3 + 2];
            targetData[i * 4 + 3] = 1.0;

            normAttr.setXYZ(i, newShape.normals[i * 3], newShape.normals[i * 3 + 1], newShape.normals[i * 3 + 2]);
          }
          dtTarget.needsUpdate = true;
          normAttr.needsUpdate = true;
        }

        if (stateElapsed >= CONFIG.dissolveTime) {
          morphState = "REFORM";
          stateElapsed = 0;
        }
      } else if (morphState === "REFORM") {
        stateElapsed += dt;
        const reformProgress = Math.min(1.0, stateElapsed / CONFIG.reformTime);
        currentTurntableSpeed = THREE.MathUtils.lerp(currentTurntableSpeed, CONFIG.turntableSpeed, 0.08);

        if (stateElapsed >= CONFIG.reformTime) {
          morphState = "HOLD";
          stateElapsed = 0;
          setIsTransitioning(false);
          currentTurntableSpeed = CONFIG.turntableSpeed;
        }
      } else {
        currentTurntableSpeed = CONFIG.turntableSpeed;
      }

      // Continuous turntable rotation
      turntableAngle += dt * currentTurntableSpeed;

      // ── Cursor Smooth Lerp & Velocity (CHANGE 4) ───────────────────────────
      if (pointer.isHovered && pointer.targetWorld.x < 500.0) {
        if (pointer.smoothWorld.x > 500.0) {
          pointer.smoothWorld.copy(pointer.targetWorld);
          pointer.prevPos.copy(pointer.targetWorld);
        } else {
          pointer.smoothWorld.lerp(pointer.targetWorld, 0.35);
        }

        pointer.velocity.subVectors(pointer.smoothWorld, pointer.prevPos).divideScalar(dt || 0.016);
        pointer.prevPos.copy(pointer.smoothWorld);

        // Clamp mouseVelocity to length 12 world units/s
        const velLen = pointer.velocity.length();
        if (velLen > 12.0) {
          pointer.velocity.multiplyScalar(12.0 / velLen);
        }
        pointer.speed = pointer.velocity.length();
      } else {
        pointer.smoothWorld.set(999, 999, 999);
        pointer.prevPos.set(999, 999, 999);
        pointer.velocity.set(0, 0, 0);
        pointer.speed = 0;
      }

      // ── Quantum EMP Singularity Collapse + Supersonic Shockwave Physics ─────
      let currentClickBurst = 0;
      if (clickBurstTimer > 0) {
        if (clickBurstTimer > 0.38) {
          // Phase 1: Singularity Gravitational Collapse (inward pull, duration 0.20s)
          const collapseFraction = (clickBurstTimer - 0.38) / 0.20;
          currentClickBurst = -collapseFraction; // Negative signals inward pull in shader
        } else {
          // Phase 2: Supersonic Shockwave Detonation (outward blast, duration 0.38s)
          const blastFraction = clickBurstTimer / 0.38;
          currentClickBurst = blastFraction; // Positive signals outward blast in shader
        }
        clickBurstTimer -= dt;
      }

      // ── Camera Parallax (Reduced by 25% for stability) ─────────────────────
      const targetCamX = pointer.x * 0.45;
      const targetCamY = 1.0 + pointer.y * 0.1875;
      camera.position.x += (targetCamX - camera.position.x) * 0.04;
      camera.position.y += (targetCamY - camera.position.y) * 0.04;

      // Platform tilts gently with pointer (reduced movement by 25%)
      pedestalGroup.rotation.z = -pointer.x * 0.0225;
      pedestalGroup.rotation.x = pointer.y * 0.015;

      // Overhead halo light emissive pulse (0.92 to 1.0 over 4s sine)
      const pulse = 0.96 + 0.04 * Math.sin((elapsed * Math.PI * 2) / 4.0);
      haloMat.color.setRGB(pulse, pulse, pulse);

      // Animate electric purple platform glowing flare
      flareMat.uniforms.uTime.value = elapsed;
      flareMesh.rotation.z = elapsed * 0.12;

      // Animate ambient dust specks & subtle orbital drift
      dustPoints.rotation.y = elapsed * 0.04;

      const dArr = dustGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < dustCount; i++) {
        dArr[i * 3 + 1] += dt * 0.08;
        if (dArr[i * 3 + 1] > 4.5) dArr[i * 3 + 1] = 0.0;
      }
      dustGeo.attributes.position.needsUpdate = true;

      // ── Update GPGPU Uniforms & Step Simulation ────────────────────────────
      velUniforms["uTime"].value = elapsed;
      velUniforms["uDelta"].value = dt;
      velUniforms["uTurntableAngle"].value = turntableAngle;
      velUniforms["uMouseWorld"].value.copy(pointer.smoothWorld);
      velUniforms["uMouseVel"].value.copy(pointer.velocity);
      velUniforms["uMouseSpeed"].value = pointer.speed;
      velUniforms["uIsHovered"].value = pointer.isHovered ? 1.0 : 0.0;
      velUniforms["uClickBurst"].value = currentClickBurst;
      velUniforms["uDissolveProgress"].value = dissolveProgress;

      posUniforms["uDelta"].value = dt;
      posUniforms["uMouseWorld"].value.copy(pointer.smoothWorld);
      posUniforms["uIsHovered"].value = pointer.isHovered ? 1.0 : 0.0;
      posUniforms["uClickBurst"].value = currentClickBurst;
      posUniforms["uDissolveProgress"].value = dissolveProgress;

      gpuCompute.compute();

      // Pass computed simulation textures to render material
      renderMaterial.uniforms.uPosTexture.value = gpuCompute.getCurrentRenderTarget(posVariable).texture;
      renderMaterial.uniforms.uVelTexture.value = gpuCompute.getCurrentRenderTarget(velVariable).texture;
      renderMaterial.uniforms.uTurntableAngle.value = turntableAngle;
      renderMaterial.uniforms.uChannelColor.value.lerp(new THREE.Color(CHANNELS[channelIndex].themeColor), 0.08);

      if (composer) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("mouseleave", onMouseLeave);

      stageGeo.dispose();
      stageMat.dispose();
      stageTorusGeo.dispose();
      stageTorusMat.dispose();
      flareGeo.dispose();
      flareMat.dispose();
      haloGeo.dispose();
      haloMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      renderGeometry.dispose();
      renderMaterial.dispose();
      pmremGenerator.dispose();
      roomEnv.dispose();
      renderer.dispose();
      if (composer) composer.dispose();
      if (renderer.domElement.parentElement) {
        renderer.domElement.parentElement.removeChild(renderer.domElement);
      }
    };
  }, [channelIndex]);

  return (
    <div className="relative w-full h-[calc(100svh-4rem)] min-h-[600px] flex items-center justify-center overflow-hidden select-none bg-black">
      {/* ── Background Cyber Grid Overlay ── */}
      <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" />

      {/* ── Volumetric Electric-Purple & Steel-Blue Ambient Radial Aura ── */}
      <div
        className="absolute inset-0 pointer-events-none transition-all duration-1000 blur-3xl opacity-35"
        style={{
          background: "radial-gradient(circle at 50% 55%, rgba(168, 85, 247, 0.22) 0%, rgba(110, 142, 174, 0.10) 35%, rgba(13, 17, 22, 0.6) 65%, #000000 95%)",
        }}
      />

      {/* ── Tactical Holographic Cursor Reticle (Custom Cyber Security HUD) ── */}
      {reticle.visible && (
        <div
          className="pointer-events-none fixed z-40 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-150 hidden md:block"
          style={{ left: reticle.x, top: reticle.y }}
        >
          {/* Central Target Crosshair & Corner Brackets */}
          <div className="relative flex items-center justify-center w-10 h-10">
            <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-[#38bdf8]" />
            <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-[#38bdf8]" />
            <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-[#38bdf8]" />
            <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-[#38bdf8]" />
            <div className="w-1.5 h-1.5 rounded-full bg-[#38bdf8] shadow-[0_0_8px_#38bdf8]" />

            {/* EMP Shockwave Ripple Ring on Click */}
            {reticle.isClicking && (
              <div className="absolute inset-0 rounded-full border-2 border-[#C084FC] animate-ping" />
            )}
          </div>

          {/* Floating Dynamic Telemetry Badge */}
          <div className="absolute left-8 top-0 whitespace-nowrap font-mono text-[9px] tracking-wider text-[#A5ADB6] bg-[#0D1116]/90 border border-[#28313B] px-2 py-0.5 rounded backdrop-blur-md shadow-lg flex flex-col gap-0.5 pointer-events-none">
            <span className="text-[#38bdf8] flex items-center gap-1 font-semibold">
              <span className="w-1 h-1 bg-[#38bdf8] rounded-full animate-pulse" />
              FLUX_AIM // 0x6E8EAE
            </span>
            <span className="text-[#6F7882]">MODE // QUANTUM_LATTICE</span>
          </div>
        </div>
      )}

      {/* ── Precision Cyber Reticle Corner Brackets ── */}
      <div className="hidden md:block absolute top-8 left-8 w-5 h-5 border-t-2 border-l-2 border-[#28313B]/80 pointer-events-none" />
      <div className="hidden md:block absolute top-8 right-8 w-5 h-5 border-t-2 border-r-2 border-[#28313B]/80 pointer-events-none" />
      <div className="hidden md:block absolute bottom-8 left-8 w-5 h-5 border-b-2 border-l-2 border-[#28313B]/80 pointer-events-none" />
      <div className="hidden md:block absolute bottom-8 right-8 w-5 h-5 border-b-2 border-r-2 border-[#28313B]/80 pointer-events-none" />

      {/* ── Top-Left Institutional Identity with Glowing Cyber Beacon ── */}
      <div className="absolute top-8 left-8 sm:left-14 z-20 pointer-events-auto flex items-center gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#6E8EAE] animate-pulse shadow-[0_0_14px_#6E8EAE]" />
          <span className="font-heading font-extrabold text-[#F2F4F5] text-xl sm:text-2xl tracking-tight select-none">
            CPSET
          </span>
        </div>
        <span className="hidden sm:inline-block text-[10px] font-mono text-[#A5ADB6] tracking-widest px-3 py-1 rounded-full border border-[#28313B] bg-[#0D1116]/85 backdrop-blur-md">
          COE // HOLOGRAPHIC_SIMULATION
        </span>
      </div>

      {/* ── Top-Right System Status Telemetry ── */}
      <div className="hidden sm:flex absolute top-8 right-8 sm:right-14 z-20 items-center gap-3 pointer-events-none font-mono text-[10px] text-[#6F7882] tracking-widest">
        <div className="px-3 py-1 rounded-full border border-[#28313B] bg-[#0D1116]/80 backdrop-blur-md flex items-center gap-2.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#6E8EAE] animate-ping" />
          <span className="text-[#A5ADB6]">102.4K_PARTICLES</span>
          <span className="text-[#28313B]">|</span>
          <span className="text-[#6E8EAE]">60_FPS</span>
          <span className="text-[#28313B]">|</span>
          <span className="text-[#91A9C2]">ENCRYPTED</span>
        </div>
      </div>

      {/* ── Minimalistic Mid-Height Lateral Telemetry (Adjusted vertically) ── */}
      <div className="hidden lg:flex absolute left-8 lg:left-14 top-[32%] -translate-y-1/2 z-20 flex-col gap-1.5 pointer-events-none select-none font-mono text-[10px] text-[#6F7882] tracking-widest">
        <div className="flex items-center gap-2 text-[#A5ADB6]">
          <span className="w-1.5 h-1.5 bg-[#6E8EAE] rounded-full animate-pulse" />
          <span>SYS.ID // 0x6E8EAE</span>
        </div>
        <span>FIELD // GPGPU_DYNAMICS</span>
        <span>TURNTABLE // 0.35_RAD/S</span>
        <span className="text-[#6E8EAE]/80 mt-1 font-semibold">[ &gt; SPHERICAL_IMPOSTORS ]</span>
      </div>

      {/* ── Right corner: live channel readout (igloo-style manifesto block, lg+) ── */}
      <div
        key={`readout-${currentCfg.id}`}
        aria-live="polite"
        className="hidden lg:flex absolute right-8 lg:right-14 top-[30%] -translate-y-1/2 z-20 w-[19rem] flex-col items-end gap-3 pointer-events-none select-none text-right font-mono"
      >
        <p className="text-[11px] tracking-[0.2em] text-[#6E8EAE]">
          <span aria-hidden className="text-[#3a4654]">//////</span> {currentCfg.tag}
        </p>
        <p className="text-base text-[#F2F4F5] tracking-wide">{currentCfg.handle}</p>
        <p className="text-[11px] leading-relaxed text-[#8b96a3]">{currentCfg.sublabel}</p>
        <p className="text-[10px] tracking-widest text-[#4d5966]">
          {String(channelIndex + 1).padStart(2, "0")} / {String(CHANNELS.length).padStart(2, "0")}
        </p>
      </div>

      {/* ── Minimalistic Lateral Traversal Arrows (Left & Right Flanking the Mesh) ── */}
      <button
        onClick={() => cycleChannel(-1)}
        disabled={isTransitioning}
        aria-label="Previous Holographic Channel"
        className="absolute left-2 sm:left-6 md:left-10 lg:left-14 top-1/2 -translate-y-1/2 z-30 group p-4 sm:p-5 flex items-center justify-center transition-all duration-300 disabled:opacity-25 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#6E8EAE] rounded-lg cursor-pointer"
        title="Previous Channel"
      >
        <div className="relative flex items-center transition-transform duration-300 group-hover:-translate-x-2">
          <svg
            width="58"
            height="26"
            viewBox="0 0 58 26"
            fill="none"
            className="stroke-[#C9D5E1]/70 group-hover:stroke-white transition-colors duration-300 drop-shadow-[0_0_10px_rgba(201,213,225,0.45)]"
            style={{ strokeWidth: "1.3" }}
          >
            {/* Long horizontal shaft */}
            <line x1="56" y1="13" x2="3" y2="13" strokeLinecap="round" />
            {/* Minimalistic open chevron arrowhead pointing left */}
            <polyline points="15,4 3,13 15,22" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </button>

      <button
        onClick={() => cycleChannel(1)}
        disabled={isTransitioning}
        aria-label="Next Holographic Channel"
        className="absolute right-2 sm:right-6 md:right-10 lg:right-14 top-1/2 -translate-y-1/2 z-30 group p-4 sm:p-5 flex items-center justify-center transition-all duration-300 disabled:opacity-25 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#6E8EAE] rounded-lg cursor-pointer"
        title="Next Channel"
      >
        <div className="relative flex items-center transition-transform duration-300 group-hover:translate-x-2">
          <svg
            width="58"
            height="26"
            viewBox="0 0 58 26"
            fill="none"
            className="stroke-[#C9D5E1]/70 group-hover:stroke-white transition-colors duration-300 drop-shadow-[0_0_10px_rgba(201,213,225,0.45)]"
            style={{ strokeWidth: "1.3" }}
          >
            {/* Long horizontal shaft */}
            <line x1="2" y1="13" x2="55" y2="13" strokeLinecap="round" />
            {/* Minimalistic open chevron arrowhead pointing right */}
            <polyline points="43,4 55,13 43,22" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </button>

      {/* ── 3D WebGL Canvas ──
          touch-pan-y: phones can still scroll the page vertically over the scene;
          a horizontal swipe switches channel (see onPointerDown/Up). */}
      <div
        ref={containerRef}
        onPointerDown={(e) => {
          swipeRef.current = { x: e.clientX, y: e.clientY, t: performance.now() };
        }}
        onPointerUp={(e) => {
          const s = swipeRef.current;
          swipeRef.current = null;
          if (!s || e.pointerType === "mouse") return;
          const dx = e.clientX - s.x;
          const dy = e.clientY - s.y;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5 && performance.now() - s.t < 700) {
            cycleChannel(dx < 0 ? 1 : -1);
          }
        }}
        onPointerCancel={() => {
          swipeRef.current = null;
        }}
        className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing touch-pan-y select-none z-10"
      />

      {/* ── Sound Toggle: top-right on phones (clear of the dock), bottom-left from md ── */}
      <div className="absolute top-6 right-4 md:top-auto md:right-auto md:bottom-8 md:left-14 z-30 pointer-events-auto">
        <button
          type="button"
          onClick={() => {
            const next = !soundEnabled;
            setSoundEnabled(next);
            if (next) playSynthesizerChime(587.33);
          }}
          aria-pressed={soundEnabled}
          className="flex min-h-[44px] items-center gap-2 px-3 md:px-0 rounded-lg border border-[#28313B]/80 md:border-transparent bg-[#0D1116]/80 md:bg-transparent backdrop-blur-md md:backdrop-blur-none text-xs text-[#A5ADB6] hover:text-[#F2F4F5] active:scale-[0.97] transition-all select-none font-mono focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E8EAE]"
        >
          {soundEnabled ? (
            <Volume2 aria-hidden className="h-4 w-4 text-[#6E8EAE]" />
          ) : (
            <VolumeX aria-hidden className="h-4 w-4 text-[#6F7882]" />
          )}
          <span>Sound: {soundEnabled ? "On" : "Off"}</span>
        </button>
      </div>

      {/* ── Bottom Dock: channel readout + selector + open action ── */}
      <div className="absolute inset-x-3 bottom-3 sm:inset-x-auto sm:bottom-8 sm:left-1/2 sm:-translate-x-1/2 z-20 flex flex-col items-stretch sm:items-center gap-3 pointer-events-auto">
        {/* Channel readout (HUD caption) */}
        <div
          key={currentCfg.id}
          aria-live="polite"
          className="hud-in lg:hidden mx-auto w-fit max-w-full text-center select-none rounded-xl border border-[#28313B]/70 bg-[#05070A]/75 px-4 py-2 backdrop-blur-md"
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#6E8EAE]">{currentCfg.tag}</p>
          <p className="mt-1 font-mono text-sm text-[#F2F4F5] tracking-wide">{currentCfg.handle}</p>
          <p className="mt-0.5 text-[11px] text-[#8b96a3] max-w-[34ch] mx-auto leading-snug">{currentCfg.sublabel}</p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2 p-1.5 rounded-2xl border border-[#28313B]/90 bg-[#0D1116]/85 backdrop-blur-2xl shadow-[0_8px_32px_rgba(0,0,0,0.8),0_0_25px_rgba(110,142,174,0.15)] transition-colors duration-300 hover:border-[#6E8EAE]/60">
          {/* Node Tabs */}
          <div role="tablist" aria-label="CPSET channels" className="grid grid-cols-3 sm:flex sm:items-center gap-1.5">
            {CHANNELS.map((ch, idx) => {
              const isActive = idx === channelIndex;
              return (
                <button
                  key={ch.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    if (idx !== channelIndex && !isTransitioning) {
                      setChannelIndex(idx);
                    }
                  }}
                  disabled={isTransitioning}
                  className={`flex min-h-[44px] sm:min-h-[36px] items-center justify-center gap-2 px-2 sm:px-4 rounded-xl font-mono text-[11px] sm:text-xs transition-all duration-300 active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#6E8EAE] ${
                    isActive
                      ? "bg-[#121820] text-[#F2F4F5] border border-[#6E8EAE]/60 shadow-[0_0_15px_rgba(110,142,174,0.25)] font-semibold"
                      : "text-[#A5ADB6] hover:text-[#F2F4F5] hover:bg-[#121820]/50 border border-transparent"
                  }`}
                >
                  <span
                    aria-hidden
                    className={`w-2 h-2 shrink-0 rounded-full transition-all duration-300 ${isActive ? "scale-110" : "opacity-60"}`}
                    style={{
                      backgroundColor: ch.themeColor,
                      boxShadow: isActive ? `0 0 10px ${ch.themeColor}` : "none",
                    }}
                  />
                  <span className="tracking-wide">{ch.label}</span>
                </button>
              );
            })}
          </div>

          {/* External Link Direct Trigger */}
          <a
            href={currentCfg.url}
            target="_blank"
            rel="noopener noreferrer"
            className="sm:ml-1 flex min-h-[44px] sm:min-h-[36px] items-center justify-center gap-2 px-4 rounded-xl bg-[#6E8EAE]/15 hover:bg-[#6E8EAE]/25 border border-[#6E8EAE]/40 text-[#F2F4F5] hover:text-white active:scale-[0.97] transition-all text-xs font-mono focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#6E8EAE]"
          >
            <span className="text-[11px] tracking-wider">
              <span className="sm:hidden">Open {currentCfg.label}</span>
              <span className="hidden sm:inline">OPEN</span>
            </span>
            <ExternalLink aria-hidden className="w-3.5 h-3.5 text-[#6E8EAE]" />
            <span className="sr-only">(opens {currentCfg.label} in a new tab)</span>
          </a>
        </div>

        {/* Interactive Guidance Micro-Label (device-aware) */}
        <div className="hidden md:flex mx-auto w-fit items-center justify-center gap-3 rounded-full bg-[#05070A]/70 px-3 py-1 backdrop-blur-md font-mono text-[10px] text-[#8b96a3] tracking-wider select-none">
          <span>← → KEYS OR TABS TO NAVIGATE</span>
          <span aria-hidden>•</span>
          <span>HOVER TO SCATTER</span>
          <span aria-hidden>•</span>
          <span>CLICK FOR PULSE</span>
        </div>
        <div className="flex md:hidden mx-auto w-fit items-center justify-center gap-2 rounded-full bg-[#05070A]/70 px-3 py-1 backdrop-blur-md font-mono text-[10px] text-[#8b96a3] tracking-wider select-none">
          <span>SWIPE TO SWITCH</span>
          <span aria-hidden>•</span>
          <span>TAP FOR PULSE</span>
        </div>
      </div>
    </div>
  );
}
