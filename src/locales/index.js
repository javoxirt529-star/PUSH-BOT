import uz from "./uz.js";
import en from "./en.js";
import ru from "./ru.js";

const locales = { uz, en, ru };

export function t(lang, key, params = {}) {
  const dict = locales[lang] || locales.uz;
  let text = dict[key] ?? locales.uz[key] ?? key;
  for (const [param, value] of Object.entries(params)) {
    text = text.replaceAll(`{${param}}`, String(value ?? "—"));
  }
  return text;
}

export function getSupportedLanguages() {
  return Object.keys(locales);
}

export function detectLanguage(languageCode) {
  if (!languageCode) return "uz";
  const base = languageCode.toLowerCase().split("-")[0];
  if (base === "uz") return "uz";
  if (base === "ru") return "ru";
  if (base === "en") return "en";
  return "uz";
}

// Grammy middleware for localization
export const localizationMiddleware = async (ctx, next) => {
  // Determine user language from Telegram
  const from = ctx.from;
  const langCode = from?.language_code;
  const lang = detectLanguage(langCode);

  // Attach translation function to context
  ctx.lang = lang;
  ctx.t = (key, params) => t(lang, key, params);

  return next();
};