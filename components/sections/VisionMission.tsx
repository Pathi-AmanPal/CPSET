"use client";

import React from "react";
import { motion, type Variants } from "framer-motion";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Eye,
  FlaskConical,
  Globe,
  Megaphone,
  Target,
  Terminal,
  Users,
} from "lucide-react";
import ProfileCard from "@/components/ui/ProfileCard";
import DecryptedText from "@/components/ui/DecryptedText";

const EASE = [0.22, 1, 0.36, 1] as const;

const missionItems = [
  {
    index: "01",
    icon: FlaskConical,
    tag: "research",
    title: "Research & Innovation",
    description:
      "Conduct cutting-edge research in cybersecurity, privacy engineering, cryptography, AI security, and emerging technology threats. Publish research and file patents.",
  },
  {
    index: "02",
    icon: Terminal,
    tag: "labs",
    title: "Hands-On Learning",
    description:
      "Develop talent through advanced cybersecurity laboratories, cyber drills, cyber ranges, CTF competitions, hackathons, and real-world security challenges.",
  },
  {
    index: "03",
    icon: Users,
    tag: "community",
    title: "Collaborative Learning",
    description:
      "Foster peer-to-peer learning, mentorship, faculty development programs (FDPs), and cross-disciplinary collaboration among students, faculty, and industry experts.",
  },
  {
    index: "04",
    icon: BadgeCheck,
    tag: "certifications",
    title: "Certifications & Talent",
    description:
      "Facilitate globally recognized certification programs (Cisco, Microsoft, EC-Council) and develop the next generation of industry-ready cybersecurity professionals.",
  },
  {
    index: "05",
    icon: Megaphone,
    tag: "outreach",
    title: "Awareness & Outreach",
    description:
      "Promote cybersecurity awareness through seminars, workshops, awareness campaigns, national and international conferences across university and community.",
  },
  {
    index: "06",
    icon: Globe,
    tag: "partnerships",
    title: "Industry & Global Ties",
    description:
      "Foster interdisciplinary research, support cybersecurity startups, and build strong academia–industry partnerships and international collaborations.",
  },
];

const visionFocus = ["Education", "Research", "Innovation", "Skill Development"];

const metrics = [
  { value: "06+", label: "Research Domains" },
  { value: "100%", label: "Practical Cyber Rigor" },
  { value: "CU / AIT", label: "Centre of Excellence" },
  { value: "GLOBAL", label: "Industry & Academic Collaborations" },
];

const container: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

/* Small HUD-style corner brackets used on framed panels */
function CornerBrackets({ className = "border-cyan-400/50" }: { className?: string }) {
  const base = `pointer-events-none absolute h-4 w-4 ${className}`;
  return (
    <>
      <span aria-hidden className={`${base} left-0 top-0 border-l border-t rounded-tl-2xl`} />
      <span aria-hidden className={`${base} right-0 top-0 border-r border-t rounded-tr-2xl`} />
      <span aria-hidden className={`${base} bottom-0 left-0 border-b border-l rounded-bl-2xl`} />
      <span aria-hidden className={`${base} bottom-0 right-0 border-b border-r rounded-br-2xl`} />
    </>
  );
}

/* Feeds the cursor position to the .spotlight hover glow (globals.css) */
function spotlightMove(e: React.MouseEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
}

function SectionLabel({ index, children }: { index: string; children: React.ReactNode }) {
  return (
    <p className="mb-4 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-[#6E8EAE]">
      <span className="text-cyan-300/80">{index}</span>
      <span className="h-px w-8 bg-gradient-to-r from-cyan-400/60 to-transparent" />
      {children}
    </p>
  );
}

export default function VisionMission() {
  return (
    <div className="relative w-full py-6 lg:py-10">
      {/* ── 1. HERO: Vision statement + facility card ─────────────────── */}
      <section className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
        <motion.div
          className="lg:col-span-7"
          variants={container}
          initial="hidden"
          animate="visible"
        >
          <motion.p
            variants={rise}
            className="mb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-[#6F7882]"
          >
            Chandigarh University / Centre of Excellence
          </motion.p>

          <motion.h1
            variants={rise}
            className="mb-8 text-4xl font-semibold leading-[1.05] tracking-tight text-[#F2F4F5] sm:text-5xl lg:text-6xl"
          >
            Vision{" "}
            <span className="bg-gradient-to-r from-[#91A9C2] via-cyan-300 to-purple-300 bg-clip-text text-transparent">
              &amp; Mission
            </span>
          </motion.h1>

          {/* Vision manifesto panel */}
          <motion.div
            variants={rise}
            className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#080B1E]/70 p-6 backdrop-blur-xl sm:p-8"
          >
            <CornerBrackets />
            <div
              aria-hidden
              className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-purple-600/20 blur-3xl"
            />

            <div className="relative mb-5 flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-400/30 bg-cyan-400/10">
                <Eye className="h-4 w-4 text-cyan-300" strokeWidth={1.75} />
              </span>
              <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300/90">
                Our Vision
              </h2>
            </div>

            <p className="relative text-xl font-normal leading-relaxed text-[#E6EAEE] sm:text-2xl lg:text-[1.65rem] lg:leading-[1.45]">
              To be a{" "}
              <span className="bg-gradient-to-r from-cyan-200 via-[#C9D5E1] to-purple-200 bg-clip-text font-medium text-transparent">
                globally recognized Cybersecurity Centre of Excellence
              </span>{" "}
              — promoting education, research, innovation, and skill development in privacy,
              security, and emerging technologies.
            </p>

            <ul className="relative mt-7 flex flex-wrap gap-2 border-t border-white/10 pt-5">
              {visionFocus.map((f) => (
                <li
                  key={f}
                  className="rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-slate-300"
                >
                  <span className="text-cyan-400/70">#</span>
                  {f}
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>

        {/* Facility card */}
        <motion.div
          className="flex w-full justify-center lg:col-span-5"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2, ease: EASE }}
        >
          <div className="w-full max-w-[480px]">
            {/* aspectRatio matches the 1024×682 cpset-wall.jpg so the wall lettering is never cropped */}
            <ProfileCard
              avatarUrl="/images/cpset-wall.jpg"
              aspectRatio="1.501"
              handle="cpset_ait"
              status="Active Facility // Node 01"
              statusColor="#38bdf8"
              contactText="Connect"
              holo={0.35}
              glare={0.45}
              tiltStrength={10}
              parallax={2}
              radius={18}
              enableTilt={true}
              theme="dark"
              onContactClick={() => {
                window.location.href = "/connect";
              }}
              className="w-full"
            />
          </div>
        </motion.div>
      </section>

      {/* ── 2. MISSION: six pillar cards ──────────────────────────────── */}
      <section className="mt-24 lg:mt-32" aria-labelledby="mission-heading">
        <motion.div
          className="mb-10 grid grid-cols-1 items-end gap-6 lg:grid-cols-12"
          variants={container}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
        >
          <motion.div variants={rise} className="lg:col-span-7">
            <SectionLabel index="02">Our Mission</SectionLabel>
            <h2
              id="mission-heading"
              className="text-3xl font-semibold leading-tight tracking-tight text-[#F2F4F5] sm:text-4xl"
            >
              Six pillars behind everything we build.
            </h2>
          </motion.div>
          <motion.p
            variants={rise}
            className="text-sm leading-relaxed text-[#A5ADB6] sm:text-base lg:col-span-5"
          >
            From research labs to CTF arenas, each pillar turns our vision into hands-on
            work for students, faculty and industry partners.
          </motion.p>
        </motion.div>

        <motion.ul
          className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
          variants={container}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
        >
          {missionItems.map((item) => {
            const Icon = item.icon;
            return (
              <motion.li
                key={item.index}
                variants={rise}
                onMouseMove={spotlightMove}
                className="spotlight group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#080B1E]/80 p-6 backdrop-blur-xl transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-[#5A8AFF]/40 hover:shadow-[0_0_40px_rgba(90,138,255,0.15)]"
              >
                {/* hover hairline */}
                <span
                  aria-hidden
                  className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/80 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                />
                {/* oversized index watermark */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute -right-1 -top-3 select-none font-mono text-7xl font-semibold text-white/[0.04] transition-colors duration-300 group-hover:text-cyan-300/[0.08]"
                >
                  {item.index}
                </span>

                <div className="mb-6 flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition-colors duration-300 group-hover:border-[#5A8AFF]/50 group-hover:bg-[#5A8AFF]/15 group-hover:text-cyan-300">
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </span>
                  <span className="font-mono text-[11px] text-[#6E8EAE]">{item.index} //</span>
                </div>

                <h3 className="mb-2.5 text-lg font-semibold tracking-tight text-[#F2F4F5]">
                  <DecryptedText
                    text={item.title}
                    animateOn="hover"
                    speed={40}
                    maxIterations={4}
                    className="text-[#F2F4F5]"
                    encryptedClassName="text-cyan-300 font-mono opacity-80"
                  />
                </h3>
                <p className="flex-1 text-sm leading-relaxed text-[#A5ADB6]">{item.description}</p>

                <span className="mt-6 font-mono text-[11px] text-slate-500 transition-colors group-hover:text-cyan-300/80">
                  //{item.tag}
                </span>
              </motion.li>
            );
          })}
        </motion.ul>
      </section>

      {/* ── 3. METRICS ────────────────────────────────────────────────── */}
      <motion.section
        aria-label="CPSET at a glance"
        className="mt-20 grid grid-cols-2 overflow-hidden rounded-2xl border border-white/10 bg-[#080B1E]/60 backdrop-blur-xl md:grid-cols-4"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        {metrics.map((m, i) => (
          <div
            key={m.label}
            className={`border-white/10 px-5 py-6 sm:px-7 sm:py-8 ${i % 2 === 1 ? "border-l" : ""} ${
              i > 0 ? "md:border-l" : ""
            } ${i >= 2 ? "border-t md:border-t-0" : ""}`}
          >
            <span className="block bg-gradient-to-r from-[#F2F4F5] to-[#91A9C2] bg-clip-text text-2xl font-semibold tracking-tight text-transparent sm:text-3xl">
              {m.value}
            </span>
            <span className="mt-1.5 block text-xs leading-snug text-[#6F7882]">{m.label}</span>
          </div>
        ))}
      </motion.section>

      {/* ── 4. CTA ────────────────────────────────────────────────────── */}
      <motion.section
        className="relative mt-8 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#0B102B] via-[#080B1E] to-[#120A26] p-7 sm:p-10"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <CornerBrackets className="border-purple-400/50" />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-96 rounded-full bg-cyan-500/10 blur-3xl"
        />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <span className="mt-1 hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-purple-400/30 bg-purple-500/10 sm:flex">
              <Target className="h-5 w-5 text-purple-300" strokeWidth={1.75} />
            </span>
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-[#F2F4F5] sm:text-2xl">
                See the mission in action
              </h2>
              <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-[#A5ADB6]">
                Our strategic objectives turn these pillars into labs, research programmes and
                events.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/objectives"
              className="group inline-flex items-center gap-2 rounded-lg bg-[#6E8EAE] px-5 py-2.5 text-sm font-medium text-[#080A0D] transition-colors hover:bg-[#91A9C2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
            >
              Strategic Objectives
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/connect"
              className="inline-flex items-center rounded-lg border border-white/15 px-5 py-2.5 text-sm font-medium text-[#C9D5E1] transition-colors hover:border-cyan-400/40 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
            >
              Connect with CPSET
            </Link>
          </div>
        </div>
      </motion.section>
    </div>
  );
}
