export type SupportedLocale = "fr" | "ar" | "en";

/**
 * Normalizes any input locale string to a supported platform locale (defaults to 'fr').
 */
export function parseLocale(value: string | null | undefined): SupportedLocale {
  if (value === "ar" || value === "en" || value === "fr") {
    return value;
  }
  return "fr";
}

/**
 * Picks a localized field value (`${prefix}Fr` | `${prefix}En` | `${prefix}Ar`) from a DB row.
 */
export function pickLocalized<T extends Record<string, unknown>>(
  row: T,
  prefix: string,
  locale: SupportedLocale
): string {
  const suffix = locale === "ar" ? "Ar" : locale === "en" ? "En" : "Fr";
  const value = row[`${prefix}${suffix}`] ?? row[`${prefix}Fr`] ?? row[`${prefix}En`];
  return typeof value === "string" ? value : "";
}
