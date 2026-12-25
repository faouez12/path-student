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

const IT_TITLE_RE =
  /\b(software|developer|engineer|engineering|java|python|javascript|typescript|react|angular|vue|node\.?js|frontend|front-end|backend|back-end|fullstack|full-stack|devops|sre|cloud|aws|azure|gcp|kubernetes|docker|cybersecurity|security|infosec|pentest|network|sysadmin|linux|mobile|ios|android|flutter|kotlin|swift|golang|rust|c\+\+|c#|\.net|php|laravel|symfony|django|rails|ruby|scala|spark|kafka|ml|ai|artificial intelligence|machine learning|deep learning|llm|nlp|computer vision|data engineer|data scientist|database|dba|sql|postgres|qa|tester|test automation|sdet|architect|webmaster|ui\/ux|ux\/ui|ux|it support|helpdesk|tech lead|cto|scrum master|développeur|ingénieur|informatique)\b/i;

const ACCOUNTING_TITLE_RE =
  /\b(accountant|accounting|comptab\w*|auditor|audit|fiscalit\w*|tax|cpa|bookkeep\w*|controller|contrôleur de gestion|payroll|paie)\b/i;

const ECONOMICS_TITLE_RE =
  /\b(economist|econom\w*|finance|financial|financ\w*|actuar\w*|treasury|trésorerie|credit analyst|risk analyst|investment|portfolio|trader|banking|banque|fp&a|budget|equity|macro|valuation|m&a|underwrit\w*|quant\b)\b/i;

const MANAGEMENT_TITLE_RE =
  /\b(marketing|product manager|project manager|program manager|operations|supply chain|logistics|logistique|hr\b|human resources|ressources humaines|recruiter|recrut\w*|talent|sales|business development|bizdev|crm|customer success|account executive|account manager|brand|growth|seo|content|copywrit\w*|communications|pr\b|events|admin\w*|office manager|consultant|strategy|stratégie|erp|odoo|sap)\b/i;

export function inferFieldSlug(
  text: string,
  title?: string
): "it" | "management" | "economics" | "accounting" {
  // 1) Classify strictly by job title first so words like "bank", "risk", or "audit"
  // inside an AI Engineer or Java Developer description never hijack the domain.
  if (title && title.trim()) {
    const t = title.toLowerCase();
    if (IT_TITLE_RE.test(t)) return "it";
    if (ACCOUNTING_TITLE_RE.test(t)) return "accounting";
    if (ECONOMICS_TITLE_RE.test(t)) return "economics";
    if (MANAGEMENT_TITLE_RE.test(t)) return "management";
  }

  // 2) Fallback to combined text only when the title is ambiguous.
  const lower = text.toLowerCase();
  if (IT_TITLE_RE.test(lower) && !ACCOUNTING_TITLE_RE.test(lower) && !ECONOMICS_TITLE_RE.test(lower)) {
    return "it";
  }
  if (ACCOUNTING_TITLE_RE.test(lower)) {
    return "accounting";
  }
  if (ECONOMICS_TITLE_RE.test(lower)) {
    return "economics";
  }
  if (MANAGEMENT_TITLE_RE.test(lower)) {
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
