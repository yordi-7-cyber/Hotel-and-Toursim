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
  // Curriculum
  curriculum: {
    title: string;
    subtitle: string;
    academicResources: string;
    yearLabel: string;
    semesterLabel: string;
    pendingUpload: string;
    available: string;
    courses: string;
    credits: string;
    showScheduledCourses: string;
    currentClassSchedule: string;
    previewSchedule: string;
    downloadSchedule: string;
    preview: string;
    download: string;
    uploadSemesterPaper: string;
    uploading: string;
  };
  // FreshmanGuide
  freshmanGuide: {
    title: string;
    eyebrow: string;
    heroTitle: string;
    welcomeParagraph1: string;
    welcomeParagraph2: string;
    welcomeParagraph3: string;
    facultySignature: string;
    atAGlance: string;
    yourRoadmap: string;
    years: string;
    regularDegree: string;
    minCGPA: string;
    graduationStandard: string;
    fieldPlacements: string;
    practicalInternships: string;
    admissionPathway: string;
    admissionDetails: string;
    degreeWithRoom: string;
    whereThisTakesYou: string;
    careerSubtitle: string;
    livingLab: string;
    whyStudyHere: string;
    whyStudySubtitle: string;
    successChecklist: string;
    studentFamilyGuide: string;
    frequentlyAsked: string;
    faqSubtitle: string;
  };
  // Internships
  internships: {
    title: string;
    eyebrow: string;
    subtitle: string;
    searchPlaceholder: string;
    allLocations: string;
    allCategories: string;
    addPlacement: string;
    published: string;
    category: string;
    eligibility: string;
    applyButton: string;
    signInToApply: string;
    studentRequired: string;
    editPlacement: string;
    addNewPlacement: string;
    placementTitle: string;
    hostOrganization: string;
    location: string;
    categoryFields: string;
    description: string;
    status: string;
    draft: string;
    closed: string;
    archived: string;
    saving: string;
    savePlacement: string;
    applyTo: string;
    fullName: string;
    email: string;
    yearOfStudy: string;
    selectYear: string;
    year: string;
    currentCGPA: string;
    preferredDepartment: string;
    motivationNote: string;
    submitting: string;
    submitApplication: string;
  };
  // LanguageHub
  languageHub: {
    title: string;
    eyebrow: string;
    subtitle: string;
    searchResources: string;
    allCategories: string;
    allLanguages: string;
    manageResources: string;
    adminTools: string;
    addResource: string;
    editResource: string;
    uploadBook: string;
    category: string;
    language: string;
    titleLabel: string;
    notes: string;
    httpsUrl: string;
    file: string;
    fileDescription: string;
    markVerified: string;
    samplePlaceholder: string;
    visibleToStudents: string;
    saveChanges: string;
    cancel: string;
    availableResources: string;
    resources: string;
    noMatchingResources: string;
    book: string;
    website: string;
    youtube: string;
    telegram: string;
    english: string;
    amharic: string;
    french: string;
    somali: string;
    oromo: string;
    multiLanguage: string;
    sampleAdmin: string;
    verifiedLink: string;
    hidePreview: string;
    previewFile: string;
    download: string;
    openVerifiedLink: string;
    awaitingVerification: string;
    edit: string;
    delete: string;
  };
  // SeniorDocsBank
  seniorDocsBank: {
    title: string;
    eyebrow: string;
    subtitle: string;
    uploadMedia: string;
    titleRequired: string;
    enterTitle: string;
    category: string;
    description: string;
    chooseFile: string;
    uploading: string;
    fileTypes: string;
    archivesAlbums: string;
    items: string;
    uploadedMedia: string;
    editFolder: string;
    saveFolder: string;
    cancel: string;
    fieldWork: string;
    labWork: string;
    training: string;
    events: string;
    general: string;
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
      heroDescription: "Education for responsible tourism, thoughtful service, and Ethiopia's next generation of hospitality leaders.",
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
    curriculum: {
      title: 'Curriculum & Semester Papers',
      subtitle: 'Review the harmonized course outlines and open or download semester papers published by the department.',
      academicResources: 'Academic resources',
      yearLabel: 'Academic year',
      semesterLabel: 'Semester',
      pendingUpload: 'Pending Upload',
      available: 'Available',
      courses: 'courses',
      credits: 'credits',
      showScheduledCourses: 'Show scheduled courses',
      currentClassSchedule: 'Current class schedule',
      previewSchedule: 'Preview schedule',
      downloadSchedule: 'Download schedule',
      preview: 'Preview',
      download: 'Download',
      uploadSemesterPaper: 'Upload semester paper',
      uploading: 'Uploading…',
    },
    freshmanGuide: {
      title: 'Freshman Guide',
      eyebrow: 'FRESHMAN ORIENTATION & ACADEMIC ROADMAP • HARAMAYA UNIVERSITY',
      heroTitle: "Your Journey to Shape Ethiopia's Hospitality Future Starts Here.",
      welcomeParagraph1: 'Welcome to Haramaya University and to a community ready to help you find your place in tourism and hotel management. Your first year is a beginning: a chance to build confidence, curiosity, and the habits that will carry you through a rewarding academic journey.',
      welcomeParagraph2: "Across four years, you will connect the story of Ethiopia's destinations with the craft of thoughtful service. You will learn alongside classmates, faculty, and industry partners, and put your knowledge to work through practical learning and field placements.",
      welcomeParagraph3: 'Ask questions, make use of the support around you, and stay open to every experience. The people and places you encounter here can help shape a more welcoming, sustainable future for the country and for you.',
      facultySignature: '— Faculty of Tourism & Hotel Management, College of Social Sciences & Humanities',
      atAGlance: 'AT A GLANCE',
      yourRoadmap: 'Your academic roadmap',
      years: 'Years',
      regularDegree: 'Regular B.A. Degree (8 Semesters)',
      minCGPA: 'Min CGPA',
      graduationStandard: 'Graduation Standard (Zero F/Fx/NG/I grades)',
      fieldPlacements: 'Field & Industry Placements',
      practicalInternships: 'Practical Hotel & Tour Internships',
      admissionPathway: 'Admission pathway',
      admissionDetails: 'Entry via Social Science Freshman Stream at Haramaya University (or accredited related diploma with 2+ years experience).',
      degreeWithRoom: 'A degree with room to grow',
      whereThisTakesYou: 'Where This Degree Takes You',
      careerSubtitle: 'Build a career across the places, services, and experiences that bring people together.',
      livingLab: 'Eastern Ethiopia living laboratory',
      whyStudyHere: 'Why Study Tourism at Haramaya University?',
      whyStudySubtitle: 'Eastern Ethiopia is a classroom beyond campus: a place to study heritage, nature, hospitality, and the connections that make destinations meaningful.',
      successChecklist: '4-Year Freshman Success Checklist',
      studentFamilyGuide: 'Student and family guide',
      frequentlyAsked: 'Frequently Asked Questions',
      faqSubtitle: 'Everything incoming students and parents need to know about studying Tourism & Hotel Management in Ethiopia.',
    },
    internships: {
      title: 'Internships & Industry Placements',
      eyebrow: 'Learn by doing',
      subtitle: 'Explore Ethiopian hospitality, aviation, heritage, and ecotourism placements. Review each location and eligibility notes before applying.',
      searchPlaceholder: 'Search organization or field',
      allLocations: 'All locations',
      allCategories: 'All categories',
      addPlacement: 'Add placement',
      published: 'published',
      category: 'Category',
      eligibility: 'Eligibility',
      applyButton: 'Apply / Eligibility Form',
      signInToApply: 'Sign in to apply',
      studentRequired: 'Student account required',
      editPlacement: 'Edit placement',
      addNewPlacement: 'Add placement',
      placementTitle: 'Placement title',
      hostOrganization: 'Host organization',
      location: 'Location',
      categoryFields: 'Category / fields',
      description: 'Description',
      status: 'Status',
      draft: 'Draft',
      closed: 'Closed',
      archived: 'Archived',
      saving: 'Saving…',
      savePlacement: 'Save placement',
      applyTo: 'Apply:',
      fullName: 'Full name',
      email: 'Email',
      yearOfStudy: 'Year of study',
      selectYear: 'Select year',
      year: 'Year',
      currentCGPA: 'Current CGPA',
      preferredDepartment: 'Preferred department',
      motivationNote: 'Motivation note',
      submitting: 'Submitting…',
      submitApplication: 'Submit application',
    },
    languageHub: {
      title: 'Language Hub',
      eyebrow: 'Practice, explore, and build fluency',
      subtitle: 'Curated books, learning websites, and media for English, Amharic, French, Somali, and Oromo.',
      searchResources: 'Search resources',
      allCategories: 'All categories',
      allLanguages: 'All languages',
      manageResources: 'Manage Language Resources',
      adminTools: 'Administrator tools',
      addResource: 'Add Resource',
      editResource: 'Edit Resource',
      uploadBook: 'Upload Book / Add Resource',
      category: 'Category',
      language: 'Language',
      titleLabel: 'Title',
      notes: 'Notes',
      httpsUrl: 'HTTPS URL (optional)',
      file: 'File (optional)',
      fileDescription: 'PDF, EPUB, image, audio, or document; maximum 10MB.',
      markVerified: 'Mark URL as verified',
      samplePlaceholder: 'Sample / admin-managed placeholder',
      visibleToStudents: 'Visible to students',
      saveChanges: 'Save changes',
      cancel: 'Cancel',
      availableResources: 'Available Resources',
      resources: 'resources',
      noMatchingResources: 'No resources match these filters.',
      book: 'Book',
      website: 'Website',
      youtube: 'YouTube',
      telegram: 'Telegram',
      english: 'English',
      amharic: 'Amharic',
      french: 'French',
      somali: 'Somali',
      oromo: 'Oromo',
      multiLanguage: 'Multiple languages',
      sampleAdmin: 'Sample · admin-managed',
      verifiedLink: 'Verified link',
      hidePreview: 'Hide preview',
      previewFile: 'Preview file',
      download: 'Download',
      openVerifiedLink: 'Open verified link',
      awaitingVerification: 'Link awaiting administrator verification.',
      edit: 'Edit',
      delete: 'Delete',
    },
    seniorDocsBank: {
      title: 'Senior Documents Bank',
      eyebrow: 'CSSH · Tourism and Hotel Management',
      subtitle: 'Browse campus albums, event videos, and program documents. Open any folder to view each item individually.',
      uploadMedia: 'Upload Department Media',
      titleRequired: 'Title *',
      enterTitle: 'Enter photo title',
      category: 'Category',
      description: 'Description',
      chooseFile: 'Choose File',
      uploading: 'Uploading...',
      fileTypes: 'PDF, document, photo, and video files; max 10MB',
      archivesAlbums: 'Archives & Albums',
      items: 'items',
      uploadedMedia: 'Uploaded Department Media',
      editFolder: 'Edit folder',
      saveFolder: 'Save folder',
      cancel: 'Cancel',
      fieldWork: 'Field Work',
      labWork: 'Lab Work',
      training: 'Training',
      events: 'Events',
      general: 'General',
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
      heroTitle: "Bienvenue dans la gestion du tourisme et de l'hôtellerie",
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
      seniorBank: "Madda barattoota waggaa ol'aanaa",
      freshmanGuide: 'Qajeelfama barattoota haaraa',
    },
    home: {
      campusHighlights: 'Sochiiwwan mooraa',
      heroTitle: 'Baga gara Bulchiinsa Turizimii fi Hoteelatti nagaan dhuftan',
      heroDescription: 'Barnoota turizimii itti gaafatamummaa qabuufi tajaajila ogummaa qopheessu.',
      exploreDepartment: 'Muummee daawwadhaa',
      programDossier: 'Ibsa sagantaa',
      programIntro: 'Seenaa walitti hidhame',
      heritageHeading: "Kolleejjii qonnaa irraa gara yunivarsiitii bal'aatti",
      rationaleHeading: "Beekumsa ogummaa naannoo irratti hundaa'e",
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
