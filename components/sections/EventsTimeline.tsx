'use client';

import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import WebThreads from '@/components/ui/WebThreads';
import EventTimelineCards from '@/components/events/EventTimelineCards';
import { INITIAL_TIMELINE_EVENTS } from '@/components/events/timelineData';
import { TimelineEvent } from '@/components/events/types';
import { ChevronLeft, ChevronRight, Sparkles, Plus, Info } from 'lucide-react';

export default function EventsTimeline() {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const waveSamplerRef = useRef<((x: number, index?: number) => number) | null>(null);
  const [events, setEvents] = useState<TimelineEvent[]>(INITIAL_TIMELINE_EVENTS);
  const [timelineYRatio] = useState(0.5); // Timeline thread height ratio (0.5 = vertical center)

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollContainerRef.current) return;
    const amount = direction === 'left' ? -420 : 420;
    scrollContainerRef.current.scrollBy({ left: amount, behavior: 'smooth' });
  };

  return (
    <div className="w-full space-y-8">
      {/* ── SECTION HEADER ── */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-purple-900/30 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-950/60 border border-purple-500/30 text-xs font-mono text-purple-300 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-pink-400" />
            <span>INTERACTIVE CHRONICLE</span>
          </div>
          <h1 className="font-heading font-extrabold text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight">
            Events & Milestone <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-300">Timeline</span>
          </h1>
          <p className="mt-2 text-sm text-slate-400 max-w-xl">
            A dynamic voyage across CPSET hackathons, cyber security drills, flagship summits, and community achievements.
          </p>
        </div>

        {/* Scroll Controls & Navigation */}
        <div className="flex items-center gap-2 self-start md:self-end">
          <button
            onClick={() => scroll('left')}
            aria-label="Scroll timeline left"
            className="w-10 h-10 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-purple-500/30 text-purple-300 hover:text-white flex items-center justify-center transition-all shadow-md active:scale-95"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => scroll('right')}
            aria-label="Scroll timeline right"
            className="w-10 h-10 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-purple-500/30 text-purple-300 hover:text-white flex items-center justify-center transition-all shadow-md active:scale-95"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* ── TIMELINE STAGE CONTAINER ── */}
      <div className="relative w-full rounded-3xl overflow-hidden bg-[#06050b] border border-purple-900/40 shadow-[0_0_50px_rgba(88,28,135,0.15)]">
        {/* Subtle Ambient Vignette & Radial Glow */}
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,rgba(82,39,255,0.08)_0%,rgba(6,5,11,0.95)_75%)]" />

        {/* Horizontal Scroll Track */}
        <div
          ref={scrollContainerRef}
          className="relative w-full overflow-x-auto scrollbar-thin scrollbar-thumb-purple-900/50 scrollbar-track-transparent py-6 select-none"
        >
          {/* Main Stage: Minimum width ensures 8 cards have ample breathing space */}
          <div className="relative min-w-[1450px] lg:min-w-[1600px] h-[660px]">

            {/* 1. MAIN HORIZONTAL TIMELINE THREAD LAYER (Separately Rendered) */}
            <div className="absolute inset-0 z-0 pointer-events-auto">
              <WebThreads
                colors={['#5227FF', '#FF9FFC']}
                coreColor="#FFFFFF"
                backgroundColor="transparent"
                threadCount={3}
                speed={0.42}
                spread={0.03}
                taper={0.55}
                position={timelineYRatio}
                pinch={1}
                nodes={1}
                glow={0.023}
                falloff={0.64}
                thickness={1.5}
                brightness={0.6}
                depth={0.01}
                pulses={0.24}
                fade={0.18}
                mouseStrength={0.18}
                pulseOnClick={true}
                onWaveUpdate={(state) => {
                  waveSamplerRef.current = state.sampleY;
                }}
              />
            </div>

            {/* 2. EVENT CARDS & DYNAMIC ANIMATED CONNECTORS LAYER */}
            <div className="absolute inset-0 z-10">
              <EventTimelineCards
                events={events}
                timelinePosition={timelineYRatio}
                dynamicStrings={true}
                waveSampler={(x, idx) => (waveSamplerRef.current ? waveSamplerRef.current(x, idx) : 0.5)}
              />
            </div>

          </div>
        </div>

        {/* Bottom Status / Tip Bar */}
        <div className="px-6 py-3 border-t border-purple-950/60 bg-slate-950/60 backdrop-blur-sm flex flex-wrap items-center justify-between text-xs text-slate-400 font-mono">
          <span className="flex items-center gap-2">
            <Info className="w-3.5 h-3.5 text-purple-400" />
            Click any event card to view full briefing & register. Drag or use arrows to navigate.
          </span>
          <span className="text-purple-300/80">
            {events.length} Milestones active
          </span>
        </div>
      </div>
    </div>
  );
}
