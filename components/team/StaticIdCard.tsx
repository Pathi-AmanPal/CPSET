"use client";

import Image from "next/image";

interface StaticIdCardProps {
  name: string;
  role: string;
  department: string;
  rollNumber?: string | null;
  memberCode?: string | null;
  photoUrl?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .filter(Boolean)
    .join("")
    .substring(0, 2)
    .toUpperCase();
}

export default function StaticIdCard({
  name,
  role,
  department,
  rollNumber,
  memberCode,
  photoUrl,
  size = "md",
  className = "",
}: StaticIdCardProps) {
  const sizeMap = {
    sm: { card: "w-[70px] h-[120px]", photo: "w-8 h-8", text: "text-[5px]", nameText: "text-[6px]", roleText: "text-[4px]" },
    md: { card: "w-[140px] h-[210px]", photo: "w-16 h-16", text: "text-[8px]", nameText: "text-[10px]", roleText: "text-[7px]" },
    lg: { card: "w-[280px] h-[420px]", photo: "w-28 h-28", text: "text-xs", nameText: "text-sm", roleText: "text-[10px]" },
  };

  const s = sizeMap[size];

  return (
    <div
      className={`${s.card} relative flex flex-col items-center rounded-lg overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.5)] border border-purple-500/30 bg-gradient-to-b from-[#0a0520] via-[#0d0828] to-[#060315] ${className}`}
    >
      {/* Top bar — Logo + Tagline */}
      <div className="w-full flex items-center justify-between px-2 pt-1.5 pb-1">
        <div className="relative w-4 h-4 shrink-0">
          <Image src="/logo.png" alt="CPSET" fill className="object-contain" />
        </div>
        <div className={`${s.roleText} text-right text-purple-300/80 font-mono leading-tight tracking-tight`}>
          <div>PRIVACY</div>
          <div>SECURITY</div>
        </div>
      </div>

      {/* Thin accent line */}
      <div className="w-[85%] h-px bg-gradient-to-r from-transparent via-purple-500/50 to-transparent" />

      {/* Photo area */}
      <div className="flex-1 flex items-center justify-center py-1.5 px-2">
        {photoUrl ? (
          <div className={`${s.photo} relative rounded-md overflow-hidden border border-purple-500/40 shadow-[0_0_12px_rgba(147,51,234,0.25)]`}>
            <img src={photoUrl} alt={name} className="w-full h-full object-cover" />
          </div>
        ) : (
          <div
            className={`${s.photo} rounded-md border border-purple-500/40 flex items-center justify-center bg-purple-900/40 shadow-[0_0_12px_rgba(147,51,234,0.2)]`}
          >
            <span className={`${s.nameText} font-bold text-purple-300 font-mono`}>
              {getInitials(name)}
            </span>
          </div>
        )}
      </div>

      {/* Bottom info strip */}
      <div className="w-full px-2 pb-1.5 space-y-0.5">
        {/* Department + Roll on left, Role on right */}
        <div className="flex items-end justify-between">
          <div className={`${s.roleText} text-cyan-400/80 font-mono uppercase tracking-wider`}>
            {department}
            {rollNumber && (
              <span className="block text-slate-500 normal-case">{rollNumber}</span>
            )}
          </div>
          <div className={`${s.roleText} text-purple-400 font-mono font-bold uppercase text-right`}>
            {role}
          </div>
        </div>

        {/* Name (bold, centered) */}
        <div className={`${s.nameText} text-white font-bold text-center truncate w-full font-heading`}>
          {name}
        </div>
      </div>

      {/* Vertical member code on right edge */}
      {memberCode && (
        <div
          className={`absolute right-0.5 top-1/2 -translate-y-1/2 ${s.roleText} text-slate-600 font-mono tracking-[0.15em]`}
          style={{ writingMode: "vertical-rl", textOrientation: "mixed" }}
        >
          {memberCode}
        </div>
      )}
    </div>
  );
}
