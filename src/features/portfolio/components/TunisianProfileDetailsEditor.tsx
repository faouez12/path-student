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
  { id: 0, key: "education", num: "01", title: "Localisation & Diplôme", icon: MapPin },
  { id: 1, key: "preferences", num: "02", title: "Contrats & Objectif", icon: GraduationCap },
  { id: 2, key: "skills_languages", num: "03", title: "Langues & Formations", icon: Languages },
  { id: 3, key: "experience", num: "04", title: "Expériences", icon: Briefcase },
  { id: 4, key: "links", num: "05", title: "Liens & Validation", icon: Link2 },
] as const;

/**
 * ANETI-inspired 5-step dossier wizard styled with the Skørd palette
 * (#F6F2E5 Cream · #141210 Obsidian · #957D83 Mauve).
 * Always optional & post-login — never blocks initial signup.
 */
export function TunisianProfileDetailsEditor({
  initial,
  completion,
  onSaved,
}: {
  initial: StudentProfileDetails;
  completion: ProfileCompletionResult;
  onSaved: () => void;
}) {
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
      if (!governorate.trim()) return "Veuillez sélectionner votre gouvernorat.";
      if (!university.trim()) return "Veuillez renseigner votre établissement / université.";
      if (!specialty.trim()) return "Veuillez renseigner votre spécialité / filière.";
    }
    if (stepIndex === 1) {
      if (preferredContractTypes.length === 0) {
        return "Veuillez sélectionner au moins un type de contrat souhaité.";
      }
    }
    if (stepIndex === 2) {
      if (languages.length === 0) {
        return "Veuillez ajouter au moins une langue maîtrisée.";
      }
    }
    if (stepIndex === 4) {
      const urlCheck = (v: string) =>
        !v.trim() || /^https?:\/\/.+/i.test(v.trim());
      if (!urlCheck(githubUrl)) return "Le lien GitHub doit commencer par https://";
      if (!urlCheck(linkedinUrl)) return "Le lien LinkedIn doit commencer par https://";
    }
    return null;
  }

  function handleStepJump(targetStep: number) {
    if (targetStep <= step) {
      setErrMsg(null);
      setStep(targetStep);
      return;
    }
    for (let i = step; i < targetStep; i += 1) {
      const validationError = validateStep(i);
      if (validationError) {
        setStep(i);
        setErrMsg(validationError);
        return;
      }
    }
    setErrMsg(null);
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
      setSavedMsg("Dossier enregistré — votre score de matching IA est mis à jour.");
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
    "w-full border border-[#141210]/25 bg-white px-3.5 py-2.5 text-sm text-[#141210] outline-none transition-colors focus:border-[#957D83]";
  const labelClass =
    "mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#141210]/85";

  return (
    <section className="overflow-hidden border border-[#141210]/20 bg-[#FCF9F0]">
      {/* Official Dossier Header Bar (Skørd Obsidian + Mauve) */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#141210] px-5 py-4 text-[#F6F2E5] sm:px-7">
        <div>
          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#957D83]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Dossier Candidat · Format ANETI (Sans CIN)</span>
          </p>
          <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold uppercase tracking-tight">
            Compléter mon profil — {completion.completionPct}%
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setOpenEditor((v) => !v)}
          className="cursor-pointer border border-[#F6F2E5]/35 bg-transparent px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#F6F2E5] transition-colors hover:border-[#957D83] hover:bg-[#957D83]"
        >
          {openEditor ? "Réduire" : "Compléter"}
        </button>
      </div>

      {/* Slim Global Completion Meter */}
      <div className="h-2 w-full bg-[#141210]/10">
        <div
          className="h-full bg-[#957D83] transition-all duration-300"
          style={{ width: `${completion.completionPct}%` }}
        />
      </div>

      {openEditor && (
        <>
          {/* ANETI-style 5-Step Horizontal Stepper */}
          <nav
            aria-label="Profile completion steps"
            className="grid grid-cols-2 border-b border-[#141210]/15 bg-[#F6F2E5] sm:grid-cols-5"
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
                      ? "border-[#957D83] bg-[#FCF9F0] text-[#141210]"
                      : "border-transparent text-[#141210]/60 hover:bg-[#FCF9F0]/60 hover:text-[#141210]"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-6 w-6 shrink-0 items-center justify-center border text-[10px] font-bold",
                      isDone
                        ? "border-[#957D83] bg-[#957D83] text-[#F6F2E5]"
                        : isActive
                          ? "border-[#141210] bg-[#141210] text-[#F6F2E5]"
                          : "border-[#141210]/25 bg-white text-[#141210]/70"
                    )}
                  >
                    {isDone ? <Check className="h-3.5 w-3.5" /> : ws.num}
                  </span>
                  <span className="flex min-w-0 items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide">
                    <Icon className="hidden h-3.5 w-3.5 shrink-0 lg:block" />
                    <span className="truncate">{ws.title}</span>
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
                <div className="border-s-4 border-[#957D83] ps-3">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#141210]">
                    01 · Localisation & Niveau d&apos;Études
                  </h3>
                  <p className="text-xs text-[#141210]/65">
                    Renseignez votre gouvernorat et votre parcours académique pour cibler les offres près de chez vous.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>
                      Gouvernorat de résidence <span className="text-red-600">*</span>
                    </label>
                    <select
                      value={governorate}
                      onChange={(e) => setGovernorate(e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Sélectionner un gouvernorat...</option>
                      {TUNISIA_GOVERNORATES.map((gov) => (
                        <option key={gov} value={gov}>
                          {gov}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Délégation / Ville</label>
                    <input
                      value={delegation}
                      onChange={(e) => setDelegation(e.target.value)}
                      placeholder="Ex: Ariana Ville, Menzah, Sfax Ville"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Niveau d&apos;instruction</label>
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

                  <div>
                    <label className={labelClass}>Année d&apos;obtention</label>
                    <input
                      type="number"
                      value={graduationYear}
                      onChange={(e) => setGraduationYear(e.target.value)}
                      placeholder="2026"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Établissement / Université <span className="text-red-600">*</span>
                    </label>
                    <input
                      value={university}
                      onChange={(e) => setUniversity(e.target.value)}
                      placeholder="Ex: INSAT, ISG, FSEGT, ESPRIT, IHEC"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Spécialité / Filière <span className="text-red-600">*</span>
                    </label>
                    <input
                      value={specialty}
                      onChange={(e) => setSpecialty(e.target.value)}
                      placeholder="Ex: Génie Logiciel, Finance, Management"
                      className={inputClass}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className={labelClass}>Intitulé exact du diplôme</label>
                    <input
                      value={diplomaTitle}
                      onChange={(e) => setDiplomaTitle(e.target.value)}
                      placeholder="Ex: Licence en Sciences de l'Informatique / Master Professionnel Finance"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2 — Contracts & Objective */}
            {step === 1 && (
              <div className="space-y-5">
                <div className="border-s-4 border-[#957D83] ps-3">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#141210]">
                    02 · Dispositifs & Type de Contrat Souhaité
                  </h3>
                  <p className="text-xs text-[#141210]/65">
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
                              ? "border-[#141210] bg-[#141210] text-[#F6F2E5]"
                              : "border-[#141210]/20 bg-white text-[#141210] hover:border-[#957D83]"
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
                    <label className="flex w-full cursor-pointer items-center gap-3 border border-[#141210]/20 bg-white px-4 py-2.5 text-sm font-semibold text-[#141210]">
                      <input
                        type="checkbox"
                        checked={sivpEligible}
                        onChange={(e) => setSivpEligible(e.target.checked)}
                        className="h-4 w-4 accent-[#957D83]"
                      />
                      <span>Éligible au contrat SIVP (ANETI)</span>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3 — Languages & Formations */}
            {step === 2 && (
              <div className="space-y-6">
                <div className="border-s-4 border-[#957D83] ps-3">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#141210]">
                    03 · Langues & Formations Complémentaires
                  </h3>
                  <p className="text-xs text-[#141210]/65">
                    Ajoutez vos langues parlées et vos certifications (freeCodeCamp, Coursera, Udemy...).
                  </p>
                </div>

                {/* Languages */}
                <div className="space-y-3 border border-[#141210]/15 bg-white p-4">
                  <p className={labelClass}>
                    Langues maîtrisées <span className="text-red-600">*</span>
                  </p>
                  {languages.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {languages.map((lang) => (
                        <span
                          key={lang.code}
                          className="inline-flex items-center gap-2 border border-[#957D83]/50 bg-[#F6F2E5] px-3 py-1 text-xs font-bold uppercase text-[#141210]"
                        >
                          {lang.code} · {lang.level}
                          <button
                            type="button"
                            onClick={() =>
                              setLanguages((prev) => prev.filter((l) => l.code !== lang.code))
                            }
                            aria-label="Remove language"
                            className="cursor-pointer text-[#957D83] hover:text-[#141210]"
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
                      className="border border-[#141210]/25 bg-[#FCF9F0] px-3 py-2 text-xs font-bold uppercase text-[#141210]"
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
                      className="border border-[#141210]/25 bg-[#FCF9F0] px-3 py-2 text-xs text-[#141210]"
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
                      className="inline-flex cursor-pointer items-center gap-1 bg-[#141210] px-4 py-2 text-xs font-bold uppercase text-[#F6F2E5] hover:bg-[#957D83]"
                    >
                      <Plus className="h-3.5 w-3.5" /> Ajouter
                    </button>
                  </div>
                </div>

                {/* Formations */}
                <div className="space-y-3 border border-[#141210]/15 bg-white p-4">
                  <p className={labelClass}>Formations & Certificats</p>
                  {formations.map((f, idx) => (
                    <div
                      key={`${f.title}-${idx}`}
                      className="flex items-center justify-between border border-[#141210]/15 bg-[#F6F2E5] px-3.5 py-2 text-xs"
                    >
                      <span className="font-semibold text-[#141210]">
                        {f.title} — {f.provider} {f.year ? `(${f.year})` : ""}
                      </span>
                      <button
                        type="button"
                        onClick={() => setFormations((prev) => prev.filter((_, i) => i !== idx))}
                        className="cursor-pointer text-[#957D83] hover:text-[#141210]"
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
                        className="inline-flex flex-1 cursor-pointer items-center justify-center bg-[#141210] px-2 py-2 text-xs font-bold uppercase text-[#F6F2E5] hover:bg-[#957D83]"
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
                <div className="border-s-4 border-[#957D83] ps-3">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#141210]">
                    04 · Expériences Professionnelles & Stages
                  </h3>
                  <p className="text-xs text-[#141210]/65">
                    Stages d&apos;été, PFE, missions freelance ou emplois précédents.
                  </p>
                </div>

                {experiences.map((exp, idx) => (
                  <div
                    key={`${exp.role}-${idx}`}
                    className="flex items-center justify-between border border-[#141210]/15 bg-white px-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-bold text-[#141210]">{exp.role}</p>
                      <p className="text-xs text-[#141210]/65">
                        {exp.company} · {exp.duration}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setExperiences((prev) => prev.filter((_, i) => i !== idx))}
                      className="cursor-pointer text-[#957D83] hover:text-[#141210]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}

                <div className="grid gap-3 border border-[#141210]/15 bg-white p-4 sm:grid-cols-3">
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
                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 bg-[#141210] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#F6F2E5] hover:bg-[#957D83] sm:col-span-3"
                  >
                    <Plus className="h-4 w-4" /> Ajouter cette expérience
                  </button>
                </div>
              </div>
            )}

            {/* STEP 5 — Links & Privacy Summary */}
            {step === 4 && (
              <div className="space-y-5">
                <div className="border-s-4 border-[#957D83] ps-3">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#141210]">
                    05 · Liens Publics & Validation
                  </h3>
                  <p className="text-xs text-[#141210]/65">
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

                <div className="border border-[#957D83]/40 bg-[#F6F2E5] p-4 text-xs text-[#141210]/80">
                  <p className="font-bold uppercase tracking-wider text-[#141210]">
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
              <p className="mt-4 text-xs font-semibold text-[#957D83]">{savedMsg}</p>
            )}
          </div>

          {/* ANETI Wizard Footer Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#141210]/15 bg-[#F6F2E5] px-5 py-4 sm:px-7">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 border border-[#141210]/25 bg-white px-4 text-xs font-bold uppercase tracking-wider text-[#141210] hover:border-[#141210] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Précédent</span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleSave(false)}
                disabled={saving}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 border border-[#141210] bg-white px-4 text-xs font-bold uppercase tracking-wider text-[#141210] hover:bg-[#141210] hover:text-[#F6F2E5] disabled:opacity-60"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{saving ? "Enregistrement..." : "Enregistrer"}</span>
              </button>

              {step < WIZARD_STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => handleSave(true)}
                  disabled={saving}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 bg-[#141210] px-5 text-xs font-bold uppercase tracking-wider text-[#F6F2E5] hover:bg-[#957D83] disabled:opacity-60"
                >
                  <span>Suivant</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSave(false)}
                  disabled={saving}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 bg-[#957D83] px-5 text-xs font-bold uppercase tracking-wider text-[#F6F2E5] hover:bg-[#141210] disabled:opacity-60"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Valider le dossier</span>
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
