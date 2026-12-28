import { Pic } from "@/components/Pic";
import { translator, type Lang } from "@/lib/i18n";

export function Travels({ lang }: { lang: Lang }) {
  const t = translator(lang);
  return (
    <section className="world dark band" id="voyages">
      <div className="in">
        <h2>{t("Le chemin, de Meaux à Bangkok", "The road, from Meaux to Bangkok")}</h2>
        <div className="pin">
          <div className="stage">
            <canvas
              id="globe"
              role="img"
              aria-label={t(
                "Globe montrant les trajets Meaux, Nantes, Bangkok et Paris",
                "Globe showing the trips between Meaux, Nantes, Bangkok and Paris",
              )}
            />
          </div>
          <div>
            <div className="step">
              <p className="y">{t("2023, de Meaux à Nantes", "2023, from Meaux to Nantes")}</p>
              <h3>{t("L’école d’ingénieurs", "Engineering school")}</h3>
              <p>
                {t(
                  "Je rejoins l’ESILV à Nantes. C’est là que je fabrique mes premières machines.",
                  "I join ESILV in Nantes. This is where I build my first machines.",
                )}
              </p>
            </div>
            <div className="step">
              <p className="y">{t("2025, de Nantes à Bangkok", "2025, from Nantes to Bangkok")}</p>
              <h3>{t("Un semestre à Kasetsart University", "A semester at Kasetsart University")}</h3>
              <p>
                {t(
                  "Je pars étudier en Thaïlande, avec des cours entièrement en anglais : vision en robotique, automatisation industrielle, éléments finis et statistiques.",
                  "I go to study in Thailand, with every course in English: robot vision, industrial automation, finite elements and statistics.",
                )}
              </p>
            </div>
            <div className="step">
              <p className="y">{t("2026, de Bangkok à Paris", "2026, from Bangkok to Paris")}</p>
              <h3>{t("Le retour, et une spécialité", "Back home, with a speciality")}</h3>
              <p>
                {t(
                  "Je rentre à l’ESILV Paris, en majeure Robotique et Industrie 4.0, avec un parcours Start-Up.",
                  "I return to ESILV Paris, majoring in Robotics and Industry 4.0, with a start-up track.",
                )}
              </p>
            </div>
          </div>
        </div>
        <div className="thai">
          <figure className="t1">
            <Pic
              name="bangkok-ville"
              alt={t("Gauthier sur une terrasse, la nuit, devant les tours de Bangkok", "Gauthier on a terrace at night, in front of Bangkok’s towers")}
              sizes="(max-width: 800px) 100vw, 40vw"
            />
          </figure>
          <figure className="t2">
            <Pic
              name="muay-thai"
              alt={t("Gauthier donne un coup de pied sur les protections de son entraîneur", "Gauthier kicking the pads held by his trainer")}
            />
          </figure>
          <div className="t4">
            <h3>{t("Bangkok, après les cours", "Bangkok, after class")}</h3>
            <p>
              {t(
                "À l’université, je me mets aussi à la boxe thaïe, avec des étudiants thaïlandais et étrangers.",
                "At university I also take up Thai boxing, with Thai and international students.",
              )}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
