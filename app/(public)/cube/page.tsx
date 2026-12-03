"use client";

import dynamic from "next/dynamic";

const RubiksCube = dynamic(() => import("@/components/ui/rubiks-cube"), {
  ssr: false,
});

export default function CubePreview() {
  return (
    <main className="min-h-[100svh] flex flex-col items-center justify-start gap-3 px-4 pt-24 pb-10">
      <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-white tracking-tight text-center">
        Glassmorphism Rubik&apos;s Cube
      </h1>
      <p className="text-slate-400 font-mono text-xs text-center max-w-md">
        <span className="hidden [@media(hover:hover)]:inline">Hover to encrypt &middot; move away to decrypt &middot; drag to rotate</span>
        <span className="[@media(hover:hover)]:hidden">Tap to encrypt or decrypt &middot; drag to rotate</span>
      </p>
      <div className="w-[min(92vw,600px,calc(100svh-11.5rem))] min-w-[260px] aspect-square">
        <RubiksCube className="w-full h-full" />
      </div>
    </main>
  );
}
