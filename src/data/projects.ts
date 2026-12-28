import type { Lang } from "@/lib/i18n";

type Kind = "m" | "e" | "l";
export type ProjectCard = {
  slug: string;
  /** Domaines : m mécanique, e électronique et commande, l logiciel */
  kinds: Kind[];
  image?: string;
  tools: string;
  fr: [title: string, pitch: string, role: string];
  en: [title: string, pitch: string, role: string];
};

export const kinds: Array<{ id: Kind | ""; label: Record<Lang, string> }> = [
  { id: "", label: { fr: "Tout", en: "All" } },
  { id: "m", label: { fr: "Mécanique", en: "Mechanical" } },
  { id: "e", label: { fr: "Électronique et commande", en: "Electronics and control" } },
  { id: "l", label: { fr: "Logiciel et IA", en: "Software and AI" } },
];

/** Les projets, dans l’ordre d’affichage. Les deux premiers sont montrés en grand. */
export const projects: ProjectCard[] = [
  {
    slug: "systeme-motorise-projection",
    kinds: ["m", "e"],
    image: "projector-positioning-clean",
    tools: "SolidWorks, impression 3D, Python",
    fr: ["Créalab Augmenté", "Un projecteur motorisé sur rail, piloté au geste et à la voix.", "Chef de projet, équipe de 5"],
    en: ["Créalab Augmenté", "A motorised projector on a rail, driven by gesture and voice.", "Project lead, team of 5"],
  },
  {
    slug: "helicoptere-solidworks",
    kinds: ["m"],
    image: "helicoptere-ensemble",
    tools: "SolidWorks",
    fr: ["Hélicoptère de combat", "Deux places et 18 pièces, inspiré de quatre appareils réels.", "Cockpit, train et assemblage, équipe de 4"],
    en: ["Combat helicopter", "Two seats and 18 parts, inspired by four real aircraft.", "Cockpit, landing gear and assembly, team of 4"],
  },
  {
    slug: "nemesis-drone-autonome",
    kinds: ["e"],
    image: "nemesis-photo",
    tools: "Avionique, vision, ESC",
    fr: ["Nemesis", "Un drone d’interception autonome, avec vision embarquée.", "Chef du pôle avionique"],
    en: ["Nemesis", "An autonomous interception drone with onboard vision.", "Head of avionics"],
  },
  {
    slug: "aileron-actif",
    kinds: ["m", "e"],
    image: "aileron-actif-etats",
    tools: "Simulink, Stateflow",
    fr: ["Aileron actif", "Il se déploie à haute vitesse et aide la voiture à freiner.", "Exigences, commande et vue 3D"],
    en: ["Active rear wing", "It deploys at high speed and helps the car brake.", "Requirements, control and 3D view"],
  },
  {
    slug: "#octopode",
    kinds: ["m"],
    image: "octopode-3d",
    tools: "SolidWorks, impression 3D, CNC",
    fr: ["Robot octopode", "Huit pattes et deux moteurs, reliés seulement par des engrenages.", "Conception et assemblage, en équipe"],
    en: ["Eight-legged robot", "Eight legs and two motors, linked by gears alone.", "Design and assembly, as a team"],
  },
  {
    slug: "robot-dog-davinci-bot",
    kinds: ["m", "e"],
    image: "davinci-bot-motor-assembly",
    tools: "VESC, soudure, Isaac Sim",
    fr: ["DaVinci Bot", "Un chien robot open source pour former les élèves.", "Stage, électronique et prototypage"],
    en: ["DaVinci Bot", "An open-source robot dog used to train students.", "Internship, electronics and prototyping"],
  },
  {
    slug: "drone-naval",
    kinds: ["e"],
    image: "drone-naval-boucle",
    tools: "MATLAB, PID",
    fr: ["Drone naval autonome", "Tenir un cap malgré les vagues et le vent. En cours.", "Modélisation et régulation"],
    en: ["Autonomous naval drone", "Holding a heading in waves and wind. In progress.", "Modelling and control"],
  },
  {
    slug: "chauffage-intelligent",
    kinds: ["e"],
    image: "chauffage-iot-demo",
    tools: "ESP32, Wi-Fi, impression 3D",
    fr: ["Chauffage intelligent", "Une maison miniature et son jumeau numérique.", "Maquette, électronique et interface"],
    en: ["Smart heating", "A miniature house and its digital twin.", "Model, electronics and interface"],
  },
  {
    slug: "smart-screen",
    kinds: ["e", "l"],
    image: "smart-screen-raspberry-stand",
    tools: "Raspberry Pi, WebRTC",
    fr: ["Smart Screen", "Partager son écran vers une télévision en formation.", "Développement et support 3D"],
    en: ["Smart Screen", "Sharing your screen to a TV during training sessions.", "Development and 3D-printed stand"],
  },
  {
    slug: "prediction-silice",
    kinds: ["l"],
    image: "silice-modeles",
    tools: "Python, scikit-learn",
    fr: ["Prédiction de silice", "Savoir dire quand les capteurs d’une usine ne suffisent pas.", "Protocole d’évaluation, équipe de 4"],
    en: ["Silica prediction", "Knowing when a plant’s sensors are not enough.", "Evaluation protocol, team of 4"],
  },
  {
    slug: "assistant-vocal-ia",
    kinds: ["l"],
    tools: "Python, Whisper, Llama 3",
    fr: ["Assistant vocal", "Il écoute, comprend et répond sans internet.", "Développement complet"],
    en: ["Voice assistant", "It listens, understands and answers offline.", "Full development"],
  },
  {
    slug: "generateur-doe",
    kinds: ["l"],
    image: "auto-doe-interface",
    tools: "Python",
    fr: ["Générateur de DOE", "Les dossiers de fin de chantier, produits en PDF.", "Conception de l’outil"],
    en: ["Site report generator", "End-of-construction files, produced as PDFs.", "Design of the tool"],
  },
  {
    slug: "liv-in-paris",
    kinds: ["l"],
    image: "liv-in-paris-reseau",
    tools: "C#, MySQL, Dijkstra",
    fr: ["Liv’in Paris", "Le trajet le plus court pour livrer un repas en métro.", "Base de données, équipe de 3"],
    en: ["Liv’in Paris", "The shortest metro route to deliver a meal.", "Database, team of 3"],
  },
  {
    slug: "jeu-de-role-cpp",
    kinds: ["l"],
    image: "jeu-de-role-combat",
    tools: "C++",
    fr: ["Jeu de rôle", "Vaincre ses adversaires, ou gagner leur clémence.", "Architecture et combats"],
    en: ["Role-playing game", "Defeat your opponents, or win their mercy.", "Architecture and combat"],
  },
  {
    slug: "lampe-connectee-modelisee",
    kinds: ["m"],
    image: "lampe-rendu",
    tools: "SolidWorks, Blender",
    fr: ["Lampe connectée", "Le dessin qui a lancé le Créalab.", "Modélisation et rendu"],
    en: ["Connected lamp", "The drawing that started the Créalab.", "Modelling and rendering"],
  },
];
