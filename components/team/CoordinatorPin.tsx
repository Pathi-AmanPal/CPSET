"use client";

import { motion } from "framer-motion";
import { Quote, ShieldCheck, Sparkles } from "lucide-react";

interface CoordinatorPinProps {
  name: string;
  role: string;
  photo: string;
  bio: string;
  quote?: string;
}

export default function CoordinatorPin({ name, role, photo, bio, quote }: CoordinatorPinProps) {
  return (
    <motion.div
      className="relative max-w-2xl mx-auto"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
    >
      {/* Outer ambient glow */}
      <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-violet-600/20 via-purple-500/10 to-cyan-500/20 blur-xl opacity-70 pointer-events-none" />

      <div className="relative rounded-2xl border border-violet-500/30 bg-black/60 backdrop-blur-xl p-6 sm:p-8 shadow-[0_8px_32px_rgba(0,0,0,0.6)] overflow-hidden">
        {/* Subtle corner tech brackets */}
        <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-violet-400/50" />
        <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-violet-400/50" />
        <div className="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-violet-400/50" />
        <div className="absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-violet-400/50" />

        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 sm:gap-8">
          {/* Photo frame with glowing border */}
          <div className="relative shrink-0 group">
            <div className="w-32 h-36 sm:w-36 sm:h-44 rounded-xl overflow-hidden border-2 border-violet-400/40 shadow-[0_0_20px_rgba(139,92,246,0.25)] relative bg-[#090615]">
              <img
                src={photo}
                alt={name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
            </div>

            {/* Verification badge */}
            <div className="absolute -bottom-2 -right-2 bg-violet-600 text-white p-1.5 rounded-full shadow-lg border border-violet-300/40">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>

          {/* Details */}
          <div className="flex-1 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono tracking-wider uppercase bg-violet-500/15 text-violet-300 border border-violet-500/30">
                <Sparkles className="w-3 h-3 text-violet-400" />
                Faculty Director // Level 05
              </span>
              <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Active Faculty
              </span>
            </div>

            <h3 className="font-heading font-extrabold text-2xl sm:text-3xl text-white tracking-tight mb-1">
              {name}
            </h3>

            <p className="text-cyan-400 text-xs sm:text-sm font-mono font-medium mb-3">
              {role}
            </p>

            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed mb-4 font-sans">
              {bio}
            </p>

            {quote && (
              <div className="relative pl-4 border-l-2 border-violet-500/40 py-0.5 bg-violet-500/5 rounded-r-lg">
                <Quote className="w-3.5 h-3.5 text-violet-400 absolute -top-1 left-1 opacity-40" />
                <p className="text-xs text-slate-300 italic leading-relaxed pl-2">
                  &ldquo;{quote}&rdquo;
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
