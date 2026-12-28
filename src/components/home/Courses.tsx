import { Pic } from "@/components/Pic";
import { translator, type Lang } from "@/lib/i18n";

type Text = [fr: string, en: string];
type Year = { name: Text; place: Text; when: Text; open?: boolean; main: Array<[fr: string, en: string, project?: Text]>; rest: Text };

const same = (text: string): Text => [text, text];

// Programmes officiels de l’ESILV (esilv.fr). Les cours liés à la robotique et à l’industrie viennent en premier.
const years: Year[] = [
  {
    name: ["1re année", "Year 1"],
    place: ["Prépa intégrée, Nantes", "Foundation years, Nantes"],
    when: same("2023-2024"),
    main: [
      ["Électronique et systèmes numériques", "Electronics and digital systems"],
      ["Mécanique générale", "General mechanics"],
      ["Électricité", "Electricity"],
      ["Technologie de fabrication", "Manufacturing technology"],
      ["Programmation C#", "C# programming"],
      ["Projet PIX 1", "PIX 1 project", ["Robot octopode", "Eight-legged robot"]],
    ],
    rest: [
      "architecture, algorithmes et tableaux, systèmes et réseaux, thermodynamique, TP mesures physiques, outils mathématiques, algèbre, fonctions et suites numériques, dérivation et intégration, espaces vectoriels, probabilités.",
      "computer architecture, algorithms and arrays, systems and networks, thermodynamics, physical measurement labs, mathematical tools, algebra, functions and sequences, calculus, vector spaces, probability.",
    ],
  },
  {
    name: ["2e année", "Year 2"],
    place: ["Prépa intégrée, Nantes", "Foundation years, Nantes"],
    when: same("2024-2025"),
    main: [
      ["Systèmes automatiques et asservissements", "Automatic systems and feedback control"],
      ["Systèmes électroniques", "Electronic systems"],
      ["Résistance des matériaux", "Strength of materials"],
      ["Maquette numérique", "Digital mock-up (CAD)"],
      ["Algorithmique et graphes", "Algorithms and graphs", same("Liv’in Paris")],
      ["Projet PIX 2", "PIX 2 project"],
    ],
    rest: [
      "mécanique générale, mécanique des fluides, techniques expérimentales, énergie, algorithmique et programmation orientée objet, complexité, structures de données, conception de bases de données, analyse à plusieurs variables, algèbre linéaire, séries, espaces euclidiens, statistiques, probabilités, calcul intégral.",
      "general mechanics, fluid mechanics, experimental techniques, energy, algorithms and object-oriented programming, complexity, data structures, database design, multivariable analysis, linear algebra, series, Euclidean spaces, statistics, probability, integral calculus.",
    ],
  },
  {
    name: ["3e année", "Year 3"],
    place: ["Cycle ingénieur, Nantes, dont un semestre à Bangkok", "Engineering degree, Nantes, with a semester in Bangkok"],
    when: same("2025-2026"),
    main: [
      ["Conception et simulation des systèmes mécaniques", "Design and simulation of mechanical systems"],
      ["Traitement du signal", "Signal processing"],
      ["Fondements de l’IA", "Foundations of AI"],
      ["Algorithmes d’apprentissage", "Learning algorithms"],
      ["Programmation orientée objet C/C++", "Object-oriented programming in C/C++", ["Jeu de rôle", "Role-playing game"]],
      ["Projet P2IP", "P2IP project"],
    ],
    rest: [
      "langage Python, bases de données et interopérabilité, calcul des structures simples, systèmes complexes, optimisation et recherche opérationnelle, éco-conception, mécanique des fluides et transferts d’énergie, méthodes numériques, statistiques, équations aux dérivées partielles, intégration et analyse de Fourier, probabilités numériques.",
      "Python, databases and interoperability, structural analysis, complex systems, optimisation and operations research, eco-design, fluid mechanics and energy transfer, numerical methods, statistics, partial differential equations, integration and Fourier analysis, numerical probability.",
    ],
  },
  {
    name: ["4e année", "Year 4"],
    place: ["Majeure Industrie et Robotique, Paris", "Major in Industry and Robotics, Paris"],
    when: ["En cours", "In progress"],
    open: true,
    main: [
      ["Robot Dynamics and Control", "Robot Dynamics and Control"],
      ["Mobile Robots", "Mobile Robots"],
      ["Robot Operating System (ROS2)", "Robot Operating System (ROS2)"],
      ["Mechatronic Systems", "Mechatronic Systems"],
      ["Industrial Automation", "Industrial Automation"],
      ["Théorie du contrôle", "Control theory", ["Drone naval autonome", "Autonomous naval drone"]],
      ["Model-based Systems Engineering", "Model-based Systems Engineering"],
      ["Hardware Software Interface", "Hardware Software Interface"],
      ["Artificial Intelligence in Industry: IoT", "Artificial Intelligence in Industry: IoT"],
      ["Machine Learning", "Machine Learning", ["Prédiction de silice", "Silica prediction"]],
    ],
    rest: [
      "Production and Industrial Management, Industrial Operations Management, Supply Chain Management, Computational Modeling, Advanced Probability, Statistical Risk Analysis and Game Theory. En mineure Parcours Entreprendre / Startup : IA et entrepreneuriat, AI Tools, No-Code, Workflows & Agents.",
      "Production and Industrial Management, Industrial Operations Management, Supply Chain Management, Computational Modeling, Advanced Probability, Statistical Risk Analysis and Game Theory. In the entrepreneurship / start-up minor: AI and entrepreneurship, AI Tools, No-Code, Workflows & Agents.",
    ],
  },
];

const certifications: Array<{ logo: string; name: Text; detail: Text }> = [
  { logo: "logo-ibm", name: same("AI Fundamentals: Foundations for Understanding AI"), detail: ["IBM, novembre 2026", "IBM, November 2026"] },
  { logo: "logo-ibm", name: same("Data Fundamentals"), detail: ["IBM, octobre 2026", "IBM, October 2026"] },
  {
    logo: "logo-dthinking",
    name: same("Design Thinker"),
    detail: ["dthinking academy, avec le Pôle Léonard de Vinci, novembre 2024", "dthinking academy, with Pôle Léonard de Vinci, November 2024"],
  },
  { logo: "logo-toefl", name: same("TOEFL ITP"), detail: ["Anglais, niveau C1, 653 sur 677, décembre 2024", "English, level C1, 653 out of 677, December 2024"] },
  {
    logo: "logo-marianne",
    name: ["Brevet d’initiation aéronautique", "French introductory aviation certificate (BIA)"],
    detail: ["Mention Très Bien, juin 2022", "Highest honours, June 2022"],
  },
];

export function Courses({ lang }: { lang: Lang }) {
  const t = translator(lang);
  return (
    <section className="band" id="cours">
      <div className="in sec">
        <h2>{t("Les cours que j’ai suivis", "The courses I have taken")}</h2>
        <div className="cours">
          <div>
            <div className="lg">
              <Pic name="logo-esilv" alt={t("Logo de l’ESILV", "ESILV logo")} sizes="84px" />
              <div>
                <h3>ESILV</h3>
                <p className="mute">
                  {t(
                    "École d’ingénieurs généraliste. Dans chaque année, les cours les plus liés à la robotique et à l’industrie sont en premier.",
                    "A general engineering school. In each year, the courses closest to robotics and industry come first.",
                  )}
                </p>
              </div>
            </div>
            {years.map((year) => (
              <details key={year.name[1]} name="annee" open={year.open}>
                <summary>
                  <b>{t(...year.name)}</b>
                  <span>{t(...year.place)}</span>
                  <span>{t(...year.when)}</span>
                </summary>
                <div className="det">
                  <ul>
                    {year.main.map(([fr, en, project]) => (
                      <li key={en}>
                        {t(fr, en)}
                        {project && (
                          <span>
                            {t("Projet : ", "Project: ")}
                            {t(...project)}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                  <p className="mute">
                    {t("Aussi au programme : ", "Also covered: ")}
                    {t(...year.rest)}
                  </p>
                </div>
              </details>
            ))}
          </div>
          <div>
            <div className="lg">
              <Pic name="logo-kasetsart" alt={t("Logo de Kasetsart University", "Kasetsart University logo")} sizes="84px" />
              <div>
                <h3>Kasetsart University</h3>
                <p className="mute">
                  {t(
                    "Semestre international à Bangkok, en 2025. Tous les cours étaient en anglais.",
                    "International semester in Bangkok, in 2025. All courses were taught in English.",
                  )}
                </p>
              </div>
            </div>
            <ul className="ku">
              <li>Machine Vision in Robotics</li>
              <li>Industrial Automation and Control</li>
              <li>Introduction to Finite Element Method</li>
              <li>Applied Probability and Statistics</li>
            </ul>
            <h3 className="cert">{t("Certifications", "Certifications")}</h3>
            <ul className="ku certs">
              {certifications.map((item) => (
                <li key={item.name[1]}>
                  <Pic name={item.logo} alt="" sizes="48px" />
                  <div>
                    {t(...item.name)}
                    <span>{t(...item.detail)}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
