export const STAGES = [
  { key: "discover", label: "Discover", question: "What am I curious about?" },
  { key: "decide", label: "Decide", question: "Which major and path fit me?" },
  { key: "plan", label: "Plan", question: "How do I get there on time?" },
  { key: "engage", label: "Engage", question: "Where do I build experience?" },
  { key: "reflect", label: "Reflect", question: "What have I learned so far?" },
  { key: "communicate", label: "Communicate", question: "How do I tell my story?" },
] as const;

export type StageKey = (typeof STAGES)[number]["key"];

export const stageLabel = (k: string) => STAGES.find((s) => s.key === k)?.label ?? k;

export const SYSTEMS = ["Degree Audit", "Course Explorer", "Handshake", "OneIllinois", "Canvas", "My Path"];

export const PATHWAYS: Record<string, string> = {
  "tech-data": "Tech & Data",
  business: "Business",
  health: "Health",
  arts: "Arts",
  "public-policy-law": "Public Policy & Law",
  "science-research": "Science & Research",
  "sustainability-ag": "Sustainability & Ag",
};

export const REQUEST_TYPES = {
  question: "Ask a question",
  coffee_chat: "Coffee chat",
  major_shadow: "Major shadow",
  advisor_referral: "Advisor referral",
} as const;

export const ROLE_LABEL: Record<string, string> = { peer: "Peer", alumni: "Alumni", advisor: "Advisor" };

export function formatDate(s?: string | null) {
  if (!s) return "";
  const d = new Date(s);
  if (isNaN(d.getTime())) return s;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
