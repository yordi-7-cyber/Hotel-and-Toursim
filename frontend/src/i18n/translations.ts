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
    pendingApprovalTitle: string;
    pendingApprovalNotice: string;
  };
  admin: {
    pendingUsers: string;
    loadingPendingUsers: string;
    noPendingUsers: string;
    approve: string;
    approving: string;
    reject: string;
    rejecting: string;
    approvedSuccess: string;
    rejectedSuccess: string;
  };
  upload: {
    chooseFile: string;
    uploading: string;
    anyFileHint: string;
    titleRequired: string;
    tooLarge: string;
    success: string;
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
      pendingApprovalTitle: 'Pending Admin Approval',
      pendingApprovalNotice: 'Your account has been created and is pending administrator approval. You will be able to sign in once approved.',
    },
    admin: {
      pendingUsers: 'Pending Users',
      loadingPendingUsers: 'Loading pending users...',
      noPendingUsers: 'No students are awaiting approval.',
      approve: 'Approve',
      approving: 'Approving...',
      reject: 'Reject',
      rejecting: 'Rejecting...',
      approvedSuccess: 'Student approved.',
      rejectedSuccess: 'Student rejected.',
    },
    upload: {
      chooseFile: 'Choose File',
      uploading: 'Uploading...',
      anyFileHint: 'Any file type accepted; max 50MB',
      titleRequired: 'Please enter a title',
      tooLarge: 'File size must be less than 50MB',
      success: 'File uploaded successfully',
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
    auth: {
      signIn: 'ግባ',
      signUp: 'ተመዝገብ',
      signOut: 'ውጣ',
      pendingApprovalTitle: 'የአስተዳዳሪ ፈቃድ በመጠባበቅ ላይ',
      pendingApprovalNotice: 'መለያዎ ተፈጥሯል እና የአስተዳዳሪ ፈቃድ በመጠባበቅ ላይ ነው። ከተፈቀደ በኋላ መግባት ይችላሉ።',
    },
    admin: {
      pendingUsers: 'ፈቃድ የሚጠባበቁ ተጠቃሚዎች',
      loadingPendingUsers: 'ፈቃድ የሚጠባበቁ ተጠቃሚዎች በመጫን ላይ...',
      noPendingUsers: 'ፈቃድ የሚጠባበቅ ተማሪ የለም።',
      approve: 'ፍቀድ',
      approving: 'በመፍቀድ ላይ...',
      reject: 'ከልክል',
      rejecting: 'በመከልከል ላይ...',
      approvedSuccess: 'ተማሪው ተፈቅዷል።',
      rejectedSuccess: 'ተማሪው ተከልክሏል።',
    },
    upload: {
      chooseFile: 'ፋይል ይምረጡ',
      uploading: 'በመስቀል ላይ...',
      anyFileHint: 'ማንኛውም የፋይል አይነት ይፈቀዳል፤ ከፍተኛው 50MB',
      titleRequired: 'እባክዎ ርዕስ ያስገቡ',
      tooLarge: 'የፋይሉ መጠን ከ50MB በታች መሆን አለበት',
      success: 'ፋይሉ በተሳካ ሁኔታ ተሰቅሏል',
    },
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
    auth: {
      signIn: 'Seeni',
      signUp: 'Galmaa’i',
      signOut: 'Ba’i',
      pendingApprovalTitle: 'Hayyama Bulchaa Eegaa Jira',
      pendingApprovalNotice: 'Herregni keessan uumameera, hayyama bulchaa eegaa jira. Erga hayyamamee booda seenuu dandeessu.',
    },
    admin: {
      pendingUsers: 'Fayyadamtoota Hayyama Eegan',
      loadingPendingUsers: 'Fayyadamtoonni hayyama eegan fe’amaa jiru...',
      noPendingUsers: 'Barataan hayyama eegu hin jiru.',
      approve: 'Hayyami',
      approving: 'Hayyamaa jira...',
      reject: 'Kuffisi',
      rejecting: 'Kuffisaa jira...',
      approvedSuccess: 'Barataan hayyamameera.',
      rejectedSuccess: 'Barataan kuffifameera.',
    },
    upload: {
      chooseFile: 'Faayila Filadhu',
      uploading: 'Ol-kaa’amaa jira...',
      anyFileHint: 'Gosa faayilaa kamiyyuu ni hayyamama; hanga 50MB',
      titleRequired: 'Maaloo mata-duree galchaa',
      tooLarge: 'Hammi faayilaa 50MB gadi ta’uu qaba',
      success: 'Faayilli milkaa’inaan ol-kaa’ameera',
    },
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
