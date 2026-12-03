"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import OptionWheel from "@/components/ui/OptionWheel";
import TiltedCard from "@/components/ui/TiltedCard";
import CardSwap, { Card } from "@/components/ui/CardSwap";
import { TEAM_GROUPS, type TeamCard } from "@/components/team/teamGroups";

const GhostFibers = dynamic(() => import("@/components/ui/GhostFibers"), { ssr: false });

// ID cards are 590×1004
const CARD_RATIO = 1004 / 590;

function useCardWidth() {
  const [w, setW] = useState(280);
  useEffect(() => {
    const update = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      // Fit the card height into the viewport on desktop, into the width on phones.
      const byHeight = Math.floor((vh - 330) / CARD_RATIO);
      const maxMobile = vw < 640 ? Math.min(240, vw - 88) : 300;
      setW(Math.max(185, Math.min(maxMobile, byHeight, vw - 88)));
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return w;
}

function useIsDesktop() {
  const [d, setD] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setD(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return d;
}

function CardBack({ m, group }: { m: TeamCard; group: string }) {
  return (
    <div className="flex h-full w-full flex-col justify-between bg-[#0D1116] p-5 text-left">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#6E8EAE]">CPSET · {group}</p>
        <h3 className="mt-4 font-heading text-2xl font-bold leading-tight text-white">{m.name}</h3>
        <p className="mt-2 font-mono text-sm text-[#91A9C2]">{m.role}</p>
      </div>
      <dl className="space-y-2 font-mono text-xs">
        {m.rollNumber && (
          <div className="flex justify-between border-t border-[#28313B] pt-2">
            <dt className="text-[#6F7882]">Roll no.</dt>
            <dd className="text-[#C9D5E1]">{m.rollNumber}</dd>
          </div>
        )}
        {m.memberCode && (
          <div className="flex justify-between border-t border-[#28313B] pt-2">
            <dt className="text-[#6F7882]">Member ID</dt>
            <dd className="text-[#C9D5E1]">{m.memberCode}</dd>
          </div>
        )}
        <p className="pt-3 text-[10px] text-[#6F7882]">Tap the card to flip back</p>
      </dl>
    </div>
  );
}

function MemberCard({ m, group, width }: { m: TeamCard; group: string; width: number }) {
  const height = Math.round(width * CARD_RATIO);
  return (
    <TiltedCard
      imageSrc={m.photo}
      altText={`${m.name} — ${m.role}`}
      captionText={m.name}
      containerWidth={width}
      containerHeight={height}
      imageWidth={width}
      imageHeight={height}
      rotateAmplitude={10}
      scaleOnHover={1.03}
      glare={0.35}
      glareColor="#C9D5E1"
      shadow={0.6}
      radius={14}
      backContent={<CardBack m={m} group={group} />}
      flipOnClick
      gyroscope={false}
    />
  );
}

export default function TeamPage() {
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);

  // Optional deep link: /team?group=technical
  useEffect(() => {
    const key = new URLSearchParams(window.location.search).get("group");
    const i = TEAM_GROUPS.findIndex((g) => g.key === key);
    if (i > 0) setIndex(i);
    setReady(true);
  }, []);
  const isDesktop = useIsDesktop();
  const cardW = useCardWidth();
  const cardH = Math.round(cardW * CARD_RATIO);
  const group = TEAM_GROUPS[index];
  const labels = useMemo(() => TEAM_GROUPS.map((g) => g.label), []);
  const many = group.cards.length > 1;

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-black">
      <div className="pointer-events-none fixed inset-0 z-0 opacity-70">
        <GhostFibers
          glowColor="#6E8EAE"
          layers={3}
          twist={1.2}
          threads={60}
          fiberStyle="dots"
          depthOfField={0.85}
          hoverEffect="focus"
          intro={true}
          mouseInteraction={true}
          waves={1}
          volume={0.7}
          spread={1}
          scale={1}
          particles={0.4}
          sparkle={0.4}
          glow={0.6}
          brightness={0.8}
          vignette={0.4}
          grain={0.06}
          style={{ width: "100%", height: "100%" }}
        />
      </div>

      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col px-4 pb-12 pt-20 text-white sm:px-6 sm:pt-24 sm:pb-16 lg:px-8">
        <header className="mb-4 lg:mb-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.35em] text-[#6E8EAE]">CPSET · People</p>
          <h1 className="mt-1.5 font-heading text-2xl font-extrabold tracking-tight sm:mt-2 sm:text-4xl">The Team</h1>
        </header>

        {/* Mobile horizontal pill selector (replaces tall OptionWheel on < lg screens) */}
        <nav
          aria-label="Team groups"
          className="mb-5 flex gap-2 overflow-x-auto pb-2 lg:hidden [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {TEAM_GROUPS.map((g, i) => {
            const active = i === index;
            return (
              <button
                key={g.key}
                type="button"
                onClick={() => setIndex(i)}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 font-mono text-xs transition-colors ${
                  active
                    ? "border-[#6E8EAE] bg-[#6E8EAE]/20 text-[#F2F4F5]"
                    : "border-[#28313B] bg-[#0D1116]/70 text-[#A5ADB6] hover:border-[#6E8EAE]/50 hover:text-white"
                }`}
              >
                {g.label}
              </button>
            );
          })}
        </nav>

        <div className="grid flex-1 grid-cols-1 content-start items-start gap-4 lg:content-center lg:items-center lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8">
          {/* Desktop Wheel */}
          <section aria-label="Team groups" className="relative hidden h-[min(72vh,640px)] lg:block">
            <div className="pointer-events-none absolute inset-y-0 left-0 w-px bg-gradient-to-b from-transparent via-[#28313B] to-transparent" />
            {ready && <OptionWheel
              items={labels}
              defaultSelected={index}
              onChange={(i) => setIndex(i)}
              side="left"
              fontSize={1.9}
              spacing={1.7}
              curve={0.9}
              tilt={0.7}
              blur={2}
              fade={0.38}
              minOpacity={0.12}
              inset={28}
              loop={false}
              draggable
              textColor="#6F7882"
              activeColor="#C9D5E1"
            />}
          </section>

          {/* Cards */}
          <section aria-live="polite" className="flex flex-col items-center">
            <div className="mb-3 text-center lg:mb-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-[#91A9C2]">
                {group.cards.length} {group.cards.length === 1 ? "member" : "members"}
                {group.noCard?.length ? ` · +${group.noCard.length} without ID card` : ""}
              </p>
              <h2 className="mt-1 font-heading text-xl font-bold sm:text-3xl">{group.label}</h2>
              <p className="mx-auto mt-1 max-w-md text-xs sm:text-sm text-[#A5ADB6]">{group.blurb}</p>
            </div>

            {many ? (
              <div className="w-full" style={{ height: cardH + (isDesktop ? 110 : 72) }}>
                <CardSwap
                  key={group.key}
                  width={cardW}
                  height={cardH}
                  cardDistance={Math.round(cardW * (isDesktop ? 0.16 * 1.05 : 0.08))}
                  verticalDistance={Math.round(cardW * (isDesktop ? 0.14 * 1.05 : 0.08))}
                  depth={isDesktop ? 80 : 48}
                  skewAmount={isDesktop ? 4 : 2}
                  visibleCards={Math.min(isDesktop ? 4 : 3, group.cards.length)}
                  autoplay
                  delay={4500}
                  pauseOnHover
                  draggable
                  hoverSpread={0.1}
                  dim={0.45}
                  cardRadius={14}
                  theme="dark"
                >
                  {group.cards.map((m) => (
                    <Card key={m.photo + m.name}>
                      <MemberCard m={m} group={group.label} width={cardW} />
                    </Card>
                  ))}
                </CardSwap>
              </div>
            ) : (
              <div key={group.key} className="flex justify-center" style={{ height: cardH + 40 }}>
                <MemberCard m={group.cards[0]} group={group.label} width={cardW} />
              </div>
            )}

            <p className="relative z-0 mt-8 text-center font-mono text-[11px] text-[#6F7882]">
              {many ? "Drag the front card or click one behind it to swap · " : ""}Tap a card to flip it
            </p>
            {group.noCard?.length ? (
              <p className="mt-2 max-w-md text-center text-xs text-[#6F7882]">
                Also in {group.label}: {group.noCard.join(", ")}
              </p>
            ) : null}
          </section>
        </div>
      </div>
    </main>
  );
}
