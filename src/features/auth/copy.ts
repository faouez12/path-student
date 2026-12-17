import { getTranslations } from "next-intl/server";

export type AuthCopy = {
  badge: string;
  loginTitle: string;
  loginSubtitle: string;
  signupTitle: string;
  signupSubtitle: string;
  tabStudent: string;
  tabMentor: string;
  tabCompany: string;
  emailLabel: string;
  emailPlaceholder: string;
  passwordLabel: string;
  passwordPlaceholder: string;
  nameLabel: string;
  namePlaceholder: string;
  loginCta: string;
  loginLoading: string;
  signupCta: string;
  signupLoading: string;
  mentorHeadlineLabel: string;
  mentorHeadlinePlaceholder: string;
  mentorYearsLabel: string;
  mentorSpecialtiesLabel: string;
  mentorSpecialtiesPlaceholder: string;
  mentorPortfolioLabel: string;
  mentorNoteLabel: string;
  mentorDiplomaLabel: string;
  mentorSubmitBtn: string;
  companyNameLabel: string;
  companyNamePlaceholder: string;
  companyCityLabel: string;
  companyIndustryLabel: string;
  companyMsgLabel: string;
  companySubmitBtn: string;
  pendingTitle: string;
  pendingDesc: string;
  pendingAccountError: string;
  orDivider: string;
  googleCta: string;
  noAccount: string;
  createAccountLink: string;
  hasAccount: string;
  signInLink: string;
  partnerNoticeTitle: string;
  partnerNoticeDesc: string;
  errorGeneric: string;
  errorPasswordMin: string;
  errorGoogle: string;
  partnersLink: string;
  pricingLink: string;
};

/**
 * Loads localized copy for Student login/signup and Mentor/Company partner applications.
 */
export async function getAuthCopy(): Promise<AuthCopy> {
  const [t, tNav] = await Promise.all([
    getTranslations("auth"),
    getTranslations("nav"),
  ]);
  return {
    badge: t("badge"),
    loginTitle: t("loginTitle"),
    loginSubtitle: t("loginSubtitle"),
    signupTitle: t("signupTitle"),
    signupSubtitle: t("signupSubtitle"),
    tabStudent: t("tabStudent"),
    tabMentor: t("tabMentor"),
    tabCompany: t("tabCompany"),
    emailLabel: t("emailLabel"),
    emailPlaceholder: t("emailPlaceholder"),
    passwordLabel: t("passwordLabel"),
    passwordPlaceholder: t("passwordPlaceholder"),
    nameLabel: t("nameLabel"),
    namePlaceholder: t("namePlaceholder"),
    loginCta: t("loginCta"),
    loginLoading: t("loginLoading"),
    signupCta: t("signupCta"),
    signupLoading: t("signupLoading"),
    mentorHeadlineLabel: t("mentorHeadlineLabel"),
    mentorHeadlinePlaceholder: t("mentorHeadlinePlaceholder"),
    mentorYearsLabel: t("mentorYearsLabel"),
    mentorSpecialtiesLabel: t("mentorSpecialtiesLabel"),
    mentorSpecialtiesPlaceholder: t("mentorSpecialtiesPlaceholder"),
    mentorPortfolioLabel: t("mentorPortfolioLabel"),
    mentorNoteLabel: t("mentorNoteLabel"),
    mentorDiplomaLabel: t("mentorDiplomaLabel"),
    mentorSubmitBtn: t("mentorSubmitBtn"),
    companyNameLabel: t("companyNameLabel"),
    companyNamePlaceholder: t("companyNamePlaceholder"),
    companyCityLabel: t("companyCityLabel"),
    companyIndustryLabel: t("companyIndustryLabel"),
    companyMsgLabel: t("companyMsgLabel"),
    companySubmitBtn: t("companySubmitBtn"),
    pendingTitle: t("pendingTitle"),
    pendingDesc: t("pendingDesc"),
    pendingAccountError: t("pendingAccountError"),
    orDivider: t("orDivider"),
    googleCta: t("googleCta"),
    noAccount: t("noAccount"),
    createAccountLink: t("createAccountLink"),
    hasAccount: t("hasAccount"),
    signInLink: t("signInLink"),
    partnerNoticeTitle: t("partnerNoticeTitle"),
    partnerNoticeDesc: t("partnerNoticeDesc"),
    errorGeneric: t("errorGeneric"),
    errorPasswordMin: t("errorPasswordMin"),
    errorGoogle: t("errorGoogle"),
    partnersLink: tNav("partners"),
    pricingLink: tNav("pricing"),
  };
}
