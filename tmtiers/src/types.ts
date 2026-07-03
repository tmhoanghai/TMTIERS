export type Tier = "HT1" | "LT1" | "HT2" | "LT2" | "HT3" | "LT3" | "HT4" | "LT4" | "HT5" | "LT5" | "None";

export const TIER_ORDER: Tier[] = ["HT1", "LT1", "HT2", "LT2", "HT3", "LT3", "HT4", "LT4", "HT5", "LT5", "None"];

export interface Player {
  id: string;
  name: string;
  avatarUrl?: string;
  tier: Tier;
  points: number;
  rank: number;
  updatedAt: any;
  subjectTiers?: Record<string, Tier>;
  subjectPoints?: Record<string, number>;
}

export interface Subject {
  id: string;
  name: string;
  color: string;
}

export const SUBJECTS: Subject[] = [
  { id: "overall", name: "Overall", color: "#6366f1" },
  { id: "toan", name: "Toán", color: "#3b82f6" },
  { id: "van", name: "Văn", color: "#10b981" },
  { id: "anh", name: "Anh", color: "#8b5cf6" },
  { id: "sinh", name: "Sinh", color: "#f43f5e" },
  { id: "ly", name: "Lý", color: "#f59e0b" },
  { id: "hoa", name: "Hóa", color: "#06b6d4" },
  { id: "dia", name: "Địa", color: "#f97316" },
  { id: "su", name: "Sử", color: "#ef4444" },
  { id: "tin", name: "Tin", color: "#0ea5e9" }
];

export const TIER_STYLES: Record<Tier, { border: string, text: string, bg: string }> = {
  HT1: { border: "#ffd700", text: "#e879f9", bg: "bg-black" }, // Gold Bold, Purple Text
  LT1: { border: "#b8860b", text: "#c084fc", bg: "bg-black" }, // Gold Dim, Purple Text
  HT2: { border: "#e5e7eb", text: "#e879f9", bg: "bg-black" }, // Silver Bold, Purple Text
  LT2: { border: "#9ca3af", text: "#c084fc", bg: "bg-black" }, // Silver Dim, Purple Text
  HT3: { border: "#b45309", text: "#e879f9", bg: "bg-black" }, // Bronze Bold, Purple Text
  LT3: { border: "#78350f", text: "#c084fc", bg: "bg-black" }, // Bronze Dim, Purple Text
  HT4: { border: "#52525b", text: "#e879f9", bg: "bg-black" }, // Zinc-600 Bold, Purple Text
  LT4: { border: "#3f3f46", text: "#c084fc", bg: "bg-black" }, // Zinc-700 Dim, Purple Text
  HT5: { border: "#27272a", text: "#e879f9", bg: "bg-black" }, // Zinc-800 Bold, Purple Text
  LT5: { border: "#18181b", text: "#c084fc", bg: "bg-black" }, // Zinc-900 Dim, Purple Text
  None: { border: "transparent", text: "text-white/20", bg: "bg-transparent" },
};

export const TIER_COLORS: Record<Tier, string> = {
  HT1: "bg-black text-[#e879f9]", 
  LT1: "bg-black text-[#c084fc]",
  HT2: "bg-black text-[#e879f9]",
  LT2: "bg-black text-[#c084fc]",
  HT3: "bg-black text-[#e879f9]",
  LT3: "bg-black text-[#c084fc]",
  HT4: "bg-black text-[#e879f9]",
  LT4: "bg-black text-[#c084fc]",
  HT5: "bg-black text-[#e879f9]",
  LT5: "bg-black text-[#c084fc]",
  None: "bg-transparent text-white/20",
};

export const TIER_DESCRIPTIONS: Record<Tier, string> = {
  HT1: "High Tier 1",
  LT1: "Low Tier 1",
  HT2: "High Tier 2",
  LT2: "Low Tier 2",
  HT3: "High Tier 3",
  LT3: "Low Tier 3",
  HT4: "High Tier 4",
  LT4: "Low Tier 4",
  HT5: "High Tier 5",
  LT5: "Low Tier 5",
  None: "Not Ranked",
};
