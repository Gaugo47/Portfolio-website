import { links } from "@/data/links";
import { assetPath } from "@/lib/assetPath";
import { translator, type Lang } from "@/lib/i18n";

export function SiteHeader({ lang = "fr", home = false }: { lang?: Lang; home?: boolean }) {
  const t = translator(lang);
  const base = home ? "" : assetPath("/");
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
  const other = (
    <a href={assetPath(lang === "fr" ? "/en" : "/")} hrefLang={lang === "fr" ? "en" : "fr"} lang={lang === "fr" ? "en" : "fr"}>
      {lang === "fr" ? "English" : "Français"}
    </a>
  );
  return (
    <header className="top band dark">
      <div className="in">
        <a className="me" href={home ? "#haut" : assetPath("/")}>
          Gauthier Defoy
        </a>
        <nav className="nv" aria-label={t("Sections", "Sections")}>
          {sections}
          {home && other}
        </nav>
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
            {home && other}
          </nav>
        </details>
      </div>
    </header>
  );
}
