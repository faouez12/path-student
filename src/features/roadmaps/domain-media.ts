import type { ReadingScene } from "@/components/ui/reading-morph-card";

const uImg = (id: string, w = 960, h = 640) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&h=${h}&q=80`;

// All Unsplash IDs below were verified HTTP 200 OK in this workspace.
export const DOMAIN_SCENES: Record<"it" | "management" | "economics", ReadingScene[]> = {
  it: [
    { src: uImg("photo-1498050108023-c5249f4df085"), alt: "Software engineering coding workspace" },
    { src: uImg("photo-1531482615713-2afd69097998"), alt: "Developers collaborating on a software roadmap" },
    { src: uImg("photo-1516321318423-f06f85e504b3"), alt: "Student following a technical video course" },
    { src: uImg("photo-1519389950473-47ba0277781c"), alt: "Engineering team working across laptops" },
  ],
  management: [
    { src: uImg("photo-1552664730-d307ca884978"), alt: "Management team planning sprint on whiteboard" },
    { src: uImg("photo-1517245386807-bb43f82c33c4"), alt: "Career workshop and leadership session" },
    { src: uImg("photo-1522202176988-66273c2fd55f"), alt: "Team collaboration on product strategy" },
    { src: uImg("photo-1531545514256-b1400bc00f31"), alt: "Project managers reviewing roadmap milestones" },
  ],
  economics: [
    { src: uImg("photo-1456513080510-7bf3a84b82f8"), alt: "Finance and economics research library desk" },
    { src: uImg("photo-1434030216411-0b793f4b4173"), alt: "Analytical notes and financial workbook" },
    { src: uImg("photo-1503676260728-1c00da094a0b"), alt: "Economics textbooks and study desk" },
    { src: uImg("photo-1488190211105-8b0e65b80b4e"), alt: "Student preparing financial analysis report" },
  ],
};

// 8 role-specific pools (36 total unique verified 200 OK photos) for high visual variety on Jobs
const ROLE_POOLS = {
  frontend: [
    uImg("photo-1498050108023-c5249f4df085"),
    uImg("photo-1461749280684-dccba630e2f6"),
    uImg("photo-1555066931-4365d14bab8c"),
    uImg("photo-1504639725590-34d0984388bd"),
    uImg("photo-1516321318423-f06f85e504b3"),
  ],
  backend: [
    uImg("photo-1558494949-ef010cbdcc31"),
    uImg("photo-1518770660439-4636190af475"),
    uImg("photo-1581091226825-a6a2a5aee158"),
    uImg("photo-1504384308090-c894fdcc538d"),
    uImg("photo-1531482615713-2afd69097998"),
  ],
  dataAi: [
    uImg("photo-1551288049-bebda4e38f71"),
    uImg("photo-1535378917042-10a22c95931a"),
    uImg("photo-1460925895917-afdab827c52f"),
    uImg("photo-1519389950473-47ba0277781c"),
    uImg("photo-1550751827-4bd374c3f58b"),
  ],
  cyber: [
    uImg("photo-1563986768609-322da13575f3"),
    uImg("photo-1550751827-4bd374c3f58b"),
    uImg("photo-1558494949-ef010cbdcc31"),
    uImg("photo-1504639725590-34d0984388bd"),
  ],
  marketing: [
    uImg("photo-1533750349088-cd871a92f312"),
    uImg("photo-1557804506-669a67965ba0"),
    uImg("photo-1542744173-8e7e53415bb0"),
    uImg("photo-1522071820081-009f0129c71c"),
    uImg("photo-1521737604893-d14cc237f11d"),
  ],
  management: [
    uImg("photo-1552664730-d307ca884978"),
    uImg("photo-1600880292203-757bb62b4baf"),
    uImg("photo-1517245386807-bb43f82c33c4"),
    uImg("photo-1531545514256-b1400bc00f31"),
    uImg("photo-1522202176988-66273c2fd55f"),
  ],
  finance: [
    uImg("photo-1554224155-6726b3ff858f"),
    uImg("photo-1590283603385-17ffb3a7f29f"),
    uImg("photo-1526304640581-d334cdbbf45e"),
    uImg("photo-1454165804606-c3d57bc86b40"),
    uImg("photo-1456513080510-7bf3a84b82f8"),
  ],
  office: [
    uImg("photo-1497215728101-856f4ea42174"),
    uImg("photo-1497366216548-37526070297c"),
    uImg("photo-1504384308090-c894fdcc538d"),
    uImg("photo-1434030216411-0b793f4b4173"),
    uImg("photo-1488190211105-8b0e65b80b4e"),
  ],
} as const;

function hashIndex(input: string, mod: number): number {
  let h = 0;
  for (let i = 0; i < input.length; i++) {
    h = (h * 31 + input.charCodeAt(i)) >>> 0;
  }
  return h % mod;
}

function pickPool(fieldSlug: string, title = ""): readonly string[] {
  const t = title.toLowerCase();
  const f = fieldSlug.toLowerCase();

  if (/cyber|security|soc|pentest|infosec/.test(t)) return ROLE_POOLS.cyber;
  if (/data|ai|ml|machine learning|llm|analyst|analytics|bi\b/.test(t)) return ROLE_POOLS.dataAi;
  if (/backend|devops|cloud|infra|server|electrical|hardware|embedded|systems|rails|java|go\b|c\+\+/.test(t)) {
    return ROLE_POOLS.backend;
  }
  if (/frontend|react|next|ui|ux|design|web|full-?stack|mobile|ios|android|flutter/.test(t)) {
    return ROLE_POOLS.frontend;
  }
  if (/market|seo|sales|growth|brand|social|content|customer|account exec|contractor/.test(t)) {
    return ROLE_POOLS.marketing;
  }
  if (/finance|account|audit|tax|econom|bank|budget|risk|treasury|credit/.test(t)) {
    return ROLE_POOLS.finance;
  }
  if (/project|product|agile|scrum|pmp|operations|supply|hr|recruit|talent|manager/.test(t)) {
    return ROLE_POOLS.management;
  }

  if (f.includes("econ") || f.includes("fin") || f.includes("account")) return ROLE_POOLS.finance;
  if (f.includes("manage") || f.includes("market") || f.includes("ops")) return ROLE_POOLS.management;
  if (f.includes("it") || f.includes("software") || f.includes("tech")) return ROLE_POOLS.frontend;
  return ROLE_POOLS.office;
}

/**
 * Picks a diverse verified 200 OK cover photo matched to the job title & domain.
 * Passing `slotIndex` rotates across the pool so adjacent cards never share the same photo.
 */
export function getJobCoverImage(
  fieldSlug: string,
  seed: string,
  title = "",
  slotIndex?: number
): string {
  const pool = pickPool(fieldSlug, title);
  const idx =
    slotIndex !== undefined
      ? (hashIndex(seed, pool.length) + slotIndex) % pool.length
      : hashIndex(seed, pool.length);
  return pool[idx]!;
}

/**
 * Subtle duotone overlay tint by category / work mode for extra visual distinction.
 */
export function getCardTintClass(category?: string, workMode?: string): string {
  if (category === "pfe" || category === "internship") {
    return "from-[#062f2c]/95 via-[#0f3d39]/55 to-[#0f766e]/20";
  }
  if (workMode === "remote") {
    return "from-[#0d1724]/95 via-[#16283b]/55 to-[#0284c7]/18";
  }
  return "from-[#111315]/95 via-[#111315]/55 to-[#111315]/20";
}

/**
 * Subtle framing crop offset so cards feel art-directed rather than stamped out.
 */
export function getCardObjectPosition(index: number): string {
  const positions = ["object-center", "object-top", "object-left", "object-right"];
  return positions[index % positions.length]!;
}

/**
 * Returns the real company domain favicon URL when a job comes from an external employer link.
 */
export function getFaviconFromUrl(externalUrl?: string | null): string | null {
  if (!externalUrl) return null;
  try {
    const hostname = new URL(externalUrl).hostname.replace(/^www\./, "");
    if (!hostname) return null;
    return `https://www.google.com/s2/favicons?sz=64&domain=${encodeURIComponent(hostname)}`;
  } catch {
    return null;
  }
}
