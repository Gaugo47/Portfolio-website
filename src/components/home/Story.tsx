import type { ReactNode } from "react";
import { Clip } from "@/components/Clip";
import { Pic } from "@/components/Pic";
import { CrealabScene, HelicopterScene, Inspirations } from "@/components/Scenes";
import { projectPath, translator, type Lang } from "@/lib/i18n";

const HALF = "(max-width: 800px) 100vw, 45vw";
const QUARTER = "(max-width: 800px) 45vw, 22vw";

function Year({ year, title, children, className = "" }: { year: string; title: string; children: ReactNode; className?: string }) {
  return (
    <section className={`ch ${className}`}>
      <div className="y">{year}</div>
      <div className="b">
        <h2>{title}</h2>
        {children}
      </div>
    </section>
  );
}

export function Story({ lang, part }: { lang: Lang; part: "before" | "after" }) {
  return part === "before" ? <Before lang={lang} /> : <After lang={lang} />;
}

function Before({ lang }: { lang: Lang }) {
  const t = translator(lang);
  return (
    <>
      <div className="band" id="parcours">
        <div className="in">
          <Year year="2023" title={t("J’apprends en fabriquant", "I learn by making")}>
            <p>
              {t(
                "Au lycée, à Meaux, je passe le brevet d’initiation aéronautique, avec la mention Très Bien. J’entre ensuite à l’ESILV, à Nantes.",
                "At high school in Meaux, I pass the French introductory aviation certificate with highest honours. I then join ESILV, in Nantes.",
              )}
            </p>
            <p>
              {t(
                "Mon premier vrai projet est un robot octopode entièrement mécanique, construit en équipe : engrenages, impression 3D et usinage. Je comprends alors que j’ai besoin de construire une chose pour la comprendre.",
                "My first real project is a fully mechanical eight-legged robot, built as a team with gears, 3D printing and machining. That is when I realise I need to build a thing to understand it.",
              )}
            </p>
          </Year>
        </div>
      </div>

      <section className="morph" id="octopode" aria-label={t("Le robot octopode, de la photo au modèle 3D", "The eight-legged robot, from photo to 3D model")}>
        <div className="ms">
          <div className="m1 band">
            <div className="in">
              <figure className="post">
                <div className="ph">
                  <Pic name="esilv-avatar" alt="" sizes="40px" />
                  <span>
                    <b>esilv_devinci</b>
                    <br />
                    Nantes
                  </span>
                </div>
                <Pic
                  name="octopode-esilv"
                  className="shot"
                  sizes={HALF}
                  alt={t(
                    "L’équipe en tee-shirt ESILV rouge présente le robot octopode, une boîte rouge et bleue à huit pattes. Gauthier est au milieu.",
                    "The team in red ESILV T-shirts presents the robot, a red and blue box with eight legs. Gauthier is in the middle.",
                  )}
                />
                <div className="ic" aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <path d="M12 20S3.500 15 3.500 9A4.600 4.600 0 0 1 12 6.600 4.600 4.600 0 0 1 20.500 9C20.500 15 12 20 12 20Z" />
                  </svg>
                  <svg viewBox="0 0 24 24">
                    <path d="M20 12a8 8 0 1 0-3.500 6.600L20 20l-1-3.600A8 8 0 0 0 20 12Z" />
                  </svg>
                  <svg viewBox="0 0 24 24">
                    <path d="M21 4 3 10l7.500 3.500L14 21Z M21 4 10.500 13.500" />
                  </svg>
                  <svg viewBox="0 0 24 24">
                    <path d="M6 4h12v16l-6-5-6 5Z" />
                  </svg>
                </div>
              </figure>
              <div className="mt">
                <h3>{t("Repéré par l’école", "Noticed by the school")}</h3>
                <p>
                  {t(
                    "L’ESILV a mis le robot et l’équipe en avant sur son compte Instagram, après la présentation à Nantes.",
                    "ESILV featured the robot and the team on its Instagram account, after the presentation in Nantes.",
                  )}
                </p>
              </div>
            </div>
          </div>
          <div className="mp" aria-hidden="true">
            <Pic name="octopode-esilv" alt="" sizes="(max-width: 800px) 720px, 1200px" />
            <svg className="moi" viewBox="0 0 1200 1408">
              <path d="M842 92C760 70 692 110 676 216M647 183l28 35 32-30" />
              <text x="860" y="113">
                {t("Moi", "Me")}
              </text>
            </svg>
          </div>
          <div className="m3" id="octo" />
          <div className="m2 band">
            <div className="in">
              <div className="mt">
                <h3>{t("Et sous la coque ?", "And under the shell?")}</h3>
                <p>
                  {t(
                    "Deux moteurs, huit pattes, et uniquement des engrenages. Les moteurs sont placés tête-bêche et tournent en sens opposés : les huit pattes vont ainsi à la même vitesse et poussent du même côté.",
                    "Two motors, eight legs, and nothing but gears. The motors sit head to tail and turn in opposite directions, so all eight legs move at the same speed and push the same way.",
                  )}
                </p>
                <div className="seg" role="group" aria-label={t("Vue du robot", "Robot view")}>
                  <button type="button" data-o="all" aria-pressed="true">
                    {t("Tout le robot", "Whole robot")}
                  </button>
                  <button type="button" data-o="one" aria-pressed="false">
                    {t("Suivre un moteur", "Follow one motor")}
                  </button>
                  <button type="button" id="octo-run" data-stop={t("Mettre en pause", "Pause")} data-go={t("Remettre en marche", "Resume")}>
                    {t("Mettre en pause", "Pause")}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="band">
        <div className="in">
          <section className="reel">
            <Clip name="octopode-marche" auto label={t("Le robot octopode marche sur une table", "The eight-legged robot walking on a table")} />
            <div>
              <h3>{t("Et il marche pour de vrai", "And it really walks")}</h3>
              <p>
                {t(
                  "Voici le robot sans sa coque. Les engrenages sont placés comme dans le modèle 3D, et chaque patte coulisse sur son guide pour avancer.",
                  "Here is the robot without its shell. The gears sit exactly as in the 3D model, and each leg slides along its guide to move forward.",
                )}
              </p>
            </div>
          </section>

          <Year className="line short" year="2024" title={t("Une lampe imaginée devient une machine", "An imagined lamp becomes a machine")}>
            <p>
              {t(
                "Voici le projet qui me ressemble le plus : le Créalab Augmenté. Il est parti d’une image, et il a fini accroché à un rail.",
                "This is the project most like me: Créalab Augmenté. It started as a picture and ended up hanging from a rail.",
              )}
            </p>
            <div className="backed">
              <Pic name="ift-logo" alt={t("Logo de l’IFT", "IFT logo")} sizes="72px" />
              <p>
                <b>{t("Soutenu par l’IFT", "Supported by the IFT")}</b>
                Institute for Future Technologies
              </p>
            </div>
          </Year>

          <section className="pin photos">
            <div className="stage">
              <div className="fr">
                <div className="on">
                  <Pic name="lampe-dessin" alt={t("Dessin au trait de la lampe et de son bureau", "Line drawing of the lamp and its desk")} sizes="(max-width: 800px) 100vw, 75vw" />
                </div>
                <div>
                  <span className="on" data-view="lampe-rendu">
                    <Pic
                      name="lampe-rendu"
                      alt={t("Rendu Blender : la lampe projette une image sur le tapis de découpe d’un bureau", "Blender render: the lamp projects an image onto a cutting mat")}
                      sizes="(max-width: 800px) 100vw, 75vw"
                    />
                  </span>
                  <span data-view="lampe-nuit">
                    <Pic name="lampe-nuit" alt={t("La lampe allumée, de nuit", "The lamp switched on at night")} sizes="(max-width: 800px) 100vw, 75vw" />
                  </span>
                  <span data-view="lampe-dessus">
                    <Pic name="lampe-dessus" alt={t("Le bureau et la lampe vus du dessus", "The desk and the lamp from above")} sizes="(max-width: 800px) 100vw, 75vw" />
                  </span>
                </div>
                <Clip name="lampe-animation" label={t("Animation Blender autour du bureau", "Blender animation moving around the desk")} />
                <Clip name="crealab-v1-rail-demo" poster="crealab-v1-rail-demo-poster" label={t("La version 1 se déplace sur son rail", "Version 1 moving along its rail")} />
                <div>
                  <Pic name="crealab-v2-installed-side" alt={t("Version 2 installée sur son rail, avec le projecteur", "Version 2 mounted on its rail with the projector")} sizes="(max-width: 800px) 100vw, 75vw" />
                </div>
              </div>
            </div>
            <div>
              <div className="step">
                <h3>{t("L’idée : une lampe qui projette", "The idea: a lamp that projects")}</h3>
                <p>
                  {t(
                    "Et si une lampe de bureau pouvait afficher une interface, juste là où on travaille ? Je n’ai pas encore les compétences pour la fabriquer, alors je la modélise sous SolidWorks, pièce par pièce.",
                    "What if a desk lamp could display an interface right where you work? I do not have the skills to build it yet, so I model it in SolidWorks, part by part.",
                  )}
                </p>
              </div>
              <div className="step">
                <h3>{t("Dans Blender, elle s’allume", "In Blender, it lights up")}</h3>
                <p>
                  {t(
                    "Je place la lampe sur un bureau, je règle les matières et la lumière. Pour la première fois, je vois à quoi elle pourrait servir.",
                    "I put the lamp on a desk and work on materials and light. For the first time, I can see what it could be used for.",
                  )}
                </p>
                <div className="vues" role="group" aria-label={t("Autres vues de la lampe", "Other views of the lamp")}>
                  {(
                    [
                      ["lampe-rendu", t("Vue de côté", "Side view")],
                      ["lampe-nuit", t("Vue de nuit", "Night view")],
                      ["lampe-dessus", t("Vue du dessus", "Top view")],
                    ] as const
                  ).map(([name, label], index) => (
                    <button key={name} type="button" data-i={name} aria-pressed={index === 0}>
                      <Pic name={name} alt={label} sizes="130px" />
                    </button>
                  ))}
                </div>
              </div>
              <div className="step">
                <h3>{t("L’image convainc", "The picture convinces")}</h3>
                <p>
                  {t(
                    "J’anime la scène pour tourner autour du bureau. L’idée est assez concrète pour la présenter à l’école et obtenir le soutien de l’IFT.",
                    "I animate the scene to move around the desk. The idea is now concrete enough to present to the school and win the support of the IFT.",
                  )}
                </p>
              </div>
              <div className="step">
                <h3>{t("La version 1 : ça bouge", "Version 1: it moves")}</h3>
                <p>
                  {t(
                    "La lampe devient un projecteur sur rail. Je réunis une équipe de cinq personnes et nous construisons un premier bras motorisé.",
                    "The lamp becomes a projector on a rail. I gather a team of five and we build a first motorised arm.",
                  )}
                </p>
                <ul>
                  <li>{t("Il pèse 10 kg", "It weighs 10 kg")}</li>
                  <li>{t("Il est mal équilibré", "It is badly balanced")}</li>
                  <li>{t("Ses câbles sont exposés", "Its cables are exposed")}</li>
                </ul>
              </div>
              <div className="step">
                <h3>{t("La version 2 : ça tient", "Version 2: it holds")}</h3>
                <p>
                  {t(
                    "Nous repartons des défauts de la première. La structure devient compacte, le poids se rapproche du rail et les moteurs gagnent de vrais réducteurs.",
                    "We start again from the flaws of the first one. The structure becomes compact, the weight moves closer to the rail and the motors get proper gearboxes.",
                  )}
                </p>
                <ul>
                  <li>{t("52 % de masse en moins", "52% less mass")}</li>
                  <li>{t("Un coût de structure divisé par 6", "Structure cost divided by 6")}</li>
                </ul>
              </div>
            </div>
          </section>

          <section className="wide">
            <h3>{t("Essayez la version 2", "Try version 2")}</h3>
            <CrealabScene lang={lang} />
            <div className="reel tight">
              <Pic
                name="crealab-differentiel"
                alt={t("Trois engrenages coniques imprimés en 3D, entraînés par deux courroies", "Three 3D-printed bevel gears driven by two belts")}
              />
              <div>
                <h3>{t("Deux moteurs, deux mouvements", "Two motors, two movements")}</h3>
                <p>
                  {t(
                    "Trois engrenages coniques, imprimés en 3D, orientent le projecteur. Quand les deux moteurs tournent dans le même sens, il s’incline. Quand ils tournent en sens opposés, il pivote.",
                    "Three 3D-printed bevel gears aim the projector. When both motors turn the same way, it tilts. When they turn in opposite directions, it pans.",
                  )}
                </p>
              </div>
            </div>
            <div className="tri">
              <figure>
                <Clip name="crealab-essai" auto />
                <figcaption>{t("Les premiers essais de la platine", "First tests of the mount")}</figcaption>
              </figure>
              <figure>
                <Clip name="crealab-axes" auto />
                <figcaption>{t("Le bras complet en mouvement", "The full arm in motion")}</figcaption>
              </figure>
              <figure>
                <Pic name="crealab-v2-complet" alt={t("Le projecteur fixé au bras motorisé, vu du dessus", "The projector fixed to the motorised arm, from above")} sizes={QUARTER} />
                <figcaption>{t("Le projecteur est installé", "The projector is installed")}</figcaption>
              </figure>
              <figure>
                <Clip name="crealab-projecteur" auto />
                <figcaption>{t("Et il s’oriente avec le bras", "And it moves with the arm")}</figcaption>
              </figure>
            </div>
            <div className="two">
              <div>
                <Pic name="crealab-positioning" alt={t("Interface web de positionnement du projecteur", "Web interface used to position the projector")} sizes={HALF} />
                <h3>{t("Une interface pour le piloter", "An interface to drive it")}</h3>
                <p>{t("On règle chaque axe depuis une page web, ou au geste et à la voix.", "Each axis is set from a web page, or by gesture and voice.")}</p>
              </div>
              <div>
                <Pic name="crealab-ai-video" alt={t("L’assistant affiche un tutoriel vidéo adapté", "The assistant shows a matching video tutorial")} sizes={HALF} />
                <h3>{t("Un assistant qui répond sur place", "An assistant that answers on site")}</h3>
                <p>
                  {t(
                    "Il comprend la question et affiche le bon tutoriel, avec un modèle d’IA local.",
                    "It understands the question and shows the right tutorial, using a local AI model.",
                  )}
                </p>
              </div>
            </div>
            <p>
              <a href={projectPath("systeme-motorise-projection", lang)}>{t("Voir tout le projet Créalab Augmenté", "See the whole Créalab Augmenté project")}</a>
            </p>
          </section>

          <Year className="line" year="2025" title={t("Un hélicoptère dessiné à quatre", "A helicopter designed by four")}>
            <p>
              {t(
                "Pour un projet de cours, nous imaginons un hélicoptère rapide sur SolidWorks. Nous nous inspirons de quatre appareils : le Racer et le Tigre d’Airbus, le S-97 Raider et le Raider X de Sikorsky.",
                "For a course project, we design a fast helicopter in SolidWorks. Four aircraft inspire us: the Racer and the Tiger from Airbus, the S-97 Raider and the Raider X from Sikorsky.",
              )}
            </p>
            <Inspirations lang={lang} />
            <HelicopterScene lang={lang} />
            <p>
              {t(
                "La nôtre a deux hélices, une au bout de chaque aile, et deux places l’une derrière l’autre. J’ai dessiné le cockpit et le train d’atterrissage, puis réuni les 18 pièces de l’équipe.",
                "Ours has two propellers, one at the end of each wing, and two seats one behind the other. I designed the cockpit and the landing gear, then assembled the team’s 18 parts.",
              )}
            </p>

            <h2 className="next">{t("Un stage au milieu des robots", "An internship among robots")}</h2>
            <div className="row">
              <Pic name="davinci-bot-motor-assembly" alt={t("Moteur et patte imprimée en 3D du chien robot", "Motor and 3D-printed leg of the robot dog")} sizes={HALF} />
              <div>
                <h3>{t("DaVinci Bot, un chien robot", "DaVinci Bot, a robot dog")}</h3>
                <p>
                  {t(
                    "Je travaille sur un quadrupède open source : soudure, assemblage d’une patte et choix des contrôleurs moteurs. Ce choix économise 1 800 € sur le robot complet.",
                    "I work on an open-source quadruped: soldering, assembling a leg and choosing the motor controllers. That choice saves €1,800 on the full robot.",
                  )}
                </p>
                <a href={projectPath("robot-dog-davinci-bot", lang)}>{t("Voir le projet DaVinci Bot", "See DaVinci Bot")}</a>
              </div>
            </div>
            <div className="row">
              <Pic name="smart-screen-raspberry-stand" alt={t("Raspberry Pi dans son support imprimé en 3D", "Raspberry Pi in its 3D-printed stand")} sizes={HALF} />
              <div>
                <h3>Smart Screen</h3>
                <p>
                  {t(
                    "Pour les formations de l’association, je crée un partage d’écran sans fil sur Raspberry Pi, avec son support imprimé en 3D.",
                    "For the association’s training sessions, I build wireless screen sharing on a Raspberry Pi, with its 3D-printed stand.",
                  )}
                </p>
                <a href={projectPath("smart-screen", lang)}>{t("Voir le projet Smart Screen", "See Smart Screen")}</a>
              </div>
            </div>

            <h2 className="next">{t("Je vais voir ce qui arrive ensuite", "I go and see what comes next")}</h2>
            <div className="viva">
              <figure>
                <Pic
                  name="nvidia-gtc"
                  alt={t("Jensen Huang seul sur scène devant un écran géant et une salle pleine", "Jensen Huang alone on stage in front of a giant screen and a full house")}
                  sizes="(max-width: 800px) 100vw, 55vw"
                />
                <figcaption>{t("Jensen Huang, patron de Nvidia, vu de ma place", "Jensen Huang, CEO of Nvidia, seen from my seat")}</figcaption>
              </figure>
              <figure>
                <Pic name="vivatech" alt={t("Gauthier montre son badge étudiant VivaTech", "Gauthier showing his VivaTech student badge")} sizes={QUARTER} />
                <figcaption>{t("À VivaTech, à Paris", "At VivaTech, in Paris")}</figcaption>
              </figure>
            </div>
            <p>
              {t(
                "En juin 2025, je vais à VivaTech et j’assiste à la conférence GTC de Nvidia, présentée par Jensen Huang. Il y parle d’IA, de robots et de jumeaux numériques : des usines recréées en 3D, que l’on teste avant de toucher aux vraies.",
                "In June 2025, I go to VivaTech and attend Nvidia’s GTC conference, presented by Jensen Huang. He talks about AI, robots and digital twins: factories recreated in 3D, tested before anyone touches the real ones.",
              )}
            </p>
            <p>
              {t(
                "Robotique, jumeaux numériques, IA : ce sont les sujets qui me passionnent le plus. J’y vais pour voir les dernières technologies de près et rester à jour.",
                "Robotics, digital twins, AI: these are the subjects I am most passionate about. I go to see the latest technologies up close and stay up to date.",
              )}
            </p>
          </Year>
        </div>
      </div>
    </>
  );
}

function After({ lang }: { lang: Lang }) {
  const t = translator(lang);
  return (
    <>
      <div className="band">
        <div className="in">
          <Year year="2026" title={t("Un outil pour Pian Entreprise", "A tool for Pian Entreprise")}>
            <div className="row">
              <Pic name="auto-doe-interface" alt={t("Interface du générateur de dossiers", "Interface of the report generator")} sizes={HALF} />
              <div>
                <h3>{t("Les dossiers de chantier, en PDF", "Construction files, as PDFs")}</h3>
                <p>
                  {t(
                    "En bureau d’étude, je vois une tâche répétitive : les dossiers de fin de chantier. J’en fais un logiciel interne qui les produit en PDF.",
                    "In the design office, I notice a repetitive task: the files handed over at the end of a construction site. I turn it into an internal tool that produces them as PDFs.",
                  )}
                </p>
                <a href={projectPath("generateur-doe", lang)}>{t("Voir le générateur", "See the generator")}</a>
              </div>
            </div>

            <h2 className="next" id="archange">{t("Je crée Archange, mon studio", "I create Archange, my studio")}</h2>
            <p>
              {t(
                "Archange est l’entreprise avec laquelle je produis mes propres applications. Elle me sert aussi à créer et à entretenir des sites internet pour des clients.",
                "Archange is the company I use to produce my own apps. It also lets me build and maintain websites for clients.",
              )}
            </p>
            <div className="near">
              <div>
                <h3>{t("Nearly, la première application", "Nearly, the first app")}</h3>
                <p>
                  {t(
                    "Elle garde le lien entre couples, amis et familles éloignés. Je m’occupe du produit, du développement et du lancement.",
                    "It keeps couples, friends and families close when they live far apart. I handle product, development and launch.",
                  )}
                </p>
                <p>{t("Disponible sur Android, bientôt sur iPhone.", "Available on Android, coming soon to iPhone.")}</p>
                <p>
                  <a href="https://hellonearly.com">{t("Voir hellonearly.com", "Visit hellonearly.com")}</a>
                </p>
              </div>
              <Pic name="nearly-logo" alt={t("Logo de l’application Nearly : deux formes blanches qui dessinent un cœur entre elles", "Nearly app logo: two white shapes forming a heart between them")} sizes="280px" />
            </div>
            <div className="row">
              <Pic name="pitch" alt={t("Gauthier, debout près d’un écran, présente devant une salle de cours remplie", "Gauthier, standing by a screen, presenting to a full classroom")} sizes={HALF} />
              <div>
                <h3>{t("Construire, puis convaincre", "Build, then convince")}</h3>
                <p>
                  {t(
                    "J’ai l’habitude de présenter mes projets : le Créalab pour obtenir le soutien de l’IFT, Nearly dans mon parcours Start-Up. Archange m’apprend aussi à échanger avec des clients.",
                    "I am used to presenting my projects: the Créalab to win the support of the IFT, Nearly in my start-up track. Archange also teaches me to talk with clients.",
                  )}
                </p>
                <a href="https://www.linkedin.com/posts/antoinepradoura_entrepreneuriat-learningbydoing-dvhe-ugcPost-7512433116972781569-qjom/">
                  {t("Voir la publication sur LinkedIn", "See the LinkedIn post")}
                </a>
              </div>
            </div>
          </Year>
        </div>
      </div>

      <div className="dark band">
        <div className="in">
          <Year year={t("Aujourd’hui", "Today")} title={t("Je dirige l’avionique d’un drone autonome", "I lead the avionics of an autonomous drone")}>
            <Pic
              name="nemesis-photo"
              className="strip"
              alt={t("Le drone Nemesis dans sa mallette, câbles apparents", "The Nemesis drone in its case, wiring visible")}
              sizes="(max-width: 800px) 180vw, 75vw"
            />
            <p>
              {t(
                "Je mène le pôle avionique de Nemesis, un drone d’interception conçu par l’association Proteus DeVinci. Nous choisissons et relions la caméra, le calcul embarqué, le contrôleur de vol et les moteurs.",
                "I lead the avionics team of Nemesis, an interception drone designed by the Proteus DeVinci student association. We choose and connect the camera, the onboard computer, the flight controller and the motors.",
              )}
            </p>
            <p className="mute">
              {t("Les composants sont commandés. Prochaine étape : les essais au banc.", "The components are ordered. Next step: bench tests.")}
            </p>
            <p>
              <a href={projectPath("nemesis-drone-autonome", lang)}>{t("Voir le projet Nemesis", "See Nemesis")}</a>
            </p>
          </Year>
        </div>
      </div>
    </>
  );
}
