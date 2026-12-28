import { Contact } from "./Contact";
import { Courses } from "./Courses";
import { HomeEffects } from "./HomeEffects";
import { Story } from "./Story";
import { Travels } from "./Travels";
import { Pic } from "@/components/Pic";
import { SiteHeader } from "@/components/SiteHeader";
import { links } from "@/data/links";
import { kinds, projects } from "@/data/projects";
import { assetPath } from "@/lib/assetPath";
import { projectPath, translator, type Lang } from "@/lib/i18n";

const skills: Array<{ fr: [string, string, string]; en: [string, string, string] }> = [
  {
    fr: ["Concevoir une pièce, puis un assemblage", "SolidWorks, impression 3D, usinage", "Créalab Augmenté, hélicoptère, octopode"],
    en: ["Designing a part, then an assembly", "SolidWorks, 3D printing, machining", "Créalab Augmenté, helicopter, eight-legged robot"],
  },
  {
    fr: ["Faire bouger et asservir", "Contrôle moteur, PID, Simulink, Stateflow", "Aileron actif, drone naval, DaVinci Bot"],
    en: ["Making things move, under control", "Motor control, PID, Simulink, Stateflow", "Active rear wing, naval drone, DaVinci Bot"],
  },
  {
    fr: ["Relier l’électronique au réel", "ESP32, Raspberry Pi, capteurs, soudure", "Chauffage intelligent, Smart Screen, Nemesis"],
    en: ["Connecting electronics to the real world", "ESP32, Raspberry Pi, sensors, soldering", "Smart heating, Smart Screen, Nemesis"],
  },
  {
    fr: ["Donner la vue et la voix", "OpenCV, MediaPipe, Whisper, modèles locaux", "Créalab Augmenté, assistant vocal"],
    en: ["Giving machines sight and speech", "OpenCV, MediaPipe, Whisper, local models", "Créalab Augmenté, voice assistant"],
  },
  {
    fr: ["Programmer un outil utile", "Python, C++, C#, TypeScript, SQL", "Générateur de DOE, Liv’in Paris, Nearly"],
    en: ["Coding a useful tool", "Python, C++, C#, TypeScript, SQL", "Site report generator, Liv’in Paris, Nearly"],
  },
  {
    fr: ["Mener un projet et le défendre", "Équipe, pitch, relation client, entrepreneuriat", "Créalab Augmenté, Nemesis, Nearly, Archange"],
    en: ["Leading a project and pitching it", "Teamwork, pitching, client relations, entrepreneurship", "Créalab Augmenté, Nemesis, Nearly, Archange"],
  },
];

/** L’assistant vocal n’a pas d’image : on dessine une onde sonore. */
function Wave() {
  return (
    <svg viewBox="0 0 320 200" aria-hidden="true">
      {Array.from({ length: 45 }, (_, i) => {
        const h = 8 + 118 * Math.abs(Math.sin(i * 0.52) * Math.sin(i * 0.17 + 0.4)) * Math.sin((Math.PI * (i + 1)) / 46);
        return <rect key={i} x={24 + i * 6} y={(100 - h / 2).toFixed(1)} width="3" height={h.toFixed(1)} fill="#fff" />;
      })}
    </svg>
  );
}

export function Home({ lang }: { lang: Lang }) {
  const t = translator(lang);
  return (
    <div lang={lang} id="haut">
      <SiteHeader lang={lang} home />

      <section className="hero band dark">
        <div className="in">
          <div className="txt">
            <h1>
              {t("Curiosité,", "Curiosity,")} <br />
              {t("adaptabilité,", "adaptability,")} <br />
              {t("créativité.", "creativity.")}
            </h1>
            <p>
              {t(
                "Je suis en 4e année à l’ESILV, en robotique. Je cherche un stage de 4 à 5 mois, du 12 avril au 31 août 2027.",
                "I am a fourth-year robotics student at ESILV, in Paris. I am looking for a 4 to 5 month internship, from 12 April to 31 August 2027.",
              )}
            </p>
            <div className="acts">
              <a className="btn" href={assetPath(links.cv)}>
                {t("Lire mon CV", "Read my CV")}
              </a>
              <a href="#parcours">{t("Mon parcours", "My journey")}</a>
              <a href="#projets">{t("Mes projets", "My projects")}</a>
              <a href={links.linkedin}>LinkedIn</a>
              <a href={links.github}>GitHub</a>
            </div>
          </div>
          <div className="bust">
            <Pic
              name="robot"
              alt={t(
                "Buste d’un robot humanoïde noir au visage chromé, éclairé sur fond noir",
                "Bust of a black humanoid robot with a chrome face, lit against a black background",
              )}
              sizes="(max-width: 800px) 430px, 52vw"
              priority
            />
          </div>
        </div>
      </section>

      <main>
        <Story lang={lang} part="before" />
        <Travels lang={lang} />
        <Story lang={lang} part="after" />

        <section className="band" id="projets">
          <div className="in sec">
            <h2>{t("Tous mes projets", "All my projects")}</h2>
            <div className="seg fil" role="group" aria-label={t("Filtrer les projets", "Filter projects")}>
              {kinds.map((kind) => (
                <button key={kind.id} type="button" data-f={kind.id} aria-pressed={!kind.id}>
                  {kind.label[lang]}
                </button>
              ))}
            </div>
            <div className="cards all">
              {projects.map((project, index) => {
                const [title, pitch, role] = project[lang];
                return (
                  <article key={project.slug} className="card" data-k={project.kinds.join("")}>
                    <span className={index ? "im" : "im pale"}>
                      {project.image ? (
                        <Pic name={project.image} alt="" sizes={index < 2 ? "(max-width: 560px) 100vw, 45vw" : "(max-width: 560px) 40vw, 30vw"} />
                      ) : (
                        <Wave />
                      )}
                    </span>
                    <div>
                      <h3>
                        <a href={project.slug.startsWith("#") ? project.slug : projectPath(project.slug, lang)}>{title}</a>
                      </h3>
                      <p>{pitch}</p>
                      <small>
                        {role}
                        <br />
                        {lang === "fr" ? project.tools : project.tools.replace("impression 3D", "3D printing").replace("soudure", "soldering").replace("Avionique, vision", "Avionics, vision")}
                      </small>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="band dark" id="competences">
          <div className="in sec">
            <h2>{t("Ce que je sais faire, et où je l’ai fait", "What I can do, and where I have done it")}</h2>
            <div className="sk">
              {skills.map((skill) => {
                const [title, tools, where] = skill[lang];
                return (
                  <div key={title}>
                    <h3>{title}</h3>
                    <p>{tools}</p>
                    <p className="mute">{where}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <Courses lang={lang} />
      </main>

      <Contact lang={lang} />

      <footer className="dark">
        <div id="mains" aria-hidden="true">
          <div>
            <pre />
          </div>
          <div>
            <pre />
          </div>
        </div>
        <div className="nom" aria-hidden="true">
          Gauthier Defoy
        </div>
        <div className="band foot">
          <div className="in">
            <span>{t("Conçu et développé par Gauthier Defoy", "Designed and built by Gauthier Defoy")}</span>
            <a href="#haut">{t("Retour en haut", "Back to top")}</a>
          </div>
        </div>
      </footer>
      <HomeEffects />
    </div>
  );
}
