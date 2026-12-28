import { Pic } from "@/components/Pic";
import { links } from "@/data/links";
import { assetPath } from "@/lib/assetPath";
import { translator, type Lang } from "@/lib/i18n";

export function Contact({ lang = "fr" }: { lang?: Lang }) {
  const t = translator(lang);
  return (
    <section className="band dark" id="contact">
      <div className="in end">
        <div>
          <h2>{t("La suite : un stage où construire des robots", "Next: an internship where I can build robots")}</h2>
          <p>
            {t(
              "Je suis disponible du 12 avril au 31 août 2027, à Paris et dans l’est parisien.",
              "I am available from 12 April to 31 August 2027, in Paris and east of Paris.",
            )}
          </p>
          <div className="acts">
            <a className="btn" href={`mailto:${links.email}`}>
              {t("M’écrire", "Write to me")}
            </a>
            <span>{links.email}</span>
          </div>
          <div className="acts">
            <a href={assetPath(links.cv)}>CV</a>
            <a href={links.github}>GitHub</a>
            <a href={links.linkedin}>LinkedIn</a>
          </div>
        </div>
        <Pic name="profile" alt={t("Portrait de Gauthier Defoy", "Portrait of Gauthier Defoy")} sizes="280px" />
      </div>
    </section>
  );
}
