"use client";

import { useState, useMemo } from "react";
import CoordinatorPin from "@/components/team/CoordinatorPin";
import DepartmentFolder from "@/components/team/DepartmentFolder";
import DepartmentPanel from "@/components/team/DepartmentPanel";
import { Search, FolderGit2, Shield, Users, Layers, Sparkles } from "lucide-react";
import type { TeamMember } from "@/lib/types";

/* ─────────────────────────────────────────────────────────────
   DATA DEFINITIONS
   ───────────────────────────────────────────────────────────── */

const COORDINATOR = {
  name: "Dr. Syed Irfan",
  role: "CPSET Coordinator & Faculty Lead",
  photo: "/images/team/syed.jpeg",
  bio: "Directing cybersecurity research, privacy engineering, and coordinating CPSET's next-generation threat analysts and security engineers at Chandigarh University.",
  quote: "Privacy isn't an afterthought — it is the core foundation of every emerging technology.",
};

const JOINT_SECRETARY = {
  id: "js-avneet",
  name: "Avneet Kaur",
  role: "Joint Secretary",
  rollNumber: "24BCY70023",
  memberCode: "CPSET26002",
  photo: "/idcard/avneetk.jpeg",
  bio: "Supporting strategic operations, coordinating between departments, and ensuring seamless communication across all CPSET activities.",
  quote: "Collaboration and clarity are the backbone of every strong organization.",
};

interface DeptData {
  key: string;
  name: string;
  category: "executive" | "tech" | "operations" | "creative";
  colorToken: string;
  lead: { name: string; role: string; photo: string; bio: string; quote?: string; rollNumber?: string; memberCode?: string };
  members: { name: string; role: string; photo?: string; bio?: string; rollNumber?: string; memberCode?: string }[];
}

const DEPARTMENTS: DeptData[] = [
  {
    key: "secretary",
    name: "Secretary Directorate",
    category: "executive",
    colorToken: "from-purple-500/20 via-violet-500/10 to-transparent",
    lead: {
      name: "Husanpreet Kaur",
      role: "Secretary",
      photo: "/idcard/husan.jpeg",
      rollNumber: "24BCY70138",
      memberCode: "CPSET26001",
      bio: "Directing overall student leadership, strategic vision, research initiatives, and core lab operations.",
      quote: "We don't just study vulnerabilities — we architect privacy-first systems."
    },
    members: [],
  },
  {
    key: "discipline",
    name: "Discipline",
    category: "operations",
    colorToken: "from-cyan-500/20 via-teal-500/10 to-transparent",
    lead: {
      name: "Yuvi Booti",
      role: "Discipline Lead",
      photo: "/idcard/yuvi.jpeg",
      rollNumber: "24BCY70015",
      memberCode: "CPSET26003",
      bio: "Ensuring operational standards, event discipline, ethical protocols, and organizational coordination."
    },
    members: [
      { name: "Arshdeep Singh Dhillion", role: "Co-Lead", photo: "/idcard/arshdeep.jpeg", rollNumber: "24BCY70052", memberCode: "CPSET26004" },
      { name: "Yamiki Chaturvedi", role: "Member", rollNumber: "24BAI70431", memberCode: "CPSET26015" },
      { name: "Rishi Sharma", role: "Member", rollNumber: "24BCY70043", memberCode: "CPSET26017" },
      { name: "Kunal", role: "Member", rollNumber: "24BCY70044", memberCode: "CPSET26018" },
      { name: "Rudrapratap Singh", role: "Member", rollNumber: "24BCY70014", memberCode: "CPSET26019" },
      { name: "Amitoz Singh", role: "Member", rollNumber: "24BCY70071", memberCode: "CPSET26046" },
      { name: "Hamza Khan", role: "Member", rollNumber: "25ICY70003", memberCode: "CPSET26050" },
      { name: "Ishita Walia", role: "Member", rollNumber: "24BCY70024", memberCode: "CPSET26048" },
      { name: "Harkunwar Singh", role: "Member", rollNumber: "24BCY70049", memberCode: "CPSET26056" },
    ],
  },
  {
    key: "management",
    name: "Management",
    category: "operations",
    colorToken: "from-amber-500/20 via-yellow-500/10 to-transparent",
    lead: {
      name: "Ridhima Gulati",
      role: "Management Lead",
      photo: "/idcard/ridhima.jpeg",
      rollNumber: "24BCY70132",
      memberCode: "CPSET26005",
      bio: "Managing event logistics, organizational planning, cross-functional coordination, and core workflows."
    },
    members: [
      { name: "Pranav Chauhan", role: "Co-Lead", photo: "/idcard/pranav.jpeg", rollNumber: "24BCY70004", memberCode: "CPSET26006" },
      { name: "Jeavi Karwal", role: "Member", rollNumber: "24BCY70002", memberCode: "CPSET26020" },
      { name: "Jashanpreet Kaur", role: "Member", rollNumber: "24BCY70011", memberCode: "CPSET26021" },
      { name: "Rakshak Gupta", role: "Member", rollNumber: "25BCY80001", memberCode: "CPSET26023" },
      { name: "Neha Devi", role: "Member", rollNumber: "24BCY70012", memberCode: "CPSET26024" },
      { name: "Vansh Parashar", role: "Member", rollNumber: "24BCY70153", memberCode: "CPSET26025" },
      { name: "Sujal Kashyap", role: "Member", rollNumber: "24BCY70299", memberCode: "CPSET26027" },
      { name: "Upkirat Singh Dhillon", role: "Member", rollNumber: "24BCY70174", memberCode: "CPSET26028" },
      { name: "Raghav Sharma", role: "Member", rollNumber: "24BCY70127", memberCode: "CPSET26051" },
      { name: "Mohit Saini", role: "Member", rollNumber: "24BCY70129", memberCode: "CPSET26057" },
      { name: "Anshul Sharma", role: "Member", rollNumber: "24BCY70143", memberCode: "CPSET26053" },
      { name: "Harsh Ohlyan", role: "Member", rollNumber: "24BCY70147", memberCode: "CPSET26052" },
    ],
  },
  {
    key: "web-master",
    name: "Web Master",
    category: "tech",
    colorToken: "from-blue-500/20 via-cyan-500/10 to-transparent",
    lead: {
      name: "Pathi Aman Pal",
      role: "Web Dev Lead",
      photo: "/idcard/aman.jpeg",
      rollNumber: "24BCY70140",
      memberCode: "CPSET26007",
      bio: "Leading full-stack web architecture, system infrastructure, and interactive digital interfaces for CPSET platforms."
    },
    members: [
      { name: "Pullagura Mahan Sashank Yadav", role: "Member", rollNumber: "24BCY70103", memberCode: "CPSET26029" },
      { name: "Shobit Tomar", role: "Member", rollNumber: "24BAI70165", memberCode: "CPSET26030" },
      { name: "Goldy Pahal", role: "Member", rollNumber: "24BAI70249", memberCode: "CPSET26031" },
    ],
  },
  {
    key: "anchoring",
    name: "Anchoring",
    category: "creative",
    colorToken: "from-violet-500/20 via-purple-500/10 to-transparent",
    lead: {
      name: "Prince Khatana",
      role: "Anchoring Lead",
      photo: "/idcard/prince.jpeg",
      rollNumber: "24BCY70019",
      memberCode: "CPSET26008",
      bio: "Leading event hosting, keynote introductions, stage announcements, and public presentation."
    },
    members: [
      { name: "Sumit Chauhan", role: "Member", rollNumber: "24BAI70884", memberCode: "CPSET26032" },
      { name: "Ansh Rana", role: "Member", rollNumber: "24BAI70892", memberCode: "CPSET26022" },
    ],
  },
  {
    key: "technical",
    name: "Technical",
    category: "tech",
    colorToken: "from-red-500/20 via-rose-500/10 to-transparent",
    lead: {
      name: "Harish Soni",
      role: "Technical Lead",
      photo: "/idcard/harish.jpeg",
      rollNumber: "24BCY70112",
      memberCode: "CPSET26009",
      bio: "Directing technical operations, exploit analysis, vulnerability research, and Capture The Flag competitions."
    },
    members: [
      { name: "Pankaj Saini", role: "Member", rollNumber: "24BCY70020", memberCode: "CPSET26033" },
      { name: "Nayan Jain", role: "Member", rollNumber: "25BCS10689", memberCode: "CPSET26034" },
      { name: "Rampal Siyag", role: "Member", rollNumber: "24BCS11753", memberCode: "CPSET26035" },
      { name: "Rashi", role: "Member", rollNumber: "25BCY70150", memberCode: "CPSET26036" },
      { name: "Aditya", role: "Member", rollNumber: "24BCS11797", memberCode: "CPSET26037" },
    ],
  },
  {
    key: "content-writing",
    name: "Content Writing",
    category: "creative",
    colorToken: "from-emerald-500/20 via-green-500/10 to-transparent",
    lead: {
      name: "Dilpreet Kaur",
      role: "Content Lead",
      photo: "/idcard/dilpreet.jpeg",
      rollNumber: "24BCY70025",
      memberCode: "CPSET26010",
      bio: "Overseeing technical documentation, cybersecurity articles, research publications, and official communications.",
      quote: "Precision in words is as crucial as precision in code."
    },
    members: [
      { name: "Shaan Dhiman", role: "Member", rollNumber: "24BCY70077", memberCode: "CPSET26038" },
      { name: "Moli", role: "Member", rollNumber: "24BCY70104", memberCode: "CPSET26039" },
      { name: "Ridhvi Sharma", role: "Member", rollNumber: "25BCS11587", memberCode: "CPSET26040" },
    ],
  },
  {
    key: "graphics",
    name: "Graphics & Design",
    category: "creative",
    colorToken: "from-rose-500/20 via-red-500/10 to-transparent",
    lead: {
      name: "Harshit Narang",
      role: "Graphics Lead",
      photo: "/idcard/harshit.jpeg",
      rollNumber: "24BCY70047",
      memberCode: "CPSET26011",
      bio: "Directing visual design, creative identity, brand assets, and digital media graphics for CPSET projects.",
      quote: "Translating complex cybersecurity concepts into compelling visual experiences."
    },
    members: [
      { name: "Avneet Singh", role: "Member", rollNumber: "25BCY70038", memberCode: "CPSET26041" },
    ],
  },
  {
    key: "media",
    name: "Media & Archive",
    category: "creative",
    colorToken: "from-pink-500/20 via-rose-500/10 to-transparent",
    lead: {
      name: "Deepankar Kaushal",
      role: "Media Lead",
      photo: "/idcard/deepankar.jpeg",
      rollNumber: "24BCY70008",
      memberCode: "CPSET26042",
      bio: "Capturing media coverage, video production, photography, and event archives."
    },
    members: [
      { name: "Sujal Thakur", role: "Member", rollNumber: "24BCY70030", memberCode: "CPSET26043" },
    ],
  },
  {
    key: "outreach",
    name: "Outreach & Partnerships",
    category: "operations",
    colorToken: "from-teal-500/20 via-emerald-500/10 to-transparent",
    lead: {
      name: "Rhyhtmpreet Singh",
      role: "Outreach Lead",
      photo: "/idcard/rhythm.jpeg",
      rollNumber: "24BCY70053",
      memberCode: "CPSET26012",
      bio: "Managing industry partnerships, corporate sponsorships, vendor relations, and resource acquisition."
    },
    members: [
      { name: "Gopal Thakur", role: "Co-Lead", photo: "/idcard/gopal.jpeg", rollNumber: "24BCY70017", memberCode: "CPSET26013" },
      { name: "Jobanpreet Kaur", role: "Member", rollNumber: "25BCY70011", memberCode: "CPSET26044" },
      { name: "Gagandeep Kaur", role: "Member", rollNumber: "24BAI70374", memberCode: "CPSET26045" },
      { name: "Aditya Jha", role: "Member", rollNumber: "24BAI70398", memberCode: "CPSET26016" },
    ],
  },
  {
    key: "social-media",
    name: "Social Media",
    category: "creative",
    colorToken: "from-pink-500/20 via-rose-500/10 to-transparent",
    lead: {
      name: "Manya Sharma",
      role: "Social Media Lead",
      photo: "/idcard/manya.jpeg",
      rollNumber: "24BCY70050",
      memberCode: "CPSET26014",
      bio: "Directing digital outreach, community engagement, brand identity, and social media presence.",
      quote: "Connecting the cybersecurity community through clear, powerful digital narratives."
    },
    members: [
      { name: "Shaan Dhiman", role: "Member", rollNumber: "24BCY70077", memberCode: "CPSET26038" },
    ],
  },
];

function toTeamMembers(dept: DeptData): TeamMember[] {
  const all: TeamMember[] = [];
  all.push({
    id: `${dept.key}-lead`,
    name: dept.lead.name,
    role: dept.lead.role,
    bio: dept.lead.bio,
    imageUrl: dept.lead.photo || null,
    quote: dept.lead.quote || null,
    rollNumber: dept.lead.rollNumber || null,
    memberCode: dept.lead.memberCode || null,
    isLead: true,
    order: 0,
    departmentId: null,
  });
  dept.members.forEach((m, i) => {
    all.push({
      id: `${dept.key}-m-${i}`,
      name: m.name,
      role: m.role,
      bio: m.bio || "",
      imageUrl: m.photo || null,
      quote: null,
      rollNumber: m.rollNumber || null,
      memberCode: m.memberCode || null,
      isLead: false,
      order: i + 1,
      departmentId: null,
    });
  });
  return all;
}

export default function InvestigationBoard() {
  const [openDeptKey, setOpenDeptKey] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const openDept = DEPARTMENTS.find((d) => d.key === openDeptKey);

  // Filter departments based on search query and category
  const filteredDepartments = useMemo(() => {
    return DEPARTMENTS.filter((dept) => {
      const matchesCategory =
        selectedCategory === "all" || dept.category === selectedCategory;

      if (!matchesCategory) return false;
      if (!searchQuery.trim()) return true;

      const q = searchQuery.toLowerCase();
      const inDept = dept.name.toLowerCase().includes(q);
      const inLead =
        dept.lead.name.toLowerCase().includes(q) ||
        (dept.lead.rollNumber && dept.lead.rollNumber.toLowerCase().includes(q)) ||
        (dept.lead.memberCode && dept.lead.memberCode.toLowerCase().includes(q));
      const inMembers = dept.members.some(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          (m.rollNumber && m.rollNumber.toLowerCase().includes(q)) ||
          (m.memberCode && m.memberCode.toLowerCase().includes(q))
      );

      return inDept || inLead || inMembers;
    });
  }, [searchQuery, selectedCategory]);

  const totalPersonnel = useMemo(() => {
    // 1 Coordinator + 1 Joint Secretary + Leads + Members
    let count = 2;
    DEPARTMENTS.forEach((d) => {
      count += 1 + d.members.length;
    });
    return count;
  }, []);

  return (
    <div className="w-full">
      {/* ── Faculty Coordinator Pin ────────────────────────────────────── */}
      <div className="mb-12">
        <CoordinatorPin
          name={COORDINATOR.name}
          role={COORDINATOR.role}
          photo={COORDINATOR.photo}
          bio={COORDINATOR.bio}
          quote={COORDINATOR.quote}
        />
      </div>

      {/* ── Executive Student Directorate ──────────────────────────────── */}
      <div className="max-w-2xl mx-auto mb-16">
        <div className="relative rounded-2xl border border-violet-500/25 bg-black/60 backdrop-blur-xl p-5 sm:p-6 shadow-[0_8px_30px_rgba(0,0,0,0.5)]">
          <div className="flex flex-col sm:flex-row items-center gap-5">
            <div className="relative w-20 h-24 sm:w-24 sm:h-28 rounded-xl overflow-hidden border border-violet-400/30 shrink-0 bg-[#090615] shadow-lg">
              <img
                src={JOINT_SECRETARY.photo}
                alt={JOINT_SECRETARY.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1.5">
                <span className="font-mono text-[10px] tracking-widest uppercase px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-300 border border-violet-500/30">
                  Executive Directorate
                </span>
                <span className="font-mono text-[10px] text-slate-400">
                  {JOINT_SECRETARY.memberCode} &middot; {JOINT_SECRETARY.rollNumber}
                </span>
              </div>
              <h4 className="text-white font-heading font-bold text-lg sm:text-xl">
                {JOINT_SECRETARY.name}
              </h4>
              <p className="text-cyan-400 text-xs font-mono mb-2">
                {JOINT_SECRETARY.role}
              </p>
              <p className="text-slate-300 text-xs leading-relaxed mb-3">
                {JOINT_SECRETARY.bio}
              </p>
              {JOINT_SECRETARY.quote && (
                <p className="text-[11px] text-slate-400 italic">
                  &ldquo;{JOINT_SECRETARY.quote}&rdquo;
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Cyber Divider & Archive HUD Controls ───────────────────────── */}
      <div className="max-w-6xl mx-auto mb-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-4 rounded-xl border border-white/10 bg-black/50 backdrop-blur-lg">
          {/* Title & Stats */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-violet-500/15 border border-violet-500/30 flex items-center justify-center text-violet-400">
              <FolderGit2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-white font-heading font-semibold text-sm sm:text-base flex items-center gap-2">
                <span>Classified Division Archives</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30">
                  {filteredDepartments.length} of {DEPARTMENTS.length} Folders
                </span>
              </h3>
              <p className="text-slate-400 text-xs font-mono">
                Click any dossier folder to inspect operative credentials & 3D lanyard
              </p>
            </div>
          </div>

          {/* Search bar */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search operative or roll no..."
              className="w-full pl-9 pr-3 py-1.5 text-xs font-mono bg-white/5 border border-white/15 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-violet-500 transition-colors"
            />
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
          {[
            { id: "all", label: "All Divisions", icon: Layers },
            { id: "tech", label: "Technical & Systems", icon: Shield },
            { id: "operations", label: "Operations & Discipline", icon: Users },
            { id: "creative", label: "Creative & Outreach", icon: Sparkles },
          ].map((cat) => {
            const Icon = cat.icon;
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono transition-all duration-200 cursor-pointer ${
                  active
                    ? "bg-violet-600 text-white shadow-[0_0_12px_rgba(139,92,246,0.5)] border border-violet-400"
                    : "bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 border border-white/10"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Department Folders Grid ────────────────────────────────────── */}
      {filteredDepartments.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-8 sm:gap-10 max-w-6xl mx-auto justify-items-center mb-16">
          {filteredDepartments.map((dept, index) => {
            const lead = dept.lead;
            const totalMembers = 1 + dept.members.length;
            const coLeadPhotos = dept.members
              .filter((m) => m.role === "Co-Lead" && m.photo)
              .map((m) => m.photo as string);
            return (
              <DepartmentFolder
                key={dept.key}
                name={dept.name}
                leadName={lead.name}
                leadPhoto={lead.photo}
                memberPhotos={coLeadPhotos}
                memberCount={totalMembers}
                colorToken={dept.colorToken}
                index={index}
                onOpen={() => setOpenDeptKey(dept.key)}
              />
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16">
          <p className="text-slate-400 font-mono text-sm">
            No department or operative matched &ldquo;{searchQuery}&rdquo;.
          </p>
          <button
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("all");
            }}
            className="mt-3 text-xs font-mono text-violet-400 hover:underline cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* ── Department Panel Overlay (3D Lanyard & ID Cards) ───────────── */}
      {openDept && (
        <DepartmentPanel
          open={!!openDeptKey}
          departmentName={openDept.name}
          colorToken={openDept.colorToken}
          members={toTeamMembers(openDept)}
          onClose={() => setOpenDeptKey(null)}
        />
      )}
    </div>
  );
}
