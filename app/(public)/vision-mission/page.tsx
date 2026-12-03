import Link from "next/link";
import { ChevronRight, Shield, Radio } from "lucide-react";
import VisionMission from "@/components/sections/VisionMission";
import AmbientVoidBackground from "@/components/ui/AmbientVoidBackground";

export const metadata = {
  title: "Vision & Mission — CPSET",
  description:
    "Our vision and strategic pillars driving CPSET's mission in cybersecurity research, cyber ranges, and emerging technology education.",
};

export default function Page() {
  return (
    <main className="relative min-h-screen bg-black overflow-x-hidden pt-24 pb-20">
      {/* ── Client-Side Ambient Cosmic Void Background ── */}
      <AmbientVoidBackground />

      {/* ── Page Foreground Content ── */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Tactical Breadcrumb & Telemetry Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-slate-400 mb-8 border-b border-purple-500/15 pb-4">
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="flex items-center gap-1.5 text-slate-400 hover:text-cyan-400 transition-colors"
            >
              <Shield className="w-3.5 h-3.5 text-purple-400" />
              <span>CPSET Node</span>
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-purple-500/50" />
            <span className="text-purple-300 font-medium">Vision & Mission</span>
          </div>

          <div className="flex items-center gap-3 text-[11px] text-[#6E8EAE]">
            <span className="hidden sm:inline-flex items-center gap-1.5">
              <Radio className="w-3 h-3 text-emerald-400 animate-pulse" />
              <span className="text-slate-400">NODE // CU-AIT</span>
            </span>
            <span className="rounded border border-purple-500/30 bg-purple-950/30 px-2 py-0.5 text-purple-300">
              CLEARANCE: PUBLIC
            </span>
          </div>
        </div>

        {/* Vision & Mission Core Component */}
        <VisionMission />
      </div>
    </main>
  );
}
