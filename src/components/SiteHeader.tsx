import { links } from "@/data/links";
import { assetPath } from "@/lib/assetPath";
import { homePath, translator, type Lang } from "@/lib/i18n";

type SiteHeaderProps = {
  lang?: Lang;
  home?: boolean;
  /** Page affichée, sans le préfixe de langue, pour passer à sa traduction */
  path?: string;
};

export function SiteHeader({ lang = "fr", home = false, path = "" }: SiteHeaderProps) {
  const t = translator(lang);
  const base = home ? "" : homePath(lang);
  const sections = [
    ["#parcours", t("Parcours", "Journey")],
    ["#projets", t("Projets", "Projects")],
    ["#competences", t("Compétences", "Skills")],
    ["#cours", t("Cours", "Courses")],
  ].map(([id, label]) => (
    <a key={id} href={base + id}>
      {label}
    </a>
  ));
  const other = lang === "fr" ? "en" : "fr";
  const otherPage = assetPath(other === "en" ? `/en${path}` : path || "/");
  return (
    <header className="top band dark">
      <div className="in">
        <a className="me" href={home ? "#haut" : homePath(lang)}>
          Gauthier Defoy
        </a>
        <nav className="nv" aria-label={t("Sections", "Sections")}>
          {sections}
        </nav>
        <a className="lang" href={otherPage} hrefLang={other} lang={other} aria-label={other === "en" ? "Read in English" : "Lire en français"}>
          <span>{other === "en" ? "English" : "Français"}</span>
          <abbr>{other.toUpperCase()}</abbr>
        </a>
        <a className="gh" href={links.github}>
          GitHub
        </a>
        <a className="btn" href={assetPath(links.cv)}>
          CV
        </a>
        <details className="menu">
          <summary>Menu</summary>
          <nav className="band" aria-label="Menu">
            {sections}
            <a href={`${base}#contact`}>Contact</a>
            <a href={links.github}>GitHub</a>
            <a href={links.linkedin}>LinkedIn</a>
          </nav>
        </details>
      </div>
    </header>
  );
}
