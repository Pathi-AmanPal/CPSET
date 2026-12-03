"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const RubiksCube = dynamic(() => import("@/components/ui/rubiks-cube"), {
  ssr: false,
});

const metrics = [
  { value: "06+", label: "Research Domains" },
  { value: "20+", label: "Events & Workshops" },
  { value: "500+", label: "Community Members" },
  { value: "∞", label: "Industry & Academic Collaborations" },
];

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    damping: 25,
    stiffness: 120,
    mass: 0.4,
  });

  const cubeOpacity = useTransform(smoothProgress, [0, 0.7, 1], [1, 0.7, 0.15]);
  const cubeY = useTransform(smoothProgress, [0, 1], [0, 60]);

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative min-h-screen flex flex-col justify-between overflow-hidden"
    >
      {/* ── Subtle grid background ── */}
      <div className="absolute inset-0 grid-bg opacity-40 pointer-events-none" />

      {/* ── Vertical side label ── */}
      <div className="hidden xl:flex absolute right-8 top-1/2 -translate-y-1/2 flex-col items-center gap-4 z-20 pointer-events-none">
        {["RESEARCH", "PRIVACY", "SECURITY", "EMERGING TECHNOLOGY"].map((label) => (
          <span
            key={label}
            className="text-[10px] font-mono text-[#6F7882] tracking-[0.2em] writing-mode-vertical"
            style={{ writingMode: "vertical-rl", textOrientation: "mixed" }}
          >
            {label}
          </span>
        ))}
      </div>

      {/* ── Main hero content ── */}
      <div className="relative z-10 flex-1 flex items-center lg:min-h-screen px-4 sm:px-8 md:px-12 lg:px-16 xl:px-20 pt-20 pb-8 sm:pt-24 sm:pb-12 lg:pb-20">
        <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 xl:gap-16 items-center">

          {/* ── LEFT: Editorial Text ── */}
          <div className="lg:col-span-6 flex flex-col items-start text-left max-w-xl lg:max-w-none">

            {/* Institutional eyebrow */}
            <motion.p
              className="text-[10px] sm:text-[11px] font-mono text-[#6F7882] tracking-[0.15em] uppercase mb-3 sm:mb-6"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              Chandigarh University / Centre of Excellence
            </motion.p>

            {/* Main heading */}
            <motion.h1
              className="font-semibold text-[#F2F4F5] text-[2rem] sm:text-4xl md:text-5xl lg:text-[3.25rem] xl:text-[3.75rem] leading-[1.1] tracking-tight mb-4 sm:mb-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              Centre for Privacy
              <br />
              and Security in
              <br />
              <span className="text-[#6E8EAE]">Emerging Technologies</span>
            </motion.h1>

            {/* Description */}
            <motion.p
              className="text-[#A5ADB6] text-sm sm:text-lg leading-relaxed mb-6 sm:mb-8 max-w-lg"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.35 }}
            >
              Advancing research, education and collaboration in privacy,
              cybersecurity and emerging technologies.
            </motion.p>

            {/* Buttons */}
            <motion.div
              className="flex flex-wrap items-center gap-3"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.45 }}
            >
              <Link
                href="/objectives"
                className="btn-primary"
              >
                Explore Research
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/vision-mission"
                className="btn-secondary"
              >
                About CPSET
              </Link>
            </motion.div>
          </div>

          {/* ── RIGHT: Rubik's Cube ── */}
          <motion.div
            style={{ opacity: cubeOpacity, y: cubeY }}
            className="lg:col-span-6 relative flex items-center justify-center lg:justify-end"
          >
            <div className="w-full max-w-[320px] sm:max-w-[460px] lg:max-w-[680px] aspect-square flex items-center justify-center">
              <RubiksCube
                width={680}
                height={680}
                className="w-full h-full"
              />
            </div>
          </motion.div>
        </div>
      </div>

      {/* ── Bottom metrics strip: 2×2 on phones, one even row from md ── */}
      <div className="relative z-20 border-t border-[#28313B]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 md:grid-cols-4 px-4 sm:px-8 lg:px-16 xl:px-20">
          {metrics.map((m, i) => (
            <div
              key={m.label}
              className={`border-[#28313B] py-5 pr-4 ${i % 2 === 1 ? "border-l pl-5 md:pl-8" : ""} ${
                i > 0 ? "md:border-l md:pl-8" : ""
              } ${i >= 2 ? "border-t md:border-t-0" : ""}`}
            >
              <p className="text-xl font-semibold tracking-tight text-[#F2F4F5] sm:text-2xl">{m.value}</p>
              <p className="mt-0.5 text-[11px] leading-snug text-[#6F7882]">{m.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
