"use client";

import dynamic from "next/dynamic";
import CiphertextRain from "@/components/ui/CiphertextRain";

const GhostFibers = dynamic(() => import("@/components/ui/GhostFibers"), {
  ssr: false,
});

export default function AmbientVoidBackground() {
  return (
    <>
      {/* ── Fixed Cosmic Purple Ribbon Particle Wave (GhostFibers) ──────── */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-40">
        <GhostFibers
          glowColor="#8b5cf6"
          layers={3}
          twist={1.2}
          threads={72}
          fiberStyle="dots"
          depthOfField={0.85}
          hoverEffect="focus"
          intro={false}
          mouseInteraction={true}
          waves={1}
          volume={0.7}
          spread={1}
          scale={1}
          particles={0.5}
          sparkle={0.5}
          glow={0.8}
          brightness={1}
          vignette={0.3}
          grain={0.06}
          style={{ width: "100%", height: "100%" }}
        />
      </div>

      {/* ── Ambient Drifting Cryptographic Ciphertext Rain Layer ─────────── */}
      <CiphertextRain />

      {/* ── Soft Deep Cosmic Violet Nebula Glow Spots ────────────────────── */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            "radial-gradient(ellipse 75% 45% at 50% 12%, rgba(124, 58, 237, 0.16) 0%, rgba(30, 10, 60, 0.05) 50%, transparent 80%), radial-gradient(ellipse 65% 40% at 50% 75%, rgba(110, 142, 174, 0.10) 0%, transparent 70%)",
        }}
      />
    </>
  );
}

