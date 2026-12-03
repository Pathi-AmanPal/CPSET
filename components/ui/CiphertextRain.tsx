"use client";

import { useEffect, useRef } from "react";

interface CipherParticle {
  x: number;
  y: number;
  speed: number;
  text: string;
  opacity: number;
  size: number;
  color: string;
}

const CIPHER_TOKENS = [
  "0x7F4A",
  "SHA-256",
  "AES-256-GCM",
  "ZERO-KNOWLEDGE",
  "DIFFIE-HELLMAN",
  "LATTICE-PQC",
  "ECC-P521",
  "01001100",
  "11010010",
  "ZK-STARK",
  "POST-QUANTUM",
  "QKD-NODE",
  "CTF::EXPLOIT",
  "ENTROPY_0.98",
  "CIPHER_INIT",
  "CU-AIT-COE",
  "SCADA_SHIELD",
  "SOVEREIGN_ID",
  "0xFF",
  "HMAC-SHA512",
  "BUFFER_ALLOC",
  "ROOT_CERT",
];

const COLORS = [
  "rgba(168, 85, 247, 0.45)", // electric purple
  "rgba(139, 92, 246, 0.35)", // violet
  "rgba(110, 142, 174, 0.40)", // CPSET steel-blue
  "rgba(56, 189, 248, 0.35)",  // cyan-ice
  "rgba(192, 132, 252, 0.40)", // lavender highlight
];

export default function CiphertextRain() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let animId: number;
    let width = 0;
    let height = 0;

    const particles: CipherParticle[] = [];
    const count = typeof window !== "undefined" && window.innerWidth < 768 ? 22 : 48;

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    resize();
    window.addEventListener("resize", resize);

    // Initialize particles
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        speed: 0.25 + Math.random() * 0.45,
        text: CIPHER_TOKENS[Math.floor(Math.random() * CIPHER_TOKENS.length)],
        opacity: 0.08 + Math.random() * 0.16,
        size: 9 + Math.random() * 3,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      });
    }

    let lastTokenSwap = 0;

    const render = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      ctx.font = '10px "JetBrains Mono", Consolas, monospace';

      // Randomly mutate a token occasionally for realistic cipher stream feel
      if (time - lastTokenSwap > 600) {
        const randIndex = Math.floor(Math.random() * particles.length);
        particles[randIndex].text =
          CIPHER_TOKENS[Math.floor(Math.random() * CIPHER_TOKENS.length)];
        lastTokenSwap = time;
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.y -= p.speed;

        // Wrap around bottom to top
        if (p.y < -30) {
          p.y = height + 20;
          p.x = Math.random() * width;
          p.text = CIPHER_TOKENS[Math.floor(Math.random() * CIPHER_TOKENS.length)];
        }

        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.opacity;
        ctx.fillText(p.text, p.x, p.y);
      }

      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full select-none"
    />
  );
}

