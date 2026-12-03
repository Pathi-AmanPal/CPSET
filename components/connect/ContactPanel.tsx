"use client";

import { motion, type Variants } from "framer-motion";
import { ArrowUpRight, Instagram, Linkedin, Mail, MapPin } from "lucide-react";
import { CPSET_EMAIL, CPSET_LINKS, CPSET_LOCATION, mailto } from "@/lib/contact";

const EASE = [0.22, 1, 0.36, 1] as const;

const routes = [
  {
    index: "01",
    title: "Join as a student member",
    detail: "Register through the official CoE form to get access to labs, CTF drills and workshops.",
    href: CPSET_LINKS.membership,
    external: true,
    cta: "Open registration",
  },
  {
    index: "02",
    title: "Partner with CPSET",
    detail: "Industry and academic collaborations, certification programmes and joint events.",
    href: mailto("Partnership enquiry — CPSET"),
    external: false,
    cta: "Email the centre",
  },
  {
    index: "03",
    title: "Propose a research project",
    detail: "Ideas in privacy, AI security, cryptography or emerging-tech threats, from students or faculty.",
    href: mailto("Research proposal — CPSET"),
    external: false,
    cta: "Send a proposal",
  },
  {
    index: "04",
    title: "Invite us for a talk or workshop",
    detail: "Awareness sessions, hands-on workshops and CTF events for your department or community.",
    href: mailto("Talk / workshop request — CPSET"),
    external: false,
    cta: "Request a session",
  },
];

const channels = [
  { label: "Email", value: CPSET_EMAIL, href: `mailto:${CPSET_EMAIL}`, icon: Mail, external: false },
  { label: "Instagram", value: "@cpset_ait", href: CPSET_LINKS.instagram, icon: Instagram, external: true },
  { label: "LinkedIn", value: "Cyphoria Chapter", href: CPSET_LINKS.linkedin, icon: Linkedin, external: true },
];

const rise: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

export default function ContactPanel() {
  return (
    <section
      aria-labelledby="contact-heading"
      className="relative border-t border-[#28313B] bg-black py-20 sm:py-28"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-[radial-gradient(ellipse_60%_100%_at_50%_0%,rgba(110,142,174,0.12),transparent)]"
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading row */}
        <motion.div
          className="grid grid-cols-1 gap-10 lg:grid-cols-12"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          transition={{ staggerChildren: 0.08 }}
        >
          <motion.div variants={rise} className="lg:col-span-7">
            <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.25em] text-[#6E8EAE]">
              [ Contact // CPSET ]
            </p>
            <h2
              id="contact-heading"
              className="text-4xl font-semibold leading-[1.05] tracking-tight text-[#F2F4F5] sm:text-5xl lg:text-6xl"
            >
              Get in touch with
              <br />
              <span className="text-[#6E8EAE]">the centre.</span>
            </h2>
          </motion.div>

          {/* Direct channels */}
          <motion.ul variants={rise} className="flex flex-col justify-end gap-2 lg:col-span-5">
            {channels.map((c) => {
              const Icon = c.icon;
              return (
                <li key={c.label}>
                  <a
                    href={c.href}
                    {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="group flex min-h-[52px] items-center gap-4 rounded-xl border border-[#28313B] bg-[#0D1116]/70 px-4 transition-[border-color,background-color,transform] duration-300 hover:-translate-y-0.5 hover:border-[#6E8EAE]/60 hover:bg-[#121820] active:translate-y-0"
                  >
                    <Icon aria-hidden className="h-4 w-4 shrink-0 text-[#6E8EAE]" strokeWidth={1.75} />
                    <span className="w-20 shrink-0 font-mono text-[11px] uppercase tracking-wider text-[#6F7882]">
                      {c.label}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm text-[#F2F4F5]">{c.value}</span>
                    <ArrowUpRight
                      aria-hidden
                      className="h-4 w-4 shrink-0 text-[#6F7882] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#C9D5E1]"
                    />
                    {c.external && <span className="sr-only">(opens in a new tab)</span>}
                  </a>
                </li>
              );
            })}
            <li className="flex items-center gap-4 px-4 pt-2 text-sm text-[#A5ADB6]">
              <MapPin aria-hidden className="h-4 w-4 shrink-0 text-[#6E8EAE]" strokeWidth={1.75} />
              <span className="w-20 shrink-0 font-mono text-[11px] uppercase tracking-wider text-[#6F7882]">
                Location
              </span>
              <span>{CPSET_LOCATION}</span>
            </li>
          </motion.ul>
        </motion.div>

        {/* Ways to get involved — full-width rows */}
        <div className="mt-16 sm:mt-24">
          <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.25em] text-[#6F7882]">
            Ways to get involved
          </p>
          <ul className="border-t border-[#28313B]">
            {routes.map((r) => (
              <li key={r.index} className="border-b border-[#28313B]">
                <a
                  href={r.href}
                  {...(r.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group relative grid grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-1 py-6 sm:grid-cols-[4rem_minmax(0,1.1fr)_minmax(0,1fr)_auto] md:grid-cols-[4rem_minmax(0,1.1fr)_minmax(0,1fr)_13rem] sm:gap-x-8 sm:py-8"
                >
                  {/* hover wash */}
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 -z-0 origin-left scale-x-0 bg-gradient-to-r from-[#6E8EAE]/10 to-transparent transition-transform duration-500 ease-out group-hover:scale-x-100"
                  />
                  <span className="relative font-mono text-xs text-[#6E8EAE]">{r.index}</span>
                  <span className="relative text-lg font-semibold tracking-tight text-[#F2F4F5] transition-colors group-hover:text-white sm:text-2xl">
                    {r.title}
                  </span>
                  <span className="relative col-start-2 row-start-2 text-sm leading-relaxed text-[#A5ADB6] sm:col-start-3 sm:row-start-1">
                    {r.detail}
                  </span>
                  <span className="relative col-start-3 row-span-2 row-start-1 flex items-center justify-end gap-3 sm:col-start-4 sm:row-span-1">
                    <span className="hidden font-mono text-[11px] uppercase tracking-wider text-[#6F7882] transition-colors group-hover:text-[#C9D5E1] md:inline">
                      {r.cta}
                    </span>
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#28313B] transition-[border-color,transform] duration-300 group-hover:translate-x-1 group-hover:border-[#6E8EAE]/70">
                      <ArrowUpRight aria-hidden className="h-4 w-4 text-[#C9D5E1]" />
                    </span>
                  </span>
                  {r.external && <span className="sr-only">(opens in a new tab)</span>}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
