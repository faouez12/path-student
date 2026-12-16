export type SpecialtyVisualToken = {
  slug: string;
  accentHex: string;
  softHex: string;
  badgeClass: string;
  borderClass: string;
  iconBgClass: string;
  barClass: string;
};

const SPECIALTY_TOKENS: Record<string, SpecialtyVisualToken> = {
  it: {
    slug: "it",
    accentHex: "#2563EB",
    softHex: "#EFF6FF",
    badgeClass:
      "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE] dark:bg-[#1E3A8A]/35 dark:text-[#93C5FD] dark:border-[#2563EB]/40",
    borderClass: "hover:border-[#2563EB]/60",
    iconBgClass:
      "bg-[#EFF6FF] text-[#2563EB] dark:bg-[#1E3A8A]/45 dark:text-[#60A5FA]",
    barClass: "bg-[#2563EB]",
  },
  management: {
    slug: "management",
    accentHex: "#4F46E5",
    softHex: "#EEF2FF",
    badgeClass:
      "bg-[#EEF2FF] text-[#4338CA] border-[#C7D2FE] dark:bg-[#312E81]/40 dark:text-[#C7D2FE] dark:border-[#4F46E5]/40",
    borderClass: "hover:border-[#4F46E5]/60",
    iconBgClass:
      "bg-[#EEF2FF] text-[#4F46E5] dark:bg-[#312E81]/50 dark:text-[#A5B4FC]",
    barClass: "bg-[#4F46E5]",
  },
  economics: {
    slug: "economics",
    accentHex: "#10B981",
    softHex: "#ECFDF5",
    badgeClass:
      "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0] dark:bg-[#064E3B]/40 dark:text-[#6EE7B7] dark:border-[#10B981]/40",
    borderClass: "hover:border-[#10B981]/60",
    iconBgClass:
      "bg-[#ECFDF5] text-[#059669] dark:bg-[#064E3B]/50 dark:text-[#34D399]",
    barClass: "bg-[#10B981]",
  },
  accounting: {
    slug: "accounting",
    accentHex: "#F59E0B",
    softHex: "#FFFBEB",
    badgeClass:
      "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A] dark:bg-[#78350F]/40 dark:text-[#FCD34D] dark:border-[#F59E0B]/40",
    borderClass: "hover:border-[#F59E0B]/60",
    iconBgClass:
      "bg-[#FFFBEB] text-[#D97706] dark:bg-[#78350F]/50 dark:text-[#FBBF24]",
    barClass: "bg-[#F59E0B]",
  },
};

const DEFAULT_TOKEN: SpecialtyVisualToken = SPECIALTY_TOKENS.it;

/**
 * Resolves the verified design-system identity token for a backend field slug.
 */
export function getSpecialtyToken(slug: string): SpecialtyVisualToken {
  return SPECIALTY_TOKENS[slug] ?? DEFAULT_TOKEN;
}
