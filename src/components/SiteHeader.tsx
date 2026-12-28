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
  const languages = [
    { id: "fr", href: assetPath(path || "/"), label: "Lire en français" },
    { id: "en", href: assetPath(`/en${path}`), label: "Read in English" },
  ] as const;
  return (
    <header className="top band dark">
      <div className="in">
        <a className="me" href={home ? "#haut" : homePath(lang)}>
          Gauthier Defoy
        </a>
        <nav className="nv" aria-label={t("Sections", "Sections")}>
          {sections}
        </nav>
        <a className="gh" href={links.github}>
          GitHub
        </a>
        <a className="btn" href={assetPath(links.cv)}>
          CV
        </a>
        <div className="lang" role="group" aria-label={t("Langue du site", "Site language")}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18M12 3c-6 6-6 12 0 18M12 3c6 6 6 12 0 18" />
          </svg>
          {languages.map(({ id, href, label }) => (
            <a key={id} href={href} lang={id} hrefLang={id} aria-label={label} aria-current={id === lang ? "true" : undefined}>
              {id.toUpperCase()}
            </a>
          ))}
        </div>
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
