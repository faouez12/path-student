"use client";

import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Check,
  GraduationCap,
  Languages,
  Link2,
  MapPin,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { ProfileCompletionResult } from "@/server/services/profile-completion";
import {
  CONTRACT_TYPE_OPTIONS,
  TUNISIA_GOVERNORATES,
} from "@/server/services/profile-completion";
import {
  DELEGATIONS_BY_GOVERNORATE,
  GRADUATION_YEARS,
  TUNISIAN_DIPLOMAS,
  TUNISIAN_SPECIALTIES,
  TUNISIAN_UNIVERSITIES,
} from "../tunisian-options";

const OTHER_VALUE = "__other__";

/**
 * Reusable <select> with an "Autre (préciser...)" option that reveals a custom text input.
 */
function SelectWithOther({
  label,
  required,
  value,
  options,
  placeholder,
  otherPlaceholder,
  otherOptionLabel = "Other (specify...)",
  onChange,
  inputClass,
  labelClass,
}: {
  label: string;
  required?: boolean;
  value: string;
  options: string[];
  placeholder: string;
  otherPlaceholder: string;
  otherOptionLabel?: string;
  onChange: (next: string) => void;
  inputClass: string;
  labelClass: string;
}) {
  const isCustom = value !== "" && !options.includes(value);
  const [forceOther, setForceOther] = useState(isCustom);
  const showOtherInput = forceOther || isCustom;
  const selectValue = showOtherInput ? OTHER_VALUE : value;

  return (
    <div>
      <label className={labelClass}>
        {label} {required && <span className="text-red-600">*</span>}
      </label>
      <select
        value={selectValue}
        onChange={(e) => {
          const next = e.target.value;
          if (next === OTHER_VALUE) {
            setForceOther(true);
            if (options.includes(value)) onChange("");
          } else {
            setForceOther(false);
            onChange(next);
          }
        }}
        className={inputClass}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
        <option value={OTHER_VALUE}>{otherOptionLabel}</option>
      </select>
      {showOtherInput && (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={otherPlaceholder}
          className={cn(inputClass, "mt-2 border-[#0F766E]/60")}
        />
      )}
    </div>
  );
}

export type StudentProfileDetails = {
  governorate: string | null;
  delegation: string | null;
  academicLevel: string;
  university: string | null;
  diplomaTitle: string | null;
  specialty: string | null;
  graduationYear: number | null;
  languages: Array<{ code: string; level: string }>;
  formations: Array<{ title: string; provider: string; year?: string; proofUrl?: string }>;
  experiences: Array<{ role: string; company: string; duration: string; description?: string }>;
  preferredContractTypes: string[];
  sivpEligible: boolean;
  workModePreference: string;
  githubUrl: string | null;
  linkedinUrl: string | null;
};

const ACADEMIC_LEVELS = [
  { id: "bac", label: "Baccalauréat" },
  { id: "l1", label: "Licence 1 (L1)" },
  { id: "l2", label: "Licence 2 (L2)" },
  { id: "l3", label: "Licence 3 (L3)" },
  { id: "eng_1", label: "Cycle Ingénieur 1" },
  { id: "eng_2", label: "Cycle Ingénieur 2" },
  { id: "eng_3", label: "Cycle Ingénieur 3" },
  { id: "master_1", label: "Master 1 (M1)" },
  { id: "master_2", label: "Master 2 (M2)" },
  { id: "graduate", label: "Diplômé(e)" },
];

const WIZARD_STEPS = [
  {
    id: 0,
    key: "education",
    num: "01",
    titleFr: "Localisation & Diplôme",
    titleEn: "Location & Diploma",
    icon: MapPin,
  },
  {
    id: 1,
    key: "preferences",
    num: "02",
    titleFr: "Contrats & Objectif",
    titleEn: "Contracts & Goal",
    icon: GraduationCap,
  },
  {
    id: 2,
    key: "skills_languages",
    num: "03",
    titleFr: "Langues & Formations",
    titleEn: "Languages & Training",
    icon: Languages,
  },
  {
    id: 3,
    key: "experience",
    num: "04",
    titleFr: "Expériences",
    titleEn: "Experience",
    icon: Briefcase,
  },
  {
    id: 4,
    key: "links",
    num: "05",
    titleFr: "Liens & Validation",
    titleEn: "Links & Confirm",
    icon: Link2,
  },
] as const;

export function TunisianProfileDetailsEditor({
  initial,
  completion,
  locale = "en",
  onSaved,
}: {
  initial: StudentProfileDetails;
  completion: ProfileCompletionResult;
  locale?: "fr" | "ar" | "en";
  onSaved: () => void;
}) {
  const isFr = locale === "fr";
  const otherLabel = isFr ? "Autre (préciser...)" : "Other (specify...)";
  const [step, setStep] = useState(0);
  const [openEditor, setOpenEditor] = useState(completion.completionPct < 100);

  const [governorate, setGovernorate] = useState(initial.governorate ?? "");
  const [delegation, setDelegation] = useState(initial.delegation ?? "");
  const [academicLevel, setAcademicLevel] = useState(initial.academicLevel || "l2");
  const [university, setUniversity] = useState(initial.university ?? "");
  const [diplomaTitle, setDiplomaTitle] = useState(initial.diplomaTitle ?? "");
  const [specialty, setSpecialty] = useState(initial.specialty ?? "");
  const [graduationYear, setGraduationYear] = useState(
    initial.graduationYear ? String(initial.graduationYear) : ""
  );
  const [preferredContractTypes, setPreferredContractTypes] = useState<string[]>(
    initial.preferredContractTypes ?? []
  );
  const [sivpEligible, setSivpEligible] = useState(Boolean(initial.sivpEligible));
  const [workModePreference, setWorkModePreference] = useState(
    initial.workModePreference || "any"
  );
  const [githubUrl, setGithubUrl] = useState(initial.githubUrl ?? "");
  const [linkedinUrl, setLinkedinUrl] = useState(initial.linkedinUrl ?? "");

  const [languages, setLanguages] = useState<Array<{ code: string; level: string }>>(
    initial.languages ?? []
  );
  const [newLangCode, setNewLangCode] = useState("fr");
  const [newLangLevel, setNewLangLevel] = useState("fluent");

  const [formations, setFormations] = useState(initial.formations ?? []);
  const [newFormTitle, setNewFormTitle] = useState("");
  const [newFormProvider, setNewFormProvider] = useState("");
  const [newFormYear, setNewFormYear] = useState("");

  const [experiences, setExperiences] = useState(initial.experiences ?? []);
  const [newExpRole, setNewExpRole] = useState("");
  const [newExpCompany, setNewExpCompany] = useState("");
  const [newExpDuration, setNewExpDuration] = useState("");

  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const sectionDoneByKey = new Map(completion.sections.map((s) => [s.key, s.done]));

  function validateStep(stepIndex: number): string | null {
    if (stepIndex === 0) {
      if (!governorate.trim()) {
        return isFr
          ? "Veuillez sélectionner votre gouvernorat."
          : "Please select your governorate.";
      }
      if (!university.trim()) {
        return isFr
          ? "Veuillez renseigner votre établissement / université."
          : "Please select or enter your university / institute.";
      }
      if (!specialty.trim()) {
        return isFr
          ? "Veuillez renseigner votre spécialité / filière."
          : "Please select or enter your specialty.";
      }
    }
    if (stepIndex === 1) {
      if (preferredContractTypes.length === 0) {
        return isFr
          ? "Veuillez sélectionner au moins un type de contrat souhaité."
          : "Please select at least one preferred contract type.";
      }
    }
    if (stepIndex === 2) {
      if (languages.length === 0) {
        return isFr
          ? "Veuillez ajouter au moins une langue maîtrisée."
          : "Please add at least one language.";
      }
    }
    if (stepIndex === 4) {
      const urlCheck = (v: string) =>
        !v.trim() || /^https?:\/\/.+/i.test(v.trim());
      if (!urlCheck(githubUrl)) {
        return isFr
          ? "Le lien GitHub doit commencer par https://"
          : "GitHub URL must start with https://";
      }
      if (!urlCheck(linkedinUrl)) {
        return isFr
          ? "Le lien LinkedIn doit commencer par https://"
          : "LinkedIn URL must start with https://";
      }
    }
    return null;
  }

  function handleStepJump(targetStep: number) {
    // Free navigation across all 5 steps; validation runs when confirming/saving each step.
    setErrMsg(null);
    setSavedMsg(null);
    setStep(targetStep);
  }

  function toggleContract(id: string) {
    setPreferredContractTypes((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  }

  function addLanguage() {
    if (languages.some((l) => l.code === newLangCode)) return;
    setLanguages((prev) => [...prev, { code: newLangCode, level: newLangLevel }]);
  }

  function addFormation() {
    if (!newFormTitle.trim() || !newFormProvider.trim()) return;
    setFormations((prev) => [
      ...prev,
      {
        title: newFormTitle.trim(),
        provider: newFormProvider.trim(),
        ...(newFormYear.trim() ? { year: newFormYear.trim() } : {}),
      },
    ]);
    setNewFormTitle("");
    setNewFormProvider("");
    setNewFormYear("");
  }

  function addExperience() {
    if (!newExpRole.trim() || !newExpCompany.trim() || !newExpDuration.trim()) return;
    setExperiences((prev) => [
      ...prev,
      {
        role: newExpRole.trim(),
        company: newExpCompany.trim(),
        duration: newExpDuration.trim(),
      },
    ]);
    setNewExpRole("");
    setNewExpCompany("");
    setNewExpDuration("");
  }

  async function handleSave(advance?: boolean) {
    const validationError = validateStep(step);
    if (validationError) {
      setErrMsg(validationError);
      return;
    }
    setSaving(true);
    setErrMsg(null);
    setSavedMsg(null);
    try {
      await apiFetch("/api/student/portfolio", {
        method: "PATCH",
        body: JSON.stringify({
          governorate: governorate || null,
          delegation: delegation || null,
          academicLevel,
          university: university || null,
          diplomaTitle: diplomaTitle || null,
          specialty: specialty || null,
          graduationYear: graduationYear ? Number(graduationYear) : null,
          languages,
          formations,
          experiences,
          preferredContractTypes,
          sivpEligible,
          workModePreference,
          githubUrl: githubUrl.trim() || "",
          linkedinUrl: linkedinUrl.trim() || "",
        }),
      });
      setSavedMsg(
        isFr
          ? "Dossier enregistré — votre matching IA est mis à jour."
          : "Profile saved — your AI job matches have been updated."
      );
      onSaved();
      if (advance && step < WIZARD_STEPS.length - 1) {
        setStep((s) => s + 1);
      }
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : "Could not save profile.");
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full border border-[#111315]/25 bg-white px-3.5 py-2.5 text-sm text-[#111315] outline-none transition-colors focus:border-[#0F766E]";
  const labelClass =
    "mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#111315]/85";

  return (
    <section className="overflow-hidden border border-[#111315]/20 bg-[#FFFFFF]">
      {/* Official Dossier Header Bar (Skørd Obsidian + Mauve) */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#111315] px-5 py-4 text-[#F8F7F4] sm:px-7">
        <div>
          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#5EEAD4]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {isFr
                ? "Dossier Candidat · Profil Professionnel"
                : "Candidate Profile · Career Details"}
            </span>
          </p>
          <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold uppercase tracking-tight">
            {isFr
              ? `Compléter mon profil — ${completion.completionPct}%`
              : `Complete my profile — ${completion.completionPct}%`}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setOpenEditor((v) => !v)}
          className="cursor-pointer border border-[#F8F7F4]/35 bg-transparent px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] transition-colors hover:border-[#0F766E] hover:bg-[#0F766E]"
        >
          {openEditor
            ? isFr
              ? "Réduire"
              : "Collapse"
            : isFr
              ? "Compléter"
              : "Expand"}
        </button>
      </div>

      {/* Slim Global Completion Meter */}
      <div className="h-2 w-full bg-[#111315]/10">
        <div
          className="h-full bg-[#0F766E] transition-all duration-300"
          style={{ width: `${completion.completionPct}%` }}
        />
      </div>

      {openEditor && (
        <>
          {/* ANETI-style 5-Step Horizontal Stepper */}
          <nav
            aria-label="Profile completion steps"
            className="grid grid-cols-2 border-b border-[#111315]/15 bg-[#F8F7F4] sm:grid-cols-5"
          >
            {WIZARD_STEPS.map((ws) => {
              const Icon = ws.icon;
              const isActive = step === ws.id;
              const isDone = Boolean(sectionDoneByKey.get(ws.key));
              return (
                <button
                  key={ws.key}
                  type="button"
                  onClick={() => handleStepJump(ws.id)}
                  className={cn(
                    "flex cursor-pointer items-center gap-2 border-b-2 px-3 py-3 text-start transition-colors sm:justify-center",
                    isActive
                      ? "border-[#0F766E] bg-[#FFFFFF] text-[#111315]"
                      : "border-transparent text-[#111315]/60 hover:bg-[#FFFFFF]/60 hover:text-[#111315]"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-6 w-6 shrink-0 items-center justify-center border text-[10px] font-bold",
                      isDone
                        ? "border-[#0F766E] bg-[#0F766E] text-[#F8F7F4]"
                        : isActive
                          ? "border-[#111315] bg-[#111315] text-[#F8F7F4]"
                          : "border-[#111315]/25 bg-white text-[#111315]/70"
                    )}
                  >
                    {isDone ? <Check className="h-3.5 w-3.5" /> : ws.num}
                  </span>
                  <span className="flex min-w-0 items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide">
                    <Icon className="hidden h-3.5 w-3.5 shrink-0 lg:block" />
                    <span className="truncate">
                      {isFr ? ws.titleFr : ws.titleEn}
                    </span>
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Active Step Body */}
          <div className="p-5 sm:p-7">
            {/* STEP 1 — Location & Diploma */}
            {step === 0 && (
              <div className="space-y-5">
                <div className="border-s-4 border-[#0F766E] ps-3">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#111315]">
                    {isFr
                      ? "01 · Localisation & Niveau d'Études"
                      : "01 · Location & Education"}
                  </h3>
                  <p className="text-xs text-[#111315]/65">
                    {isFr
                      ? "Renseignez votre gouvernorat et votre parcours académique pour cibler les offres près de chez vous."
                      : "Select your governorate and academic background to match opportunities near you."}
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>
                      {isFr ? "Gouvernorat de résidence" : "Governorate"}{" "}
                      <span className="text-red-600">*</span>
                    </label>
                    <select
                      value={governorate}
                      onChange={(e) => {
                        setGovernorate(e.target.value);
                        setDelegation("");
                      }}
                      className={inputClass}
                    >
                      <option value="">
                        {isFr
                          ? "Sélectionner un gouvernorat..."
                          : "Select governorate..."}
                      </option>
                      {TUNISIA_GOVERNORATES.map((gov) => (
                        <option key={gov} value={gov}>
                          {gov}
                        </option>
                      ))}
                    </select>
                  </div>

                  <SelectWithOther
                    label={isFr ? "Délégation / Ville" : "City / Delegation"}
                    value={delegation}
                    options={
                      governorate ? (DELEGATIONS_BY_GOVERNORATE[governorate] ?? []) : []
                    }
                    placeholder={
                      governorate
                        ? isFr
                          ? "Sélectionner une ville / délégation..."
                          : "Select city / delegation..."
                        : isFr
                          ? "Choisissez d'abord un gouvernorat..."
                          : "Select a governorate first..."
                    }
                    otherPlaceholder={
                      isFr
                        ? "Précisez votre ville ou délégation..."
                        : "Enter your city or delegation..."
                    }
                    otherOptionLabel={otherLabel}
                    onChange={setDelegation}
                    inputClass={inputClass}
                    labelClass={labelClass}
                  />

                  <div>
                    <label className={labelClass}>
                      {isFr ? "Niveau d'instruction" : "Academic Level"}
                    </label>
                    <select
                      value={academicLevel}
                      onChange={(e) => setAcademicLevel(e.target.value)}
                      className={inputClass}
                    >
                      {ACADEMIC_LEVELS.map((lvl) => (
                        <option key={lvl.id} value={lvl.id}>
                          {lvl.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <SelectWithOther
                    label={isFr ? "Année d'obtention" : "Graduation Year"}
                    value={graduationYear}
                    options={GRADUATION_YEARS}
                    placeholder={isFr ? "Sélectionner l'année..." : "Select year..."}
                    otherPlaceholder="Ex: 2026"
                    otherOptionLabel={otherLabel}
                    onChange={setGraduationYear}
                    inputClass={inputClass}
                    labelClass={labelClass}
                  />

                  <SelectWithOther
                    label={isFr ? "Établissement / Université" : "University / Institute"}
                    required
                    value={university}
                    options={TUNISIAN_UNIVERSITIES}
                    placeholder={
                      isFr
                        ? "Sélectionner votre établissement..."
                        : "Select your university / institute..."
                    }
                    otherPlaceholder={
                      isFr
                        ? "Saisissez le nom de votre université / institut..."
                        : "Type your university / institute name..."
                    }
                    otherOptionLabel={otherLabel}
                    onChange={setUniversity}
                    inputClass={inputClass}
                    labelClass={labelClass}
                  />

                  <SelectWithOther
                    label={isFr ? "Spécialité / Filière" : "Specialty / Major"}
                    required
                    value={specialty}
                    options={TUNISIAN_SPECIALTIES}
                    placeholder={
                      isFr
                        ? "Sélectionner votre spécialité..."
                        : "Select your specialty..."
                    }
                    otherPlaceholder={
                      isFr
                        ? "Saisissez votre spécialité..."
                        : "Type your specialty..."
                    }
                    otherOptionLabel={otherLabel}
                    onChange={setSpecialty}
                    inputClass={inputClass}
                    labelClass={labelClass}
                  />

                  <div className="sm:col-span-2">
                    <SelectWithOther
                      label={isFr ? "Intitulé exact du diplôme" : "Exact Diploma Title"}
                      value={diplomaTitle}
                      options={TUNISIAN_DIPLOMAS}
                      placeholder={
                        isFr
                          ? "Sélectionner votre diplôme..."
                          : "Select your diploma..."
                      }
                      otherPlaceholder={
                        isFr
                          ? "Saisissez l'intitulé exact de votre diplôme..."
                          : "Type your exact diploma title..."
                      }
                      otherOptionLabel={otherLabel}
                      onChange={setDiplomaTitle}
                      inputClass={inputClass}
                      labelClass={labelClass}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2 — Contracts & Objective */}
            {step === 1 && (
              <div className="space-y-5">
                <div className="border-s-4 border-[#0F766E] ps-3">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#111315]">
                    02 · Dispositifs & Type de Contrat Souhaité
                  </h3>
                  <p className="text-xs text-[#111315]/65">
                    Sélectionnez les contrats acceptés (PFE, Stage, SIVP, CDI...) et votre mode de travail.
                  </p>
                </div>

                <div>
                  <p className={labelClass}>
                    Types de contrats recherchés <span className="text-red-600">*</span>
                  </p>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
                    {CONTRACT_TYPE_OPTIONS.map((opt) => {
                      const active = preferredContractTypes.includes(opt.id);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => toggleContract(opt.id)}
                          className={cn(
                            "cursor-pointer border px-3 py-3 text-xs font-bold uppercase tracking-wider transition-colors",
                            active
                              ? "border-[#111315] bg-[#111315] text-[#F8F7F4]"
                              : "border-[#111315]/20 bg-white text-[#111315] hover:border-[#0F766E]"
                          )}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Mode de travail préféré</label>
                    <select
                      value={workModePreference}
                      onChange={(e) => setWorkModePreference(e.target.value)}
                      className={inputClass}
                    >
                      <option value="any">Tous modes (Présentiel / Hybride / Remote)</option>
                      <option value="remote">Télétravail (Remote)</option>
                      <option value="hybrid">Hybride</option>
                      <option value="onsite">Présentiel</option>
                    </select>
                  </div>

                  <div className="flex items-end">
                    <label className="flex w-full cursor-pointer items-center gap-3 border border-[#111315]/20 bg-white px-4 py-2.5 text-sm font-semibold text-[#111315]">
                      <input
                        type="checkbox"
                        checked={sivpEligible}
                        onChange={(e) => setSivpEligible(e.target.checked)}
                        className="h-4 w-4 accent-[#0F766E]"
                      />
                      <span>Éligible au contrat SIVP</span>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3 — Languages & Formations */}
            {step === 2 && (
              <div className="space-y-6">
                <div className="border-s-4 border-[#0F766E] ps-3">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#111315]">
                    03 · Langues & Formations Complémentaires
                  </h3>
                  <p className="text-xs text-[#111315]/65">
                    Ajoutez vos langues parlées et vos certifications (freeCodeCamp, Coursera, Udemy...).
                  </p>
                </div>

                {/* Languages */}
                <div className="space-y-3 border border-[#111315]/15 bg-white p-4">
                  <p className={labelClass}>
                    Langues maîtrisées <span className="text-red-600">*</span>
                  </p>
                  {languages.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {languages.map((lang) => (
                        <span
                          key={lang.code}
                          className="inline-flex items-center gap-2 border border-[#0F766E]/50 bg-[#F8F7F4] px-3 py-1 text-xs font-bold uppercase text-[#111315]"
                        >
                          {lang.code} · {lang.level}
                          <button
                            type="button"
                            onClick={() =>
                              setLanguages((prev) => prev.filter((l) => l.code !== lang.code))
                            }
                            aria-label="Remove language"
                            className="cursor-pointer text-[#0F766E] hover:text-[#111315]"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2">
                    <select
                      value={newLangCode}
                      onChange={(e) => setNewLangCode(e.target.value)}
                      className="border border-[#111315]/25 bg-[#FFFFFF] px-3 py-2 text-xs font-bold uppercase text-[#111315]"
                    >
                      <option value="ar">Arabe (AR)</option>
                      <option value="fr">Français (FR)</option>
                      <option value="en">Anglais (EN)</option>
                      <option value="de">Allemand (DE)</option>
                      <option value="es">Espagnol (ES)</option>
                      <option value="it">Italien (IT)</option>
                    </select>
                    <select
                      value={newLangLevel}
                      onChange={(e) => setNewLangLevel(e.target.value)}
                      className="border border-[#111315]/25 bg-[#FFFFFF] px-3 py-2 text-xs text-[#111315]"
                    >
                      <option value="beginner">Débutant</option>
                      <option value="intermediate">Intermédiaire</option>
                      <option value="advanced">Avancé</option>
                      <option value="fluent">Courant</option>
                      <option value="native">Langue maternelle</option>
                    </select>
                    <button
                      type="button"
                      onClick={addLanguage}
                      className="inline-flex cursor-pointer items-center gap-1 bg-[#111315] px-4 py-2 text-xs font-bold uppercase text-[#F8F7F4] hover:bg-[#0F766E]"
                    >
                      <Plus className="h-3.5 w-3.5" /> Ajouter
                    </button>
                  </div>
                </div>

                {/* Formations */}
                <div className="space-y-3 border border-[#111315]/15 bg-white p-4">
                  <p className={labelClass}>Formations & Certificats</p>
                  {formations.map((f, idx) => (
                    <div
                      key={`${f.title}-${idx}`}
                      className="flex items-center justify-between border border-[#111315]/15 bg-[#F8F7F4] px-3.5 py-2 text-xs"
                    >
                      <span className="font-semibold text-[#111315]">
                        {f.title} — {f.provider} {f.year ? `(${f.year})` : ""}
                      </span>
                      <button
                        type="button"
                        onClick={() => setFormations((prev) => prev.filter((_, i) => i !== idx))}
                        className="cursor-pointer text-[#0F766E] hover:text-[#111315]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                  <div className="grid gap-2 sm:grid-cols-4">
                    <input
                      value={newFormTitle}
                      onChange={(e) => setNewFormTitle(e.target.value)}
                      placeholder="Titre de la formation"
                      className={cn(inputClass, "py-2 text-xs sm:col-span-2")}
                    />
                    <input
                      value={newFormProvider}
                      onChange={(e) => setNewFormProvider(e.target.value)}
                      placeholder="Organisme (ex: Simplilearn)"
                      className={cn(inputClass, "py-2 text-xs")}
                    />
                    <div className="flex gap-2">
                      <input
                        value={newFormYear}
                        onChange={(e) => setNewFormYear(e.target.value)}
                        placeholder="Année"
                        className={cn(inputClass, "w-20 py-2 text-xs")}
                      />
                      <button
                        type="button"
                        onClick={addFormation}
                        className="inline-flex flex-1 cursor-pointer items-center justify-center bg-[#111315] px-2 py-2 text-xs font-bold uppercase text-[#F8F7F4] hover:bg-[#0F766E]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4 — Experience */}
            {step === 3 && (
              <div className="space-y-5">
                <div className="border-s-4 border-[#0F766E] ps-3">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#111315]">
                    04 · Expériences Professionnelles & Stages
                  </h3>
                  <p className="text-xs text-[#111315]/65">
                    Stages d&apos;été, PFE, missions freelance ou emplois précédents.
                  </p>
                </div>

                {experiences.map((exp, idx) => (
                  <div
                    key={`${exp.role}-${idx}`}
                    className="flex items-center justify-between border border-[#111315]/15 bg-white px-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-bold text-[#111315]">{exp.role}</p>
                      <p className="text-xs text-[#111315]/65">
                        {exp.company} · {exp.duration}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setExperiences((prev) => prev.filter((_, i) => i !== idx))}
                      className="cursor-pointer text-[#0F766E] hover:text-[#111315]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}

                <div className="grid gap-3 border border-[#111315]/15 bg-white p-4 sm:grid-cols-3">
                  <div>
                    <label className={labelClass}>Poste occupé</label>
                    <input
                      value={newExpRole}
                      onChange={(e) => setNewExpRole(e.target.value)}
                      placeholder="Ex: Stagiaire Développeur Web"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Entreprise</label>
                    <input
                      value={newExpCompany}
                      onChange={(e) => setNewExpCompany(e.target.value)}
                      placeholder="Ex: Vermeg, Sofrecom..."
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Durée</label>
                    <input
                      value={newExpDuration}
                      onChange={(e) => setNewExpDuration(e.target.value)}
                      placeholder="Ex: 4 mois (2025)"
                      className={inputClass}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={addExperience}
                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 bg-[#111315] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#0F766E] sm:col-span-3"
                  >
                    <Plus className="h-4 w-4" /> Ajouter cette expérience
                  </button>
                </div>
              </div>
            )}

            {/* STEP 5 — Links & Privacy Summary */}
            {step === 4 && (
              <div className="space-y-5">
                <div className="border-s-4 border-[#0F766E] ps-3">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#111315]">
                    05 · Liens Publics & Validation
                  </h3>
                  <p className="text-xs text-[#111315]/65">
                    Partagez vos preuves de travail pour renforcer votre crédibilité auprès des recruteurs.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Lien GitHub / Portfolio</label>
                    <input
                      value={githubUrl}
                      onChange={(e) => setGithubUrl(e.target.value)}
                      placeholder="https://github.com/username"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Lien LinkedIn (optionnel)</label>
                    <input
                      value={linkedinUrl}
                      onChange={(e) => setLinkedinUrl(e.target.value)}
                      placeholder="https://linkedin.com/in/username"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="border border-[#0F766E]/40 bg-[#F8F7F4] p-4 text-xs text-[#111315]/80">
                  <p className="font-bold uppercase tracking-wider text-[#111315]">
                    Engagement Confidentialité
                  </p>
                  <p className="mt-1">
                    Contrairement aux formulaires papier, nous ne demandons jamais votre <strong>CIN</strong>, adresse exacte, âge ou genre — et l&apos;IA ne classe jamais un candidat sur ces critères.
                  </p>
                </div>
              </div>
            )}

            {errMsg && (
              <p role="alert" className="mt-4 text-xs font-semibold text-red-700">
                {errMsg}
              </p>
            )}
            {savedMsg && (
              <p className="mt-4 text-xs font-semibold text-[#0F766E]">{savedMsg}</p>
            )}
          </div>

          {/* ANETI Wizard Footer Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#111315]/15 bg-[#F8F7F4] px-5 py-4 sm:px-7">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 border border-[#111315]/25 bg-white px-4 text-xs font-bold uppercase tracking-wider text-[#111315] hover:border-[#111315] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isFr ? "Précédent" : "Previous"}</span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleSave(false)}
                disabled={saving}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 border border-[#111315] bg-white px-4 text-xs font-bold uppercase tracking-wider text-[#111315] hover:bg-[#111315] hover:text-[#F8F7F4] disabled:opacity-60"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {saving
                    ? isFr
                      ? "Enregistrement..."
                      : "Saving..."
                    : isFr
                      ? "Enregistrer"
                      : "Save"}
                </span>
              </button>

              {step < WIZARD_STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => handleSave(true)}
                  disabled={saving}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 bg-[#111315] px-5 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#0F766E] disabled:opacity-60"
                >
                  <span>{isFr ? "Suivant" : "Next"}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSave(false)}
                  disabled={saving}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 bg-[#0F766E] px-5 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#111315] disabled:opacity-60"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isFr ? "Valider le dossier" : "Confirm Profile"}</span>
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
