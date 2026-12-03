import { useState } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import { X, Crown, User, Sparkles } from "lucide-react";
import StaticIdCard from "@/components/team/StaticIdCard";
import type { TeamMember } from "@/lib/types";

const Lanyard = dynamic(() => import("@/components/team/Lanyard"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center text-xs font-mono text-purple-300/70 animate-pulse">
      Loading 3D Lanyard...
    </div>
  ),
});

interface DepartmentPanelProps {
  open: boolean;
  departmentName: string;
  colorToken?: string | null;
  members: TeamMember[];
  onClose: () => void;
}

export default function DepartmentPanel({
  open,
  departmentName,
  members,
  onClose,
}: DepartmentPanelProps) {
  const [show3DLanyard, setShow3DLanyard] = useState(true);

  const lead = members.find((m) => m.isLead);
  const regularMembers = members.filter((m) => !m.isLead);

  // Group members into bars of 4
  const bars: TeamMember[][] = [];
  for (let i = 0; i < regularMembers.length; i += 4) {
    bars.push(regularMembers.slice(i, i + 4));
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 pointer-events-none"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <div
              className="pointer-events-auto relative w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-2xl border border-purple-500/30 bg-[#0a0520]/95 backdrop-blur-xl shadow-[0_25px_60px_rgba(0,0,0,0.8)]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* CRT scanlines */}
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.02] z-0"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(0deg, #000, #000 2px, transparent 2px, transparent 4px)",
                }}
              />

              {/* Close button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 z-30 w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-all"
                aria-label="Close department panel"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Header */}
              <div className="relative z-10 px-6 sm:px-8 pt-6 pb-4 border-b border-purple-500/20">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-[10px] text-cyan-400/80 uppercase tracking-[0.2em]">
                    Department Roster
                  </span>
                </div>
                <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-white tracking-tight">
                  {departmentName}
                </h2>
                <p className="font-mono text-xs text-slate-400 mt-1">
                  {members.length} operative{members.length !== 1 ? "s" : ""} assigned
                </p>
              </div>

              {/* Content — Lead + Members */}
              <div className="relative z-10 px-6 sm:px-8 py-6">
                {members.length === 0 ? (
                  <div className="text-center py-16 text-slate-500 font-mono text-sm">
                    No operatives assigned to this department.
                  </div>
                ) : (
                  <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
                    {/* Left Zone: Lead 3D Lanyard / Static Card */}
                    {lead && (
                      <div className="shrink-0 flex flex-col items-center lg:items-start w-full lg:w-[320px]">
                        <div className="w-full flex items-center justify-between mb-3">
                          <div className="flex items-center gap-1.5">
                            <Crown className="w-3.5 h-3.5 text-amber-400" />
                            <span className="font-mono text-[10px] text-amber-400/80 uppercase tracking-wider">
                              Department Lead
                            </span>
                          </div>
                          <button
                            onClick={() => setShow3DLanyard(!show3DLanyard)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-mono bg-purple-500/10 border border-purple-500/30 text-purple-300 hover:bg-purple-500/20 transition-all"
                          >
                            <Sparkles className="w-2.5 h-2.5" />
                            {show3DLanyard ? "3D Physics" : "2D Card"}
                          </button>
                        </div>

                        {show3DLanyard ? (
                          <div className="w-full h-[360px] relative rounded-xl border border-purple-500/20 bg-purple-950/20 overflow-hidden shadow-inner">
                            <Lanyard
                              position={[0, 0, 20]}
                              gravity={[0, -40, 0]}
                              frontImage={lead.imageUrl || "/logo.png"}
                              backImage="/logo.png"
                              lanyardWidth={1}
                            />
                          </div>
                        ) : (
                          <div className="relative flex flex-col items-center">
                            {/* String from top */}
                            <div className="w-px h-8 bg-gradient-to-b from-slate-600 to-purple-500/40" />
                            {/* Hook pin */}
                            <div className="w-2.5 h-2.5 rounded-full bg-slate-400 border border-slate-300 shadow-sm -mt-0.5 mb-1" />

                            <StaticIdCard
                              name={lead.name}
                              role={lead.role}
                              department={departmentName}
                              rollNumber={lead.rollNumber}
                              memberCode={lead.memberCode}
                              photoUrl={lead.imageUrl}
                              size="lg"
                              className="transition-transform duration-300 hover:scale-[1.02]"
                            />
                          </div>
                        )}

                        {/* Lead bio */}
                        {lead.bio && (
                          <div className="w-full mt-4 p-3 rounded-lg bg-white/5 border border-white/10">
                            <p className="text-xs text-slate-300 leading-relaxed">{lead.bio}</p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Right Zone: Member Bars */}
                    {bars.length > 0 && (
                      <div className="flex-1 space-y-8">
                        <div className="flex items-center gap-1.5 mb-2">
                          <User className="w-3.5 h-3.5 text-cyan-400/60" />
                          <span className="font-mono text-[10px] text-cyan-400/60 uppercase tracking-wider">
                            Team Members
                          </span>
                        </div>

                        {bars.map((bar, barIndex) => (
                          <div key={barIndex} className="relative">
                            {/* Horizontal bar image */}
                            <div className="relative w-full h-5 sm:h-6 rounded-md overflow-hidden shadow-md border border-amber-900/30">
                              <img
                                src="/labImages/bar.png"
                                alt="Hanging Bar"
                                className="w-full h-full object-cover opacity-90"
                              />
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                              {bar.map((member) => (
                                <div key={member.id} className="flex flex-col items-center">
                                  {/* String hanging from bar */}
                                  <div className="w-px h-4 bg-gradient-to-b from-amber-200/50 via-slate-400/60 to-purple-500/40" />
                                  <StaticIdCard
                                    name={member.name}
                                    role={member.role}
                                    department={departmentName}
                                    rollNumber={member.rollNumber}
                                    memberCode={member.memberCode}
                                    photoUrl={member.imageUrl}
                                    size="sm"
                                    className="transition-transform duration-200 hover:scale-105 hover:-translate-y-1 shadow-md"
                                  />
                                  <p className="mt-1.5 font-mono text-[9px] text-slate-400 text-center truncate max-w-[80px]">
                                    {member.name}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
