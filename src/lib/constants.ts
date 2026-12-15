export const SITE_NAME = "KODAMIN";
export const ASSISTANT_NAME = "KODAMIN AI";

export const LANGUAGES = [
  { value: "ar", label: "العربية" },
  { value: "fr", label: "Français" },
  { value: "en", label: "English" },
  { value: "other", label: "أخرى" },
] as const;

export const LEVELS = [
  { value: "primary", label: "ابتدائي" },
  { value: "middle", label: "إعدادي" },
  { value: "high", label: "ثانوي" },
  { value: "university", label: "جامعي" },
  { value: "professional", label: "مهني / عام" },
  { value: "other", label: "أخرى" },
] as const;

export const MAX_PDF_BYTES = 50 * 1024 * 1024;
export const MAX_COVER_BYTES = 5 * 1024 * 1024;
