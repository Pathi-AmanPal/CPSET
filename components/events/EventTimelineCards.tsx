'use client';

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Clock, MapPin, ExternalLink, X, ChevronRight, Sparkles, User, Phone, CheckCircle } from 'lucide-react';
import { TimelineEvent, EventTimelineCardsProps } from './types';

interface BaseGeometry {
  id: string;
  cardX: number;
  cardY: number;
  baseNodeX: number;
  baseNodeY: number;
  normalizedX: number;
  placement: 'above' | 'below';
  index: number;
}

export const isEventPassed = (event: TimelineEvent): boolean => {
  if (event.status === 'concluded' || event.isPast === true) return true;
  if (event.status === 'upcoming' || event.isPast === false) return false;

  try {
    const yearMatch = event.date.match(/\b(20\d\d)\b/);
    if (!yearMatch) return false;
    const year = parseInt(yearMatch[1], 10);

    const beforeYear = event.date.split(yearMatch[1])[0];
    const dayMatches = beforeYear.match(/\b(\d{1,2})\b/g);
    const day = dayMatches ? parseInt(dayMatches[dayMatches.length - 1], 10) : 1;

    const monthNames = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
    const lower = event.date.toLowerCase();
    const monthIndex = monthNames.findIndex((m) => lower.includes(m));

    if (monthIndex === -1) return false;

    // Conclude at end of the event day (23:59:59)
    const eventDateObj = new Date(year, monthIndex, day, 23, 59, 59);
    return eventDateObj.getTime() < Date.now();
  } catch {
    return false;
  }
};

export default function EventTimelineCards({
  events,
  timelinePosition = 0.5,
  onSelectEvent,
  customAttachments,
  waveSampler,
  dynamicStrings = true,
  className = '',
}: EventTimelineCardsProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  // Direct SVG DOM Element refs for 60fps updates without React re-renders
  const glowPathRefs = useRef<Record<string, SVGPathElement | null>>({});
  const corePathRefs = useRef<Record<string, SVGPathElement | null>>({});
  const pulsePathRefs = useRef<Record<string, SVGPathElement | null>>({});
  const nodeGroupRefs = useRef<Record<string, SVGGElement | null>>({});

  const geometriesRef = useRef<BaseGeometry[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<TimelineEvent | null>(null);
  const [isReducedMotion, setIsReducedMotion] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  const waveSamplerRef = useRef(waveSampler);
  waveSamplerRef.current = waveSampler;

  // Reduced motion preference
  useEffect(() => {
    setIsMounted(true);
    if (typeof window === 'undefined') return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setIsReducedMotion(media.matches);
    const listener = (e: MediaQueryListEvent) => setIsReducedMotion(e.matches);
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, []);

  // Compute card placement: default alternating if not specified
  const processedEvents = useMemo(() => {
    return events.map((event, idx) => {
      const placement = event.placement || (idx % 2 === 0 ? 'above' : 'below');
      return {
        ...event,
        placement,
      };
    });
  }, [events]);

  // Recalculate static base positions on resize/layout shift
  const updateGeometries = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const containerRect = container.getBoundingClientRect();
    const containerWidth = containerRect.width;
    const containerHeight = containerRect.height;
    const timelineY = containerHeight * timelinePosition;

    const count = processedEvents.length;
    const newGeometries: BaseGeometry[] = [];

    processedEvents.forEach((event, idx) => {
      const cardEl = cardRefs.current.get(event.id);
      if (!cardEl) return;

      const cardRect = cardEl.getBoundingClientRect();
      const relativeCardLeft = cardRect.left - containerRect.left;
      const relativeCardTop = cardRect.top - containerRect.top;
      const cardWidth = cardRect.width;
      const cardHeight = cardRect.height;

      // Card attachment point
      const cardX = relativeCardLeft + cardWidth / 2;
      const cardY = event.placement === 'above' ? relativeCardTop + cardHeight : relativeCardTop;

      // Base timeline attachment point
      let baseNodeX: number;
      let baseNodeY: number;

      if (customAttachments && customAttachments[event.id]) {
        baseNodeX = customAttachments[event.id].x;
        baseNodeY = customAttachments[event.id].y;
      } else if (event.attachmentXPercent !== undefined) {
        baseNodeX = (event.attachmentXPercent / 100) * containerWidth;
        baseNodeY = timelineY;
      } else {
        const padding = Math.min(100, containerWidth * 0.06);
        const available = containerWidth - padding * 2;
        const rawNodeX = padding + (idx / Math.max(count - 1, 1)) * available;
        const offset = event.placement === 'above' ? 18 : -18;
        baseNodeX = Math.max(20, Math.min(containerWidth - 20, rawNodeX + offset));
        baseNodeY = timelineY;
      }

      newGeometries.push({
        id: event.id,
        cardX,
        cardY,
        baseNodeX,
        baseNodeY,
        normalizedX: baseNodeX / Math.max(containerWidth, 1),
        placement: event.placement,
        index: idx,
      });
    });

    geometriesRef.current = newGeometries;
  }, [processedEvents, timelinePosition, customAttachments]);

  // Handle ResizeObserver & window resize
  useEffect(() => {
    updateGeometries();

    const container = containerRef.current;
    if (!container) return;

    const ro = new ResizeObserver(() => {
      requestAnimationFrame(updateGeometries);
    });

    ro.observe(container);
    cardRefs.current.forEach((el) => {
      if (el) ro.observe(el);
    });

    window.addEventListener('resize', updateGeometries);
    const timer = setTimeout(updateGeometries, 80);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateGeometries);
      clearTimeout(timer);
    };
  }, [updateGeometries]);

  // ── DYNAMIC 60FPS WAVE ANIMATION LOOP ──
  // Updates SVG Bézier curves & node positions in real time to follow the thread wave
  useEffect(() => {
    let rafId: number;

    const animateStrings = () => {
      const container = containerRef.current;
      if (container && geometriesRef.current.length > 0) {
        const containerHeight = container.clientHeight;
        const time = performance.now() * 0.001;
        const animate = dynamicStrings && !isReducedMotion;

        geometriesRef.current.forEach((geo) => {
          let liveNodeX = geo.baseNodeX;
          let liveNodeY = geo.baseNodeY;
          let sway1X = 0;
          let sway1Y = 0;
          let sway2X = 0;
          let sway2Y = 0;

          if (animate) {
            // Sample wave Y from WebThreads or compute using mathematical thread wave equation
            if (waveSamplerRef.current) {
              const sampledNormY = waveSamplerRef.current(geo.normalizedX, geo.index % 3);
              // Convert WebGL normalized Y (0=bottom, 1=top) to DOM pixel (0=top, height=bottom)
              liveNodeY = (1.0 - sampledNormY) * containerHeight;
            } else {
              // Internal harmonic wave matching WebThreads Aurora preset
              const speed = 0.42;
              const frequency = 5.0;
              const spread = 0.03;
              const phase = time * speed;
              const dx = geo.normalizedX - 1.0;
              const env = spread * Math.abs(dx);
              const angle = geo.normalizedX * frequency + (phase + (geo.index * Math.PI * 2) / 3.0);
              const wave = Math.sin(angle);
              const normY = timelinePosition - env * 1.6 * wave;
              liveNodeY = (1.0 - normY) * containerHeight;
            }

            // Subtle harmonic sway of the attachment node along X
            const waveAngle = geo.normalizedX * 5.0 + time * 1.5;
            liveNodeX = geo.baseNodeX + Math.sin(waveAngle) * 3.5;

            // Fluid wave flex along the length of the string
            const isAbove = geo.placement === 'above';
            const sign = isAbove ? 1 : -1;

            sway1X = Math.sin(time * 1.4 + geo.index * 0.8) * 3.5;
            sway1Y = Math.cos(time * 1.2 + geo.index * 0.8) * 2.0 * sign;

            sway2X = Math.sin(waveAngle) * 7.5;
            sway2Y = Math.cos(waveAngle) * 4.5 * sign;
          }

          // Compute smooth cubic Bézier curve
          const dy = liveNodeY - geo.cardY;
          const dx = liveNodeX - geo.cardX;
          const isAbove = geo.placement === 'above';

          let cp1x: number;
          let cp1y: number;
          let cp2x: number;
          let cp2y: number;

          if (isAbove) {
            cp1x = geo.cardX + sway1X;
            cp1y = geo.cardY + Math.abs(dy) * 0.52 + sway1Y;
            cp2x = liveNodeX - dx * 0.22 + sway2X;
            cp2y = liveNodeY - Math.abs(dy) * 0.18 + sway2Y;
          } else {
            cp1x = geo.cardX + sway1X;
            cp1y = geo.cardY - Math.abs(dy) * 0.52 + sway1Y;
            cp2x = liveNodeX - dx * 0.22 + sway2X;
            cp2y = liveNodeY + Math.abs(dy) * 0.18 + sway2Y;
          }

          const pathData = `M ${geo.cardX} ${geo.cardY} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${liveNodeX} ${liveNodeY}`;

          // Directly update SVG path strings (blazing fast, zero React rerenders)
          const glowPath = glowPathRefs.current[geo.id];
          if (glowPath) glowPath.setAttribute('d', pathData);

          const corePath = corePathRefs.current[geo.id];
          if (corePath) corePath.setAttribute('d', pathData);

          const pulsePath = pulsePathRefs.current[geo.id];
          if (pulsePath) pulsePath.setAttribute('d', pathData);

          const nodeGroup = nodeGroupRefs.current[geo.id];
          if (nodeGroup) {
            nodeGroup.setAttribute('transform', `translate(${liveNodeX}, ${liveNodeY})`);
          }
        });
      }

      rafId = requestAnimationFrame(animateStrings);
    };

    rafId = requestAnimationFrame(animateStrings);
    return () => cancelAnimationFrame(rafId);
  }, [dynamicStrings, isReducedMotion, timelinePosition]);

  const handleCardClick = (event: TimelineEvent) => {
    if (onSelectEvent) {
      onSelectEvent(event);
    } else {
      setSelectedEvent(event);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full select-none ${className}`}
      style={{ minHeight: '620px' }}
    >
      {/* ── SVG LAYER: DYNAMIC CONNECTORS & GLOWING NODES ── */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none z-10 overflow-visible"
        style={{ filter: 'drop-shadow(0 0 6px rgba(168, 85, 247, 0.45))' }}
      >
        <defs>
          {/* Intense Violet/Pink Glow Filter for Stems */}
          <filter id="stem-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3.5" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Pulse Glow Filter */}
          <filter id="pulse-highlight" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Node Radial Gradient */}
          <radialGradient id="nodeHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="40%" stopColor="#d946ef" stopOpacity="0.85" />
            <stop offset="70%" stopColor="#8b5cf6" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
          </radialGradient>
        </defs>

        {processedEvents.map((event, idx) => {
          const delay = (idx * 0.35) % 2.5;

          return (
            <g key={`dynamic-conn-${event.id}`}>
              {/* Outer Glow Halo Path */}
              <path
                ref={(el) => { glowPathRefs.current[event.id] = el; }}
                fill="none"
                stroke="rgba(192, 132, 252, 0.38)"
                strokeWidth="4"
                strokeLinecap="round"
                filter="url(#stem-glow)"
              />

              {/* Luminous Inner Core Path */}
              <path
                ref={(el) => { corePathRefs.current[event.id] = el; }}
                fill="none"
                stroke="rgba(255, 255, 255, 0.95)"
                strokeWidth="1.5"
                strokeLinecap="round"
              />

              {/* Animated Traveling Light Pulse along String */}
              {!isReducedMotion && (
                <path
                  ref={(el) => { pulsePathRefs.current[event.id] = el; }}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray="22 140"
                  filter="url(#pulse-highlight)"
                  className="timeline-stem-pulse"
                  style={{
                    animationDelay: `${delay}s`,
                  }}
                />
              )}

              {/* Timeline Attachment Glowing Node (Moves in real time with wave) */}
              <g
                ref={(el) => { nodeGroupRefs.current[event.id] = el; }}
                className="cursor-pointer pointer-events-auto"
                onClick={() => handleCardClick(event)}
              >
                {/* Outer Breathing Aura */}
                <circle
                  r="14"
                  fill="url(#nodeHalo)"
                  className={!isReducedMotion ? "animate-pulse" : ""}
                  style={{ animationDuration: '2.5s' }}
                />

                {/* Violet Glow Ring */}
                <circle
                  r="7"
                  fill="#c084fc"
                  opacity="0.9"
                  filter="url(#stem-glow)"
                />

                {/* Intense White Core */}
                <circle
                  r="3.5"
                  fill="#ffffff"
                />
              </g>
            </g>
          );
        })}
      </svg>

      {/* ── EVENT CARDS GRID / FLEX LAYER ── */}
      <div className="relative w-full h-full z-20 flex justify-between items-center px-4 sm:px-8">
        {processedEvents.map((event, idx) => {
          const isAbove = event.placement === 'above';
          const isPassed = isEventPassed(event);

          return (
            <div
              key={event.id}
              className="flex flex-col items-center flex-1 min-w-[150px] max-w-[210px] mx-1 sm:mx-2"
              style={{
                height: '100%',
                justifyContent: isAbove ? 'flex-start' : 'flex-end',
                paddingTop: isAbove ? '16px' : '0',
                paddingBottom: !isAbove ? '16px' : '0',
              }}
            >
              <motion.div
                ref={(el) => {
                  if (el) cardRefs.current.set(event.id, el);
                  else cardRefs.current.delete(event.id);
                }}
                onClick={() => handleCardClick(event)}
                initial={{ opacity: 0, y: isAbove ? -25 : 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.6,
                  delay: idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{
                  y: isAbove ? -6 : 6,
                  scale: 1.02,
                  transition: { duration: 0.2 },
                }}
                className={`
                  group cursor-pointer relative w-full
                  rounded-2xl overflow-hidden
                  bg-slate-950/75 backdrop-blur-xl
                  border border-purple-500/35
                  hover:border-purple-400
                  shadow-[0_4px_24px_rgba(0,0,0,0.6),0_0_15px_rgba(168,85,247,0.18)]
                  hover:shadow-[0_8px_32px_rgba(0,0,0,0.8),0_0_30px_rgba(217,70,239,0.38)]
                  transition-all duration-300
                  flex flex-col
                `}
                style={{
                  height: '240px',
                }}
              >
                {/* Poster Image (55-60% of card) */}
                <div className="relative w-full h-[58%] overflow-hidden bg-slate-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={event.posterUrl}
                    alt={event.title}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />
                  <div className="absolute inset-0 bg-gradient-to-b from-slate-950/40 via-transparent to-transparent" />

                  {/* Date + status badges share one wrapping row so they never overlap */}
                  <div className="absolute inset-x-2.5 top-2.5 flex flex-wrap items-start justify-between gap-1.5">
                    <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-950/70 backdrop-blur-md border border-white/10 text-[11px] font-medium text-slate-200 shadow-sm whitespace-nowrap">
                      <Calendar className="w-3 h-3 text-purple-300" />
                      <span>{event.date}</span>
                    </div>

                    {isPassed ? (
                      <div className="ml-auto px-2 py-0.5 rounded-full bg-slate-950/85 backdrop-blur-md border border-slate-700/60 text-[9px] font-mono font-medium text-slate-400 uppercase tracking-wider flex items-center gap-1 shadow-sm">
                        <CheckCircle className="w-2.5 h-2.5 text-emerald-400/90" />
                        Concluded
                      </div>
                    ) : event.tag ? (
                      <div className="ml-auto px-2 py-0.5 rounded-full bg-purple-950/80 border border-purple-500/40 text-[9px] font-mono font-semibold text-purple-300 uppercase tracking-wider">
                        {event.tag}
                      </div>
                    ) : null}
                  </div>
                </div>

                {/* Card Info (Bottom 42%) */}
                <div className="p-3 sm:p-3.5 flex flex-col justify-between flex-1 bg-gradient-to-b from-slate-950/80 to-purple-950/20">
                  <div>
                    <h3 className="font-heading font-bold text-sm sm:text-[15px] text-white tracking-tight leading-snug line-clamp-1 group-hover:text-purple-200 transition-colors">
                      {event.title}
                    </h3>
                    <p className="mt-1 text-[11px] sm:text-xs text-purple-200/70 leading-relaxed line-clamp-2">
                      {event.shortDescription}
                    </p>
                  </div>

                  <div className="pt-2 flex items-center justify-between text-[10px] text-purple-300/80 font-mono">
                    <span className="flex items-center gap-1 group-hover:text-white transition-colors">
                      <Sparkles className="w-2.5 h-2.5 text-pink-400" />
                      Details
                    </span>
                    <ChevronRight className="w-3 h-3 text-purple-400 transform group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </motion.div>
            </div>
          );
        })}
      </div>

      {/* ── EVENT DETAILS MODAL (APPLE-STYLE GLASSMORPHISM) ── */}
      <AnimatePresence>
        {selectedEvent && (() => {
          const selectedEventPassed = isEventPassed(selectedEvent);

          return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
              {/* Frosted Backdrop: Lighter scrim so the dynamic thread wave shows through */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedEvent(null)}
                className="absolute inset-0 bg-black/25 backdrop-blur-md"
                style={{
                  WebkitBackdropFilter: 'blur(16px)',
                }}
              />

              {/* Apple Glass Surface: Highly Translucent (Less Opaque) */}
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 15 }}
                transition={{
                  type: 'spring',
                  damping: 28,
                  stiffness: 340,
                }}
                className="relative w-full max-w-xl max-h-[88vh] overflow-hidden rounded-[32px] text-white z-10 flex flex-col"
                style={{
                  background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0.03) 50%, rgba(139, 92, 246, 0.06) 100%), rgba(12, 9, 24, 0.22)',
                  backdropFilter: 'blur(55px) saturate(210%) brightness(115%)',
                  WebkitBackdropFilter: 'blur(55px) saturate(210%) brightness(115%)',
                  border: '1px solid rgba(255, 255, 255, 0.22)',
                  boxShadow: '0 24px 70px -10px rgba(0, 0, 0, 0.5), inset 0 1.5px 2px 0 rgba(255, 255, 255, 0.45), inset 0 -1px 1px 0 rgba(0, 0, 0, 0.25), 0 0 35px rgba(168, 85, 247, 0.12)',
                }}
              >
                {/* Top Specular Rim Reflection */}
                <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/60 to-transparent pointer-events-none z-30" />

                {/* Subtle Ambient Light Reflections */}
                <div className="absolute -top-20 -left-20 w-60 h-60 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-20 -right-20 w-60 h-60 bg-pink-500/15 rounded-full blur-3xl pointer-events-none" />

                {/* Apple-style Frosted Close Button */}
                <button
                  onClick={() => setSelectedEvent(null)}
                  aria-label="Close modal"
                  className="absolute top-6 right-6 z-40 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 backdrop-blur-2xl border border-white/25 text-white/90 hover:text-white flex items-center justify-center transition-all shadow-md"
                >
                  <X className="w-4 h-4" />
                </button>

                {/* Scrollable Container */}
                <div className="overflow-y-auto scrollbar-thin scrollbar-thumb-white/15 scrollbar-track-transparent">
                  {/* Inset Poster Banner (Preserves glass edges all around) */}
                  <div className="p-4 sm:p-5 pb-0">
                    <div className="relative w-full h-52 sm:h-60 overflow-hidden rounded-2xl border border-white/15 shadow-[0_8px_24px_rgba(0,0,0,0.3)] bg-black/20">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={selectedEvent.posterUrl}
                        alt={selectedEvent.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

                      {/* Poster Tag Pill */}
                      {selectedEventPassed ? (
                        <span className="absolute bottom-3 left-4 px-3 py-1 rounded-full bg-black/50 backdrop-blur-xl border border-white/20 text-xs font-mono font-medium text-white/90 flex items-center gap-1.5 shadow-md">
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                          Event Concluded
                        </span>
                      ) : selectedEvent.tag ? (
                        <span className="absolute bottom-3 left-4 px-3 py-1 rounded-full bg-purple-500/40 backdrop-blur-xl border border-purple-300/50 text-xs font-mono font-semibold uppercase tracking-wider text-white shadow-md">
                          {selectedEvent.tag}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  {/* Modal Body */}
                  <div className="p-5 sm:p-7 space-y-5">
                    <div>
                      <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-white tracking-tight drop-shadow-sm">
                        {selectedEvent.title}
                      </h2>
                      <p className="mt-1 text-sm text-purple-200/90 font-medium leading-relaxed">
                        {selectedEvent.shortDescription}
                      </p>
                    </div>

                    {/* Frosted Metadata Cells (Apple Settings Style) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 font-mono text-xs">
                      <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.07] border border-white/[0.08] backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-all">
                        <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center shrink-0">
                          <Calendar className="w-4 h-4 text-purple-300" />
                        </div>
                        <div>
                          <span className="block text-[10px] text-white/50 uppercase tracking-wider">Date</span>
                          <span className="font-semibold text-white">{selectedEvent.date}</span>
                        </div>
                      </div>

                      {selectedEvent.time && (
                        <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.07] border border-white/[0.08] backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-all">
                          <div className="w-8 h-8 rounded-xl bg-pink-500/20 border border-pink-400/30 flex items-center justify-center shrink-0">
                            <Clock className="w-4 h-4 text-pink-300" />
                          </div>
                          <div>
                            <span className="block text-[10px] text-white/50 uppercase tracking-wider">Time</span>
                            <span className="font-semibold text-white">{selectedEvent.time}</span>
                          </div>
                        </div>
                      )}

                      {selectedEvent.venue && (
                        <div className="sm:col-span-2 flex items-center gap-3 p-3.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.07] border border-white/[0.08] backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-all">
                          <div className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-400/30 flex items-center justify-center shrink-0">
                            <MapPin className="w-4 h-4 text-cyan-300" />
                          </div>
                          <div>
                            <span className="block text-[10px] text-white/50 uppercase tracking-wider">Venue</span>
                            <span className="font-semibold text-white">{selectedEvent.venue}</span>
                          </div>
                        </div>
                      )}

                      {selectedEvent.speaker && (
                        <div className="sm:col-span-2 flex items-start gap-3 p-3.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.07] border border-white/[0.08] backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-all">
                          <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center shrink-0 mt-0.5">
                            <User className="w-4 h-4 text-amber-300" />
                          </div>
                          <div>
                            <span className="block text-[10px] text-white/50 uppercase tracking-wider">Speaker / Resource Person</span>
                            <span className="font-semibold text-white">{selectedEvent.speaker}</span>
                          </div>
                        </div>
                      )}

                      {selectedEvent.contact && (
                        <div className="sm:col-span-2 flex items-start gap-3 p-3.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.07] border border-white/[0.08] backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-all">
                          <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center shrink-0 mt-0.5">
                            <Phone className="w-4 h-4 text-emerald-300" />
                          </div>
                          <div>
                            <span className="block text-[10px] text-white/50 uppercase tracking-wider">Query Contacts</span>
                            <span className="font-semibold text-white">{selectedEvent.contact}</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Collaborating Organizations */}
                    {selectedEvent.organizers && selectedEvent.organizers.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-[10px] font-mono text-purple-300/80 uppercase tracking-wider">
                          Collaborating Organizations
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedEvent.organizers.map((org) => (
                            <span
                              key={org}
                              className="px-3 py-1 rounded-xl bg-white/[0.05] border border-white/[0.1] text-[11px] font-mono text-purple-200 backdrop-blur-md shadow-sm"
                            >
                              {org}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Full Description Card */}
                    <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06] backdrop-blur-md space-y-2">
                      <h4 className="text-xs font-mono text-purple-300 uppercase tracking-wider">
                        About this Event
                      </h4>
                      <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line font-sans">
                        {selectedEvent.fullDescription}
                      </p>
                    </div>

                    {/* Modal Footer / Actions */}
                    <div className="pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-end gap-3">
                      <button
                        onClick={() => setSelectedEvent(null)}
                        className="px-5 py-2.5 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] active:scale-95 border border-white/10 text-white/80 hover:text-white text-xs font-medium backdrop-blur-md transition-all"
                      >
                        Close
                      </button>
                      {selectedEventPassed ? (
                        <div className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-white/60 font-mono text-xs backdrop-blur-md select-none">
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Event Concluded • Registrations Closed</span>
                        </div>
                      ) : selectedEvent.registrationUrl ? (
                        <a
                          href={selectedEvent.registrationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-gradient-to-r from-purple-500/90 via-pink-500/90 to-purple-500/90 hover:from-purple-500 hover:to-pink-500 active:scale-95 text-white font-medium text-xs shadow-[0_4px_20px_rgba(217,70,239,0.35),inset_0_1px_1px_rgba(255,255,255,0.4)] border border-white/20 backdrop-blur-xl transition-all"
                        >
                          Register Now
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ) : null}
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          );
        })()}
      </AnimatePresence>

      {/* Global CSS for Traveling Pulse along Bézier Stems */}
      <style jsx global>{`
        @keyframes stemPulseTraveling {
          0% {
            stroke-dashoffset: 200;
          }
          100% {
            stroke-dashoffset: -200;
          }
        }
        .timeline-stem-pulse {
          animation: stemPulseTraveling 3.2s linear infinite;
        }
      `}</style>
    </div>
  );
}
