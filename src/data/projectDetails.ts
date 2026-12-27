export type ProjectDetail = {
  slug: string;
  rig3d?: {
    src: string;
    poster: string;
    alt: string;
    title: string;
    description: string;
  };
  model3d?: {
    inspirations: {
      id: "racer" | "tigre";
      name: string;
      maker: string;
      idea: string;
      image: string;
      alt: string;
      credit: string;
      creditUrl: string;
    }[];
    src: string;
    poster: string;
    alt: string;
    title: string;
    description: string;
  };
  title: string;
  label: string;
  summary: string;
  heroImage?: string;
  heroVariant?: "macbook-scroll";
  imageAlt?: string;
  support?: {
    logo: string;
    logoAlt: string;
    eyebrow: string;
    title: string;
    body: string;
  };
  role: string;
  stack: string[];
  sections: Array<{
    title: string;
    body: string;
  }>;
  learnings: string[];
  versionOne?: {
    label: string;
    title: string;
    body: string;
    media: Array<{
      type?: "image" | "video";
      fit?: "cover" | "contain";
      src: string;
      poster?: string;
      alt: string;
      caption: string;
      description: string;
    }>;
  };
  gallery?: Array<{
    type?: "image" | "video";
    fit?: "cover" | "contain";
    src: string;
    poster?: string;
    alt: string;
    caption: string;
    description: string;
  }>;
  video?: {
    src: string;
    poster?: string;
    caption: string;
    description: string;
  };
  engineeringMetrics?: {
    label: string;
    title: string;
    media?: Array<{
      src: string;
      alt: string;
      caption: string;
      description: string;
    }>;
    weight: {
      label: string;
      beforeLabel: string;
      afterLabel: string;
      beforeValue: string;
      afterValue: string;
      beforeKg: number;
      afterKg: number;
      reductionLabel: string;
    };
    centerOfGravity: {
      label: string;
      value: string;
      detail: string;
    };
    cost: {
      label: string;
      value: string;
      detail: string;
    };
    drivetrain: {
      label: string;
      items: Array<{
        motor: string;
        previousRatio: string;
        ratio: string;
        previousValue: number;
        value: number;
        detail: string;
      }>;
    };
  };
  costReduction?: {
    title: string;
    note: string;
    quantityLabel: string;
    baseline: {
      label: string;
      unitCost: number;
      totalCost: number;
    };
    optimized: {
      label: string;
      unitCost: number;
      totalCost: number;
    };
    saving: {
      label: string;
      value: number;
      detail: string;
    };
  };
};

export const projectDetails: ProjectDetail[] = [
  {
    slug: "systeme-motorise-projection",
    title: "Créalab Augmenté - système motorisé de projection",
    label: "Prototype mécatronique & interface IA",
    summary:
      "Projet d’ingénierie né d’une idée que je portais depuis longtemps : passer d’un concept mis en scène en 3D avec la lampe Blender à un vrai système motorisé de projection, soutenu par l’IFT.",
    heroImage: "/projects/projector-positioning-clean.webp",
    imageAlt: "Prototype de système motorisé de positionnement pour projecteur",
    rig3d: {
      src: "/projects/crealab.glb",
      poster: "/projects/crealab-3d.webp",
      alt: "Modèle 3D interactif du système motorisé, avec ses quatre axes",
      title: "Pilote les quatre axes",
      description:
        "C’est la version 2, tirée de notre assemblage SolidWorks. Les curseurs reprennent ceux de l’interface de positionnement du projet.",
    },
    support: {
      logo: "/projects/ift-logo.png",
      logoAlt: "Logo de l’Institute for Future Technologies de De Vinci Higher Education",
      eyebrow: "Soutien institutionnel",
      title: "Projet soutenu par l’IFT",
      body:
        "Le soutien de l’Institute for Future Technologies s’est fait par le biais de Marc Teyssier, directeur adjoint de l’institut.",
    },
    role:
      "Chef de projet : formalisation de l’idée, constitution et organisation d’une équipe de 5 personnes au total, conception mécanique, réflexion système, prototypage, intégration d’une interface web et expérimentation d’un assistant IA local dans un projet soutenu par l’IFT.",
    stack: ["SolidWorks", "Impression 3D", "Moteurs pas-à-pas", "Python", "Docker", "Ollama", "Whisper", "HTML/CSS/JS"],
    versionOne: {
      label: "Version 1",
      title: "Première version sur rail",
      body:
        "La première version du projet Créalab Augmenté reposait déjà sur un déplacement sur rail et un ensemble motorisé capable d’orienter le projecteur. Cette V1 m’a servi de base concrète pour observer les limites mécaniques du système : masse importante, encombrement, câblage exposé, équilibre du bras et intégration encore difficile dans l’espace. Elle a ensuite guidé la conception d’une version plus légère, mieux équilibrée et plus simple à maintenir.",
      media: [
        {
          src: "/projects/crealab-v1-rail-prototype.webp",
          alt: "Version 1 du système Créalab Augmenté montée sur rail",
          caption: "V1 sur rail",
          description:
            "Première version du système motorisé de projection, utile pour identifier les limites de masse, d’équilibre, de câblage et d’intégration avant la V2.",
        },
        {
          type: "video",
          src: "/projects/crealab-v1-motion-test.mp4",
          poster: "/projects/crealab-v1-motion-test-poster.webp",
          alt: "Vidéo de test de mouvement de la version 1 du système Créalab Augmenté",
          caption: "Test de mouvement",
          description:
            "Séquence de test montrant le comportement du prototype V1 avant l’optimisation mécanique.",
        },
        {
          type: "video",
          src: "/projects/crealab-v1-rail-demo.mp4",
          poster: "/projects/crealab-v1-rail-demo-poster.webp",
          alt: "Vidéo de démonstration de la version 1 du système Créalab Augmenté sur rail",
          caption: "Démonstration sur rail",
          description:
            "Démonstration de la première version sur son rail, utilisée pour observer les limites d’intégration et préparer la V2.",
        },
      ],
    },
    sections: [
      {
        title: "Origine du projet",
        body:
          "J’avais cette idée de système de projection motorisé depuis longtemps. Dans un premier temps, je l’ai mise sous une forme plus visuelle avec mon projet Blender autour de la lampe, afin d’explorer l’ambiance, l’objet et l’usage. Je voulais ensuite améliorer mes connaissances en mécanique, prototypage et intégration pour pouvoir réaliser ce concept en vrai. Ce passage du rendu 3D au prototype physique s’est concrétisé grâce à ce projet, soutenu par l’IFT (Institute for Future Technologies) par le biais de Marc Teyssier, directeur adjoint.",
      },
      {
        title: "Version 1",
        body:
          "La première version du projet Créalab Augmenté reposait déjà sur un déplacement sur rail et un ensemble motorisé capable d’orienter le projecteur. Cette V1 m’a servi de base concrète pour observer les limites mécaniques du système : masse importante, encombrement, câblage exposé, équilibre du bras et intégration encore difficile dans l’espace. Elle a ensuite guidé la conception d’une version plus légère, mieux équilibrée et plus simple à maintenir.",
      },
      {
        title: "Pilotage d’équipe",
        body:
          "J’ai également été chef du projet. J’ai donc dû constituer une équipe de 5 personnes au total, moi compris, puis organiser le travail pour répartir les sujets entre conception mécanique, prototypage, interface, intégration et validation du système.",
      },
      {
        title: "Problème",
        body:
          "Le besoin initial était d’orienter et déplacer un projecteur dans l’espace avec plus de précision, tout en rendant le système compréhensible et utilisable dans un contexte FabLab.",
      },
      {
        title: "Solution proposée",
        body:
          "Le projet combine une structure mécanique motorisée, des axes de rotation et de translation, ainsi qu’une couche logicielle permettant de contrôler le positionnement et d’assister l’utilisateur.",
      },
      {
        title: "Ce que j’ai construit",
        body:
          "J’ai travaillé sur la logique de prototype : architecture mécanique, assemblage, choix de transmission, réflexion sur l’équilibre du système, puis valorisation de l’usage à travers une interface plus lisible.",
      },
      {
        title: "Couche interface",
        body:
          "L’interface Créalab centralise l’accueil, le contrôle de position, la visualisation de patrons, les tutoriels et une brique d’assistance IA capable de proposer une ressource pertinente.",
      },
    ],
    learnings: [
      "Faire évoluer une idée personnelle depuis une mise en scène 3D jusqu’à un prototype physique.",
      "Analyser une première version réelle pour identifier les limites mécaniques avant de concevoir une V2 plus légère.",
      "Constituer et organiser une équipe de 5 personnes autour d’un objectif technique commun.",
      "Penser un prototype comme un système complet, pas seulement comme une pièce mécanique.",
      "Relier contraintes physiques, contrôle moteur et expérience utilisateur.",
      "Présenter un projet technique de manière lisible avec des captures concrètes.",
      "Itérer sur masse, équilibre, coût et maintenabilité.",
    ],
    engineeringMetrics: {
      label: "Optimisation mécanique",
      title: "Version 2 : moins de masse, meilleur équilibre.",
      media: [
        {
          src: "/projects/crealab-v2-installed-side.webp",
          alt: "Version 2 du système Créalab Augmenté installée sur le rail avec le projecteur monté",
          caption: "V2 installée sur rail",
          description:
            "Prototype physique de la version 2 : structure plus compacte, projecteur monté et ensemble motorisé rapproché du rail.",
        },
        {
          src: "/projects/crealab-v2-solidworks-side.webp",
          alt: "Vue de profil SolidWorks de la version 2 du système Créalab Augmenté",
          caption: "Vue CAO de profil",
          description:
            "Modèle SolidWorks utilisé pour vérifier l’encombrement, le positionnement du bras et l’angle de projection.",
        },
        {
          src: "/projects/crealab-v2-solidworks-front.webp",
          alt: "Vue de face SolidWorks de la version 2 du système Créalab Augmenté",
          caption: "Vue CAO de face",
          description:
            "Vue de face de la transmission et des supports, pensée pour améliorer l’équilibre et la maintenance du système.",
        },
        {
          src: "/projects/crealab-v2-solidworks-assembly.webp",
          alt: "Vue d’ensemble SolidWorks de la version 2 du système Créalab Augmenté sur rail",
          caption: "Vue CAO d’ensemble",
          description:
            "Vue globale de l’assemblage V2 sur rail, utile pour visualiser la liaison entre le chariot, les bras, la platine projecteur et les axes motorisés.",
        },
        {
          src: "/projects/crealab-v2-installed-front.webp",
          alt: "Version 2 du système Créalab Augmenté avec projecteur monté vue de face",
          caption: "Prototype V2 finalisé",
          description:
            "Assemblage réel de la version 2, avec le projecteur fixé sur la structure motorisée et les axes de rotation intégrés.",
        },
      ],
      weight: {
        label: "Poids structure",
        beforeLabel: "Version 1",
        afterLabel: "Version 2",
        beforeValue: "10 kg",
        afterValue: "≈ 4,8 kg",
        beforeKg: 10,
        afterKg: 4.8,
        reductionLabel: "-52% masse",
      },
      centerOfGravity: {
        label: "Centre de gravité",
        value: "≈ 4 cm",
        detail: "Rapproché de la structure du rail pour limiter le porte-à-faux du projecteur.",
      },
      cost: {
        label: "Coût structure",
        value: "÷6",
        detail: "Prix de la structure divisé par 6, hors moteur, électronique et rail.",
      },
      drivetrain: {
        label: "Transmission moteurs",
        items: [
          {
            motor: "2x NEMA 17",
            previousRatio: "1:1",
            ratio: "4:1",
            previousValue: 1,
            value: 4,
            detail: "Poulies de 20 et 80 dents : 4 tours moteur pour 1 tour, sur les deux rotations de la platine.",
          },
          {
            motor: "NEMA 23",
            previousRatio: "1:1",
            ratio: "12:1",
            previousValue: 1,
            value: 12,
            detail: "Réducteur cycloïdal : 12 tours moteur pour 1 tour en sortie, sur la rotation principale.",
          },
        ],
      },
    },
    gallery: [
      {
        src: "/projects/crealab-v1-rail-prototype.webp",
        alt: "Version 1 du système Créalab Augmenté montée sur rail",
        caption: "Version 1 sur rail",
        description:
          "Première version du système motorisé de projection, utile pour identifier les limites de masse, d’équilibre, de câblage et d’intégration avant la V2.",
      },
      {
        type: "video",
        src: "/projects/crealab-v1-motion-test.mp4",
        poster: "/projects/crealab-v1-motion-test-poster.webp",
        alt: "Vidéo de test de mouvement de la version 1 du système Créalab Augmenté",
        caption: "V1 - test de mouvement",
        description:
          "Courte séquence de test montrant le comportement du prototype V1 avant l’optimisation mécanique.",
      },
      {
        type: "video",
        src: "/projects/crealab-v1-rail-demo.mp4",
        poster: "/projects/crealab-v1-rail-demo-poster.webp",
        alt: "Vidéo de démonstration de la version 1 du système Créalab Augmenté sur rail",
        caption: "V1 - démonstration sur rail",
        description:
          "Démonstration de la première version sur son rail, utilisée pour observer les limites d’intégration et préparer la V2.",
      },
      {
        fit: "contain",
        src: "/projects/crealab-home.webp",
        alt: "Écran d’accueil de l’interface Créalab Augmenté",
        caption: "Accueil modulaire",
        description:
          "Navigation par fonctions : positionnement, extinction, information, patrons, questions et tutoriels.",
      },
      {
        fit: "contain",
        src: "/projects/crealab-positioning.webp",
        alt: "Interface de positionnement du projecteur motorisé Créalab",
        caption: "Contrôle de position",
        description:
          "Sliders et vues de contrôle pour piloter les axes du projecteur sur son rail.",
      },
      {
        fit: "contain",
        src: "/projects/crealab-pattern.webp",
        alt: "Visionneuse 3D de patrons STL dans l’interface Créalab",
        caption: "Patrons & visualisation STL",
        description:
          "Bibliothèque, import et visualisation 3D pour préparer des fichiers liés au FabLab.",
      },
      {
        fit: "contain",
        src: "/projects/crealab-tutorials.webp",
        alt: "Page tutoriels avec vidéo intégrée dans l’interface Créalab",
        caption: "Tutoriels machine",
        description:
          "Sélection de tutoriels et lecture vidéo intégrée pour accompagner les usages atelier.",
      },
      {
        fit: "contain",
        src: "/projects/crealab-ai-video.webp",
        alt: "Réponse IA Créalab affichant une vidéo YouTube pertinente",
        caption: "Tool calling IA",
        description:
          "L’assistant comprend la demande, choisit un tutoriel adapté et insère la vidéo dans la réponse.",
      },
    ],
  },
  {
    slug: "robot-dog-davinci-bot",
    title: "Robot Dog / DaVinci Bot",
    label: "Stage robotique, électronique & prototypage",
    summary:
      "Stage au sein de l’association DaVinci Bot autour d’un chien robot open source, pensé comme vitrine technologique et plateforme de formation pour les élèves de l’ESILV.",
    heroImage: "/projects/davinci-bot-motor-assembly.webp",
    imageAlt: "Assemblage moteur et structure imprimée en 3D pour le robot quadrupède DaVinci Bot",
    role:
      "État de l’art, réduction des coûts, étude des ESC, soudure de connecteurs, assemblage d’une patte, premiers tests et recherche sur Isaac Sim / Isaac Lab.",
    stack: ["VESC MINI 6.7", "ESC", "Moteurs DC", "Soudure", "Impression 3D", "SolidWorks", "Isaac Sim", "Isaac Lab"],
    sections: [
      {
        title: "Objectif du projet",
        body:
          "L’objectif était de contribuer à la réalisation d’un chien robot quadrupède dans l’esprit des robots de Boston Dynamics, mais avec une logique open source, un coût plus accessible et une utilité pédagogique pour l’association.",
      },
      {
        title: "Réduction des coûts",
        body:
          "Une partie importante du travail a consisté à comparer les solutions de contrôle moteur. Le remplacement envisagé des ODrive par des VESC MINI 6.7 permettait de réduire fortement le budget des contrôleurs tout en conservant des fonctionnalités clés.",
      },
      {
        title: "Prototype physique",
        body:
          "J’ai appris à souder, préparé des connecteurs banane pour relier les ESC aux moteurs DC, puis participé à l’assemblage d’une première patte afin de rendre les tests concrets.",
      },
      {
        title: "Piste IA",
        body:
          "Le rapport explore aussi Isaac Sim et Isaac Lab comme piste future pour entraîner le robot en simulation, au-delà d’un contrôle uniquement fondé sur des mouvements prédéfinis.",
      },
    ],
    learnings: [
      "Comprendre le rôle d’un ESC et les contraintes d’asservissement de moteurs DC.",
      "Passer d’une étude de composants à un prototype soudé, assemblé et testable.",
      "Évaluer les compromis entre coût, documentation, disponibilité et performance.",
      "Découvrir une approche complète mêlant électronique, mécanique, IA et travail d’équipe.",
    ],
    video: {
      src: "/projects/davinci-bot-prototype-demo-web.mp4",
      poster: "/projects/davinci-bot-motor-assembly.webp",
      caption: "Démonstration vidéo",
      description:
        "Vidéo du prototype et des essais réalisés autour de la patte motorisée du chien robot.",
    },
    costReduction: {
      title: "Réduction du budget des contrôleurs moteurs",
      note:
        "Estimation issue du rapport : 12 contrôleurs nécessaires, avec un passage d’ODrive S1 à VESC MINI 6.7.",
      quantityLabel: "12 contrôleurs pour le robot complet",
      baseline: {
        label: "ODrive S1 FOC Controller",
        unitCost: 200,
        totalCost: 2400,
      },
      optimized: {
        label: "VESC MINI 6.7",
        unitCost: 50,
        totalCost: 600,
      },
      saving: {
        label: "Économie estimée",
        value: 1800,
        detail: "Budget divisé par 4 sur cette famille de composants.",
      },
    },
    gallery: [
      {
        src: "/projects/davinci-bot-motor-assembly.webp",
        alt: "Moteur et structure de patte imprimée en 3D du chien robot DaVinci Bot",
        caption: "Assemblage moteur",
        description:
          "Vue rapprochée d’un moteur monté sur une structure imprimée en 3D, utilisée pour les premiers tests de patte.",
      },
    ],
  },
  {
    slug: "smart-screen",
    title: "Smart Screen",
    label: "Stage DaVinci Bot - partage d’écran & Raspberry Pi",
    summary:
      "Projet réalisé pendant mon stage chez DaVinci Bot pour permettre aux membres de l’association de partager facilement l’écran d’un PC vers une télévision reliée à une Raspberry Pi 4, afin de faciliter les formations.",
    heroImage: "/projects/smart-screen-raspberry-stand.webp",
    imageAlt: "Raspberry Pi 4 dans son support imprimé en 3D pour le projet Smart Screen",
    role:
      "Développement d’une plateforme web de partage d’écran, apprentissage des bases réseau, intégration WebSocket/WebRTC, modélisation SolidWorks d’un support Raspberry Pi et automatisation du lancement sur la carte.",
    stack: ["Raspberry Pi 4", "WebRTC", "WebSocket WSS", "HTTPS", "HTML", "JavaScript", "SolidWorks", "Bash"],
    sections: [
      {
        title: "Contexte",
        body:
          "Smart Screen est né pendant mon stage chez DaVinci Bot, en parallèle du projet de chien robot. L’objectif était d’aider les membres de l’association pendant les formations en leur permettant de projeter simplement du contenu sur un grand écran.",
      },
      {
        title: "Choix technique",
        body:
          "J’ai d’abord exploré des solutions plus directes de projection, notamment via les réglages Windows ou des librairies comme MiracleCast. Après plusieurs tests non concluants, je suis revenu vers une solution web plus maîtrisable et documentable.",
      },
      {
        title: "Architecture web",
        body:
          "La solution repose sur une Raspberry Pi 4 reliée à l’écran, avec un serveur WebSocket sécurisé en WSS/HTTPS pour coordonner les clients et éviter que plusieurs personnes ne partagent du contenu en même temps.",
      },
      {
        title: "Transmission vidéo",
        body:
          "Le flux vidéo est transmis avec WebRTC, une technologie open source permettant une communication temps réel entre navigateurs. Dans cette architecture, le serveur joue aussi le rôle de peer pour transmettre le flux.",
      },
      {
        title: "Support physique",
        body:
          "J’ai aussi modélisé un support en 3D sur SolidWorks pour clipser et déclipser facilement la Raspberry Pi à l’arrière de la télévision, afin de rendre l’installation plus modulaire.",
      },
      {
        title: "Documentation",
        body:
          "Le projet a été documenté dans un repository GitHub pour permettre à d’autres membres de reprendre le code, l’améliorer ou comprendre les choix techniques réalisés.",
      },
    ],
    learnings: [
      "Me former rapidement au développement web, à HTML, JavaScript et aux bases réseau.",
      "Comprendre le rôle de WebSocket, HTTPS et WebRTC dans une application temps réel.",
      "Relier une couche logicielle à une contrainte matérielle concrète avec une Raspberry Pi.",
      "Concevoir une pièce imprimée en 3D pour améliorer l’usage réel du prototype.",
      "Documenter un projet pour qu’il soit réutilisable par d’autres membres de l’association.",
    ],
    gallery: [
      {
        src: "/projects/smart-screen-raspberry-stand.webp",
        alt: "Raspberry Pi 4 avec support imprimé en 3D pour Smart Screen",
        caption: "Support Raspberry Pi",
        description:
          "Prototype du support imprimé en 3D, conçu pour maintenir la Raspberry Pi 4 de manière simple et modulaire.",
      },
      {
        src: "/projects/smart-screen-installed-tv.webp",
        alt: "Raspberry Pi 4 installée à l’arrière d’une télévision",
        caption: "Installation sur la télévision",
        description:
          "La Raspberry Pi est clipsée à l’arrière de l’écran pour servir de point de réception du partage d’écran.",
      },
      {
        src: "/projects/smart-screen-stand-back.webp",
        alt: "Vue arrière du support imprimé en 3D pour Raspberry Pi 4",
        caption: "Conception du support",
        description:
          "Vue du support côté arrière, pensé pour faciliter l’accroche et le retrait de la Raspberry Pi.",
      },
    ],
  },
  {
    slug: "assistant-vocal-ia",
    title: "Assistant vocal IA",
    label: "IA locale",
    summary:
      "Prototype logiciel pour explorer une interaction vocale avec reconnaissance, modèle local et logique d’actions.",
    role: "Développement Python, expérimentation de pipeline vocal et intégration de briques IA locales.",
    stack: ["Python", "Whisper", "LLM", "TTS", "OpenCV", "MediaPipe"],
    sections: [
      {
        title: "Intention",
        body:
          "Explorer comment une interface vocale peut déclencher des actions utiles sans dépendre d’un produit fermé ou d’une connexion permanente.",
      },
      {
        title: "Architecture",
        body:
          "Le prototype s’organise autour d’une entrée audio, d’une transcription, d’un modèle de langage, d’un routeur d’actions et d’une réponse vocale.",
      },
    ],
    learnings: [
      "Assembler plusieurs briques IA en pipeline utilisable.",
      "Penser les limites d’un assistant local : latence, robustesse, commandes claires.",
      "Prototyper une interaction homme-machine simple et testable.",
    ],
  },
  {
    slug: "generateur-doe",
    title: "Générateur automatique de DOE",
    label: "Automatisation",
    summary:
      "Outil interne développé pour Pian Entreprise, qui automatise la production des dossiers des ouvrages exécutés (DOE) remis en fin de chantier.",
    heroImage: "/projects/auto-doe-interface.webp",
    heroVariant: "macbook-scroll",
    imageAlt: "Interface du générateur automatique de DOE avec catalogue de matériaux et génération PDF",
    role: "Conception de l’outil, catalogue de matériaux et de clients, génération du dossier en PDF.",
    stack: ["Python", "Automatisation", "Données", "Interface"],
    sections: [
      {
        title: "Pourquoi ce projet",
        body:
          "À la fin d’un chantier, il faut réunir les fiches des matériaux posés, les plans et les documents du projet dans un dossier unique. C’est un travail rigoureux et très répétitif.",
      },
      {
        title: "Ce que le prototype apporte",
        body:
          "On renseigne le chantier, on sélectionne les matériaux dans un catalogue, on ajoute les plans de récolement, et l’outil génère le dossier en PDF avec ses annexes.",
      },
    ],
    learnings: [
      "Transformer une tâche de bureau d’étude en outil logiciel.",
      "Clarifier les données d’entrée et les formats de sortie.",
      "Construire pour gagner du temps sur une tâche répétable.",
    ],
  },
  {
    slug: "nemesis-drone-autonome",
    title: "Nemesis, drone autonome",
    label: "Proteus DeVinci - avionique & vision embarquée",
    summary:
      "Conception d’un drone autonome d’interception, destiné à contrer des drones hostiles, au sein de l’association étudiante de défense Proteus DeVinci. Le projet est en cours.",
    heroImage: "/projects/nemesis-drone.webp",
    imageAlt: "Drone Nemesis dans sa mallette, avec le schéma de sa chaîne avionique : caméra, calcul embarqué, contrôleur de vol, moteurs et alimentation",
    role:
      "Chef du pôle avionique : définition des besoins, coordination des choix techniques, organisation du pôle et lien avec les équipes mécanique et IA.",
    stack: ["Avionique", "Systèmes embarqués", "Vision par ordinateur", "ESC", "Gestion d’équipe"],
    sections: [
      {
        title: "Objectif",
        body:
          "Embarquer sur un même drone la caméra, le calcul de vision et le contrôle de vol, pour qu’il puisse suivre une cible sans pilotage manuel.",
      },
      {
        title: "Le rôle de l’avionique",
        body:
          "Le pôle choisit et relie les composants : alimentation, moteurs, contrôleur de vol, caméra et carte de calcul. Il prépare aussi l’interface par laquelle l’équipe IA enverra ses consignes de pilotage.",
      },
      {
        title: "Où en est le projet",
        body:
          "Les composants sont choisis et commandés. La prochaine étape est de les tester au banc, un par un, avant de les assembler.",
      },
      {
        title: "La suite",
        body:
          "Après le banc viendront la configuration du logiciel de vol, puis l’intégration avec les travaux du pôle IA.",
      },
    ],
    learnings: [
      "Traduire un besoin de mission en choix de composants compatibles entre eux.",
      "Coordonner un pôle technique et ses échanges avec la mécanique et l’IA.",
      "Préparer des essais au banc avant toute intégration.",
    ],
  },
  {
    slug: "aileron-actif",
    title: "Aileron actif automobile",
    label: "Ingénierie système & simulation",
    summary:
      "Modélisation d’un aileron arrière inspiré de la Ford GT, qui se déploie seul à haute vitesse et se redresse au freinage pour servir d’aérofrein.",
    heroImage: "/projects/aileron-actif-etats.webp",
    imageAlt: "Trois états de l’aileron simulé : replié, déployé à 15 degrés, aérofrein à 45 degrés",
    role:
      "Analyse fonctionnelle, écriture des exigences, machine à états, régulation de l’angle et visualisation 3D.",
    stack: ["Simulink", "Stateflow", "MATLAB", "Régulation PI", "Ingénierie système"],
    sections: [
      {
        title: "Partir du besoin",
        body:
          "Le projet commence par un diagramme pieuvre : ce qui entoure l’aileron, et ce qu’il doit faire pour chaque élément. Les fonctions reçoivent ensuite des niveaux, qui deviennent les exigences du modèle.",
      },
      {
        title: "Décider",
        body:
          "Une machine à états Stateflow lit la vitesse et le frein, puis choisit la position : replié, déployé ou aérofrein.",
      },
      {
        title: "Asservir",
        body:
          "Un régulateur PI en boucle fermée amène l’aileron à l’angle demandé. Le moteur est représenté par une fonction de transfert du premier ordre.",
      },
      {
        title: "Vérifier",
        body:
          "Des boutons accélérer et freiner pilotent la simulation en direct. En simulation, l’aileron sort vers 120 km/h, se stabilise à 15°, puis monte jusqu’à environ 45° au freinage.",
      },
    ],
    learnings: [
      "Passer d’un besoin à des exigences, puis à un modèle qui les respecte.",
      "Séparer la décision, confiée à la machine à états, de l’asservissement.",
      "Rendre une simulation lisible grâce à une vue 3D animée.",
    ],
    video: {
      src: "/projects/aileron-actif-simulation.mp4",
      poster: "/projects/aileron-actif-simulation-poster.webp",
      caption: "Simulation en direct",
      description:
        "À gauche, le modèle Simulink et ses commandes. À droite, la vue 3D générée sous MATLAB.",
    },
    gallery: [
      {
        src: "/projects/aileron-actif-simulink.webp",
        fit: "contain",
        alt: "Schéma Simulink de l’aileron actif",
        caption: "Modèle Simulink",
        description:
          "De gauche à droite : les pédales, la machine à états, la boucle de régulation et la vue 3D.",
      },
      {
        src: "/projects/aileron-actif-courbes.webp",
        fit: "contain",
        alt: "Courbes de la vitesse simulée et de l’angle de l’aileron",
        caption: "Vitesse et angle",
        description:
          "Valeurs relevées sur la vidéo de simulation. L’aileron se redresse à chaque freinage à haute vitesse.",
      },
    ],
  },
  {
    slug: "helicoptere-solidworks",
    title: "Hélicoptère de combat",
    label: "Conception mécanique",
    summary:
      "Maquette numérique d’un hélicoptère à deux places, conçue à quatre sur SolidWorks et inspirée du Racer d’Airbus et du Tigre.",
    heroImage: "/projects/helicoptere-ensemble.webp",
    imageAlt: "Hélicoptère modélisé sur SolidWorks, vu de trois quarts avant",
    role:
      "Cockpit, sièges, tableau de bord, vitrages et train d’atterrissage, puis assemblage général avec les pièces de l’équipe.",
    stack: ["SolidWorks", "Modélisation de pièces", "Assemblage", "Travail en équipe"],
    model3d: {
      src: "/projects/helicoptere.glb",
      poster: "/projects/helicoptere-origines.webp",
      alt: "Modèle 3D interactif de l’hélicoptère",
      title: "Deux appareils, un modèle",
      description:
        "Choisis une photo pour voir ce qu’elle a inspiré sur notre hélicoptère. Le modèle 3D vient directement de l’assemblage SolidWorks.",
      inspirations: [
        {
          id: "racer",
          name: "Racer",
          maker: "Airbus Helicopters",
          idea: "Les ailes et les hélices latérales",
          image: "/projects/inspiration-racer.webp",
          alt: "Le Racer d’Airbus Helicopters au sol, avec ses ailes en caisson et ses deux hélices latérales",
          credit: "Racer, Vanessa.Meow, CC0",
          creditUrl: "https://commons.wikimedia.org/wiki/File:Airbus_RACER_at_ILA_Berlin_2026.jpg",
        },
        {
          id: "tigre",
          name: "Tigre",
          maker: "Airbus Helicopters",
          idea: "Le cockpit en tandem",
          image: "/projects/inspiration-tigre.webp",
          alt: "Un Tigre de l’armée de Terre au sol, avec ses deux places l’une derrière l’autre",
          credit: "Tigre, André Gerwing, CC BY-SA 4.0 (recadrée)",
          creditUrl:
            "https://commons.wikimedia.org/wiki/File:Eurocopter_EC_665_Tiger_HAP_2019-06-15_Andre_Gerwing_Collection_ID_007649.jpg",
        },
      ],
    },
    sections: [
      {
        title: "S’inspirer de l’existant",
        body:
          "Les ailes et les hélices latérales s’inspirent du Racer, le démonstrateur à grande vitesse d’Airbus Helicopters. Le cockpit reprend l’idée du Tigre : deux places en tandem, avec le pilote à l’avant.",
      },
      {
        title: "Concevoir le cockpit",
        body:
          "Le cockpit reçoit deux sièges, un tableau de bord et cinq vitres. Chaque élément est une pièce à part, dessinée pour s’ajuster à la structure.",
      },
      {
        title: "Se répartir, puis assembler",
        body:
          "J’ai pris l’avant et le train d’atterrissage, mes coéquipiers le rotor, les ailes, la queue et les équipements extérieurs. J’ai ensuite réuni nos 18 pièces dans l’assemblage général, soit 35 éléments à placer.",
      },
      {
        title: "Penser au poids",
        body:
          "Nous avons fait une première étude de la tenue au poids, qui nous a orientés vers un matériau léger. Le projet reste une maquette numérique : rien n’a été fabriqué.",
      },
    ],
    learnings: [
      "Dessiner une pièce en pensant à celles qui viendront s’y fixer.",
      "Réunir dans un même assemblage le travail de plusieurs personnes.",
      "Tenir compte du poids dès le choix du matériau.",
    ],
    gallery: [
      {
        src: "/projects/helicoptere-cockpit.webp",
        alt: "Vue rapprochée du cockpit, avec ses vitres et ses deux sièges",
        caption: "Le cockpit",
        description: "Deux places l’une derrière l’autre, derrière cinq vitres.",
      },
      {
        src: "/projects/helicoptere-eclate.webp",
        alt: "Vue éclatée de l’hélicoptère, pièces écartées les unes des autres",
        caption: "Vue éclatée",
        description: "Les pièces écartées, pour voir comment l’appareil se monte.",
      },
      {
        src: "/projects/helicoptere-ma-part.webp",
        alt: "Hélicoptère avec le cockpit et le train d’atterrissage en bleu, le reste en transparence",
        caption: "Ma part",
        description: "En bleu, ce que j’ai modélisé. Le reste vient de mes coéquipiers.",
      },
    ],
  },
  {
    slug: "drone-naval",
    title: "Drone naval autonome",
    label: "Théorie du contrôle - projet en cours",
    summary:
      "Faire tenir un cap et une vitesse à un drone naval, malgré les vagues et le vent qui le dévient en permanence.",
    heroImage: "/projects/drone-naval-boucle.webp",
    imageAlt: "Schéma de la boucle de régulation d’un drone naval soumis aux vagues et au vent",
    role:
      "Modélisation du drone et régulation du cap et de la vitesse sous MATLAB, dans le cadre du cours de théorie du contrôle.",
    stack: ["MATLAB", "PID", "Équations d’état", "Régulation"],
    sections: [
      {
        title: "Problème",
        body:
          "Un bateau ne va jamais exactement où on le pointe. Les vagues et le vent agissent comme des perturbations, que le régulateur doit compenser sans connaître leur valeur à l’avance.",
      },
      {
        title: "Approche",
        body:
          "Le comportement du drone est décrit par des équations d’état. Un régulateur compare le cap et la vitesse mesurés à la consigne, puis corrige l’écart.",
      },
      {
        title: "Avancement",
        body:
          "Le projet est en cours. Les résultats de simulation seront ajoutés ici une fois le travail rendu.",
      },
    ],
    learnings: [
      "Représenter un système physique par des équations d’état.",
      "Raisonner en consigne, mesure, erreur et perturbation.",
      "Chercher un compromis entre rapidité et stabilité.",
    ],
  },
  {
    slug: "chauffage-intelligent",
    title: "Chauffage intelligent",
    label: "IoT & prototype fonctionnel",
    summary:
      "Une maquette de maison connectée et son jumeau numérique, où le chauffage ne se met en route que lorsqu’une personne entre dans la pièce.",
    heroImage: "/projects/chauffage-iot-demo.webp",
    imageAlt: "Maquette de maison imprimée en 3D à côté de l’interface de pilotage du chauffage",
    role:
      "Projet d’équipe : conception de la maquette, électronique autour de l’ESP32 et interface de pilotage.",
    stack: ["ESP32", "Wi-Fi", "Capteur de mouvement", "Jumeau numérique", "Impression 3D"],
    sections: [
      {
        title: "Problème",
        body:
          "Chauffer une pièce vide coûte de l’énergie pour rien. Le projet relie donc le chauffage à une présence réelle.",
      },
      {
        title: "Fonctionnement",
        body:
          "Un capteur de mouvement détecte l’entrée d’une personne. L’ESP32, connectée en Wi-Fi, met alors le chauffage en route.",
      },
      {
        title: "Jumeau numérique",
        body:
          "L’application présente un jumeau numérique de la maison : une vue 3D de la pièce et de ses équipements, avec la température en direct et le réglage de la consigne.",
      },
      {
        title: "Maquette",
        body:
          "La maison est modélisée puis imprimée en 3D, avec les composants installés à l’intérieur, pour montrer le système en conditions réelles.",
      },
    ],
    learnings: [
      "Relier un capteur, un actionneur et une interface dans une même chaîne.",
      "Concevoir une maquette qui accueille vraiment l’électronique.",
      "Présenter un prototype qui fonctionne devant un public.",
    ],
    gallery: [
      {
        src: "/projects/chauffage-iot-maquette.webp",
        alt: "Maquette de maison imprimée en 3D avec ses capteurs",
        caption: "La maquette",
        description:
          "La maison imprimée en 3D, avec l’électronique visible par la porte et le montage extérieur.",
      },
    ],
  },
  {
    slug: "prediction-silice",
    title: "Prédiction du taux de silice",
    label: "Machine learning - données industrielles",
    summary:
      "Peut-on estimer l’impureté d’un minerai de fer avec les capteurs de l’usine, avant le résultat du laboratoire ? Une étude à quatre sur 737 453 lignes de données.",
    heroImage: "/projects/silice-modeles.webp",
    imageAlt: "Comparaison de l’erreur de six modèles avec une référence médiane",
    role:
      "Responsable du protocole d’évaluation, des métriques et de la référence. Participation au nettoyage des données.",
    stack: ["Python", "Scikit-learn", "Pandas", "Séries temporelles"],
    sections: [
      {
        title: "Contexte",
        body:
          "Le laboratoire mesure la silice environ une fois par heure, donc les opérateurs réagissent tard. L’idée est de l’estimer à partir de 19 capteurs de l’usine.",
      },
      {
        title: "Des données trompeuses",
        body:
          "J’ai repéré un plateau anormal : une même analyse de laboratoire recopiée pendant 33 jours. Ce type de valeurs a été écarté pour n’évaluer les modèles que sur de vraies mesures.",
      },
      {
        title: "Un protocole honnête",
        body:
          "Un découpage au hasard mélange le passé et le futur, et donne des scores trop flatteurs. Les données sont donc séparées dans l’ordre du temps, et le mois de test n’a servi qu’une fois.",
      },
      {
        title: "Résultat",
        body:
          "Le meilleur modèle réduit l’erreur de 6 % en validation, mais ce gain ne se confirme pas au test. Conclusion : ces capteurs ne suffisent pas, et une mesure de laboratoire plus rapide aiderait davantage l’usine.",
      },
    ],
    learnings: [
      "Se méfier d’un bon score tant que le protocole n’est pas solide.",
      "Comparer chaque modèle à une référence simple.",
      "Assumer un résultat négatif et en tirer une recommandation utile.",
    ],
    gallery: [
      {
        src: "/projects/silice-valeurs-recopiees.webp",
        fit: "contain",
        alt: "Valeurs de laboratoire recopiées sur de longues périodes",
        caption: "Valeurs recopiées",
        description:
          "En rouge, les périodes où une même valeur est répétée au lieu d’être mesurée.",
      },
      {
        src: "/projects/silice-decoupage.webp",
        fit: "contain",
        alt: "Découpage chronologique entre entraînement, validation et test",
        caption: "Découpage chronologique",
        description:
          "Entraînement, validation et test se suivent dans le temps, avec 24 heures d’écart.",
      },
    ],
  },
  {
    slug: "liv-in-paris",
    title: "Liv’in Paris",
    label: "Algorithmes de graphes & base de données",
    summary:
      "Une application qui met en relation clients et cuisiniers, puis calcule le meilleur trajet de livraison sur le réseau du métro parisien.",
    heroImage: "/projects/liv-in-paris-reseau.webp",
    imageAlt: "Réseau du métro parisien avec un plus court chemin mis en évidence",
    role:
      "Développement en équipe de 3 : base de données, gestion des utilisateurs et des commandes, statistiques.",
    stack: ["C#", "MySQL", "Dijkstra", "Bellman-Ford", "Floyd-Warshall", "SkiaSharp"],
    sections: [
      {
        title: "Le service",
        body:
          "Un client commande un plat, un cuisinier le prépare et le livre. L’application gère les comptes, les commandes et l’administration, avec une base MySQL.",
      },
      {
        title: "Du plan au graphe",
        body:
          "Les stations de métro sont lues dans un fichier de données, puis reliées pour former un graphe que le programme peut parcourir.",
      },
      {
        title: "Trouver le trajet",
        body:
          "L’adresse est convertie en coordonnées, puis rattachée à la station la plus proche. Trois algorithmes sont comparés : Dijkstra, Bellman-Ford et Floyd-Warshall.",
      },
      {
        title: "Aller plus loin",
        body:
          "La coloration de Welsh-Powell analyse les relations entre clients et cuisiniers. Les données s’exportent en JSON et en XML.",
      },
    ],
    learnings: [
      "Traduire un réseau réel en graphe exploitable.",
      "Comparer plusieurs algorithmes sur un même problème.",
      "Travailler à trois sur une même base de code avec Git.",
    ],
    gallery: [
      {
        src: "/projects/liv-in-paris-application.webp",
        alt: "Carte du métro générée par l’application",
        caption: "Image générée par l’application",
        description:
          "Le graphe des stations, dessiné par le programme avec SkiaSharp.",
      },
    ],
  },
  {
    slug: "jeu-de-role-cpp",
    title: "Jeu de rôle en C++",
    label: "Programmation orientée objet",
    summary:
      "Un jeu de combat au tour par tour dans la console, où l’on peut vaincre ses adversaires ou gagner leur clémence.",
    heroImage: "/projects/jeu-de-role-combat.webp",
    imageAlt: "Écran de combat du jeu de rôle dans la console",
    role:
      "Conception des classes, système de combat, inventaire et chargement des données.",
    stack: ["C++", "POO", "Polymorphisme", "CSV"],
    sections: [
      {
        title: "Principe",
        body:
          "À chaque tour, le joueur attaque, utilise un objet ou tente une action. Certaines actions font monter une jauge de clémence, qui permet d’épargner le monstre.",
      },
      {
        title: "Architecture",
        body:
          "Une classe abstraite décrit tous les monstres. Les adversaires normaux, les mini-boss et les boss en héritent et adaptent leur comportement.",
      },
      {
        title: "Données séparées du code",
        body:
          "Les monstres et les objets sont chargés depuis des fichiers CSV. On peut donc enrichir le jeu sans toucher au programme.",
      },
      {
        title: "Plusieurs fins",
        body:
          "La fin dépend des choix du joueur : tout combattre, tout épargner, ou un mélange des deux.",
      },
    ],
    learnings: [
      "Structurer un programme avec l’héritage et le polymorphisme.",
      "Gérer la mémoire avec des pointeurs intelligents.",
      "Séparer les données de la logique du jeu.",
    ],
  },
  {
    slug: "globe-interactif-parcours",
    title: "Globe interactif de parcours",
    label: "Visualisation interactive",
    summary:
      "Visualisation du parcours académique et international du portfolio, pensée pour rester lisible sur desktop comme sur mobile.",
    role: "Intégration front-end, adaptation responsive, optimisation du rendu et cohérence avec la narration du portfolio.",
    stack: ["D3", "Canvas", "TypeScript", "Next.js"],
    sections: [
      {
        title: "Rôle dans le portfolio",
        body:
          "Le globe rend le parcours plus vivant sans transformer la page en démonstration gratuite. Il relie des lieux à des étapes d’apprentissage.",
      },
      {
        title: "Contraintes",
        body:
          "Le composant doit rester léger, lisible sur mobile, et ne pas gêner le scroll ou la compréhension des sections principales.",
      },
    ],
    learnings: [
      "Intégrer une visualisation interactive dans une page déjà riche.",
      "Respecter les contraintes de performance et de lisibilité mobile.",
      "Utiliser l’animation pour soutenir le contenu plutôt que le masquer.",
    ],
  },
  {
    slug: "lampe-connectee-modelisee",
    title: "Lampe connectée modélisée",
    label: "CAO & rendu 3D",
    summary:
      "Projet personnel pour apprendre à passer d’une modélisation SolidWorks à une scène Blender crédible et lisible.",
    heroImage: "/projects/blender-lamp-overhead-desk.webp",
    imageAlt: "Rendu Blender d’un bureau avec lampe connectée",
    role: "Modélisation, matériaux, cadrages, mise en scène et rendu produit.",
    stack: ["SolidWorks", "Blender", "Modélisation 3D", "Lighting", "Rendu produit"],
    sections: [
      {
        title: "Objectif",
        body:
          "Comprendre comment valoriser un objet technique : forme, matériaux, cadrage, environnement et lumière.",
      },
      {
        title: "Processus",
        body:
          "Le projet commence par une logique CAO sous SolidWorks, puis se prolonge dans Blender avec un travail de scène et de rendu.",
      },
    ],
    learnings: [
      "Passer d’un modèle fonctionnel à une présentation visuelle crédible.",
      "Améliorer la perception d’un projet par le cadrage et les matériaux.",
      "Relier conception technique et communication visuelle.",
    ],
    gallery: [
      {
        src: "/projects/blender-lamp-base-closeup.webp",
        alt: "Gros plan sur la base de la lampe connectée",
        caption: "Base & interface",
        description: "Détail sur la base, la molette circulaire et les matériaux sombres.",
      },
      {
        src: "/projects/blender-lamp-side-plan.webp",
        alt: "Vue latérale du bureau avec lampe connectée",
        caption: "Plan latéral",
        description: "Mise en scène de la lampe dans un environnement de prototypage.",
      },
      {
        src: "/projects/blender-lamp-top-closeup.webp",
        alt: "Vue rapprochée de la lampe avec faisceau lumineux",
        caption: "Cadrage produit",
        description: "Cadrage plus cinématique centré sur la lampe et son faisceau.",
      },
    ],
  },
];

export function getProjectDetail(slug: string) {
  return projectDetails.find((project) => project.slug === slug);
}
