export type Language = "fr" | "ar" | "en";

export interface ActivityItem {
  id: string;
  number: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
}

export interface ProductCategoryItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  status: "available" | "upcoming";
  statusLabel: string;
  seasonNote: string;
  image: string;
  imageAlt: string;
  hidden?: boolean;
}

export interface TranslationContent {
  meta: {
    title: string;
    description: string;
  };
  skipToContent: string;
  nav: {
    home: string;
    about: string;
    activities: string;
    products: string;
    sustainability: string;
    tools: string;
    diagnostic: string;
    assistant: string;
    weather: string;
    calendar: string;
    farm: string;
    contact: string;
    getInTouch: string;
    menuLabel: string;
    closeMenu: string;
    languageLabel: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    diagnosticCta: string;
    scrollHint: string;
    imageAlt: string;
  };
  about: {
    eyebrow: string;
    headline: string;
    lead: string;
    body: string;
    imageAltPrimary: string;
    imageAltSecondary: string;
    caption: string;
    pillars: {
      id: string;
      title: string;
      description: string;
    }[];
  };
  activities: {
    eyebrow: string;
    headline: string;
    subtitle: string;
    items: ActivityItem[];
  };
  products: {
    eyebrow: string;
    headline: string;
    subtitle: string;
    disclaimer: string;
    filterAll: string;
    filterAvailable: string;
    filterUpcoming: string;
    cta: string;
    inquireItem: string;
    items: ProductCategoryItem[];
  };
  sustainability: {
    eyebrow: string;
    headline: string;
    subtitle: string;
    commitments: {
      id: string;
      title: string;
      description: string;
    }[];
  };
  impact: {
    eyebrow: string;
    headline: string;
    subtitle: string;
    narrativeTitle: string;
    narrativeBody: string;
    dataNotice: string;
    imageAlt: string;
    indicators: {
      id: string;
      label: string;
      placeholderValue: string;
      statusTag: string;
      note: string;
    }[];
  };
  heritage: {
    eyebrow: string;
    headline: string;
    description: string;
    cta: string;
    imageAlt: string;
    highlights: string[];
  };
  partnerships: {
    eyebrow: string;
    headline: string;
    subtitle: string;
    cta: string;
    profiles: {
      id: string;
      title: string;
      description: string;
    }[];
  };
  contact: {
    eyebrow: string;
    headline: string;
    subtitle: string;
    infoTitle: string;
    locationLabel: string;
    locationValue: string;
    emailLabel: string;
    emailValue: string;
    hoursLabel: string;
    hoursValue: string;
    form: {
      fullName: string;
      fullNamePlaceholder: string;
      email: string;
      emailPlaceholder: string;
      phone: string;
      phonePlaceholder: string;
      organization: string;
      organizationPlaceholder: string;
      subject: string;
      subjects: {
        value: string;
        label: string;
      }[];
      message: string;
      messagePlaceholder: string;
      submit: string;
      submitting: string;
      requiredHint: string;
      errors: {
        fullName: string;
        email: string;
        subject: string;
        message: string;
        submitFailed: string;
      };
      successTitle: string;
      successMessage: string;
      sendAnother: string;
    };
  };
  footer: {
    description: string;
    navTitle: string;
    activitiesTitle: string;
    productsTitle: string;
    contactTitle: string;
    privacy: string;
    terms: string;
    copyright: string;
    bilingualSignature: string;
    legal: {
      close: string;
      privacyTitle: string;
      privacyBody: string[];
      termsTitle: string;
      termsBody: string[];
    };
  };
}

export const translations: Record<Language, TranslationContent> = {
  fr: {
    meta: {
      title: "Naturella (ناتوريلا) — Agriculture Durable, Terroir & Patrimoine Marocain",
      description:
        "Coopérative agricole marocaine dédiée à l'agriculture durable, aux vergers de cerisiers, aux produits authentiques du terroir et au développement rural.",
    },
    skipToContent: "Aller au contenu principal",
    nav: {
      home: "Accueil",
      about: "À propos",
      activities: "Activités",
      products: "Produits",
      sustainability: "Durabilité",
      tools: "Outils",
      diagnostic: "Diagnostic",
      assistant: "Assistant Vocal",
      weather: "Météo & Eau",
      calendar: "Calendrier",
      farm: "Ma Ferme",
      contact: "Contact",
      getInTouch: "Contactez-nous",
      menuLabel: "Menu",
      closeMenu: "Fermer le menu",
      languageLabel: "Langue",
    },
    hero: {
      eyebrow: "AGRICULTURE • NATURE • PATRIMOINE",
      headline: "De la terre à la vie, cultivons un avenir durable.",
      subtitle:
        "Naturella valorise les richesses de notre terre à travers une agriculture responsable, des produits authentiques et un engagement durable envers les communautés rurales.",
      primaryCta: "Découvrir Naturella",
      secondaryCta: "Nos Produits",
      diagnosticCta: "Diagnostiquer une plante",
      scrollHint: "Défiler",
      imageAlt:
        "Vergers en terrasses baignés par la lumière dorée du matin dans les montagnes de l'Atlas au Maroc",
    },
    about: {
      eyebrow: "QUI SOMMES-NOUS",
      headline: "Enracinés dans la nature, portés par une mission.",
      lead: "Naturella (ناتوريلا) est une coopérative agricole marocaine engagée dans le développement d'une agriculture durable, respectueuse des cycles naturels et fidèle au patrimoine rural du Maroc.",
      body: "En unissant savoir-faire ancestral et pratiques écologiques modernes, nous accompagnons les producteurs locaux, soutenons les femmes et les jeunes des zones rurales, et créons des opportunités économiques durables tout en préservant nos terres.",
      imageAltPrimary:
        "Vallée rouge et oliveraies verdoyantes entourant un village traditionnel de l'Atlas marocain",
      imageAltSecondary:
        "Cerises mûres, figues et grenades sur les branches ensoleillées d'un verger marocain",
      caption: "Savoir-faire coopératif & terroir de l'Atlas marocain",
      pillars: [
        {
          id: "authenticity",
          title: "Authenticité",
          description:
            "Célébrer le patrimoine agricole marocain, la richesse de nos vergers et l'authenticité des ressources locales.",
        },
        {
          id: "sustainability",
          title: "Durabilité",
          description:
            "Protéger les ressources en eau, régénérer les sols et promouvoir des pratiques agricoles respectueuses de l'environnement.",
        },
        {
          id: "community",
          title: "Communauté",
          description:
            "Autonomiser les agriculteurs, les femmes rurales et les jeunes à travers une dynamique coopérative solidaire.",
        },
      ],
    },
    activities: {
      eyebrow: "NOS MÉTIERS & PÔLES",
      headline: "Tout commence par la terre.",
      subtitle:
        "Huit pôles complémentaires qui structurent une filière agricole marocaine intégrée, de la culture en verger à la valorisation artisanale.",
      items: [
        {
          id: "production",
          number: "01",
          title: "Production Agricole",
          description:
            "Vergers fruitiers, cultures maraîchères de saison et pratiques agricoles durables adaptées au climat marocain.",
          image: "/images/ouirgane-atlas.jpg",
          imageAlt: "Parcelles agricoles et vergers verdoyants dans les contreforts de l'Atlas marocain",
        },
        {
          id: "orchards",
          number: "02",
          title: "Arboriculture & Vergers",
          description:
            "Cerises, pommes, pêches, amandes, noix, olives, figues et grenades cultivés avec soin au fil des saisons.",
          image: "/images/act-orchards.jpg",
          imageAlt: "Cerises, figues et grenades mûres sur leurs branches au verger",
        },
        {
          id: "services",
          number: "03",
          title: "Services Agricoles",
          description:
            "Irrigation raisonnée, plantation, récolte, taille des arbres et accompagnement technique par du matériel adapté.",
          image: "/images/act-green.jpg",
          imageAlt: "Système d'irrigation localisée et entretien durable des vergers",
        },
        {
          id: "processing",
          number: "04",
          title: "Transformation Agroalimentaire",
          description:
            "Jus naturels, confitures artisanales, fruits séchés, conditionnement soigné et valorisation des produits du terroir.",
          image: "/images/act-processing.jpg",
          imageAlt: "Pots en verre de confiture de cerises, miel doré et figues séchées",
        },
        {
          id: "livestock",
          number: "05",
          title: "Élevage & Apiculture",
          description:
            "Élevage ovin, caprin et bovin en harmonie avec les pâturages, accompagné d'une apiculture naturelle productrice de miel.",
          image: "/images/act-beekeeping.jpg",
          imageAlt: "Ruchers traditionnels au cœur d'une prairie fleurie près des oliviers",
        },
        {
          id: "distribution",
          number: "06",
          title: "Produits du Terroir & Distribution",
          description:
            "Mise en marché, emballage écologique, vente en ligne et distribution structurée des richesses agricoles marocaines.",
          image: "/images/impact-community.jpg",
          imageAlt: "Paniers tressés et caisses en bois remplis de récoltes locales",
        },
        {
          id: "green",
          number: "07",
          title: "Agriculture Verte",
          description:
            "Compostage, engrais organiques, énergie solaire, économie d'eau et recyclage des résidus agricoles.",
          image: "/images/act-green.jpg",
          imageAlt: "Panneaux solaires et compost organique au bord d'un verger irrigué",
        },
        {
          id: "tourism",
          number: "08",
          title: "Tourisme Rural",
          description:
            "Expériences agricoles immersives, ateliers pédagogiques et découverte authentique du patrimoine rural marocain.",
          image: "/images/heritage-atlas.jpg",
          imageAlt: "Village traditionnel de l'Atlas entouré de vergers fleuris",
        },
      ],
    },
    products: {
      eyebrow: "GAMMES & CATÉGORIES",
      headline: "Le meilleur de la nature, naturellement vôtre.",
      subtitle:
        "Découvrez les grandes catégories agricoles de notre coopérative, entre récoltes saisonnières disponibles et gammes artisanales en cours de développement.",
      disclaimer:
        "Note de transparence : ces fiches présentent les catégories de produits de Naturella et distinguent clairement les récoltes saisonnières actuellement accessibles des gammes planifiées dans notre feuille de route coopérative.",
      filterAll: "Toutes les catégories",
      filterAvailable: "Saison & Disponible",
      filterUpcoming: "En développement",
      cta: "Explorer nos produits",
      inquireItem: "Demander des informations",
      items: [
        {
          id: "fresh-fruits",
          title: "Fruits Frais",
          subtitle: "Récoltes de saison",
          description:
            "Pommes de montagne, pêches parfumées, grenades et figues cueillies à pleine maturité dans nos vergers.",
          status: "available",
          statusLabel: "Disponible en saison",
          seasonNote: "Selon le calendrier de récolte",
          image: "/images/impact-community.jpg",
          imageAlt: "Fruits frais fraîchement triés dans des paniers naturels",
        },
        {
          id: "cherries-orchard",
          title: "Cerises & Fruits de Vergers",
          subtitle: "Emblème de nos coteaux",
          description:
            "Cerises charnues de montagne et fruits à noyau issus de vergers préservés de l'Atlas marocain.",
          status: "available",
          statusLabel: "Disponible en saison",
          seasonNote: "Récolte printanière et estivale",
          image: "/images/act-orchards.jpg",
          imageAlt: "Cerises rouges et fruits de verger sur l'arbre",
        },
        {
          id: "organic-vegetables",
          title: "Légumes Biologiques",
          subtitle: "Cultures maraîchères",
          description:
            "Légumes de plein champ cultivés sans intrants de synthèse sur des sols enrichis au compost naturel.",
          status: "available",
          statusLabel: "Disponible en saison",
          seasonNote: "Circuits courts & paniers locaux",
          image: "/images/hero-orchard.jpg",
          imageAlt: "Cultures maraîchères et terrasses agricoles verdoyantes",
          hidden: true,
        },
        {
          id: "honey-beekeeping",
          title: "Miel & Produits de la Ruche",
          subtitle: "Apiculture de montagne",
          description:
            "Miels floraux, de thym ou d'oranger récoltés dans le respect des colonies et de la flore sauvage.",
          status: "available",
          statusLabel: "Disponible en lots limités",
          seasonNote: "Extraction à froid artisanale",
          image: "/images/act-beekeeping.jpg",
          imageAlt: "Ruchers au milieu des fleurs sauvages du Maroc",
          hidden: true,
        },
        {
          id: "natural-jams",
          title: "Confitures Naturelles",
          subtitle: "Atelier de transformation",
          description:
            "Confitures de cerises, figues et abricots préparées en petits lots avec un minimum de sucre naturel.",
          status: "upcoming",
          statusLabel: "Prochainement",
          seasonNote: "Gamme en cours de structuration",
          image: "/images/act-processing.jpg",
          imageAlt: "Pot de confiture artisanale de cerises et miel",
        },
        {
          id: "dried-fruits",
          title: "Fruits Séchés",
          subtitle: "Séchage naturel",
          description:
            "Figues sèches, amandes, noix et raisins séchés au soleil pour préserver arômes et nutriments.",
          status: "upcoming",
          statusLabel: "Prochainement",
          seasonNote: "En phase de conditionnement",
          image: "/images/act-processing.jpg",
          imageAlt: "Figues séchées naturelles sur pierre travertin",
          hidden: true,
        },
        {
          id: "organic-fertilizers",
          title: "Engrais Organiques & Compost",
          subtitle: "Économie circulaire",
          description:
            "Compost mûr et amendements organiques issus du recyclage vert des déchets végétaux de la coopérative.",
          status: "upcoming",
          statusLabel: "En développement",
          seasonNote: "Unité de compostage pilote",
          image: "/images/act-green.jpg",
          imageAlt: "Sol fertile enrichi en compost organique naturel",
        },
        {
          id: "aromatic-plants",
          title: "Plantes Aromatiques & Médicinales",
          subtitle: "Botanique marocaine",
          description:
            "Romarin, thym, verveine, lavande et plantes distillées valorisant la biodiversité endémique.",
          status: "upcoming",
          statusLabel: "Prochainement",
          seasonNote: "Projet de valorisation botanique",
          image: "/images/prod-herbs.jpg",
          imageAlt: "Fleurs de romarin et plantes aromatiques sauvages",
          hidden: true,
        },
      ],
    },
    sustainability: {
      eyebrow: "APPROCHE ÉCOLOGIQUE",
      headline: "Cultiver avec la nature, jamais contre elle.",
      subtitle:
        "Chaque geste agricole au sein de Naturella vise l'équilibre durable entre productivité rurale et régénération des écosystèmes.",
      commitments: [
        {
          id: "water",
          title: "Préservation de l'eau",
          description:
            "Déploiement de systèmes d'irrigation goutte-à-goutte haute précision pour réduire l'évaporation et préserver les nappes.",
        },
        {
          id: "solar",
          title: "Énergie solaire & renouvelable",
          description:
            "Intégration progressive du pompage et des installations agricoles solaires pour une autonomie énergétique propre.",
        },
        {
          id: "compost",
          title: "Recyclage & compost organique",
          description:
            "Valorisation des résidus de taille et déchets organiques en compost fertile afin de nourrir la terre sans chimie.",
        },
        {
          id: "biodiversity",
          title: "Protection des sols & biodiversité",
          description:
            "Couvert végétal, pollinisation naturelle par nos ruchers et préservation des variétés fruitières locales.",
        },
      ],
    },
    impact: {
      eyebrow: "IMPACT & COMMUNAUTÉ",
      headline: "Grandir ensemble, créer un impact durable.",
      subtitle:
        "Nous mesurons notre réussite à travers la vitalité humaine de nos villages et la résilience de nos terres.",
      narrativeTitle: "Au cœur du modèle coopératif : femmes, jeunes et savoir-faire rural",
      narrativeBody:
        "En structurant des filières locales équitables, Naturella crée un cadre où les femmes rurales valorisent les transformations artisanales, où les jeunes accèdent à des métiers agricoles durables et modernes, et où chaque famille d'agriculteurs bénéficie d'une meilleure autonomie.",
      dataNotice:
        "Transparence : les indicateurs ci-dessous présentent nos axes de suivi coopératifs. Les chiffres consolidés seront publiés après audit de campagne.",
      imageAlt:
        "Femmes et agriculteurs d'une coopérative rurale marocaine triant ensemble la récolte sous les oliviers",
      indicators: [
        {
          id: "farmers",
          label: "Agriculteurs locaux accompagnés",
          placeholderValue: "5",
          statusTag: "Suivi en cours",
          note: "Données vérifiées en cours de consolidation",
        },
        {
          id: "jobs",
          label: "Emplois ruraux créés",
          placeholderValue: "10",
          statusTag: "Indicateur annuel",
          note: "Inclut emplois directs et saisonniers",
        },
        {
          id: "products",
          label: "Produits agricoles développés",
          placeholderValue: "4",
          statusTag: "Catégories structurées",
          note: "Gammes fraîches & en développement",
        },
        {
          id: "initiatives",
          label: "Initiatives durables déployées",
          placeholderValue: "3",
          statusTag: "Feuille de route verte",
          note: "Eau, solaire, compost & biodiversité",
        },
      ],
    },
    heritage: {
      eyebrow: "PATRIMOINE & TERROIR",
      headline: "Découvrez la beauté de nos racines.",
      description:
        "Plus qu'une activité agricole, Naturella est une célébration de notre terre, de nos traditions, des femmes et des hommes qui la font vivre, et de l'authenticité du Maroc rural.",
      cta: "Découvrir notre région",
      imageAlt:
        "Village marocain traditionnel en pisé dans les montagnes de l'Atlas entouré de vergers d'amandiers, d'oliviers et de cerisiers",
      highlights: [
        "Villages de l'Atlas",
        "Vergers de cerisiers",
        "Architecture en terre",
        "Hospitalité rurale",
      ],
    },
    partnerships: {
      eyebrow: "PARTENARIATS",
      headline: "Ensemble, nous allons plus loin.",
      subtitle:
        "Naturella tisse des alliances durables avec les acteurs qui partagent notre vision d'une agriculture marocaine éthique, traçable et régénératrice.",
      cta: "Devenir partenaire",
      profiles: [
        {
          id: "producers",
          title: "Producteurs agricoles",
          description: "Mutualisation des récoltes, qualité sanitaire et valorisation collective.",
        },
        {
          id: "cooperatives",
          title: "Agriculteurs & coopératives",
          description: "Partage d'équipements, conseil agronomique et entraide territoriale.",
        },
        {
          id: "distributors",
          title: "Distributeurs & commerçants",
          description: "Épiceries fines, hôtellerie de charme et réseaux de distribution responsables.",
        },
        {
          id: "institutions",
          title: "Partenaires institutionnels",
          description: "Programmes publics de développement rural et valorisation des terroirs.",
        },
        {
          id: "environmental",
          title: "Organisations environnementales",
          description: "Projets de gestion hydrique, agroécologie et préservation de la biodiversité.",
        },
        {
          id: "investors",
          title: "Investisseurs & programmes d'impact",
          description: "Financement d'unités solaires, de transformation locale et d'écotourisme.",
        },
      ],
    },
    contact: {
      eyebrow: "NOUS CONTACTER",
      headline: "Faisons grandir quelque chose qui a du sens.",
      subtitle:
        "Une question sur nos gammes, un projet de partenariat ou l'envie de visiter nos vergers ? Écrivez directement à l'équipe de la coopérative.",
      infoTitle: "Coordonnées de la coopérative",
      locationLabel: "Ancrage territorial",
      locationValue: "Région de l'Atlas & Moyen Atlas, Maroc",
      emailLabel: "Courriel",
      emailValue: "contact@naturella.info",
      hoursLabel: "Disponibilité",
      hoursValue: "Lundi – Samedi • 08h30 – 17h30",
      form: {
        fullName: "Nom complet",
        fullNamePlaceholder: "Ex. Salma Benali",
        email: "Adresse e-mail",
        emailPlaceholder: "vous@exemple.com",
        phone: "Téléphone",
        phonePlaceholder: "+212 6 XX XX XX XX",
        organization: "Organisation / Coopérative",
        organizationPlaceholder: "Nom de votre structure (optionnel)",
        subject: "Objet de votre message",
        subjects: [
          { value: "general", label: "Information générale" },
          { value: "products", label: "Produits & approvisionnement" },
          { value: "partnership", label: "Partenariat & coopération" },
          { value: "tourism", label: "Tourisme rural & visite de vergers" },
          { value: "sustainability", label: "Projets durables & institutions" },
        ],
        message: "Votre message",
        messagePlaceholder:
          "Présentez votre besoin, votre projet ou vos questions à notre coopérative…",
        submit: "Envoyer le message",
        submitting: "Envoi en cours…",
        requiredHint: "Les champs marqués d'un astérisque (*) sont obligatoires.",
        errors: {
          fullName: "Veuillez saisir votre nom complet.",
          email: "Saisissez une adresse e-mail valide (ex. vous@exemple.com).",
          subject: "Veuillez choisir un objet.",
          message: "Veuillez rédiger votre message (minimum 10 caractères).",
          submitFailed:
            "Impossible d'envoyer votre message pour le moment. Veuillez réessayer ou nous écrire directement à contact@naturella.info.",
        },
        successTitle: "Merci pour votre message.",
        successMessage:
          "Votre demande a bien été enregistrée par notre équipe. Nous vous répondrons dans les plus brefs délais.",
        sendAnother: "Envoyer un autre message",
      },
    },
    footer: {
      description:
        "Coopérative agricole marocaine dédiée à l'agriculture durable, aux vergers authentiques et au développement des communautés rurales.",
      navTitle: "Navigation",
      activitiesTitle: "Nos Activités",
      productsTitle: "Nos Produits",
      contactTitle: "Contact",
      privacy: "Politique de confidentialité",
      terms: "Conditions d'utilisation",
      copyright: "Naturella — Coopérative Agricole Marocaine. Tous droits réservés.",
      bilingualSignature: "Naturella • ناتوريلا",
      legal: {
        close: "Fermer",
        privacyTitle: "Politique de confidentialité",
        privacyBody: [
          "Naturella accorde une importance primordiale à la protection de vos données personnelles conformément aux principes de transparence et de respect de la vie privée.",
          "Les informations recueillies via le formulaire de contact (nom, adresse e-mail, téléphone, organisation et message) sont uniquement utilisées pour répondre à vos demandes d'information ou de partenariat.",
          "Aucune donnée n'est vendue, cédée ou transmise à des tiers commerciaux. Vous pouvez demander la modification ou la suppression de vos coordonnées à tout moment via contact@naturella.info.",
        ],
        termsTitle: "Conditions d'utilisation",
        termsBody: [
          "Ce site présente les activités, la vision durable et les catégories de produits de la coopérative agricole marocaine Naturella (ناتوريلا).",
          "Les descriptions des gammes de produits et des indicateurs d'impact reflètent l'état d'avancement de la coopérative : les produits saisonniers et les projets en cours de développement sont explicitement distingués.",
          "L'ensemble des textes, photographies et éléments d'identité visuelle demeure la propriété de Naturella.",
        ],
      },
    },
  },
  ar: {
    meta: {
      title: "ناتوريلا (Naturella) — الفلاحة المستدامة والتراث القروي المغربي",
      description:
        "تعاونية فلاحية مغربية تُعنى بالزراعة المستدامة، وبساتين الكرز والأشجار المثمرة، والمنتجات المحلية الأصيلة، والتنمية القروية.",
    },
    skipToContent: "الانتقال إلى المحتوى الرئيسي",
    nav: {
      home: "الرئيسية",
      about: "من نحن",
      activities: "أنشطتنا",
      products: "منتجاتنا",
      sustainability: "الاستدامة",
      tools: "أدوات",
      diagnostic: "فحص النبات",
      assistant: "المساعد الصوتي",
      weather: "الطقس والسقي",
      calendar: "التقويم الفلاحي",
      farm: "ضيعتي",
      contact: "تواصل معنا",
      getInTouch: "تواصل معنا",
      menuLabel: "القائمة",
      closeMenu: "إغلاق القائمة",
      languageLabel: "اللغة",
    },
    hero: {
      eyebrow: "فلاحة • طبيعة • تراث",
      headline: "من الأرض إلى الحياة، نزرع مستقبلاً مستداماً.",
      subtitle:
        "تُثمن ناتوريلا خيرات أرضنا المغربية عبر فلاحة مسؤولة، ومنتجات طبيعية أصيلة، والتزام راسخ بدعم المجتمعات القروية.",
      primaryCta: "اكتشف ناتوريلا",
      secondaryCta: "منتجاتنا",
      diagnosticCta: "فحص نبتتك مجاناً",
      scrollHint: "تصفح",
      imageAlt:
        "بساتين مدرجة في جبال الأطلس المغربي تغمرها أشعة شمس الصباح الذهبية",
    },
    about: {
      eyebrow: "من نحن",
      headline: "متجذرون في الطبيعة، مدفوعون بالرسالة.",
      lead: "ناتوريلا (Naturella) تعاونية فلاحية مغربية ملتزمة بتطوير زراعة مستدامة تحترم التوازن البيئي وتحتفي بالإرث الفلاحي المغربي الأصيل.",
      body: "من خلال المزج بين الخبرة الفلاحية المتوارثة والممارسات البيئية الحديثة، نواكب الفلاحين المحليين، وندعم المرأة القروية والشباب، ونخلق فرصاً اقتصادية مستدامة في قلب المناطق القروية.",
      imageAltPrimary:
        "وادي التراب الأحمر وبساتين الزيتون الخضراء المحيطة بقرية تقليدية في جبال الأطلس المغربي",
      imageAltSecondary:
        "ثمار الكرز والتين والرمان الناضجة على أغصان بساتين مغربية مشمسة",
      caption: "خبرة تعاونية وخيرات الأطلس المغربي",
      pillars: [
        {
          id: "authenticity",
          title: "الأصالة",
          description:
            "الاحتفاء بالتراث الفلاحي المغربي وبخيرات أرضنا ومواردنا المحلية الأصيلة.",
        },
        {
          id: "sustainability",
          title: "الاستدامة",
          description:
            "حماية الموارد المائية والتربة عبر ممارسات فلاحية صديقة للبيئة ومستدامة.",
        },
        {
          id: "community",
          title: "المجتمع",
          description:
            "تمكين الفلاحين والنساء القرويات والشباب عبر العمل التعاوني المشترك.",
        },
      ],
    },
    activities: {
      eyebrow: "مجالات عملنا",
      headline: "كل شيء يبدأ من الأرض.",
      subtitle:
        "ثمانية أقطاب متكاملة تُجسد رؤية ناتوريلا لسلسلة فلاحية متناغمة، من رعاية البساتين إلى التثمين والتسويق المستدام.",
      items: [
        {
          id: "production",
          number: "01",
          title: "الإنتاج الفلاحي",
          description:
            "بساتين الأشجار المثمرة، والخضروات، والمحاصيل الموسمية وفق أساليب زراعية مستدامة.",
          image: "/images/ouirgane-atlas.jpg",
          imageAlt: "بساتين خضراء في سفوح جبال الأطلس المغربي",
        },
        {
          id: "orchards",
          number: "02",
          title: "غراسة الأشجار المثمرة",
          description:
            "الكرز، والتفاح، والخوخ، واللوز، والجوز، والزيتون، والتين، والرمان بعناية موسمية دقيقة.",
          image: "/images/act-orchards.jpg",
          imageAlt: "كرز وتين ورمان ناضج على الأغصان في البستان",
        },
        {
          id: "services",
          number: "03",
          title: "الخدمات الفلاحية",
          description:
            "أنظمة السقي الموضعي، والغرس، والجني، والتقليم، والمواكبة بالمعدات الفلاحية الملائمة.",
          image: "/images/act-green.jpg",
          imageAlt: "أنظمة السقي بالتنقيط ورعاية البساتين",
        },
        {
          id: "processing",
          number: "04",
          title: "التحويل والتثمين الغذائي",
          description:
            "عصائر طبيعية، ومربى تقليدي، وفواكه مجففة، وتعبئة أنيقة لمنتجات المجالات الترابية.",
          image: "/images/act-processing.jpg",
          imageAlt: "برطمانات زجاجية لمربى الكرز والعسل الذهبي والتين المجفف",
        },
        {
          id: "livestock",
          number: "05",
          title: "تربية المواشي والنحل",
          description:
            "تربية الأغنام والماعز والأبقار، وإنتاج العسل الطبيعي في انسجام مع الغطاء النباتي.",
          image: "/images/act-beekeeping.jpg",
          imageAlt: "خلايا نحل وسط الأزهار البرية وأشجار الزيتون",
        },
        {
          id: "distribution",
          number: "06",
          title: "المنتجات المحلية والتوزيع",
          description:
            "التسويق، والتغليف المستدام، والتجارة الإلكترونية، وتوزيع المنتجات الفلاحية المغربية.",
          image: "/images/impact-community.jpg",
          imageAlt: "سلال منسوجة وصناديق خشبية مملوءة بالمحاصيل المحلية",
        },
        {
          id: "green",
          number: "07",
          title: "الفلاحة الخضراء",
          description:
            "إنتاج السماد العضوي (الكمبوست)، والطاقات المتجددة، وترشيد المياه، وتدوير المخلفات الفلاحية.",
          image: "/images/act-green.jpg",
          imageAlt: "ألواح شمسية وتربة غنية بالسماد العضوي قرب البساتين",
        },
        {
          id: "tourism",
          number: "08",
          title: "السياحة القروية",
          description:
            "تجارب فلاحية غامرة، وورشات تعليمية، واستكشاف التراث القروي المغربي الأصيل.",
          image: "/images/heritage-atlas.jpg",
          imageAlt: "قرية أطلسية تقليدية محاطة ببساتين اللوز والكرز",
        },
      ],
    },
    products: {
      eyebrow: "فئات المنتجات",
      headline: "أجود خيرات الطبيعة، إليكم بكل نقاء.",
      subtitle:
        "استعرضوا الفئات الزراعية الأساسية لتعاونيتنا، مع التمييز الواضح بين المحاصيل الموسمية المتوفرة حالياً والمشاريع قيد التطوير.",
      disclaimer:
        "ملاحظة للشفافية: تمثل هذه الفئات مجالات الإنتاج وخريطة الطريق التعاونية لناتوريلا، مع توضيح المنتجات الموسمية المتاحة حالياً وتلك التي توجد في طور الإعداد.",
      filterAll: "جميع الفئات",
      filterAvailable: "متوفر موسمياً",
      filterUpcoming: "قيد التطوير",
      cta: "استكشاف منتجاتنا",
      inquireItem: "طلب معلومات",
      items: [
        {
          id: "fresh-fruits",
          title: "الفواكه الطازجة",
          subtitle: "محاصيل الموسم",
          description:
            "تفاح الجبال، وخوخ، ورمان، وتين تُجنى في ذروة نضجها من بساتيننا المحلية.",
          status: "available",
          statusLabel: "متوفر موسمياً",
          seasonNote: "وفق تقويم الجني الموسمي",
          image: "/images/impact-community.jpg",
          imageAlt: "فواكه طازجة مفروزة في سلال تقليدية",
        },
        {
          id: "cherries-orchard",
          title: "الكرز وفواكه البساتين",
          subtitle: "فخر بساتين الأطلس",
          description:
            "كرز جبلي فاخر وفواكه البساتين المغربية المزروعة باحترام تام للإيقاع الطبيعي.",
          status: "available",
          statusLabel: "متوفر موسمياً",
          seasonNote: "حصاد الربيع والصيف",
          image: "/images/act-orchards.jpg",
          imageAlt: "ثمار الكرز والفواكه الناضجة على أغصان الشجر",
        },
        {
          id: "organic-vegetables",
          title: "الخضروات العضوية",
          subtitle: "زراعات موسمية نظيفة",
          description:
            "خضروات حقلية تُزرع بدون مدخلات كيميائية في تربة مغذاة بالسماد العضوي.",
          status: "available",
          statusLabel: "متوفر موسمياً",
          seasonNote: "سلاسل توزيع محلية وقصيرة",
          image: "/images/hero-orchard.jpg",
          imageAlt: "مدرجات زراعية خضراء في المناطق الجبلية",
          hidden: true,
        },
        {
          id: "honey-beekeeping",
          title: "العسل ومنتجات النحل",
          subtitle: "مناحل الجبال والمراعي",
          description:
            "عسل أزهار الجبل والزعتر والحوامض يُستخلص على البارد مع الحفاظ على صحة خلايا النحل.",
          status: "available",
          statusLabel: "متوفر بكميات محدودة",
          seasonNote: "فرز تقليدي على البارد",
          image: "/images/act-beekeeping.jpg",
          imageAlt: "مناحل خشبية في مراعي الأزهار البرية",
          hidden: true,
        },
        {
          id: "natural-jams",
          title: "المربى الطبيعي",
          subtitle: "وحدة التحويل الغذائي",
          description:
            "مربى الكرز والتين والمشمش يُحضّر على دفعات صغيرة للحفاظ على نكهة الفاكهة الأصيلة.",
          status: "upcoming",
          statusLabel: "قريباً",
          seasonNote: "سلسلة قيد الإعداد التعاوني",
          image: "/images/act-processing.jpg",
          imageAlt: "مربى الكرز الطبيعي والعسل في برطمانات زجاجية",
        },
        {
          id: "dried-fruits",
          title: "الفواكه المجففة",
          subtitle: "تجفيف طبيعي بالشمس",
          description:
            "تين مجفف ولوز وجوز وزبيب مجففة طبيعياً للحفاظ على قيمتها الغذائية العالية.",
          status: "upcoming",
          statusLabel: "قريباً",
          seasonNote: "في مرحلة التجهيز والتعبئة",
          image: "/images/act-processing.jpg",
          imageAlt: "تين مجفف طبيعي فوق حجر الترافرتين",
          hidden: true,
        },
        {
          id: "organic-fertilizers",
          title: "الأسمدة العضوية والكمبوست",
          subtitle: "الاقتصاد الدائري الأخضر",
          description:
            "سماد عضوي غني ناتج عن تدوير المخلفات النباتية للتعاونية لإحياء التربة طبيعياً.",
          status: "upcoming",
          statusLabel: "قيد التطوير",
          seasonNote: "وحدة تجريبية لإنتاج الكمبوست",
          image: "/images/act-green.jpg",
          imageAlt: "تربة خصبة غنية بالسماد العضوي",
        },
        {
          id: "aromatic-plants",
          title: "النباتات العطرية والطبية",
          subtitle: "تراث نباتي مغربي",
          description:
            "إكليل الجبل والزعتر واللويزة والخزامى لتثمين التنوع النباتي المحلي.",
          status: "upcoming",
          statusLabel: "قريباً",
          seasonNote: "مشروع تثمين النباتات العطرية",
          image: "/images/prod-herbs.jpg",
          imageAlt: "أزهار إكليل الجبل والنباتات العطرية المغربية",
          hidden: true,
        },
      ],
    },
    sustainability: {
      eyebrow: "المقاربة البيئية",
      headline: "نزرع مع الطبيعة، لا ضدها.",
      subtitle:
        "كل خطوة فلاحية في ناتوريلا مصممة لحماية الموارد الطبيعية واستدامة النظم البيئية القروية.",
      commitments: [
        {
          id: "water",
          title: "ترشيد المياه والسقي الذكي",
          description:
            "اعتماد أنظمة السقي الموضعي عالية الكفاءة لتقليص الهدر المائي وحماية الفرشة المائية.",
        },
        {
          id: "solar",
          title: "الطاقة الشمسية والمتجددة",
          description:
            "دمج الطاقة الشمسية في ضخ المياه وتشغيل المرافق الفلاحية ببطاقة نظيفة ومستدامة.",
        },
        {
          id: "compost",
          title: "تدوير المخلفات وإنتاج السماد",
          description:
            "تحويل بقايا التقليم والمخلفات العضوية إلى سماد طبيعي يعزز خصوبة التربة.",
        },
        {
          id: "biodiversity",
          title: "حماية التربة والتنوع البيولوجي",
          description:
            "تغطية التربة، ودعم التلقيح الطبيعي عبر النحل، والحفاظ على الأصناف المثمرة المحلية.",
        },
      ],
    },
    impact: {
      eyebrow: "الأثر والمجتمع",
      headline: "ننمو معاً، ونصنع الأثر.",
      subtitle:
        "نقيس نجاحنا بمدى ازدهار الإنسان القروي وقدرة أراضينا على العطاء لأجيال قادمة.",
      narrativeTitle: "تمكين المرأة القروية والشباب في صميم مشروعنا التعاوني",
      narrativeBody:
        "تعمل ناتوريلا على بناء سلاسل قيمة محلية عادلة تُشرك النساء القرويات في التحويل والتثمين، وتفتح أمام الشباب آفاقاً مهنية في الفلاحة البيئية الحديثة، بما يعزز الاستقرار والازدهار في القرى المغربية.",
      dataNotice:
        "مؤشرات المتابعة التعاونية: سيتم نشر الأرقام المدققة بعد استكمال توثيق معطيات الموسم.",
      imageAlt:
        "نساء وفلاحو تعاونية قروية مغربية يتعاونون في فرز المحاصيل الطازجة",
      indicators: [
        {
          id: "farmers",
          label: "الفلاحون المحليون المستفيدون",
          placeholderValue: "5",
          statusTag: "قيد التوثيق",
          note: "يتم تحيين الأرقام بعد التدقيق الميداني",
        },
        {
          id: "jobs",
          label: "فرص الشغل القروية المحدثة",
          placeholderValue: "10",
          statusTag: "مؤشر سنوي",
          note: "يشمل مناصب الشغل القارة والموسمية",
        },
        {
          id: "products",
          label: "فئات المنتجات المطوّرة",
          placeholderValue: "4",
          statusTag: "سلاسل مهيكلة",
          note: "بين منتجات موسمية ومشاريع قيد التطوير",
        },
        {
          id: "initiatives",
          label: "المبادرات البيئية المستدامة",
          placeholderValue: "3",
          statusTag: "خارطة خضراء",
          note: "الماء، الطاقة الشمسية، الكمبوست والتنوع",
        },
      ],
    },
    heritage: {
      eyebrow: "التراث والتجربة القروية",
      headline: "اكتشفوا جمال جذورنا.",
      description:
        "أكثر من مجرد نشاط فلاحي، ناتوريلا احتفاء بأرضنا، وتقاليدنا، وأهلنا، وبهاء الطبيعة القروية في المغرب.",
      cta: "اكتشف منطقتنا",
      imageAlt:
        "قرية مغربية تقليدية مبنية بالطين والحجر في جبال الأطلس محاطة ببساتين الكرز والزيتون",
      highlights: ["قرى الأطلس", "بساتين الكرز", "العمارة الترابية", "الضيافة القروية"],
    },
    partnerships: {
      eyebrow: "الشراكات",
      headline: "معاً، ننمو نحو آفاق أرحب.",
      subtitle:
        "نرحب ببناء شراكات متينة مع كل الفاعلين المؤمنين بفلاحة مغربية أخلاقية، مستدامة وذات قيمة مضافة حقيقية.",
      cta: "كن شريكاً معنا",
      profiles: [
        {
          id: "producers",
          title: "المنتجون الفلاحيون",
          description: "تثمين الإنتاج المشترك وضمان الجودة والتتبع.",
        },
        {
          id: "cooperatives",
          title: "الفلاحون والتعاونيات",
          description: "تقاسم المعدات، والإرشاد الفلاحي، والتعاون الترابي.",
        },
        {
          id: "distributors",
          title: "الموزعون ونقاط البيع",
          description: "المتاجر المتخصصة، والفنادق البيئية، وشبكات التوزيع المسؤولة.",
        },
        {
          id: "institutions",
          title: "الشركاء المؤسساتيون",
          description: "برامج التنمية القروية وتثمين المنتجات المجالية.",
        },
        {
          id: "environmental",
          title: "المنظمات البيئية",
          description: "مشاريع تدبير المياه، والزراعة البيئية، وحماية التنوع الحيوي.",
        },
        {
          id: "investors",
          title: "المستثمرون وبرامج التنمية",
          description: "دعم منشآت الطاقة الشمسية، والتحويل المحلي، والسياحة البيئية.",
        },
      ],
    },
    contact: {
      eyebrow: "تواصل معنا",
      headline: "لنزرع معاً عملاً ذا معنى.",
      subtitle:
        "للاستفسار عن منتجاتنا، أو اقتراح شراكة، أو تنظيم زيارة لبساتين التعاونية، يسعدنا استقبال رسالتكم.",
      infoTitle: "بيانات التعاونية",
      locationLabel: "الموقع الترابي",
      locationValue: "ناوور و جبال الأطلس, المغرب",
      emailLabel: "البريد الإلكتروني",
      emailValue: "contact@naturella.info",
      hoursLabel: "أوقات التواصل",
      hoursValue: "الإثنين – السبت • 08:30 – 17:30",
      form: {
        fullName: "الاسم الكامل",
        fullNamePlaceholder: "مثال: سلمى بنعلي",
        email: "البريد الإلكتروني",
        emailPlaceholder: "you@example.com",
        phone: "رقم الهاتف",
        phonePlaceholder: "+212 6 XX XX XX XX",
        organization: "المؤسسة / التعاونية",
        organizationPlaceholder: "اسم الجهة (اختياري)",
        subject: "الموضوع",
        subjects: [
          { value: "general", label: "استفسار عام" },
          { value: "products", label: "المنتجات والتوزيع" },
          { value: "partnership", label: "شراكة وتعاون" },
          { value: "tourism", label: "السياحة القروية وزيارة البساتين" },
          { value: "sustainability", label: "مشاريع الاستدامة والمؤسسات" },
        ],
        message: "الرسالة",
        messagePlaceholder: "اكتب تفاصيل استفسارك أو مقترح الشراكة هنا…",
        submit: "إرسال الرسالة",
        submitting: "جارٍ الإرسال…",
        requiredHint: "الحقول المشار إليها بعلامة (*) إلزامية.",
        errors: {
          fullName: "يرجى إدخال الاسم الكامل.",
          email: "يرجى إدخال بريد إلكتروني صحيح.",
          subject: "يرجى اختيار الموضوع.",
          message: "يرجى كتابة رسالة لا تقل عن 10 أحرف.",
          submitFailed:
            "تعذر إرسال رسالتكم حالياً. يرجى المحاولة مرة أخرى أو مراسلتنا مباشرة على contact@naturella.info.",
        },
        successTitle: "شكراً لتواصلكم معنا.",
        successMessage:
          "تم استلام رسالتكم بنجاح، وسيتواصل معكم فريق التعاونية في أقرب وقت ممكن.",
        sendAnother: "إرسال رسالة أخرى",
      },
    },
    footer: {
      description:
        "تعاونية فلاحية مغربية ملتزمة بالزراعة المستدامة، وتثمين البساتين الأصيلة، وتنمية المجتمعات القروية.",
      navTitle: "التنقل",
      activitiesTitle: "الأنشطة",
      productsTitle: "المنتجات",
      contactTitle: "التواصل",
      privacy: "سياسة الخصوصية",
      terms: "الشروط والأحكام",
      copyright: "ناتوريلا — تعاونية فلاحية مغربية. جميع الحقوق محفوظة.",
      bilingualSignature: "ناتوريلا • Naturella",
      legal: {
        close: "إغلاق",
        privacyTitle: "سياسة الخصوصية",
        privacyBody: [
          "تحرص تعاونية ناتوريلا على حماية معطياتكم الشخصية وفق مبادئ الشفافية واحترام الخصوصية.",
          "تُستعمل البيانات المقدمة عبر استمارة التواصل حصرياً للرد على استفساراتكم وطلبات الشراكة.",
          "لا تتم مشاركة أو بيع بياناتكم لأي طرف ثالث، ويمكنكم طلب تعديلها أو حذفها عبر البريد contact@naturella.info.",
        ],
        termsTitle: "الشروط والأحكام",
        termsBody: [
          "يعرض هذا الموقع رؤية وأنشطة وفئات منتجات التعاونية الفلاحية المغربية ناتوريلا (Naturella).",
          "تم التمييز بوضوح بين المنتجات الموسمية المتوفرة حالياً والفئات التي لا تزال قيد التطوير ضمن خطة التعاونية.",
          "تظل جميع النصوص والصور وعناصر الهوية البصرية محفوظة لصالح ناتوريلا.",
        ],
      },
    },
  },
  en: {
    meta: {
      title: "Naturella (ناتوريلا) — Sustainable Agriculture & Moroccan Heritage",
      description:
        "Moroccan agricultural cooperative dedicated to sustainable farming, cherry orchards, authentic local products, rural development, and environmental stewardship.",
    },
    skipToContent: "Skip to main content",
    nav: {
      home: "Home",
      about: "About",
      activities: "Activities",
      products: "Products",
      sustainability: "Sustainability",
      tools: "Tools",
      diagnostic: "Plant Check",
      assistant: "Voice Advisor",
      weather: "Weather & Drip",
      calendar: "Crop Calendar",
      farm: "My Farm",
      contact: "Contact",
      getInTouch: "Get in Touch",
      menuLabel: "Menu",
      closeMenu: "Close menu",
      languageLabel: "Language",
    },
    hero: {
      eyebrow: "AGRICULTURE • NATURE • HERITAGE",
      headline: "Growing Nature. Cultivating Tomorrow.",
      subtitle:
        "Naturella honors the richness of Moroccan soil through responsible farming, authentic terroir products, and an enduring commitment to rural communities.",
      primaryCta: "Discover Naturella",
      secondaryCta: "Our Products",
      diagnosticCta: "Check Your Plant Free",
      scrollHint: "Scroll",
      imageAlt:
        "Terraced cherry and fruit orchards bathed in warm morning sunlight in the Moroccan Atlas Mountains",
    },
    about: {
      eyebrow: "WHO WE ARE",
      headline: "Rooted in Nature, Driven by Purpose.",
      lead: "Naturella (ناتوريلا) is a Moroccan agricultural cooperative committed to advancing sustainable agriculture, uplifting rural communities, and honoring authentic local harvests.",
      body: "Bridging ancestral Moroccan orchard craft with ecological innovation, we support local farmers, create meaningful roles for rural women and youth, and cultivate lasting value in harmony with the land.",
      imageAltPrimary:
        "Red-earth foothills and lush olive groves surrounding a traditional Moroccan Atlas village",
      imageAltSecondary:
        "Ripe cherries, figs, and pomegranates growing on sunlit orchard branches in Morocco",
      caption: "Cooperative craftsmanship & Moroccan Atlas terroir",
      pillars: [
        {
          id: "authenticity",
          title: "Authenticity",
          description:
            "Celebrating Moroccan agricultural heritage, living traditions, and the purity of local resources.",
        },
        {
          id: "sustainability",
          title: "Sustainability",
          description:
            "Protecting water, soil fertility, and biodiversity through environmentally responsible practices.",
        },
        {
          id: "community",
          title: "Community",
          description:
            "Empowering farmers, rural women, and young people through cooperative solidarity.",
        },
      ],
    },
    activities: {
      eyebrow: "OUR ACTIVITIES",
      headline: "Everything Begins with the Land.",
      subtitle:
        "Eight complementary pillars uniting cultivation, ecological stewardship, artisanal food processing, and rural heritage.",
      items: [
        {
          id: "production",
          number: "01",
          title: "Agricultural Production",
          description:
            "Fruit orchards, seasonal vegetables, and regenerative crops cultivated with respect for natural rhythms.",
          image: "/images/ouirgane-atlas.jpg",
          imageAlt: "Green agricultural orchards nestled in the Moroccan Atlas foothills",
        },
        {
          id: "orchards",
          number: "02",
          title: "Fruit & Orchard Cultivation",
          description:
            "Cherries, apples, peaches, almonds, walnuts, olives, figs, and pomegranates tended across seasons.",
          image: "/images/act-orchards.jpg",
          imageAlt: "Ripe cherries, figs, and pomegranates on sunlit orchard branches",
        },
        {
          id: "services",
          number: "03",
          title: "Agricultural Services",
          description:
            "Precision irrigation, planting, harvesting, orchard pruning, and shared agricultural equipment.",
          image: "/images/act-green.jpg",
          imageAlt: "Drip irrigation lines and healthy green orchard rows",
        },
        {
          id: "processing",
          number: "04",
          title: "Food Processing",
          description:
            "Natural juices, small-batch jams, sun-dried fruits, thoughtful packaging, and regional delicacies.",
          image: "/images/act-processing.jpg",
          imageAlt: "Artisanal glass jars of cherry jam, honey, and dried figs on stone",
        },
        {
          id: "livestock",
          number: "05",
          title: "Livestock & Beekeeping",
          description:
            "Sheep, goats, cattle, pure mountain honey, and integrated pasture-friendly farming.",
          image: "/images/act-beekeeping.jpg",
          imageAlt: "Wooden apiary hives nestled in a wildflower olive meadow",
        },
        {
          id: "distribution",
          number: "06",
          title: "Local Products & Distribution",
          description:
            "Brand stewardship, eco-conscious packaging, e-commerce readiness, and regional distribution.",
          image: "/images/impact-community.jpg",
          imageAlt: "Woven baskets and wooden crates filled with freshly harvested produce",
        },
        {
          id: "green",
          number: "07",
          title: "Green Agriculture",
          description:
            "Composting, organic fertilizers, solar energy, water conservation, and agricultural waste recycling.",
          image: "/images/act-green.jpg",
          imageAlt: "Solar arrays beside organic compost soil and irrigated orchard trees",
        },
        {
          id: "tourism",
          number: "08",
          title: "Rural Tourism",
          description:
            "Immersive farm experiences, educational workshops, and discovery of Morocco's rural heritage.",
          image: "/images/heritage-atlas.jpg",
          imageAlt: "Traditional earthen village in the Atlas mountains surrounded by orchards",
        },
      ],
    },
    products: {
      eyebrow: "PRODUCT CATEGORIES",
      headline: "Nature's Finest, Naturally Yours.",
      subtitle:
        "Explore the agricultural categories cultivated and developed by our cooperative, distinguishing seasonal availability from upcoming product lines.",
      disclaimer:
        "Transparency note: These categories reflect Naturella's agricultural portfolio and cooperative roadmap, clearly separating seasonal harvests from products currently in development.",
      filterAll: "All Categories",
      filterAvailable: "Seasonal & Available",
      filterUpcoming: "Planned / In Development",
      cta: "Explore Our Products",
      inquireItem: "Inquire",
      items: [
        {
          id: "fresh-fruits",
          title: "Fresh Fruits",
          subtitle: "Orchard harvests",
          description:
            "Mountain apples, fragrant peaches, figs, and pomegranates harvested at peak ripeness.",
          status: "available",
          statusLabel: "Seasonal Availability",
          seasonNote: "Subject to harvest calendar",
          image: "/images/impact-community.jpg",
          imageAlt: "Freshly harvested Moroccan fruits sorted in woven baskets",
        },
        {
          id: "cherries-orchard",
          title: "Cherries & Orchard Fruits",
          subtitle: "Signature mountain crop",
          description:
            "Plump Atlas cherries and stone fruits grown in high-altitude Moroccan orchards.",
          status: "available",
          statusLabel: "Seasonal Availability",
          seasonNote: "Spring & early summer harvest",
          image: "/images/act-orchards.jpg",
          imageAlt: "Deep red cherries and figs on sunlit branches",
        },
        {
          id: "organic-vegetables",
          title: "Organic Vegetables",
          subtitle: "Field-grown produce",
          description:
            "Seasonal vegetables grown without synthetic inputs in compost-enriched soil.",
          status: "available",
          statusLabel: "Seasonal Availability",
          seasonNote: "Local short-chain supply",
          image: "/images/hero-orchard.jpg",
          imageAlt: "Green agricultural terraces in Morocco",
          hidden: true,
        },
        {
          id: "honey-beekeeping",
          title: "Honey & Beekeeping Products",
          subtitle: "Mountain apiaries",
          description:
            "Raw wildflower, thyme, and blossom honey harvested gently to support thriving bee colonies.",
          status: "available",
          statusLabel: "Limited Seasonal Lots",
          seasonNote: "Cold-extracted raw honey",
          image: "/images/act-beekeeping.jpg",
          imageAlt: "Apiary hives in a wildflower meadow",
          hidden: true,
        },
        {
          id: "natural-jams",
          title: "Natural Jams",
          subtitle: "Artisanal preservation",
          description:
            "Small-batch cherry, fig, and orchard fruit preserves crafted to highlight pure fruit flavor.",
          status: "upcoming",
          statusLabel: "Planned / Upcoming",
          seasonNote: "Processing line in preparation",
          image: "/images/act-processing.jpg",
          imageAlt: "Artisanal glass jar of dark cherry jam and honey",
        },
        {
          id: "dried-fruits",
          title: "Dried Fruits",
          subtitle: "Sun-cured traditions",
          description:
            "Sun-dried figs, almonds, walnuts, and orchard fruits curated for year-round enjoyment.",
          status: "upcoming",
          statusLabel: "Planned / Upcoming",
          seasonNote: "Packaging stage in progress",
          image: "/images/act-processing.jpg",
          imageAlt: "Sun-dried figs arranged on warm travertine stone",
          hidden: true,
        },
        {
          id: "organic-fertilizers",
          title: "Organic Fertilizers",
          subtitle: "Circular soil health",
          description:
            "Nutrient-dense compost and organic soil amendments produced from recycled orchard biomass.",
          status: "upcoming",
          statusLabel: "In Development",
          seasonNote: "Pilot composting initiative",
          image: "/images/act-green.jpg",
          imageAlt: "Rich dark organic compost around irrigated trees",
        },
        {
          id: "aromatic-plants",
          title: "Aromatic & Medicinal Plants",
          subtitle: "Moroccan botanicals",
          description:
            "Wild thyme, rosemary, verbena, and lavender celebrating Morocco's botanical diversity.",
          status: "upcoming",
          statusLabel: "Planned / Upcoming",
          seasonNote: "Botanical line under development",
          image: "/images/prod-herbs.jpg",
          imageAlt: "Blossoming rosemary and wild Mediterranean aromatic flora",
          hidden: true,
        },
      ],
    },
    sustainability: {
      eyebrow: "SUSTAINABLE APPROACH",
      headline: "Growing with Nature, Not Against It.",
      subtitle:
        "Every decision inside our cooperative is guided by ecological balance, water stewardship, and long-term soil vitality.",
      commitments: [
        {
          id: "water",
          title: "Water Conservation",
          description:
            "Efficient drip irrigation and moisture retention practices protecting precious mountain water tables.",
        },
        {
          id: "solar",
          title: "Renewable Solar Energy",
          description:
            "Integrating solar pumping and clean energy across agricultural operations to lower emissions.",
        },
        {
          id: "compost",
          title: "Organic Waste Recycling",
          description:
            "Transforming orchard prunings and natural residues into living compost that nourishes the earth.",
        },
        {
          id: "biodiversity",
          title: "Soil & Biodiversity Care",
          description:
            "Cover cropping, pollinator-friendly meadows, and conservation of heritage Moroccan fruit varieties.",
        },
      ],
    },
    impact: {
      eyebrow: "OUR IMPACT",
      headline: "Growing Together, Creating Impact.",
      subtitle:
        "True growth is measured by thriving rural livelihoods, empowered families, and resilient ecosystems.",
      narrativeTitle: "Empowering rural women, youth, and farming communities across Morocco",
      narrativeBody:
        "By organizing fair local value chains, Naturella fosters dignified opportunities where rural women lead artisanal food preparation, young professionals embrace sustainable agri-tech, and smallholders gain shared market access.",
      dataNotice:
        "Reporting integrity: Verified quantitative figures will replace placeholders once seasonal cooperative audits are finalized.",
      imageAlt:
        "Moroccan cooperative women and farmers sorting freshly harvested produce under olive trees",
      indicators: [
        {
          id: "farmers",
          label: "Local Farmers Supported",
          placeholderValue: "5",
          statusTag: "Pending Verification",
          note: "Baseline census currently in consolidation",
        },
        {
          id: "jobs",
          label: "Rural Jobs Created",
          placeholderValue: "10",
          statusTag: "Annual Metric",
          note: "Covers direct cooperative & seasonal roles",
        },
        {
          id: "products",
          label: "Agricultural Products Developed",
          placeholderValue: "4",
          statusTag: "Core Categories",
          note: "Seasonal harvests & upcoming lines",
        },
        {
          id: "initiatives",
          label: "Sustainable Initiatives",
          placeholderValue: "3",
          statusTag: "Green Roadmap",
          note: "Water, solar, compost & biodiversity",
        },
      ],
    },
    heritage: {
      eyebrow: "HERITAGE & RURAL LIFE",
      headline: "Discover the Beauty of Our Roots.",
      description:
        "More than agriculture, Naturella is a celebration of our land, traditions, people, and the beauty of rural Morocco.",
      cta: "Discover Our Region",
      imageAlt:
        "Traditional Moroccan Atlas mountain village with earthen architecture surrounded by blooming orchards",
      highlights: [
        "Atlas Villages",
        "Cherry Orchards",
        "Earthen Architecture",
        "Rural Hospitality",
      ],
    },
    partnerships: {
      eyebrow: "PARTNERSHIPS",
      headline: "Together, We Grow Further.",
      subtitle:
        "We partner with producers, institutions, retailers, and impact organizations who share our dedication to ethical Moroccan agriculture.",
      cta: "Become a Partner",
      profiles: [
        {
          id: "producers",
          title: "Agricultural Producers",
          description: "Collective quality standards, harvest aggregation, and shared value.",
        },
        {
          id: "cooperatives",
          title: "Farmers & Cooperatives",
          description: "Equipment pooling, agronomic exchange, and territorial solidarity.",
        },
        {
          id: "distributors",
          title: "Distributors & Retailers",
          description: "Fine grocers, boutique hospitality, and responsible retail partners.",
        },
        {
          id: "institutions",
          title: "Institutional Partners",
          description: "Public rural development initiatives and regional terroir programs.",
        },
        {
          id: "environmental",
          title: "Environmental Organizations",
          description: "Watershed conservation, agroecology, and biodiversity protection.",
        },
        {
          id: "investors",
          title: "Investors & Development Programs",
          description: "Backing solar infrastructure, local processing, and eco-tourism.",
        },
      ],
    },
    contact: {
      eyebrow: "GET IN TOUCH",
      headline: "Let's Grow Something Meaningful.",
      subtitle:
        "Whether you are exploring our seasonal products, proposing a partnership, or planning a cooperative visit, we would love to hear from you.",
      infoTitle: "Cooperative Details",
      locationLabel: "Region",
      locationValue: "Naour & Middle Atlas Foothills, Morocco",
      emailLabel: "Email",
      emailValue: "contact@naturella.info",
      hoursLabel: "Hours",
      hoursValue: "Monday – Saturday • 08:30 – 17:30",
      form: {
        fullName: "Full Name",
        fullNamePlaceholder: "e.g. Salma Benali",
        email: "Email",
        emailPlaceholder: "you@example.com",
        phone: "Phone",
        phonePlaceholder: "+212 6 XX XX XX XX",
        organization: "Organization",
        organizationPlaceholder: "Company or cooperative (optional)",
        subject: "Subject",
        subjects: [
          { value: "general", label: "General Inquiry" },
          { value: "products", label: "Products & Distribution" },
          { value: "partnership", label: "Cooperative Partnership" },
          { value: "tourism", label: "Rural Tourism & Orchard Visits" },
          { value: "sustainability", label: "Sustainability & Institutions" },
        ],
        message: "Message",
        messagePlaceholder: "Tell us about your project, inquiry, or partnership idea…",
        submit: "Send Message",
        submitting: "Sending…",
        requiredHint: "Fields marked with an asterisk (*) are required.",
        errors: {
          fullName: "Please enter your full name.",
          email: "Enter a valid email address (e.g. you@example.com).",
          subject: "Please choose a subject.",
          message: "Please write a message of at least 10 characters.",
          submitFailed:
            "Unable to send your message right now. Please try again or email us directly at contact@naturella.info.",
        },
        successTitle: "Thank you for reaching out.",
        successMessage:
          "Your message has been received by our cooperative team. We will respond shortly.",
        sendAnother: "Send another message",
      },
    },
    footer: {
      description:
        "Moroccan agricultural cooperative dedicated to sustainable farming, authentic orchards, and thriving rural communities.",
      navTitle: "Navigation",
      activitiesTitle: "Our Activities",
      productsTitle: "Our Products",
      contactTitle: "Contact Information",
      privacy: "Privacy Policy",
      terms: "Terms & Conditions",
      copyright: "Naturella — Moroccan Agricultural Cooperative. All rights reserved.",
      bilingualSignature: "Naturella • ناتوريلا",
      legal: {
        close: "Close",
        privacyTitle: "Privacy Policy",
        privacyBody: [
          "Naturella respects your privacy and handles personal contact details with care and transparency.",
          "Information submitted through our contact form is used solely to respond to your inquiry, partnership proposal, or product request.",
          "We never sell or share your personal details with third-party marketers. You may request deletion at any time via contact@naturella.info.",
        ],
        termsTitle: "Terms & Conditions",
        termsBody: [
          "This website presents the mission, sustainable agricultural activities, and product categories of the Moroccan cooperative Naturella (ناتوريلا).",
          "Seasonal products and upcoming initiatives are explicitly differentiated to ensure accurate and transparent communication.",
          "All editorial copy, photography, and visual identity assets remain the property of Naturella.",
        ],
      },
    },
  },
};
