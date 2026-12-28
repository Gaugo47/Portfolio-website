export type Lang = "fr" | "en";
/** Choisit le texte de la langue affichée : `const t = translator(lang)`, puis `t("Bonjour", "Hello")`. */
export const translator = (lang: Lang) => (fr: string, en: string) => (lang === "fr" ? fr : en);
