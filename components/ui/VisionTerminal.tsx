"use client";

import React, { useEffect, useState, useRef } from "react";
import { useInView } from "framer-motion";
import { Terminal, RefreshCw, ShieldCheck, Cpu } from "lucide-react";

interface VisionTerminalProps {
  className?: string;
}

const TARGET_TEXT =
  "To be a globally recognized Cybersecurity Centre of Excellence — promoting education, research, innovation, and skill development in privacy, security, and emerging technologies.";

const CIPHER_CHARS = "01#%&§Δλ▓░▒XFA7890BCDEF";

export default function VisionTerminal({ className = "" }: VisionTerminalProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.35 });

  const [revealedLength, setRevealedLength] = useState(0);
  const [displayText, setDisplayText] = useState("");
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [executionCount, setExecutionCount] = useState(0);

  // Trigger decryption when scrolled into view or user re-runs
  useEffect(() => {
    if (!isInView && executionCount === 0) return;

    setIsDecrypting(true);
    setRevealedLength(0);

    let progress = 0;
    const totalChars = TARGET_TEXT.length;
    // Step speed: ~15ms per character creates an exhilarating 2-second decryption cascade
    const interval = setInterval(() => {
      progress += 2;
      if (progress >= totalChars) {
        progress = totalChars;
        setRevealedLength(totalChars);
        setDisplayText(TARGET_TEXT);
        setIsDecrypting(false);
        clearInterval(interval);
      } else {
        setRevealedLength(progress);

        // Generate scrambled preview for unrevealed letters
        const revealed = TARGET_TEXT.slice(0, progress);
        const scrambledCount = Math.min(8, totalChars - progress);
        let scrambled = "";
        for (let i = 0; i < scrambledCount; i++) {
          scrambled += CIPHER_CHARS[Math.floor(Math.random() * CIPHER_CHARS.length)];
        }
        setDisplayText(revealed + scrambled);
      }
    }, 18);

    return () => clearInterval(interval);
  }, [isInView, executionCount]);

  const handleRerun = () => {
    if (isDecrypting) return;
    setExecutionCount((prev) => prev + 1);
  };

  return (
    <div
      ref={containerRef}
      className={`relative mx-auto w-full max-w-5xl group ${className}`}
    >
      {/* ── Soft Ambient Violet Backdrop Aura ── */}
      <div
        className="pointer-events-none absolute -inset-2 rounded-3xl opacity-60 blur-2xl transition-all duration-700 group-hover:opacity-90"
        style={{
          background:
            "radial-gradient(ellipse 80% 50% at 50% 50%, rgba(168, 85, 247, 0.22) 0%, rgba(110, 142, 174, 0.12) 50%, transparent 80%)",
        }}
      />

      {/* ── Outer Chassis with Tactical Corner Brackets ── */}
      <div className="relative rounded-2xl border border-purple-500/30 bg-[#070412]/90 backdrop-blur-2xl shadow-[0_20px_60px_rgba(0,0,0,0.8),0_0_30px_rgba(168,85,247,0.15)] overflow-hidden transition-all duration-500 group-hover:border-purple-400/60 group-hover:shadow-[0_25px_70px_rgba(0,0,0,0.9),0_0_45px_rgba(168,85,247,0.25)]">
        
        {/* Tactical Corner Crosshair Brackets */}
        <span className="pointer-events-none absolute top-2 left-2 font-mono text-xs text-purple-400/60 select-none">┌</span>
        <span className="pointer-events-none absolute top-2 right-2 font-mono text-xs text-cyan-400/60 select-none">┐</span>
        <span className="pointer-events-none absolute bottom-2 left-2 font-mono text-xs text-purple-400/60 select-none">└</span>
        <span className="pointer-events-none absolute bottom-2 right-2 font-mono text-xs text-cyan-400/60 select-none">┘</span>

        {/* Delicate CRT Scanline Texture Layer */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.04] z-0"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, #000, #000 2px, transparent 2px, transparent 4px)",
          }}
        />

        {/* Moving Holographic Scan Glint Sweep */}
        <div className="pointer-events-none absolute inset-0 z-0 opacity-15 overflow-hidden">
          <div className="w-full h-24 bg-gradient-to-b from-transparent via-purple-400/20 to-transparent -translate-y-full animate-[scanline_6s_ease-in-out_infinite]" />
        </div>

        {/* ── High-Tech Terminal Window Header ── */}
        <div className="relative z-10 flex flex-wrap items-center justify-between border-b border-purple-500/20 bg-purple-950/20 px-4 sm:px-6 py-3 select-none gap-2">
          {/* Left: Window Status Buttons & Path */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80 shadow-[0_0_8px_rgba(244,63,94,0.6)]" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80 shadow-[0_0_8px_rgba(245,158,11,0.6)]" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
            </div>

            <div className="h-3.5 w-px bg-purple-500/30 hidden sm:block" />

            <div className="flex items-center gap-2 font-mono text-[11px] text-slate-300">
              <Terminal className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-slate-400 hidden md:inline">Administrator:</span>
              <span className="text-purple-300 font-semibold">PowerShell [CPSET-NODE-01]</span>
            </div>
          </div>

          {/* Right: Security Telemetry & Re-run Button */}
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 font-mono text-[10px] text-cyan-300/80 uppercase tracking-widest bg-cyan-950/40 border border-cyan-500/30 px-2.5 py-0.5 rounded-full">
              <span className={`w-1.5 h-1.5 rounded-full ${isDecrypting ? "bg-amber-400 animate-ping" : "bg-emerald-400 animate-pulse"}`} />
              <span>{isDecrypting ? "DECRYPTING_STREAM..." : "CIPHER_VERIFIED // OK"}</span>
            </div>

            <button
              onClick={handleRerun}
              disabled={isDecrypting}
              title="Re-run terminal decryption"
              className="flex items-center gap-1 font-mono text-[10px] text-purple-300/70 hover:text-purple-200 border border-purple-500/30 hover:border-purple-400/60 bg-purple-900/30 hover:bg-purple-800/40 px-2 py-0.5 rounded-md transition-all cursor-pointer disabled:opacity-40"
            >
              <RefreshCw className={`w-3 h-3 ${isDecrypting ? "animate-spin text-purple-400" : ""}`} />
              <span className="hidden sm:inline">RERUN</span>
            </button>
          </div>
        </div>

        {/* ── Terminal Body Content ── */}
        <div className="relative z-10 p-6 sm:p-10 md:p-12 text-left">
          
          {/* PowerShell Interactive Prompt Line */}
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs sm:text-sm mb-6 text-purple-300 select-none">
            <span className="text-cyan-400 font-bold tracking-tight">PS C:\CPSET\Governance\Vision&gt;</span>
            <span className="text-[#A5ADB6] font-medium">Get-VisionStatement</span>
            <span className="text-purple-400 font-mono text-xs">--format DecryptedStream</span>
            {/* Blinking phosphor terminal block cursor */}
            <span className="inline-block w-2.5 h-4 bg-cyan-400 shadow-[0_0_10px_#38bdf8] animate-[pulse_1s_ease-in-out_infinite]" />
          </div>

          {/* Decrypted Vision Statement Text */}
          <div className="min-h-[140px] sm:min-h-[120px] flex items-center">
            <h2 className="font-heading font-extrabold text-xl sm:text-2xl md:text-3xl lg:text-[2rem] text-white leading-relaxed tracking-tight">
              {displayText ? (
                <>
                  {/* Highlighted text styling */}
                  <span className="text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.25)]">
                    {displayText.slice(0, revealedLength)}
                  </span>
                  {/* Scrambled ciphertext tail during active decryption */}
                  {isDecrypting && (
                    <span className="font-mono text-purple-400 text-lg sm:text-xl font-normal ml-0.5 animate-pulse">
                      {displayText.slice(revealedLength)}
                    </span>
                  )}
                </>
              ) : (
                <span className="font-mono text-slate-600 text-base sm:text-lg animate-pulse">
                  [INITIALIZING CRYPTOGRAPHIC HANDSHAKE...]
                </span>
              )}
            </h2>
          </div>

          {/* Bottom Telemetry Strip inside Chassis */}
          <div className="mt-8 pt-5 border-t border-purple-500/15 flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono text-[#6F7882]">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1 text-[#91A9C2]">
                <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />
                <span>INTEGRITY_CHECK: PASS</span>
              </span>
              <span className="hidden sm:inline-flex items-center gap-1">
                <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                <span>LATENCY: 8ms</span>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-purple-400/80">HASH:</span>
              <span className="text-slate-400 tracking-wider">0x9F4B...72A1</span>
              <span className="text-emerald-400 font-semibold">[VERIFIED]</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

