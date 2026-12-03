"use client";

import React from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { fadeInUp } from "@/lib/motion";
import AnimatedText from "@/components/ui/AnimatedText";

const ParticleHologramChamber = dynamic(
  () => import("@/components/connect/ParticleHologramChamber"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full max-w-5xl mx-auto aspect-square max-h-[580px] rounded-3xl border border-white/10 bg-slate-950 flex flex-col items-center justify-center gap-3 text-slate-500 font-mono text-sm">
        <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
        <span>INITIALIZING 3D PARTICLE MATRIX...</span>
      </div>
    ),
  }
);

export default function ConnectTiles() {
  return (
    <div className="relative w-full overflow-hidden">
      {/* 3D Holographic Particle Matrix Chamber - Full Bleed on Background */}
      <ParticleHologramChamber />
    </div>
  );
}
