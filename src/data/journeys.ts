import type { Language } from "@/components/NavBar";

export type JourneyPoint = {
  city: string;
  lat: number;
  lng: number;
};

export type Journey = {
  year: string;
  from: JourneyPoint;
  to: JourneyPoint;
  logo?: {
    src: string;
    alt: string;
  };
  title: Record<Language, string>;
  description: Record<Language, string>;
  courses?: {
    intro: Record<Language, string>;
    items: string[];
  };
};

export const journeys: Journey[] = [
  {
    year: "2023",
    from: {
      city: "Meaux",
      lat: 48.9602,
      lng: 2.8885,
    },
    to: {
      city: "Nantes",
      lat: 47.2184,
      lng: -1.5536,
    },
    logo: {
      src: "/logos/esilv.png",
      alt: "Logo ESILV",
    },
    title: {
      fr: "Études d’ingénieur à l’ESILV Nantes",
      en: "Engineering studies at ESILV Nantes",
    },
    description: {
      fr: "Début de mon parcours en ingénierie, prototypage et robotique.",
      en: "The start of my engineering, prototyping, and robotics path.",
    },
  },
  {
    year: "2025",
    from: {
      city: "Nantes",
      lat: 47.2184,
      lng: -1.5536,
    },
    to: {
      city: "Bangkok",
      lat: 13.7563,
      lng: 100.5018,
    },
    logo: {
      src: "/logos/kasetsart-university.png",
      alt: "Logo Kasetsart University",
    },
    title: {
      fr: "Semestre international à Kasetsart University",
      en: "International semester at Kasetsart University",
    },
    description: {
      fr: "Mobilité académique en Thaïlande avec des cours suivis entièrement en anglais.",
      en: "Academic mobility in Thailand with courses completed entirely in English.",
    },
    courses: {
      intro: {
        fr: "Cours suivis :",
        en: "Courses completed:",
      },
      items: [
        "Applied Probability and Statistics",
        "Machine vision in Robotics",
        "Industrial Automation and Control",
        "Introduction to Finite Element Method",
      ],
    },
  },
  {
    year: "2026",
    from: {
      city: "Bangkok",
      lat: 13.7563,
      lng: 100.5018,
    },
    to: {
      city: "Paris",
      lat: 48.8566,
      lng: 2.3522,
    },
    title: {
      fr: "Retour à Paris avec une vision plus internationale",
      en: "Return to Paris with a broader international perspective",
    },
    description: {
      fr: "Retour en France pour poursuivre mon parcours d’ingénieur avec l’expérience acquise en Asie.",
      en: "Back in France to continue my engineering path with the perspective gained in Asia.",
    },
  },
];
