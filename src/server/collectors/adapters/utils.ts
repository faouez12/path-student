import { createHash } from "node:crypto";
import type { OpportunityCategory } from "../types";

export function stripHtml(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, " ")
    .trim();
}

export function inferCategory(text: string): OpportunityCategory {
  const lower = text.toLowerCase();
  if (/\bpfe\b|projet de fin d[' ]etudes|fin d[' ]études/.test(lower)) {
    return "pfe";
  }
  if (/\bstage\b|\bintern\b|\binternship\b|stagiaire/.test(lower)) {
    return "internship";
  }
  if (/\bapprenticeship\b|\balternance\b|\btrainee\b/.test(lower)) {
    return "apprenticeship";
  }
  if (/\bfreelance\b|\bcontractor\b|\bindépendant\b/.test(lower)) {
    return "freelance";
  }
  if (/\bgraduate\b|\bjunior\b|\bdébutant\b|\bentry[- ]level\b/.test(lower)) {
    return "graduate";
  }
  return "employment";
}

export function inferFieldSlug(
  text: string
): "it" | "management" | "economics" | "accounting" {
  const lower = text.toLowerCase();
  if (
    /\baccounting\b|\bcomptab|\baudit\b|\bfiscalit|\btax\b|\bcpa\b/.test(lower)
  ) {
    return "accounting";
  }
  if (
    /\bfinance\b|\bfinanc|\beconom|\bpricing\b|\brisk\b|\bcredit\b|\bbank|\btreasury\b|\bfp&a\b/.test(
      lower
    )
  ) {
    return "economics";
  }
  if (
    /\bmarketing\b|\bproduct manager\b|\bproject manager\b|\boperations\b|\bsupply chain\b|\bhr\b|\brecruit|\bsales\b|\bcrm\b|\bcustomer success\b|\baccount manager\b|\berp\b|\bodoo\b/.test(
      lower
    )
  ) {
    return "management";
  }
  return "it";
}

export function computeContentHash(params: {
  title: string;
  companyName: string;
  city: string;
}): string {
  const normalized = [
    params.title.trim().toLowerCase(),
    params.companyName.trim().toLowerCase(),
    params.city.trim().toLowerCase(),
  ].join("|");
  return createHash("sha256").update(normalized).digest("hex");
}

export function parseOptionalDate(value: unknown): Date | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    const ms = value < 1e12 ? value * 1000 : value;
    const d = new Date(ms);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  if (typeof value === "string" && value.trim()) {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  return null;
}
