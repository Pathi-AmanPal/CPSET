import Image from "next/image";
import Link from "next/link";

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/vision-mission", label: "Vision & Mission" },
  { href: "/objectives", label: "Objectives" },
  { href: "/team", label: "Team" },
  { href: "/events", label: "Events" },
  { href: "/connect", label: "Connect" },
];

const researchLinks = [
  { label: "Quantum Computing" },
  { label: "Blockchain & Web3" },
  { label: "IoT Security" },
  { label: "Cloud Security" },
  { label: "AI Security" },
  { label: "Cybersecurity & Zero Trust" },
];

export default function Footer() {
  return (
    <footer className="border-t border-[#28313B]/70 bg-[#080A0D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-start">

          {/* Brand Column */}
          <div className="md:col-span-5">
            <Link href="/" className="flex items-center gap-2.5 mb-2.5 group w-fit">
              <div className="relative w-8 h-8 shrink-0">
                <Image
                  src="/logo.png"
                  alt="CPSET Logo"
                  width={32}
                  height={32}
                  className="object-contain"
                />
              </div>
              <span className="text-[#F2F4F5] font-semibold text-base tracking-tight">
                CPSET
              </span>
            </Link>

            <p className="text-[#6F7882] text-[10px] font-mono uppercase tracking-widest mb-1.5">
              Centre for Privacy &amp; Security in Emerging Technologies
            </p>
            <p className="text-[#A5ADB6] text-xs leading-relaxed max-w-sm mb-3">
              Advancing research, education and collaboration in privacy, cybersecurity and emerging technologies at Chandigarh University.
            </p>
            <p className="text-[#6F7882] text-[11px] font-mono tracking-wide">
              Chandigarh University, Mohali, Punjab 140413, India
            </p>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3">
            <h4 className="text-[#F2F4F5] font-semibold text-xs tracking-wider uppercase font-mono mb-2.5 text-slate-300">
              Quick Links
            </h4>
            <ul className="space-y-1.5">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[#A5ADB6] text-xs hover:text-[#F2F4F5] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Research Domains & Contact */}
          <div className="md:col-span-4">
            <h4 className="text-[#F2F4F5] font-semibold text-xs tracking-wider uppercase font-mono mb-2.5 text-slate-300">
              Research Domains
            </h4>
            <div className="grid grid-cols-2 gap-x-2 gap-y-1">
              {researchLinks.map((link) => (
                <span key={link.label} className="text-[#A5ADB6] text-xs">
                  {link.label}
                </span>
              ))}
            </div>

            <div className="mt-4 pt-3 border-t border-[#28313B]/50 flex items-center gap-2">
              <span className="text-slate-400 text-xs font-mono">Contact:</span>
              <a
                href="mailto:cpset@cumail.in"
                className="text-[#6E8EAE] text-xs hover:text-[#91A9C2] transition-colors font-mono"
              >
                cpset@cumail.in
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-6 pt-4 border-t border-[#28313B]/60 flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <p className="text-[#6F7882] text-[11px]">
            © {new Date().getFullYear()} CPSET — Chandigarh University. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <a
              href="https://www.linkedin.com/company/cyphoria-women-in-cybersecurity-wicys-%E2%80%93-chandigarh-university-student-chapter/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#6F7882] text-[11px] hover:text-[#A5ADB6] transition-colors"
            >
              LinkedIn
            </a>
            <a
              href="https://www.instagram.com/cpset_ait/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#6F7882] text-[11px] hover:text-[#A5ADB6] transition-colors"
            >
              Instagram
            </a>
            <a
              href="https://docs.google.com/forms/d/e/1FAIpQLSckwxVufiIBCV6XN49KGx4swbWrI-8dnzZ4y04c-1ifAReD2w/viewform"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#6F7882] text-[11px] hover:text-[#A5ADB6] transition-colors"
            >
              Membership
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
