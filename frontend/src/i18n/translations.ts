export type Language = 'en' | 'am' | 'fr' | 'so' | 'om';

type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

export interface Translations {
  // Navigation
  nav: {
    home: string;
    department: string;
    curriculum: string;
    seniorBank: string;
    freshmanGuide: string;
    freshmanHub: string;
    documents: string;
    askSenior: string;
    language: string;
    internships: string;
    events: string;
    showcase: string;
    about: string;
  };
  home: {
    campusHighlights: string;
    heroTitle: string;
    heroDescription: string;
    exploreDepartment: string;
    programDossier: string;
    programIntro: string;
    heritageHeading: string;
    rationaleHeading: string;
    admissionHeading: string;
    graduationHeading: string;
    degreeHeading: string;
    studentMentors: string;
  };
  // Auth
  auth: {
    signIn: string;
    signUp: string;
    signOut: string;
    email: string;
    password: string;
    displayName: string;
    welcomeBack: string;
    createAccount: string;
    alreadyHaveAccount: string;
    dontHaveAccount: string;
    or: string;
  };
  // Common
  common: {
    loading: string;
    error: string;
    success: string;
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    view: string;
    search: string;
    filter: string;
    clear: string;
    close: string;
    next: string;
    previous: string;
    submit: string;
  };
  // Status
  status: {
    draft: string;
    pending: string;
    approved: string;
    published: string;
    rejected: string;
    archived: string;
  };
  // Roles
  roles: {
    student: string;
    verified_student: string;
    senior_contributor: string;
    moderator: string;
    reviewer: string;
    focal_person: string;
    admin: string;
  };
  // Empty states
  empty: {
    noResults: string;
    noContent: string;
    noQuestions: string;
    noResources: string;
  };
  // Dates
  dates: {
    today: string;
    yesterday: string;
    daysAgo: string;
    weeksAgo: string;
    monthsAgo: string;
  };
}

export const translations: Record<Language, DeepPartial<Translations>> = {
  en: {
    nav: {
      home: 'Home',
      department: 'Department',
      curriculum: 'Curriculum',
      seniorBank: 'Senior Bank',
      freshmanGuide: 'Freshman Guide',
      freshmanHub: 'Freshman Hub',
      documents: 'Documents',
      askSenior: 'Ask a Senior',
      language: 'Language',
      internships: 'Internships',
      events: 'Events',
      showcase: 'Showcase',
      about: 'About',
    },
    home: {
      campusHighlights: 'Campus highlights',
      heroTitle: 'Welcome to Tourism and Hotel Management',
      heroDescription: 'Education for responsible tourism, thoughtful service, and Ethiopia’s next generation of hospitality leaders.',
      exploreDepartment: 'Explore Department',
      programDossier: 'Program dossier',
      programIntro: 'One connected story',
      heritageHeading: 'From agricultural college to a comprehensive university',
      rationaleHeading: 'Professional knowledge rooted in place',
      admissionHeading: 'Routes into the program',
      graduationHeading: 'Credits, practical experience, and academic standing',
      degreeHeading: 'The qualification',
      studentMentors: 'Student mentors',
    },
    auth: {
      signIn: 'Sign In',
      signUp: 'Sign Up',
      signOut: 'Sign Out',
      email: 'Email',
      password: 'Password',
      displayName: 'Full Name',
      welcomeBack: 'Welcome back',
      createAccount: 'Create your account',
      alreadyHaveAccount: 'Already have an account?',
      dontHaveAccount: "Don't have an account?",
      or: 'or',
    },
    common: {
      loading: 'Loading...',
      error: 'Error',
      success: 'Success',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      view: 'View',
      search: 'Search',
      filter: 'Filter',
      clear: 'Clear',
      close: 'Close',
      next: 'Next',
      previous: 'Previous',
      submit: 'Submit',
    },
    status: {
      draft: 'Draft',
      pending: 'Pending Review',
      approved: 'Approved',
      published: 'Published',
      rejected: 'Rejected',
      archived: 'Archived',
    },
    roles: {
      student: 'Student',
      verified_student: 'Verified Student',
      senior_contributor: 'Senior Contributor',
      moderator: 'Moderator',
      reviewer: 'Reviewer',
      focal_person: 'Focal Person',
      admin: 'Administrator',
    },
    empty: {
      noResults: 'No results found',
      noContent: 'No content available',
      noQuestions: 'No questions yet',
      noResources: 'No resources available',
    },
    dates: {
      today: 'Today',
      yesterday: 'Yesterday',
      daysAgo: '{count} days ago',
      weeksAgo: '{count} weeks ago',
      monthsAgo: '{count} months ago',
    },
  },
  fr: {
    nav: {
      home: 'Accueil',
      department: 'Département',
      curriculum: 'Programme',
      seniorBank: 'Banque des étudiants',
      freshmanGuide: 'Guide des nouveaux étudiants',
      freshmanHub: 'Hub Première Année',
      documents: 'Documents',
      askSenior: 'Demander à un Senior',
      language: 'Langue',
      internships: 'Stages',
      events: 'Événements',
      showcase: 'Vitrine',
      about: 'À propos',
    },
    home: {
      campusHighlights: 'La vie du campus',
      heroTitle: 'Bienvenue dans le tourisme et l’hôtellerie',
      heroDescription: 'Une formation au tourisme responsable et aux services hôteliers pour la prochaine génération de professionnels éthiopiens.',
      exploreDepartment: 'Découvrir le département',
      programDossier: 'Dossier du programme',
      programIntro: 'Une histoire commune',
      heritageHeading: 'Du collège agricole à une université complète',
      rationaleHeading: 'Des compétences professionnelles ancrées dans leur territoire',
      admissionHeading: 'Accéder au programme',
      graduationHeading: 'Crédits, expérience pratique et exigences universitaires',
      degreeHeading: 'Le diplôme',
      studentMentors: 'Mentors étudiants',
    },
    auth: {
      signIn: 'Se connecter',
      signUp: "S'inscrire",
      signOut: 'Se déconnecter',
      email: 'Email',
      password: 'Mot de passe',
      displayName: 'Nom complet',
      welcomeBack: 'Bon retour',
      createAccount: 'Créez votre compte',
      alreadyHaveAccount: 'Vous avez déjà un compte?',
      dontHaveAccount: "Vous n'avez pas de compte?",
      or: 'ou',
    },
    common: {
      loading: 'Chargement...',
      error: 'Erreur',
      success: 'Succès',
      save: 'Enregistrer',
      cancel: 'Annuler',
      delete: 'Supprimer',
      edit: 'Modifier',
      view: 'Voir',
      search: 'Rechercher',
      filter: 'Filtrer',
      clear: 'Effacer',
      close: 'Fermer',
      next: 'Suivant',
      previous: 'Précédent',
      submit: 'Soumettre',
    },
    status: {
      draft: 'Brouillon',
      pending: 'En attente de révision',
      approved: 'Approuvé',
      published: 'Publié',
      rejected: 'Rejeté',
      archived: 'Archivé',
    },
    roles: {
      student: 'Étudiant',
      verified_student: 'Étudiant Vérifié',
      senior_contributor: 'Contributeur Senior',
      moderator: 'Modérateur',
      reviewer: 'Réviseur',
      focal_person: 'Personne Focale',
      admin: 'Administrateur',
    },
    empty: {
      noResults: 'Aucun résultat trouvé',
      noContent: 'Aucun contenu disponible',
      noQuestions: 'Aucune question pour le moment',
      noResources: 'Aucune ressource disponible',
    },
    dates: {
      today: "Aujourd'hui",
      yesterday: 'Hier',
      daysAgo: 'il y a {count} jours',
      weeksAgo: 'il y a {count} semaines',
      monthsAgo: 'il y a {count} mois',
    },
  },
  am: {
    nav: {
      home: 'መነሻ',
      department: 'የትምህርት ክፍል',
      curriculum: 'ሥርዓተ ትምህርት',
      internships: 'የሥራ ልምምድ',
      language: 'ቋንቋ',
      seniorBank: 'የከፍተኛ ተማሪዎች ማዕከል',
      freshmanGuide: 'የአዲስ ተማሪ መመሪያ',
    },
    home: {
      campusHighlights: 'የግቢ ዝግጅቶች',
      heroTitle: 'ወደ ቱሪዝምና ሆቴል ማኔጅመንት እንኳን በደህና መጡ',
      heroDescription: 'ለኃላፊነት ያለው ቱሪዝምና ሙያዊ አገልግሎት የሚያዘጋጅ ትምህርት።',
      exploreDepartment: 'የትምህርት ክፍሉን ይመልከቱ',
      programDossier: 'የፕሮግራሙ መግለጫ',
      programIntro: 'የተያያዘ ታሪክ',
      heritageHeading: 'ከግብርና ኮሌጅ ወደ ሁሉን አቀፍ ዩኒቨርሲቲ',
      rationaleHeading: 'በአካባቢው የተመሠረተ ሙያዊ እውቀት',
      admissionHeading: 'ወደ ፕሮግራሙ የመግቢያ መንገዶች',
      graduationHeading: 'ክሬዲት፣ ተግባራዊ ልምድና የትምህርት መስፈርቶች',
      degreeHeading: 'የዲግሪ መመደቢያ',
      studentMentors: 'የተማሪ አማካሪዎች',
    },
    auth: { signIn: 'ግባ' },
  },
  so: {
    nav: {
      home: 'Bogga hore',
      department: 'Waaxda',
      curriculum: 'Manhajka',
      internships: 'Tababarka shaqada',
      language: 'Luqadda',
      seniorBank: 'Xarunta ardayda sare',
      freshmanGuide: 'Hagaha ardayda cusub',
    },
    home: {
      campusHighlights: 'Waxyaabaha ka socda jaamacadda',
      heroTitle: 'Ku soo dhawoow Maamulka Dalxiiska iyo Huteelada',
      heroDescription: 'Waxbarasho u diyaarinaysa jiilka cusub ee xirfadlayaasha dalxiiska iyo adeegga Itoobiya.',
      exploreDepartment: 'Baadh waaxda',
      programDossier: 'Macluumaadka barnaamijka',
      programIntro: 'Sheeko isku xidhan',
      heritageHeading: 'Kulliyadda beeraha ilaa jaamacad dhamaystiran',
      rationaleHeading: 'Aqoon xirfadeed oo ku salaysan deegaanka',
      admissionHeading: 'Sida barnaamijka loo galo',
      graduationHeading: 'Dhibcaha, waayo-aragnimada iyo shuruudaha waxbarasho',
      degreeHeading: 'Shahaadada',
      studentMentors: 'La-taliyeyaasha ardayda',
    },
    auth: { signIn: 'Soo gal' },
  },
  om: {
    nav: {
      home: 'Fuula jalqabaa',
      department: 'Muummee',
      curriculum: 'Karoora barnootaa',
      internships: 'Shaakala hojii',
      language: 'Afaan',
      seniorBank: 'Madda barattoota waggaa ol’aanaa',
      freshmanGuide: 'Qajeelfama barattoota haaraa',
    },
    home: {
      campusHighlights: 'Sochiiwwan mooraa',
      heroTitle: 'Baga gara Bulchiinsa Turizimii fi Hoteelatti nagaan dhuftan',
      heroDescription: 'Barnoota turizimii itti gaafatamummaa qabuufi tajaajila ogummaa qopheessu.',
      exploreDepartment: 'Muummee daawwadhaa',
      programDossier: 'Ibsa sagantaa',
      programIntro: 'Seenaa walitti hidhame',
      heritageHeading: 'Kolleejjii qonnaa irraa gara yunivarsiitii bal’aatti',
      rationaleHeading: 'Beekumsa ogummaa naannoo irratti hundaa’e',
      admissionHeading: 'Karaa saganticha itti seenan',
      graduationHeading: 'Kireeditii, muuxannoo hojii fi ulaagaalee barnootaa',
      degreeHeading: 'Sadarkaa digirii',
      studentMentors: 'Gorsitoota barattootaa',
    },
    auth: { signIn: 'Seeni' },
  },
};

export function getTranslation(lang: Language, key: string): string {
  const keys = key.split('.');
  const lookup = (source: DeepPartial<Translations>): unknown => {
    let value: unknown = source;
    for (const part of keys) {
      if (typeof value !== 'object' || value === null) return undefined;
      value = (value as Record<string, unknown>)[part];
    }
    return value;
  };

  const selected = lookup(translations[lang]);
  const fallback = lookup(translations.en);
  return typeof selected === 'string' ? selected : typeof fallback === 'string' ? fallback : key;
}

export function formatTranslation(template: string, params: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(params[key] ?? ''));
}
