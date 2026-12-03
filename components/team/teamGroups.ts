/*
  Static team data for the /team page (no database needed).
  Source: components/team/InvestigationBoard.tsx (DEPARTMENTS, COORDINATOR, JOINT_SECRETARY)
  plus the ID-card images in public/idcard/.
  Members without an ID card are listed in `noCard` so the page can still name them.
*/

export interface TeamCard {
  name: string;
  role: string;
  photo: string;
  rollNumber?: string;
  memberCode?: string;
  /** true when the photo is a plain portrait, not a CPSET ID card */
  portrait?: boolean;
}

export interface TeamGroup {
  key: string;
  label: string;
  blurb: string;
  cards: TeamCard[];
  noCard?: string[];
}

export const TEAM_GROUPS: TeamGroup[] = [
  {
    key: "faculty",
    label: "Faculty Co-ordinators",
    blurb: "Guiding CPSET's research, privacy engineering and student security teams.",
    cards: [
      { name: "Dr. Syed Irfan", role: "CPSET Coordinator & Faculty Lead", photo: "/images/team/syed.jpeg", portrait: true },
      { name: "Ms. Mehak Malhi", role: "Faculty Co-ordinator", photo: "/images/team/mehak-malhi.jpg", portrait: true },
      { name: "Dr. Ankit Dubey", role: "Faculty Co-ordinator", photo: "/images/team/ankit-dubey.jpg", portrait: true },
    ],
  },
  {
    key: "secretary",
    label: "Secretary Directorate",
    blurb: "Student leadership, strategy and coordination across every department.",
    cards: [
      { name: "Husanpreet Kaur", role: "Secretary", photo: "/idcard/husan.jpeg", rollNumber: "24BCY70138", memberCode: "CPSET26001" },
      { name: "Avneet Kaur", role: "Joint Secretary", photo: "/idcard/avneetk.jpeg", rollNumber: "24BCY70023", memberCode: "CPSET26002" },
    ],
  },
  {
    key: "discipline",
    label: "Discipline",
    blurb: "Operational standards, event discipline and ethical protocols.",
    cards: [
      { name: "Yuvi Booti", role: "Discipline Lead", photo: "/idcard/yuvi.jpeg", rollNumber: "24BCY70015", memberCode: "CPSET26003" },
      { name: "Arshdeep Singh Dhillion", role: "Co-Lead", photo: "/idcard/arshdeep.jpeg", rollNumber: "24BCY70052", memberCode: "CPSET26004" },
      { name: "Yamiki Chaturvedi", role: "Member", photo: "/idcard/yami.jpeg", rollNumber: "24BAI70431", memberCode: "CPSET26015" },
      { name: "Rishi Sharma", role: "Member", photo: "/idcard/rishi.jpeg", rollNumber: "24BCY70043", memberCode: "CPSET26017" },
      { name: "Kunal", role: "Member", photo: "/idcard/kunal.jpeg", rollNumber: "24BCY70044", memberCode: "CPSET26018" },
      { name: "Rudrapratap Singh", role: "Member", photo: "/idcard/rudrapratap.jpeg", rollNumber: "24BCY70014", memberCode: "CPSET26019" },
      { name: "Amitoz Singh", role: "Member", photo: "/idcard/a.jpeg", rollNumber: "24BCY70071", memberCode: "CPSET26046" },
    ],
    noCard: ["Hamza Khan", "Ishita Walia", "Harkunwar Singh"],
  },
  {
    key: "management",
    label: "Management",
    blurb: "Planning, logistics and running every CPSET event end to end.",
    cards: [
      { name: "Ridhima Gulati", role: "Management Lead", photo: "/idcard/ridhima.jpeg" },
      { name: "Pranav Chauhan", role: "Co-Lead", photo: "/idcard/pranav.jpeg", rollNumber: "24BCY70004", memberCode: "CPSET26006" },
      { name: "Jeavi Karwal", role: "Member", photo: "/idcard/jeavi.jpeg", rollNumber: "24BCY70002", memberCode: "CPSET26020" },
      { name: "Jashanpreet Kaur", role: "Member", photo: "/idcard/jashanpreet.jpeg", rollNumber: "24BCY70011", memberCode: "CPSET26021" },
      { name: "Rakshak Gupta", role: "Member", photo: "/idcard/rakhsak.jpeg", rollNumber: "25BCY80001", memberCode: "CPSET26023" },
      { name: "Neha Devi", role: "Member", photo: "/idcard/neha.jpeg", rollNumber: "24BCY70012", memberCode: "CPSET26024" },
      { name: "Vansh Parashar", role: "Member", photo: "/idcard/vansh.jpeg", rollNumber: "24BCY70153", memberCode: "CPSET26025" },
      { name: "Sujal Kashyap", role: "Member", photo: "/idcard/sujal.jpeg", rollNumber: "24BCY70299", memberCode: "CPSET26027" },
      { name: "Upkirat Singh Dhillon", role: "Member", photo: "/idcard/upkirat.jpeg", rollNumber: "24BCY70174", memberCode: "CPSET26028" },
    ],
    noCard: ["Raghav Sharma", "Mohit Saini", "Anshul Sharma", "Harsh Ohlyan"],
  },
  {
    key: "webmaster",
    label: "Web Master",
    blurb: "Building and securing CPSET's website and internal tools.",
    cards: [
      { name: "Pathi Aman Pal", role: "Web Dev Lead", photo: "/idcard/aman.jpeg" },
      { name: "Pullagura Mahan Sashank Yadav", role: "Member", photo: "/idcard/mahan.jpeg", rollNumber: "24BCY70103", memberCode: "CPSET26029" },
      { name: "Shobit Tomar", role: "Member", photo: "/idcard/shobhit.jpeg", rollNumber: "24BAI70165", memberCode: "CPSET26030" },
      { name: "Goldy Pahal", role: "Member", photo: "/idcard/goldy.jpeg", rollNumber: "24BAI70249", memberCode: "CPSET26031" },
    ],
  },
  {
    key: "anchoring",
    label: "Anchoring",
    blurb: "The voices on stage at every CPSET event.",
    cards: [
      { name: "Prince Khatana", role: "Anchoring Lead", photo: "/idcard/prince.jpeg" },
      { name: "Sumit Chauhan", role: "Member", photo: "/idcard/sumit.jpeg", rollNumber: "24BAI70884", memberCode: "CPSET26032" },
      { name: "Ansh Rana", role: "Member", photo: "/idcard/ansh.jpeg", rollNumber: "24BAI70892", memberCode: "CPSET26022" },
    ],
  },
  {
    key: "technical",
    label: "Technical",
    blurb: "Labs, CTFs, tooling and hands-on security research.",
    cards: [
      { name: "Harish Soni", role: "Technical Lead", photo: "/idcard/harish.jpeg" },
      { name: "Pankaj Saini", role: "Member", photo: "/idcard/pankaj.jpeg", rollNumber: "24BCY70020", memberCode: "CPSET26033" },
      { name: "Nayan Jain", role: "Member", photo: "/idcard/nayan.jpeg", rollNumber: "25BCS10689", memberCode: "CPSET26034" },
      { name: "Rampal Siyag", role: "Member", photo: "/idcard/rampal.jpeg", rollNumber: "24BCS11753", memberCode: "CPSET26035" },
      { name: "Rashi", role: "Member", photo: "/idcard/rashi.jpeg", rollNumber: "25BCY70150", memberCode: "CPSET26036" },
      { name: "Aditya", role: "Member", photo: "/idcard/aditya.jpeg", rollNumber: "24BCS11797", memberCode: "CPSET26037" },
    ],
  },
  {
    key: "content",
    label: "Content Writing",
    blurb: "Write-ups, newsletters and research summaries.",
    cards: [
      { name: "Dilpreet Kaur", role: "Content Lead", photo: "/idcard/dilpreet.jpeg" },
      { name: "Shaan Dhiman", role: "Member", photo: "/idcard/shaan.jpeg", rollNumber: "24BCY70077", memberCode: "CPSET26038" },
      { name: "Moli", role: "Member", photo: "/idcard/moli.jpeg", rollNumber: "24BCY70104", memberCode: "CPSET26039" },
      { name: "Ridhvi Sharma", role: "Member", photo: "/idcard/ridhvi.jpeg", rollNumber: "25BCS11587", memberCode: "CPSET26040" },
    ],
  },
  {
    key: "graphics",
    label: "Graphics & Design",
    blurb: "Posters, ID cards and CPSET's visual identity.",
    cards: [
      { name: "Harshit Narang", role: "Graphics Lead", photo: "/idcard/harshit.jpeg" },
      { name: "Avneet Singh", role: "Member", photo: "/idcard/avneets.jpeg", rollNumber: "25BCY70038", memberCode: "CPSET26041" },
    ],
  },
  {
    key: "media",
    label: "Media & Archive",
    blurb: "Photography, video and the CPSET event archive.",
    cards: [
      { name: "Deepankar Kaushal", role: "Media Lead", photo: "/idcard/deepankar.jpeg" },
      { name: "Sujal Thakur", role: "Member", photo: "/idcard/sujal1.jpeg", rollNumber: "24BCY70030", memberCode: "CPSET26043" },
    ],
  },
  {
    key: "outreach",
    label: "Outreach & Partnerships",
    blurb: "Industry partners, collaborations and campus outreach.",
    cards: [
      { name: "Rhythmpreet Singh", role: "Outreach Lead", photo: "/idcard/rhythm.jpeg" },
      { name: "Gopal Thakur", role: "Co-Lead", photo: "/idcard/gopal.jpeg", rollNumber: "24BCY70017", memberCode: "CPSET26013" },
      { name: "Jobanpreet Kaur", role: "Member", photo: "/idcard/jobanpreet.jpeg", rollNumber: "25BCY70011", memberCode: "CPSET26044" },
      { name: "Gagandeep Kaur", role: "Member", photo: "/idcard/gagandeep.jpeg", rollNumber: "24BAI70374", memberCode: "CPSET26045" },
      { name: "Aditya Jha", role: "Member", photo: "/idcard/adityajha.jpeg", rollNumber: "24BAI70398", memberCode: "CPSET26016" },
    ],
  },
  {
    key: "social",
    label: "Social Media",
    blurb: "CPSET's voice on Instagram, LinkedIn and beyond.",
    cards: [
      { name: "Manya Sharma", role: "Social Media Lead", photo: "/idcard/manya.jpeg" },
      { name: "Shaan Dhiman", role: "Member", photo: "/idcard/shaan.jpeg", rollNumber: "24BCY70077", memberCode: "CPSET26038" },
    ],
  },
];
