import { Pic } from "@/components/Pic";
import { translator, type Lang } from "@/lib/i18n";

type Text = [fr: string, en: string];
type Year = { name: Text; place: Text; when: Text; open?: boolean; main: Array<[fr: string, en: string, project?: Text]>; soft: Text[]; rest: Text };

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
    soft: [
      ["Améliorer son efficacité individuelle et collective", "Working better, alone and as a team"],
      ["Se comprendre et comprendre autrui", "Understanding yourself and others"],
      ["Éthique quotidienne et professionnelle", "Everyday and professional ethics"],
      ["Développement durable", "Sustainable development"],
      ["English language and culture", "English language and culture"],
      ["Hackathon avec les autres écoles du Pôle", "Hackathon with the other De Vinci schools"],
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
    soft: [
      ["Relations humaines dans la coopération d’équipe", "Human relations in teamwork"],
      ["Design thinking au service de la créativité", "Design thinking for creativity"],
      ["Répondre aux attentes du recruteur", "Meeting a recruiter’s expectations"],
      ["Éthique des technologies et du numérique", "Ethics of technology and digital tools"],
      ["Green IT et numérique responsable", "Green IT and responsible digital practices"],
      ["International Week et hackathon", "International Week and hackathon"],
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
    soft: [
      ["Gestion de projets", "Project management"],
      ["Gestion financière de l’entreprise", "Corporate financial management"],
      ["Semestre à l’étranger, entièrement en anglais", "Semester abroad, entirely in English"],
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
    soft: [
      ["Gestion de projet, méthode PRINCE2", "Project management, PRINCE2 method"],
      ["Entrepreneuriat, en mineure Start-Up", "Entrepreneurship, in the start-up minor"],
      ["Cours enseignés en anglais", "Courses taught in English"],
    ],
    rest: [
      "Production and Industrial Management, Industrial Operations Management, Supply Chain Management, Computational Modeling, Advanced Probability, Statistical Risk Analysis and Game Theory. En mineure Parcours Entreprendre / Startup : IA et entrepreneuriat, AI Tools, No-Code, Workflows & Agents.",
      "Production and Industrial Management, Industrial Operations Management, Supply Chain Management, Computational Modeling, Advanced Probability, Statistical Risk Analysis and Game Theory. In the entrepreneurship / start-up minor: AI and entrepreneurship, AI Tools, No-Code, Workflows & Agents.",
    ],
  },
];

// Sources : esilv.fr/ingenieur/classement (L’Étudiant, L’Usine Nouvelle), esilv.fr/classement-ecole-ingenieurs-le-figaro,
// QS World University Rankings by Subject 2026.
const rankings: Record<"esilv" | "kasetsart", Array<{ rank: Text; detail: Text }>> = {
  esilv: [
    { rank: ["2e", "2nd"], detail: ["sur 94 écoles d’ingénieurs post-bac, Le Figaro 2027", "out of 94 French post-secondary engineering schools, Le Figaro 2027"] },
    { rank: ["3e", "3rd"], detail: ["des écoles d’ingénieurs post-bac, L’Étudiant 2026", "among post-secondary engineering schools, L’Étudiant 2026"] },
    { rank: same("Top 10"), detail: ["des écoles d’ingénieurs, L’Usine Nouvelle 2026", "of all French engineering schools, L’Usine Nouvelle 2026"] },
  ],
  kasetsart: [
    { rank: ["1re", "1st"], detail: ["de Thaïlande en agriculture et foresterie, QS 2026", "in Thailand for agriculture and forestry, QS 2026"] },
    { rank: ["74e", "74th"], detail: ["mondiale dans ce même classement", "worldwide in the same ranking"] },
  ],
};

function Rankings({ school, lang }: { school: keyof typeof rankings; lang: Lang }) {
  const t = translator(lang);
  return (
    <ul className="rank" aria-label={t("Classements", "Rankings")}>
      {rankings[school].map(({ rank, detail }) => (
        <li key={detail[1]}>
          <b>{t(...rank)}</b>
          <span>{t(...detail)}</span>
        </li>
      ))}
    </ul>
  );
}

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
            <figure className="campus">
              <div>
                <Pic name="campus-parc-entree" alt={t("Les façades en bois du campus du Parc", "The timber façades of the Campus du Parc")} sizes="(max-width: 1000px) 45vw, 240px" />
                <Pic name="campus-parc-defense" alt={t("Le campus du Parc vu du ciel, devant les tours de La Défense", "The Campus du Parc from above, in front of the La Défense towers")} sizes="(max-width: 1000px) 45vw, 240px" />
                <Pic name="campus-parc-jardins" alt={t("Le campus du Parc et ses toits plantés", "The Campus du Parc and its planted roofs")} sizes="(max-width: 1000px) 45vw, 240px" />
              </div>
              <figcaption>{t("Le campus du Parc, à Paris La Défense : l’entrée, puis deux vues d’architecte", "The Campus du Parc, in Paris La Défense: the entrance, then two architect’s renderings")}</figcaption>
            </figure>
            <div className="lg">
              <Pic name="logo-esilv" alt={t("Logo de l’ESILV", "ESILV logo")} sizes="84px" />
              <div>
                <h3>ESILV</h3>
                <p className="mute">
                  {t(
                    "École d’ingénieurs généraliste. Dans chaque année, les cours les plus liés à la robotique et à l’industrie sont en premier. Les soft skills représentent un quart du programme de la prépa.",
                    "A general engineering school. In each year, the courses closest to robotics and industry come first. Soft skills make up a quarter of the foundation years.",
                  )}
                </p>
              </div>
            </div>
            <Rankings school="esilv" lang={lang} />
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
                  <div className="soft">
                    <h4>Soft skills</h4>
                    <ul>
                      {year.soft.map((item) => (
                        <li key={item[1]}>{t(...item)}</li>
                      ))}
                    </ul>
                  </div>
                  <p className="mute">
                    {t("Aussi au programme : ", "Also covered: ")}
                    {t(...year.rest)}
                  </p>
                </div>
              </details>
            ))}
          </div>
          <div>
            <figure className="campus">
              <div>
                <Pic name="kasetsart-bassin" alt={t("Le grand auditorium de Kasetsart derrière sa fontaine, entre des arbres roses en fleurs", "Kasetsart’s main auditorium behind its fountain, between pink trees in bloom")} sizes="(max-width: 1000px) 45vw, 240px" />
                <Pic name="kasetsart-atrium" alt={t("Un atrium planté de l’université, avec les drapeaux des pays d’Asie du Sud-Est", "A planted atrium at the university, with the flags of South-East Asian countries")} sizes="(max-width: 1000px) 45vw, 240px" />
              </div>
              <figcaption>{t("Le campus de Kasetsart, à Bangkok", "The Kasetsart campus, in Bangkok")}</figcaption>
            </figure>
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
            <Rankings school="kasetsart" lang={lang} />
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
