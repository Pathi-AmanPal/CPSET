"use client";

import { motion } from "framer-motion";
import { Users } from "lucide-react";
import Folder from "@/components/ui/Folder";

// Map department colorToken (tailwind gradient) to a hex color for the folder
const COLOR_MAP: Record<string, string> = {
  "from-purple-500/20 via-violet-500/10 to-transparent": "#9333ea",
  "from-blue-500/20 via-cyan-500/10 to-transparent": "#3b82f6",
  "from-red-500/20 via-rose-500/10 to-transparent": "#ef4444",
  "from-pink-500/20 via-rose-500/10 to-transparent": "#ec4899",
  "from-cyan-500/20 via-teal-500/10 to-transparent": "#06b6d4",
  "from-amber-500/20 via-yellow-500/10 to-transparent": "#f59e0b",
  "from-emerald-500/20 via-green-500/10 to-transparent": "#10b981",
  "from-teal-500/20 via-emerald-500/10 to-transparent": "#14b8a6",
  "from-violet-500/20 via-purple-500/10 to-transparent": "#8b5cf6",
  "from-rose-500/20 via-pink-500/10 to-transparent": "#f43f5e",
  "from-rose-500/20 via-red-500/10 to-transparent": "#e11d48",
};

function resolveColor(colorToken: string | null | undefined): string {
  if (!colorToken) return "#5A8AFF";
  return COLOR_MAP[colorToken] || "#5A8AFF";
}

interface DepartmentFolderProps {
  name: string;
  leadName?: string;
  leadPhoto?: string;
  memberPhotos?: string[];
  memberCount: number;
  colorToken?: string | null;
  index: number;
  onOpen: () => void;
}

export default function DepartmentFolder({
  name,
  leadName,
  leadPhoto,
  memberPhotos = [],
  memberCount,
  colorToken,
  index,
  onOpen,
}: DepartmentFolderProps) {
  const color = resolveColor(colorToken);

  const allPhotos = [leadPhoto, ...memberPhotos].filter(Boolean) as string[];
  const paperItems = allPhotos.slice(0, 3).map((photoUrl, idx) => (
    <div key={idx} className="w-full h-full relative overflow-hidden rounded-[3px] border border-slate-700/40 bg-slate-900 shadow-xs">
      <img src={photoUrl} alt="Member" className="w-full h-full object-cover" />
    </div>
  ));

  return (
    <motion.div
      className="relative flex flex-col items-center group cursor-pointer"
      initial={{ opacity: 1, y: 0 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      onClick={onOpen}
    >
      {/* Push pin */}
      <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-20 w-4 h-4 rounded-full bg-red-600 border border-red-400 shadow-[0_0_8px_rgba(220,38,38,0.5),0_2px_4px_rgba(0,0,0,0.5)]" />

      {/* Folder */}
      <div className="relative z-10 transition-transform duration-200 group-hover:scale-105">
        <Folder color={color} size={1.2} items={paperItems} onClick={onOpen} />
      </div>

      {/* Label below folder */}
      <div className="mt-3 text-center max-w-[120px]">
        <p className="font-heading font-bold text-xs sm:text-sm text-white truncate">{name}</p>
        {leadName && (
          <p className="font-mono text-[9px] text-slate-400 truncate mt-0.5">{leadName}</p>
        )}
        <div className="flex items-center justify-center gap-1 mt-1">
          <Users className="w-3 h-3 text-cyan-400/60" />
          <span className="font-mono text-[9px] text-cyan-400/60">{memberCount}</span>
        </div>
      </div>
    </motion.div>
  );
}
