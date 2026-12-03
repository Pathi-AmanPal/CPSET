"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Search, Menu, X, ArrowRight } from "lucide-react";
import CommandPaletteModal from "@/components/ui/CommandPaletteModal";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/vision-mission", label: "Vision & Mission" },
  { href: "/objectives", label: "Objectives" },
  { href: "/team", label: "Team" },
  { href: "/events", label: "Events" },
  { href: "/connect", label: "Connect" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 20);
    }
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <CommandPaletteModal isOpen={cmdOpen} onClose={() => setCmdOpen(false)} />

      {/* ── Institutional Fixed Header ── */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-[#0D1116]/95 backdrop-blur-sm border-b border-[#28313B]"
            : "bg-transparent border-b border-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-[72px]">

            {/* ── Left: Logo + Institution ── */}
            <Link
              href="/"
              onClick={(e) => {
                if (pathname === "/") {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }
              }}
              className="flex items-center gap-3 shrink-0 group cursor-pointer"
            >
              <div className="relative w-9 h-9 shrink-0">
                <Image
                  src="/logo.png"
                  alt="CPSET Logo"
                  fill
                  sizes="40px"
                  className="object-contain"
                  priority
                />
              </div>
              <div className="hidden sm:block">
                <span className="block text-[#F2F4F5] font-semibold text-sm leading-tight tracking-tight">
                  CPSET
                </span>
                <span className="block text-[#6F7882] text-[10px] leading-tight mt-0.5">
                  Chandigarh University
                </span>
              </div>
            </Link>

            {/* ── Center: Navigation Links ── */}
            <nav className="hidden lg:flex items-center gap-1">
              {navItems.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href || pathname.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={(e) => {
                      if (item.href === "/" && pathname === "/") {
                        e.preventDefault();
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }
                    }}
                    className={`px-3 py-2 text-[13px] font-medium rounded transition-colors duration-150 cursor-pointer ${
                      isActive
                        ? "text-[#F2F4F5] bg-[#121820]"
                        : "text-[#A5ADB6] hover:text-[#F2F4F5] hover:bg-[#121820]/50"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* ── Right: Search + Join ── */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setCmdOpen(true)}
                className="p-2 text-[#6F7882] hover:text-[#A5ADB6] transition-colors"
                aria-label="Search"
              >
                <Search className="w-[18px] h-[18px]" />
              </button>

              <a
                href="https://docs.google.com/forms/d/e/1FAIpQLSckwxVufiIBCV6XN49KGx4swbWrI-8dnzZ4y04c-1ifAReD2w/viewform"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-2 px-4 py-2 bg-[#6E8EAE] text-[#080A0D] text-[13px] font-semibold rounded transition-colors hover:bg-[#91A9C2]"
              >
                Join CPSET
              </a>

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden p-2 text-[#A5ADB6] hover:text-[#F2F4F5] transition-colors"
                aria-label="Toggle menu"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* ── Mobile Drawer ── */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="lg:hidden overflow-hidden bg-[#0D1116] border-t border-[#28313B]"
            >
              <nav className="px-4 py-4 space-y-1">
                {navItems.map((item) => {
                  const isActive =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname === item.href || pathname.startsWith(item.href + "/");
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={(e) => {
                        if (item.href === "/" && pathname === "/") {
                          e.preventDefault();
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }
                        setMobileOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded text-sm font-medium transition-colors ${
                        isActive
                          ? "text-[#F2F4F5] bg-[#121820]"
                          : "text-[#A5ADB6] hover:text-[#F2F4F5] hover:bg-[#121820]/50"
                      }`}
                    >
                      <span>{item.label}</span>
                      <ArrowRight className="w-4 h-4 text-[#6F7882]" />
                    </Link>
                  );
                })}
                <div className="pt-3 border-t border-[#28313B]">
                  <a
                    href="https://docs.google.com/forms/d/e/1FAIpQLSckwxVufiIBCV6XN49KGx4swbWrI-8dnzZ4y04c-1ifAReD2w/viewform"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full text-center px-4 py-3 bg-[#6E8EAE] text-[#080A0D] text-sm font-semibold rounded transition-colors hover:bg-[#91A9C2]"
                  >
                    Join CPSET
                  </a>
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
