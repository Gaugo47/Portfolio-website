import { assetPath } from "./assetPath";

export type Lang = "fr" | "en";
/** Choisit le texte de la langue affichée : `const t = translator(lang)`, puis `t("Bonjour", "Hello")`. */
export const translator = (lang: Lang) => (fr: string, en: string) => (lang === "fr" ? fr : en);

export const homePath = (lang: Lang) => assetPath(lang === "fr" ? "/" : "/en");
export const projectPath = (slug: string, lang: Lang) => assetPath(`${lang === "fr" ? "" : "/en"}/projects/${slug}`);
