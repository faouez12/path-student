export const TUNISIA_GOVERNORATES = [
  "Tunis",
  "Ariana",
  "Ben Arous",
  "Manouba",
  "Nabeul",
  "Zaghouan",
  "Bizerte",
  "Béja",
  "Jendouba",
  "Le Kef",
  "Siliana",
  "Sousse",
  "Monastir",
  "Mahdia",
  "Sfax",
  "Kairouan",
  "Kasserine",
  "Sidi Bouzid",
  "Gabès",
  "Medenine",
  "Tataouine",
  "Gafsa",
  "Tozeur",
  "Kebili",
] as const;

export const CONTRACT_TYPE_OPTIONS = [
  { id: "pfe", label: "PFE" },
  { id: "internship", label: "Stage" },
  { id: "sivp", label: "SIVP" },
  { id: "cdi", label: "CDI" },
  { id: "cdd", label: "CDD" },
  { id: "freelance", label: "Freelance" },
] as const;

export type ProfileCompletionSection = {
  key: "education" | "preferences" | "skills_languages" | "experience" | "links";
  label: string;
  weight: number;
  done: boolean;
};

export type ProfileCompletionResult = {
  completionPct: number;
  missingSections: string[];
  sections: ProfileCompletionSection[];
};

export function computeStudentProfileCompletion(input: {
  governorate?: string | null;
  university?: string | null;
  diplomaTitle?: string | null;
  specialty?: string | null;
  fieldId?: string | null;
  dreamJobId?: string | null;
  preferredContractTypes?: string[];
  workModePreference?: string | null;
  languages?: Array<{ code: string; level: string }>;
  formations?: Array<{ title: string; provider: string }>;
  experiences?: Array<{ role: string; company: string }>;
  githubUrl?: string | null;
  linkedinUrl?: string | null;
  publicSlug?: string | null;
  skillsCount: number;
  verifiedProjectsCount: number;
}): ProfileCompletionResult {
  const hasEducation = Boolean(
    input.governorate?.trim() &&
      (input.university?.trim() || input.diplomaTitle?.trim() || input.specialty?.trim())
  );
  const hasPreferences = Boolean(
    input.dreamJobId &&
      ((input.preferredContractTypes?.length ?? 0) > 0 ||
        (input.workModePreference && input.workModePreference !== "any"))
  );
  const hasSkillsOrLanguages = Boolean(
    input.skillsCount > 0 ||
      (input.languages?.length ?? 0) > 0 ||
      (input.formations?.length ?? 0) > 0
  );
  const hasExperienceOrProjects = Boolean(
    (input.experiences?.length ?? 0) > 0 || input.verifiedProjectsCount > 0
  );
  const hasLinks = Boolean(
    input.githubUrl?.trim() || input.linkedinUrl?.trim() || input.publicSlug?.trim()
  );

  const sections: ProfileCompletionSection[] = [
    {
      key: "education",
      label: "Location & Diploma",
      weight: 20,
      done: hasEducation,
    },
    {
      key: "preferences",
      label: "Dream Job & Contract Type",
      weight: 20,
      done: hasPreferences,
    },
    {
      key: "skills_languages",
      label: "Skills, Languages & Formations",
      weight: 20,
      done: hasSkillsOrLanguages,
    },
    {
      key: "experience",
      label: "Experience & Projects",
      weight: 20,
      done: hasExperienceOrProjects,
    },
    {
      key: "links",
      label: "GitHub / LinkedIn / Portfolio",
      weight: 20,
      done: hasLinks,
    },
  ];

  const completionPct = sections.reduce(
    (sum, s) => sum + (s.done ? s.weight : 0),
    0
  );
  const missingSections = sections.filter((s) => !s.done).map((s) => s.label);

  return { completionPct, missingSections, sections };
}
