import { getTranslations } from "next-intl/server";

export type AuthCopy = {
  badge: string;
  loginTitle: string;
  loginSubtitle: string;
  signupTitle: string;
  signupSubtitle: string;
  demoDetected: string;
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
 * Loads localized copy for authentication forms (login and signup).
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
    demoDetected: t("demoDetected"),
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
