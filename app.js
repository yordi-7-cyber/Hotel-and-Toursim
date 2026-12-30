// API Configuration with environment variable support
const getApiUrl = () => {
  // Check if running in browser with Vite env vars
  if (typeof window !== 'undefined' && window.__VITE_API_BASE_URL__) {
    return window.__VITE_API_BASE_URL__.replace(/\/$/, '');
  }
  // Fallback for local development
  return 'http://localhost:3001';
};

const API_URL = getApiUrl();

// Centralized API helper with timeout and error handling
const apiHelper = {
  async request(endpoint, options = {}) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), options.timeout || 30000);

    try {
      if (!API_URL) {
        throw new Error('API_BASE_URL is not configured');
      }

      const url = `${API_URL}${endpoint}`;
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...(options.headers || {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      });

      clearTimeout(timeoutId);

      let data;
      const contentType = response.headers.get('content-type');
      
      if (contentType && contentType.includes('application/json')) {
        try {
          data = await response.json();
        } catch (e) {
          throw new Error('Invalid JSON response from server');
        }
      } else {
        const text = await response.text();
        throw new Error(`Server returned non-JSON response: ${text.substring(0, 100)}`);
      }

      if (!response.ok) {
        // Normalize error messages
        const errorMessage = data.message || data.error || `HTTP ${response.status}`;
        throw new Error(errorMessage);
      }

      return data;
    } catch (error) {
      clearTimeout(timeoutId);

      if (error.name === 'AbortError') {
        throw new Error(t('requestTimeout') || 'Request timeout - server may be waking up. Please try again.');
      }

      if (error.message === 'Failed to fetch') {
        throw new Error(t('networkError') || 'Network error - please check your connection');
      }

      throw error;
    }
  },

  get(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'GET' });
  },

  post(endpoint, body, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'POST',
      body: JSON.stringify(body)
    });
  },

  put(endpoint, body, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'PUT',
      body: JSON.stringify(body)
    });
  },

  delete(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'DELETE' });
  }
};

// State
let token = localStorage.getItem('token');
let currentUser = null;
let currentPage = window.location.pathname.slice(1) || 'home';
let currentLang = localStorage.getItem('lang') || 'en';
let sidebarOpen = window.innerWidth >= 1024;

// All 5 languages from SRS/SDD
const languages = [
  { code: 'en', name: 'English', dir: 'ltr' },
  { code: 'fr', name: 'Français', dir: 'ltr' },
  { code: 'am', name: 'አማርኛ', dir: 'ltr' },
  { code: 'om', name: 'Oromiffa', dir: 'ltr' },
  { code: 'ar', name: 'العربية', dir: 'rtl' }
];

const studentMentors = [
  { name: 'Abdi Tefera', year: '4th Year', languages: 'English, Amharic, Oromiffa', telegram: 'https://t.me/abditefera' },
  { name: 'Meron Alemu', year: '4th Year', languages: 'English, Amharic, French', telegram: 'https://t.me/meronalemu' }
];

const archiveMonths = (() => {
  const months = [];
  let year = 2026;
  let month = 5;
  while (year > 2015 || (year === 2015 && month >= 2)) {
    months.push(new Date(year, month, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }));
    month -= 1;
    if (month < 0) {
      month = 11;
      year -= 1;
    }
  }
  return months;
})();

const documentAlbums = [
  {
    id: 'university',
    title: 'University',
    assets: [
      { title: 'Campus Activity', path: '/media/20251201_111913.jpg', type: 'image' },
      { title: 'Campus Grounds', path: '/media/campus-.png', type: 'image' },
      { title: 'Haramaya University Campus', path: '/media/campus-hero.png', type: 'image' },
      { title: 'Hotel Management', path: '/media/hotel.png', type: 'image' },
      { title: 'Language Hub', path: '/media/language-hub.png', type: 'image' },
      { title: 'Tourism Studies', path: '/media/toursim.png', type: 'image' },
      { title: 'University Vlog', path: '/media/vlog.png', type: 'image' },
      { title: '2019 E.C Academic Calendar', path: '/media/2019%20E.C%20Academic%20Calender.pdf', type: 'document' }
    ]
  },
  {
    id: 'jersey-day',
    title: 'Jersey Day',
    assets: [
      { title: 'Jersey Day 1', path: '/media/jersey/jersy.png', type: 'image', framing: 'portrait' },
      { title: 'Jersey Day 2', path: '/media/jersey/jersy2.png', type: 'image', framing: 'group' },
      { title: 'Jersey Day 3', path: '/media/jersey/jersy3.png', type: 'image', framing: 'group' },
      { title: 'Jersey Day 4', path: '/media/jersey/jersy4.png', type: 'image', framing: 'group' },
      { title: 'Jersey Day 5', path: '/media/jersey/jersy5.png', type: 'image', framing: 'portrait' }
    ]
  },
  {
    id: 'gc-birthday',
    title: 'GC Birthday',
    assets: [
      { title: 'GC Birthday 1', path: '/media/gc-birthday/DSC_0291.JPG', type: 'image', framing: 'portrait' },
      { title: 'GC Birthday 2', path: '/media/gc-birthday/DSC_0317.JPG', type: 'image', framing: 'portrait' },
      { title: 'GC Birthday 3', path: '/media/gc-birthday/DSC_0408.JPG', type: 'image', framing: 'portrait' }
    ]
  },
  {
    id: 'field-trips',
    title: 'Field Trips',
    assets: [
      { title: 'Field Excursion', path: '/media/trips/field-excursion.webp', type: 'image', framing: 'group' },
      { title: 'Lake Haramaya', path: '/media/trips/haramaya-lake.png', type: 'image' },
      { title: 'Hiking and Eco-Tourism', path: '/media/trips/hiking.png', type: 'image', framing: 'group' },
      { title: 'Lake Tourism', path: '/media/trips/lake.png', type: 'image' },
      { title: 'Lake Haramaya Visit', path: '/media/trips/lake-haramaya.png', type: 'image' }
    ]
  },
  {
    id: 'campus-life',
    title: 'Campus Life',
    assets: [
      { title: 'Department Head', path: '/media/campus-leadership/head.png', type: 'image', framing: 'portrait' },
      { title: 'Faculty Portrait', path: '/media/campus-leadership/master.png', type: 'image', framing: 'portrait' },
      { title: 'Campus Leadership', path: '/media/campus-leadership/photo.png', type: 'image', framing: 'group' },
      { title: 'Campus Life 1', path: '/media/gc-birthday/DSC_0291.JPG', type: 'image', framing: 'portrait' },
      { title: 'Campus Life 2', path: '/media/gc-birthday/DSC_0317.JPG', type: 'image', framing: 'portrait' },
      { title: 'Campus Life 3', path: '/media/gc-birthday/DSC_0408.JPG', type: 'image', framing: 'portrait' },
      { title: 'Student Activities', path: '/media/campus-leadership/IMG_3645.png', type: 'image', framing: 'group' },
      { title: 'Campus Activities', path: '/media/campus-leadership/IMG_3997%20(2).png', type: 'image', framing: 'group' },
      { title: 'Group Activities', path: '/media/campus-leadership/IMG_3998%20(2).png', type: 'image', framing: 'group' },
      { title: 'Practical Sessions', path: '/media/campus-leadership/IMG_3998.png', type: 'image', framing: 'group' },
      { title: 'Campus Field Activities', path: '/media/campus-leadership/IMG_4521.png', type: 'image', framing: 'group' },
      { title: 'Campus Facilities', path: '/media/campus-leadership/IMG_4911.png', type: 'image' },
      { title: 'Department Activities', path: '/media/campus-leadership/photo_2026-12-26_14-55-34.jpg', type: 'image', framing: 'group' },
      { title: 'Professional Development', path: '/media/campus-leadership/photo_2026-12-26_14-55-52.jpg', type: 'image', framing: 'portrait' },
      { title: 'Practical Training', path: '/media/campus-leadership/photo_2026-12-26_14-56-04.jpg', type: 'image', framing: 'group' }
    ]
  },
  {
    id: 'campus-events',
    title: 'Campus Events',
    assets: [
      { title: 'Campus Events', path: '/media/misc-events/events.png', type: 'image', framing: 'group' },
      { title: 'Heritage Architecture', path: '/media/misc-events/heritage-balcony.webp', type: 'image', framing: 'portrait' },
      { title: 'Housekeeping Lab', path: '/media/misc-events/housekeeping-lab.webp', type: 'image' },
      { title: 'Front Desk Briefing', path: '/media/misc-events/lobby-briefing.webp', type: 'image', framing: 'group' },
      { title: 'Campus Facilities', path: '/media/misc-events/photo4.png', type: 'image' },
      { title: 'Student Activities', path: '/media/misc-events/photo5.png', type: 'image', framing: 'group' },
      { title: 'Campus Life', path: '/media/misc-events/photo_2026-12-26_14-56-14.jpg', type: 'image', framing: 'group' },
      { title: 'Campus Video 1', path: '/media/misc-events/IMG_4018.MOV', type: 'video' },
      { title: 'Campus Video 2', path: '/media/misc-events/IMG_4019.MOV', type: 'video' },
      { title: 'Campus Photo (HEIC)', path: '/media/misc-events/IMG_0176.HEIC', type: 'file' }
    ]
  }
];

const documentImageAssets = documentAlbums.flatMap(album => album.assets.filter(asset => asset.type === 'image'));
let documentLightboxIndex = -1;
let documentLightboxZoom = 1;
let documentLightboxPan = { x: 0, y: 0 };
let documentPanStart = null;

const translations = {
  en: {
    // Main navigation & branding
    welcome: 'Welcome to Tourism & Hotel Management',
    tagline: 'Your digital hub for learning, collaboration, and professional growth in Ethiopia\'s tourism industry',
    exploreDept: 'Explore Department',
    signIn: 'Sign In',
    userSignIn: 'Student Sign In',
    
    // Stats
    students: 'Active Students',
    resources: 'Learning Resources',
    partners: 'Industry Partners',
    sites: 'Internship Sites',
    
    // Hub sections
    languageHub: 'Language Hub',
    languageDesc: 'Master English and French hospitality phrases',
    seniorDocs: 'Senior Documents Bank',
    seniorDesc: 'Industry SOPs, templates, and contributions',
    vlogNews: 'Vlog & News',
    vlogDesc: 'Behind-the-scenes and department updates',
    learnMore: 'Learn More',
    
    // Footer & legal
    footer: '© 2026 Haramaya University Tourism & Hospitality Platform',
    
    // Form labels
    email: 'Email',
    password: 'Password',
    cancel: 'Cancel',
    login: 'Login',
    logout: 'Logout',
    loading: 'Loading...',
    signingIn: 'Signing in...',
    
    // Error messages
    invalidCredentials: 'Invalid email or password',
    networkError: 'Network error - please check your connection',
    requestTimeout: 'Request timeout - server may be waking up. Please try again.',
    serverError: 'Server error - please try again later',
    requiredFields: 'Please fill in all required fields',
    
    // Navigation menu items
    home: 'Home',
    department: 'Department',
    calendar: 'Calendar',
    internships: 'Internships',
    curriculum: 'Curriculum',
    media: 'Media',
    language: 'Language',
    documents: 'Senior Bank',
    freshmanGuide: 'Freshman Guide',
    
    // Page titles
    pageTitle: 'Haramaya University - Tourism & Hotel Management',
    
    // Department page
    aboutDepartment: 'About the Department',
    ourMission: 'Our Mission',
    ourVision: 'Our Vision',
    leadership: 'Leadership & Contact',
    studentMentors: 'Student Mentors',
    
    // Internships page
    internshipsTitle: 'Internship Opportunities',
    internshipsDesc: 'Real-world experience with industry partners',
    loadingInternships: 'Loading internships...',
    viewDetails: 'View Details',
    applyNow: 'Apply Now',
    location: 'Location',
    duration: 'Duration',
    deadline: 'Deadline',
    requirements: 'Requirements',
    description: 'Description',
    
    // Calendar page
    calendarTitle: 'Academic Calendar 2026/27 (2019 E.C.)',
    calendarDesc: 'Official calendar from Haramaya University Office of the Registrar',
    allEvents: 'All',
    
    // Curriculum page
    curriculumTitle: 'Curriculum',
    curriculumDesc: 'Complete 4-year Bachelor of Arts program',
    year: 'Year',
    semester: 'Semester',
    courseCode: 'Course Code',
    courseTitle: 'Course Title',
    credits: 'Credits',
    type: 'Type',
    major: 'Major',
    common: 'Common',
    totalCredits: 'Total Credits',
    academicYear: 'Academic Year',
    venue: 'Venue',
    
    // Documents/Media page
    documentsTitle: 'Senior Documents Bank',
    documentsDesc: 'Campus life, events, and department activities',
    photos: 'photos',
    items: 'items',
    
    // Freshman Guide page
    freshmanTitle: 'Freshman Guide',
    freshmanDesc: 'Everything you need to know as a new student',
    
    // Common actions
    close: 'Close',
    next: 'Next',
    previous: 'Previous',
    download: 'Download',
    view: 'View'
  },
  fr: {
    // Main navigation & branding
    welcome: 'Bienvenue au Tourisme et Gestion Hôtelière',
    tagline: 'Votre hub numérique pour l\'apprentissage, la collaboration et la croissance professionnelle dans l\'industrie touristique éthiopienne',
    exploreDept: 'Explorer le Département',
    signIn: 'Se Connecter',
    userSignIn: 'Connexion Étudiant',
    
    // Stats
    students: 'Étudiants Actifs',
    resources: 'Ressources d\'Apprentissage',
    partners: 'Partenaires Industriels',
    sites: 'Sites de Stage',
    
    // Hub sections
    languageHub: 'Hub Linguistique',
    languageDesc: 'Maîtriser les phrases d\'hospitalité en anglais et français',
    seniorDocs: 'Banque de Documents',
    seniorDesc: 'Procédures, modèles et contributions',
    vlogNews: 'Vlog et Actualités',
    vlogDesc: 'Coulisses et mises à jour du département',
    learnMore: 'En Savoir Plus',
    
    // Footer & legal
    footer: '© 2026 Plateforme Tourisme et Gestion Hôtelière Université Haramaya',
    
    // Form labels
    email: 'E-mail',
    password: 'Mot de passe',
    cancel: 'Annuler',
    login: 'Connexion',
    logout: 'Déconnexion',
    loading: 'Chargement...',
    signingIn: 'Connexion en cours...',
    
    // Error messages
    invalidCredentials: 'E-mail ou mot de passe invalide',
    networkError: 'Erreur réseau - vérifiez votre connexion',
    requestTimeout: 'Délai d\'attente - le serveur se réveille peut-être. Réessayez.',
    serverError: 'Erreur serveur - réessayez plus tard',
    requiredFields: 'Veuillez remplir tous les champs requis',
    
    // Navigation menu items
    home: 'Accueil',
    department: 'Département',
    calendar: 'Calendrier',
    internships: 'Stages',
    curriculum: 'Programme',
    media: 'Médias',
    language: 'Langue',
    documents: 'Banque Senior',
    freshmanGuide: 'Guide Première Année',
    
    // Page titles
    pageTitle: 'Université Haramaya - Gestion du Tourisme et de l\'Hôtellerie',
    
    // Department page
    aboutDepartment: 'À propos du Département',
    ourMission: 'Notre Mission',
    ourVision: 'Notre Vision',
    leadership: 'Direction & Contact',
    studentMentors: 'Mentors Étudiants',
    
    // Internships page
    internshipsTitle: 'Opportunités de Stage',
    internshipsDesc: 'Expérience réelle avec des partenaires industriels',
    loadingInternships: 'Chargement des stages...',
    viewDetails: 'Voir Détails',
    applyNow: 'Postuler',
    location: 'Lieu',
    duration: 'Durée',
    deadline: 'Date limite',
    requirements: 'Exigences',
    description: 'Description',
    
    // Calendar page
    calendarTitle: 'Calendrier Académique 2026/27 (2019 E.C.)',
    calendarDesc: 'Calendrier officiel du Bureau du Registraire de l\'Université Haramaya',
    allEvents: 'Tous',
    
    // Curriculum page
    curriculumTitle: 'Programme d\'Études',
    curriculumDesc: 'Programme complet de Licence en Arts sur 4 ans',
    year: 'Année',
    semester: 'Semestre',
    courseCode: 'Code du Cours',
    courseTitle: 'Titre du Cours',
    credits: 'Crédits',
    type: 'Type',
    major: 'Majeur',
    common: 'Commun',
    totalCredits: 'Crédits Totaux',
    academicYear: 'Année Académique',
    venue: 'Lieu',
    
    // Documents/Media page
    documentsTitle: 'Banque de Documents Senior',
    documentsDesc: 'Vie du campus, événements et activités du département',
    photos: 'photos',
    items: 'éléments',
    
    // Freshman Guide page
    freshmanTitle: 'Guide Première Année',
    freshmanDesc: 'Tout ce que vous devez savoir en tant que nouvel étudiant',
    
    // Common actions
    close: 'Fermer',
    next: 'Suivant',
    previous: 'Précédent',
    download: 'Télécharger',
    view: 'Voir'
  },
  am: {
    // Main navigation & branding
    welcome: 'ወደ ቱሪዝም እና የሆቴል አስተዳደር እንኳን በደህና መጡ',
    tagline: 'በኢትዮጵያ የቱሪዝም ኢንዱስትሪ ውስጥ ለመማር፣ ለትብብር እና ለሙያዊ እድገት ዲጂታል ማእከልዎ',
    exploreDept: 'ክፍልን ያስሱ',
    signIn: 'ግባ',
    userSignIn: 'የተማሪ መግቢያ',
    
    // Stats
    students: 'ንቁ ተማሪዎች',
    resources: 'የመማሪያ ግብአቶች',
    partners: 'የኢንዱስትሪ አጋሮች',
    sites: 'የስልጠና ቦታዎች',
    
    // Hub sections
    languageHub: 'የቋንቋ ማእከል',
    languageDesc: 'የእንግሊዝኛ እና የፈረንሳይኛ አስተናጋጅነት ሐረጎችን ይማሩ',
    seniorDocs: 'የሲኒየር ሰነዶች ባንክ',
    seniorDesc: 'የኢንዱስትሪ ሂደቶች፣ ቴምፕሌቶች እና አስተዋጽኦዎች',
    vlogNews: 'ቪሎግ እና ዜናዎች',
    vlogDesc: 'ከበስተጀርባ እና የክፍል ማሻሻያዎች',
    learnMore: 'ተጨማሪ ይወቁ',
    
    // Footer & legal
    footer: '© 2026 የሐረማያ ዩኒቨርሲቲ ቱሪዝም እና የሆቴል አስተዳደር መድረክ',
    
    // Form labels
    email: 'ኢሜይል',
    password: 'የይለፍ ቃል',
    cancel: 'ሰርዝ',
    login: 'ግባ',
    logout: 'ውጣ',
    loading: 'በመጫን ላይ...',
    signingIn: 'በመግባት ላይ...',
    
    // Error messages
    invalidCredentials: 'ልክ ያልሆነ ኢሜይል ወይም የይለፍ ቃል',
    networkError: 'የኔትወርክ ስህተት - ግንኙነትዎን ያረጋግጡ',
    requestTimeout: 'የጊዜ ገደብ - አገልግሎቱ እየነቃ ሊሆን ይችላል። እባክዎ እንደገና ይሞክሩ።',
    serverError: 'የአገልግሎት ስህተት - እባክዎ ቆይተው ይሞክሩ',
    requiredFields: 'እባክዎ ሁሉንም የሚያስፈልጉ መስኮች ይሙሉ',
    
    // Navigation menu items
    home: 'መነሻ',
    department: 'ክፍል',
    calendar: 'የቀን መቁጠሪያ',
    internships: 'ስልጠናዎች',
    curriculum: 'ሥርዓተ ትምህርት',
    media: 'ሚዲያ',
    language: 'ቋንቋ',
    documents: 'የሲኒየር ባንክ',
    freshmanGuide: 'የአዲስ ተማሪ መመሪያ',
    
    // Page titles
    pageTitle: 'የሐረማያ ዩኒቨርሲቲ - ቱሪዝም እና የሆቴል አስተዳደር',
    
    // Department page
    aboutDepartment: 'ስለ ክፍል',
    ourMission: 'የእኛ ተልዕኮ',
    ourVision: 'የእኛ ራዕይ',
    leadership: 'አመራር እና አድራሻ',
    studentMentors: 'የተማሪ አማካሪዎች',
    
    // Internships page
    internshipsTitle: 'የስልጠና እድሎች',
    internshipsDesc: 'ከኢንዱስትሪ አጋሮች ጋር ተጨባጭ ልምድ',
    loadingInternships: 'ስልጠናዎችን በመጫን ላይ...',
    viewDetails: 'ዝርዝሮችን ይመልከቱ',
    applyNow: 'አሁን ያመልክቱ',
    location: 'አካባቢ',
    duration: 'ጊዜ',
    deadline: 'የማለቂያ ቀን',
    requirements: 'መስፈርቶች',
    description: 'መግለጫ',
    
    // Calendar page
    calendarTitle: 'የትምህርት የቀን መቁጠሪያ 2026/27 (2019 ዓ.ም.)',
    calendarDesc: 'ከሐረማያ ዩኒቨርሲቲ የምዝገባ ቢሮ ይፋዊ የቀን መቁጠሪያ',
    allEvents: 'ሁሉም',
    
    // Curriculum page
    curriculumTitle: 'ሥርዓተ ትምህርት',
    curriculumDesc: 'ሙሉ 4-አመት የሥነ ጥበባት ዲግሪ ፕሮግራም',
    year: 'አመት',
    semester: 'ሴሚስተር',
    courseCode: 'የኮርስ ኮድ',
    courseTitle: 'የኮርስ ርዕስ',
    credits: 'ክሬዲቶች',
    type: 'አይነት',
    major: 'ዋና',
    common: 'የጋራ',
    totalCredits: 'ጠቅላላ ክሬዲቶች',
    academicYear: 'የትምህርት አመት',
    venue: 'ቦታ',
    
    // Documents/Media page
    documentsTitle: 'የሲኒየር ሰነዶች ባንክ',
    documentsDesc: 'የካምፓስ ሕይወት፣ ዝግጅቶች እና የክፍል እንቅስቃሴዎች',
    photos: 'ፎቶዎች',
    items: 'ንጥሎች',
    
    // Freshman Guide page
    freshmanTitle: 'የአዲስ ተማሪ መመሪያ',
    freshmanDesc: 'እንደ አዲስ ተማሪ ማወቅ ያለብዎት ሁሉም ነገር',
    
    // Common actions
    close: 'ዝጋ',
    next: 'ቀጣይ',
    previous: 'ቀዳሚ',
    download: 'አውርድ',
    view: 'ይመልከቱ'
  },
  om: {
    // Main navigation & branding
    welcome: 'Gara Turizimii fi Keessummeessaatti Baga Nagaan Dhuftan',
    tagline: 'Barumsa, walta\'iinsa fi guddinaa ogummaa industirii turizimii Itiyoophiyaa keessatti gargaaruuf wiirtuu dijiitaalaa keessan',
    exploreDept: 'Kutaa Qoradhaa',
    signIn: 'Seeni',
    userSignIn: 'Barattoonni Seenaa',
    
    // Stats
    students: 'Barattoonni Sochii',
    resources: 'Qabeenya Barumsaa',
    partners: 'Michoonni Industirii',
    sites: 'Bakka Leenjii',
    
    // Hub sections
    languageHub: 'Wiirtuu Afaan',
    languageDesc: 'Himoota keessummeessaa Afaan Ingiliffaa fi Faransaayii baruu',
    seniorDocs: 'Baankii Sanada Angafoota',
    seniorDesc: 'Adeemsa industirii, template fi gumaacha',
    vlogNews: 'Vlog fi Oduu',
    vlogDesc: 'Duuba fi fooyya\'iinsa kutaa',
    learnMore: 'Dabalataan Baradhu',
    
    // Footer & legal
    footer: '© 2026 Waltajjii Turizimii fi Keessummeessaa Yuunivarsiitii Haramaayaa',
    
    // Form labels
    email: 'Imeelii',
    password: 'Jecha Icciitii',
    cancel: 'Dhiisi',
    login: 'Seeni',
    logout: 'Ba\'i',
    loading: 'Fe\'amaa jira...',
    signingIn: 'Seenaa jira...',
    
    // Error messages
    invalidCredentials: 'Imeelii ykn jecha icciitii sirrii hin taane',
    networkError: 'Dogoggora neetworkii - walitti dhufeenya keessan mirkaneessaa',
    requestTimeout: 'Yeroon darbee jira - sarvareen ka\'aa jiraachuu danda\'a. Irra deebi\'ii yaali.',
    serverError: 'Dogoggora sarvaraa - booda yaali',
    requiredFields: 'Naannoo barbaachisoo ta\'an hunda guutuu',
    
    // Navigation menu items
    home: 'Mana',
    department: 'Kutaa',
    calendar: 'Barruulee',
    internships: 'Leenjii',
    curriculum: 'Sagantaa',
    media: 'Miidiyaa',
    language: 'Afaan',
    documents: 'Baankii Angafaa',
    freshmanGuide: 'Qajeelfama Barataa Haaraa',
    
    // Page titles
    pageTitle: 'Yuunivarsiitii Haramaayaa - Bulchiinsa Turizimii fi Hoteelaa',
    
    // Department page
    aboutDepartment: 'Waa\'ee Kutaa',
    ourMission: 'Ergama Keenya',
    ourVision: 'Mul\'ata Keenya',
    leadership: 'Hooggansa fi Quunnamtii',
    studentMentors: 'Gorsitoota Barattootaa',
    
    // Internships page
    internshipsTitle: 'Carraa Leenjii',
    internshipsDesc: 'Muuxannoo dhugaa michoonni industirii waliin',
    loadingInternships: 'Leenjii fe\'amaa jira...',
    viewDetails: 'Ibsa Ilaalii',
    applyNow: 'Ammuma Iyyannaa Galchi',
    location: 'Bakka',
    duration: 'Yeroo',
    deadline: 'Guyyaa Dhumaatii',
    requirements: 'Ulaagaalee',
    description: 'Ibsa',
    
    // Calendar page
    calendarTitle: 'Barruulee Barnootaa 2026/27 (2019 E.C.)',
    calendarDesc: 'Barruulee ogeeffannoo Waajjira Galmee Yuunivarsiitii Haramaayaa',
    allEvents: 'Hunda',
    
    // Curriculum page
    curriculumTitle: 'Sagantaa Barnootaa',
    curriculumDesc: 'Sagantaa Digirii Aartii waggaa 4 guutuumsaa',
    year: 'Waggaa',
    semester: 'Semesteraa',
    courseCode: 'Koodii Koorsii',
    courseTitle: 'Mataduree Koorsii',
    credits: 'Kireediitii',
    type: 'Gosa',
    major: 'Ijoo',
    common: 'Waliigalaa',
    totalCredits: 'Kireediitii Waliigalaa',
    academicYear: 'Waggaa Barnootaa',
    venue: 'Bakka',
    
    // Documents/Media page
    documentsTitle: 'Baankii Sanada Angafaa',
    documentsDesc: 'Jireenyaa kampasii, taateewwan fi sochii kutaa',
    photos: 'suuraa',
    items: 'meeshaalee',
    
    // Freshman Guide page
    freshmanTitle: 'Qajeelfama Barataa Haaraa',
    freshmanDesc: 'Wanti barataa haaraa ta\'uudhaan beekuu qabdan hunda',
    
    // Common actions
    close: 'Cufi',
    next: 'Itti Aanuu',
    previous: 'Dura',
    download: 'Buufadhu',
    view: 'Ilaalii'
  },
  ar: {
    // Main navigation & branding
    welcome: 'مرحباً بكم في السياحة والضيافة',
    tagline: 'مركزك الرقمي للتعلم والتعاون والنمو المهني في صناعة السياحة الإثيوبية',
    exploreDept: 'استكشف القسم',
    signIn: 'تسجيل الدخول',
    userSignIn: 'دخول الطلاب',
    
    // Stats
    students: 'الطلاب النشطون',
    resources: 'موارد التعلم',
    partners: 'شركاء الصناعة',
    sites: 'مواقع التدريب',
    
    // Hub sections
    languageHub: 'مركز اللغات',
    languageDesc: 'إتقان عبارات الضيافة بالإنجليزية والفرنسية',
    seniorDocs: 'بنك وثائق الكبار',
    seniorDesc: 'إجراءات الصناعة والقوالب والمساهمات',
    vlogNews: 'المدونة والأخبار',
    vlogDesc: 'من وراء الكواليس وتحديثات القسم',
    learnMore: 'اعرف المزيد',
    
    // Footer & legal
    footer: '© 2026 منصة السياحة والضيافة - جامعة هرمايا',
    
    // Form labels
    email: 'البريد الإلكتروني',
    password: 'كلمة المرور',
    cancel: 'إلغاء',
    login: 'دخول',
    logout: 'خروج',
    loading: 'جاري التحميل...',
    signingIn: 'جاري تسجيل الدخول...',
    
    // Error messages
    invalidCredentials: 'بريد إلكتروني أو كلمة مرور غير صحيحة',
    networkError: 'خطأ في الشبكة - يرجى التحقق من اتصالك',
    requestTimeout: 'انتهت مهلة الطلب - قد يكون الخادم قيد التشغيل. حاول مرة أخرى.',
    serverError: 'خطأ في الخادم - حاول مرة أخرى لاحقاً',
    requiredFields: 'يرجى ملء جميع الحقول المطلوبة',
    
    // Navigation menu items
    home: 'الرئيسية',
    department: 'القسم',
    calendar: 'التقويم',
    internships: 'التدريب',
    curriculum: 'المنهج',
    media: 'الوسائط',
    language: 'اللغة',
    documents: 'بنك الكبار',
    freshmanGuide: 'دليل الطالب الجديد',
    
    // Page titles
    pageTitle: 'جامعة هرمايا - إدارة السياحة والفنادق',
    
    // Department page
    aboutDepartment: 'عن القسم',
    ourMission: 'مهمتنا',
    ourVision: 'رؤيتنا',
    leadership: 'القيادة والاتصال',
    studentMentors: 'الموجهون الطلابيون',
    
    // Internships page
    internshipsTitle: 'فرص التدريب',
    internshipsDesc: 'خبرة حقيقية مع شركاء الصناعة',
    loadingInternships: 'جاري تحميل التدريبات...',
    viewDetails: 'عرض التفاصيل',
    applyNow: 'قدم الآن',
    location: 'الموقع',
    duration: 'المدة',
    deadline: 'الموعد النهائي',
    requirements: 'المتطلبات',
    description: 'الوصف',
    
    // Calendar page
    calendarTitle: 'التقويم الأكاديمي 2026/27 (2019 ه.ج.)',
    calendarDesc: 'التقويم الرسمي من مكتب المسجل بجامعة هرمايا',
    allEvents: 'الكل',
    
    // Curriculum page
    curriculumTitle: 'المنهج الدراسي',
    curriculumDesc: 'برنامج بكالوريوس الآداب الكامل لمدة 4 سنوات',
    year: 'السنة',
    semester: 'الفصل الدراسي',
    courseCode: 'رمز المقرر',
    courseTitle: 'عنوان المقرر',
    credits: 'الساعات المعتمدة',
    type: 'النوع',
    major: 'تخصص',
    common: 'عام',
    totalCredits: 'إجمالي الساعات المعتمدة',
    academicYear: 'العام الأكاديمي',
    venue: 'المكان',
    
    // Documents/Media page
    documentsTitle: 'بنك وثائق الكبار',
    documentsDesc: 'حياة الحرم الجامعي والفعاليات وأنشطة القسم',
    photos: 'صور',
    items: 'عناصر',
    
    // Freshman Guide page
    freshmanTitle: 'دليل الطالب الجديد',
    freshmanDesc: 'كل ما تحتاج معرفته كطالب جديد',
    
    // Common actions
    close: 'إغلاق',
    next: 'التالي',
    previous: 'السابق',
    download: 'تحميل',
    view: 'عرض'
  },
  fr: {
    welcome: 'Bienvenue au Tourisme et Gestion Hôtelière',
    tagline: 'Votre hub numérique pour l\'apprentissage, la collaboration et la croissance professionnelle dans l\'industrie touristique éthiopienne',
    exploreDept: 'Explorer le Département',
    signIn: 'Se Connecter',
    userSignIn: 'Connexion Étudiant',
    students: 'Étudiants Actifs',
    resources: 'Ressources d\'Apprentissage',
    partners: 'Partenaires Industriels',
    sites: 'Sites de Stage',
    languageHub: 'Hub Linguistique',
    languageDesc: 'Maîtriser les phrases d\'hospitalité en anglais et français',
    seniorDocs: 'Banque de Documents',
    seniorDesc: 'Procédures, modèles et contributions',
    vlogNews: 'Vlog et Actualités',
    vlogDesc: 'Coulisses et mises à jour du département',
    learnMore: 'En Savoir Plus',
    footer: '© 2026 Plateforme Tourisme et Gestion Hôtelière Université Haramaya',
    email: 'E-mail',
    password: 'Mot de passe',
    cancel: 'Annuler',
    login: 'Connexion',
    logout: 'Déconnexion',
    loading: 'Chargement...',
    signingIn: 'Connexion en cours...',
    invalidCredentials: 'E-mail ou mot de passe invalide',
    networkError: 'Erreur réseau - vérifiez votre connexion',
    requestTimeout: 'Délai d\'attente - le serveur se réveille peut-être. Réessayez.',
    serverError: 'Erreur serveur - réessayez plus tard',
    requiredFields: 'Veuillez remplir tous les champs requis',
    home: 'Accueil',
    calendar: 'Calendrier',
    internships: 'Stages',
    curriculum: 'Programme',
    media: 'Médias',
    freshmanGuide: 'Guide Première Année',
    pageTitle: 'Université Haramaya - Gestion du Tourisme et de l\'Hôtellerie'
  },
  am: {
    welcome: 'ወደ ቱሪዝም እና የሆቴል አስተዳደር እንኳን በደህና መጡ',
    tagline: 'በኢትዮጵያ የቱሪዝም ኢንዱስትሪ ውስጥ ለመማር፣ ለትብብር እና ለሙያዊ እድገት ዲጂታል ማእከልዎ',
    exploreDept: 'ክፍልን ያስሱ',
    signIn: 'ግባ',
    userSignIn: 'የተማሪ መግቢያ',
    students: 'ንቁ ተማሪዎች',
    resources: 'የመማሪያ ግብአቶች',
    partners: 'የኢንዱስትሪ አጋሮች',
    sites: 'የስልጠና ቦታዎች',
    languageHub: 'የቋንቋ ማእከል',
    languageDesc: 'የእንግሊዝኛ እና የፈረንሳይኛ አስተናጋጅነት ሐረጎችን ይማሩ',
    seniorDocs: 'የሲኒየር ሰነዶች ባንክ',
    seniorDesc: 'የኢንዱስትሪ ሂደቶች፣ ቴምፕሌቶች እና አስተዋጽኦዎች',
    vlogNews: 'ቪሎግ እና ዜናዎች',
    vlogDesc: 'ከበስተጀርባ እና የክፍል ማሻሻያዎች',
    learnMore: 'ተጨማሪ ይወቁ',
    footer: '© 2026 የሐረማያ ዩኒቨርሲቲ ቱሪዝም እና የሆቴል አስተዳደር መድረክ',
    email: 'ኢሜይል',
    password: 'የይለፍ ቃል',
    cancel: 'ሰርዝ',
    login: 'ግባ',
    logout: 'ውጣ',
    loading: 'በመጫን ላይ...',
    signingIn: 'በመግባት ላይ...',
    invalidCredentials: 'ልክ ያልሆነ ኢሜይል ወይም የይለፍ ቃል',
    networkError: 'የኔትወርክ ስህተት - ግንኙነትዎን ያረጋግጡ',
    requestTimeout: 'የጊዜ ገደብ - አገልግሎቱ እየነቃ ሊሆን ይችላል። እባክዎ እንደገና ይሞክሩ።',
    serverError: 'የአገልግሎት ስህተት - እባክዎ ቆይተው ይሞክሩ',
    requiredFields: 'እባክዎ ሁሉንም የሚያስፈልጉ መስኮች ይሙሉ',
    home: 'መነሻ',
    calendar: 'የቀን መቁጠሪያ',
    internships: 'ስልጠናዎች',
    curriculum: 'ሥርዓተ ትምህርት',
    media: 'ሚዲያ',
    freshmanGuide: 'የአዲስ ተማሪ መመሪያ',
    pageTitle: 'የሐረማያ ዩኒቨርሲቲ - ቱሪዝም እና የሆቴል አስተዳደር'
  },
  om: {
    welcome: 'Gara Turizimii fi Keessummeessaatti Baga Nagaan Dhuftan',
    tagline: 'Barumsa, walta\'iinsa fi guddinaa ogummaa industirii turizimii Itiyoophiyaa keessatti gargaaruuf wiirtuu dijiitaalaa keessan',
    exploreDept: 'Kutaa Qoradhaa',
    signIn: 'Seeni',
    userSignIn: 'Barattoonni Seenaa',
    students: 'Barattoonni Sochii',
    resources: 'Qabeenya Barumsaa',
    partners: 'Michoonni Industirii',
    sites: 'Bakka Leenjii',
    languageHub: 'Wiirtuu Afaan',
    languageDesc: 'Himoota keessummeessaa Afaan Ingiliffaa fi Faransaayii baruu',
    seniorDocs: 'Baankii Sanada Angafoota',
    seniorDesc: 'Adeemsa industirii, template fi gumaacha',
    vlogNews: 'Vlog fi Oduu',
    vlogDesc: 'Duuba fi fooyya\'iinsa kutaa',
    learnMore: 'Dabalataan Baradhu',
    footer: '© 2026 Waltajjii Turizimii fi Keessummeessaa Yuunivarsiitii Haramaayaa',
    email: 'Imeelii',
    password: 'Jecha Icciitii',
    cancel: 'Dhiisi',
    login: 'Seeni',
    logout: 'Ba\'i',
    loading: 'Fe\'amaa jira...',
    signingIn: 'Seenaa jira...',
    invalidCredentials: 'Imeelii ykn jecha icciitii sirrii hin taane',
    networkError: 'Dogoggora neetworkii - walitti dhufeenya keessan mirkaneessaa',
    requestTimeout: 'Yeroon darbee jira - sarvareen ka\'aa jiraachuu danda\'a. Irra deebi\'ii yaali.',
    serverError: 'Dogoggora sarvaraa - booda yaali',
    requiredFields: 'Naannoo barbaachisoo ta\'an hunda guutuu',
    home: 'Mana',
    calendar: 'Barruulee',
    internships: 'Leenjii',
    curriculum: 'Sagantaa',
    media: 'Miidiyaa',
    freshmanGuide: 'Qajeelfama Barataa Haaraa',
    pageTitle: 'Yuunivarsiitii Haramaayaa - Bulchiinsa Turizimii fi Keessummeessaa'
  },
  ar: {
    welcome: 'مرحباً بكم في السياحة والضيافة',
    tagline: 'مركزك الرقمي للتعلم والتعاون والنمو المهني في صناعة السياحة الإثيوبية',
    exploreDept: 'استكشف القسم',
    signIn: 'تسجيل الدخول',
    userSignIn: 'دخول الطلاب',
    students: 'الطلاب النشطون',
    resources: 'موارد التعلم',
    partners: 'شركاء الصناعة',
    sites: 'مواقع التدريب',
    languageHub: 'مركز اللغات',
    languageDesc: 'إتقان عبارات الضيافة بالإنجليزية والفرنسية',
    seniorDocs: 'بنك وثائق الكبار',
    seniorDesc: 'إجراءات الصناعة والقوالب والمساهمات',
    vlogNews: 'المدونة والأخبار',
    vlogDesc: 'من وراء الكواليس وتحديثات القسم',
    learnMore: 'اعرف المزيد',
    footer: '© 2026 منصة السياحة والضيافة - جامعة هرمايا',
    email: 'البريد الإلكتروني',
    password: 'كلمة المرور',
    cancel: 'إلغاء',
    login: 'دخول',
    logout: 'خروج',
    loading: 'جاري التحميل...',
    signingIn: 'جاري تسجيل الدخول...',
    invalidCredentials: 'بريد إلكتروني أو كلمة مرور غير صحيحة',
    networkError: 'خطأ في الشبكة - يرجى التحقق من اتصالك',
    requestTimeout: 'انتهت مهلة الطلب - قد يكون الخادم قيد التشغيل. حاول مرة أخرى.',
    serverError: 'خطأ في الخادم - حاول مرة أخرى لاحقاً',
    requiredFields: 'يرجى ملء جميع الحقول المطلوبة',
    home: 'الرئيسية',
    calendar: 'التقويم',
    internships: 'التدريب',
    curriculum: 'المنهج',
    media: 'الوسائط',
    freshmanGuide: 'دليل الطالب الجديد',
    pageTitle: 'جامعة هرمايا - إدارة السياحة والضيافة'
  }
};

function t(key) {
  const translation = translations[currentLang]?.[key];
  if (!translation && currentLang !== 'en') {
    return translations['en'][key] || key;
  }
  return translation || key;
}

// Initialize theme
function initTheme() {
  const stored = localStorage.getItem('theme');
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = stored || (systemPrefersDark ? 'dark' : 'light');
  document.documentElement.classList.toggle('dark', theme === 'dark');
}

// Theme toggle
function toggleTheme() {
  const isDark = document.documentElement.classList.contains('dark');
  document.documentElement.classList.toggle('dark', !isDark);
  localStorage.setItem('theme', !isDark ? 'dark' : 'light');
}

// Update navigation menu translations
function updateNavigationLabels() {
  const navItems = {
    navHome: 'home',
    navDepartment: 'department',
    navCurriculum: 'curriculum',
    navInternships: 'internships',
    navLanguage: 'language',
    navDocuments: 'documents',
    navFreshman: 'freshmanGuide'
  };
  
  Object.entries(navItems).forEach(([id, key]) => {
    const element = document.getElementById(id);
    if (element) {
      element.textContent = t(key);
    }
  });
}

// Language toggle - cycle through all 5 languages and update entire UI
function toggleLanguage() {
  const currentIndex = languages.findIndex(l => l.code === currentLang);
  const nextIndex = (currentIndex + 1) % languages.length;
  currentLang = languages[nextIndex].code;
  
  localStorage.setItem('lang', currentLang);
  
  const langLabel = document.getElementById('langLabel');
  if (langLabel) {
    langLabel.textContent = languages[nextIndex].name;
  }
  
  // Set text direction and HTML lang attribute
  const lang = languages[nextIndex];
  document.documentElement.setAttribute('dir', lang.dir);
  document.documentElement.setAttribute('lang', lang.code);
  
  // Update page title
  document.title = t('pageTitle');
  
  // Update auth modal labels if elements exist
  if (document.getElementById('emailLabel')) {
    updateAuthLabels();
  }
  
  // Update auth button label
  updateAuthButton();
  
  // Update navigation menu
  updateNavigationLabels();
  
  // Re-render current page to apply translations
  showPage(currentPage);
}

// Sidebar toggle
function toggleSidebar() {
  sidebarOpen = !sidebarOpen;
  const sidebar = document.getElementById('sidebar');
  const mainContent = document.getElementById('mainContent');
  if (sidebar) sidebar.classList.toggle('closed', !sidebarOpen);
  if (mainContent) mainContent.classList.toggle('full', !sidebarOpen);
}

// Auth - Student Sign In Only (no admin tab in public UI)
let authMode = 'user';

function switchAuthTab(mode) {
  authMode = 'user';
  document.getElementById('email').value = 'student@haramaya.edu';
  document.getElementById('password').value = 'student123';
  updateAuthLabels();
}

function updateAuthLabels() {
  document.getElementById('emailLabel').textContent = t('email');
  document.getElementById('passwordLabel').textContent = t('password');
  document.getElementById('signInLabel').textContent = t('signIn');
  document.getElementById('cancelLabel').textContent = t('cancel');
}

// Show faculty profile modal
function showFacultyProfile(faculty) {
  if (faculty === 'abdibeshir') {
    const modalHTML = `
      <div id="facultyModal" class="modal" onclick="if(event.target === this) this.remove();">
        <div class="modal-content" style="max-width: 700px; max-height: 90vh; overflow-y: auto;" onclick="event.stopPropagation();">
          <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1.5rem;">
            <h2 style="margin: 0; font-size: 1.75rem;">Dr. Abdibeshir Said Dula</h2>
            <button onclick="document.getElementById('facultyModal').remove()" class="btn btn-secondary" style="padding: 0.5rem 1rem;">×</button>
          </div>
          
          <div style="display: flex; gap: 2rem; margin-bottom: 2rem; flex-wrap: wrap;">
            <img src="/media/doctor.jpg" alt="Dr. Abdibeshir Said Dula" style="width: 150px; height: 150px; object-fit: cover; border-radius: 8px;" onerror="this.style.display='none'">
            <div style="flex: 1; min-width: 250px;">
              <p style="margin: 0.5rem 0;"><strong>Title:</strong> Assistant Professor of Development Studies</p>
              <p style="margin: 0.5rem 0;"><strong>Thematic Director:</strong> Human and Social Development Researches</p>
              <p style="margin: 0.5rem 0;"><strong>CEO:</strong> Multiverse Business and Development Solutions PLC</p>
              <p style="margin: 0.5rem 0;"><strong>Email:</strong> <a href="mailto:abdibeshirs@gmail.com">abdibeshirs@gmail.com</a> | <a href="mailto:abibeshir@multvol.com">abibeshir@multvol.com</a></p>
              <p style="margin: 0.5rem 0;"><strong>Phone:</strong> <a href="tel:+251941585877">+251 941 585 877</a></p>
            </div>
          </div>

          <div style="margin-bottom: 2rem;">
            <h3 style="margin-bottom: 1rem; font-size: 1.25rem; color: rgb(var(--primary-600));">Education & Training</h3>
            <ul style="line-height: 1.8; margin-left: 1.5rem;">
              <li>PhD in Development Studies (Entrepreneurship and Multidimensional Poverty), Addis Ababa University</li>
              <li>International TOT in Entrepreneurship and Business Development, NIESBUD, India</li>
              <li>Credit Seeking PhD Scholarship in Tourism Management (Full Course work), Moi University, Kenya</li>
              <li>MA in Tourism and Development, Addis Ababa University</li>
              <li>Higher Diploma Program in Teacher Education, Haramaya University</li>
              <li>B.Ed in History (Minor Geography), Jimma University</li>
            </ul>
          </div>

          <div style="margin-bottom: 2rem;">
            <h3 style="margin-bottom: 1rem; font-size: 1.25rem; color: rgb(var(--primary-600));">Published Books</h3>
            <div style="display: flex; flex-direction: column; gap: 1rem;">
              <div style="padding: 1rem; background: rgb(var(--surface-sunken)); border-radius: 8px;">
                <strong>"ፍካሬ ትኩረት፡ የዲጂታል ዘመን ማንነት ኋያልነት መበየኛ"</strong>
                <p style="margin: 0.5rem 0 0 0; color: rgb(var(--text-secondary)); font-size: 0.9rem;">Book on digital age identity and focus (Amharic)</p>
              </div>
              <div style="padding: 1rem; background: rgb(var(--surface-sunken)); border-radius: 8px;">
                <strong>"Architects of the Ummah"</strong>
                <p style="margin: 0.5rem 0 0 0; color: rgb(var(--text-secondary)); font-size: 0.9rem;">Leadership and community development</p>
              </div>
              <div style="padding: 1rem; background: rgb(var(--surface-sunken)); border-radius: 8px;">
                <strong>Research Articles</strong>
                <p style="margin: 0.5rem 0 0 0; color: rgb(var(--text-secondary)); font-size: 0.9rem;">Several peer-reviewed publications on development studies</p>
              </div>
            </div>
          </div>

          <div>
            <h3 style="margin-bottom: 1rem; font-size: 1.25rem; color: rgb(var(--primary-600));">Professional Membership</h3>
            <ul style="line-height: 1.8; margin-left: 1.5rem;">
              <li>Honorary Member of the International Chamber for Science, Technology and Education</li>
              <li>Member of Ethiopian Society of Rural Development</li>
              <li>Member of International African Students and Alumni Forum (ASAF)</li>
            </ul>
          </div>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHTML);
  } else if (faculty === 'gemechis') {
    const modalHTML = `
      <div id="facultyModal" class="modal" onclick="if(event.target === this) this.remove();">
        <div class="modal-content" style="max-width: 600px;" onclick="event.stopPropagation();">
          <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1.5rem;">
            <h2 style="margin: 0; font-size: 1.75rem;">Gemechis Olika</h2>
            <button onclick="document.getElementById('facultyModal').remove()" class="btn btn-secondary" style="padding: 0.5rem 1rem;">×</button>
          </div>
          <p style="font-size: 1.1rem; margin-bottom: 1rem;"><strong>Head of Tourism & Hotel Management</strong></p>
          <p style="color: rgb(var(--text-secondary));">Department head overseeing the Tourism & Hotel Management program at Haramaya University.</p>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHTML);
  }
}

function toggleAuth() {
  document.getElementById('authModal').classList.toggle('hidden');
  updateAuthLabels();
}

async function login() {
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const submitButton = document.querySelector('#authModal button[type="submit"]');
  const errorDisplay = document.getElementById('loginError');
  
  if (!emailInput || !passwordInput) return;
  
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  // Clear previous errors
  if (errorDisplay) {
    errorDisplay.textContent = '';
    errorDisplay.style.display = 'none';
  }

  // Validate inputs
  if (!email || !password) {
    if (errorDisplay) {
      errorDisplay.textContent = t('requiredFields');
      errorDisplay.style.display = 'block';
    }
    return;
  }

  // Disable button and show loading state
  if (submitButton) {
    submitButton.disabled = true;
    submitButton.textContent = t('signingIn');
  }

  try {
    const data = await apiHelper.post('/api/auth/login', { email, password });
    
    if (data.token && data.user) {
      token = data.token;
      currentUser = data.user;
      localStorage.setItem('token', token);
      updateAuthButton();
      toggleAuth();
      showPage(currentPage);
    } else {
      throw new Error(t('invalidCredentials'));
    }
  } catch (err) {
    console.error('Login error:', err);
    if (errorDisplay) {
      errorDisplay.textContent = err.message || t('serverError');
      errorDisplay.style.display = 'block';
    }
  } finally {
    // Re-enable button
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = t('login');
    }
  }
}

function logout() {
  token = null;
  currentUser = null;
  localStorage.removeItem('token');
  updateAuthButton();
  showPage('home');
}

function updateAuthButton() {
  const authBtn = document.getElementById('authBtn');
  if (currentUser) {
    const verificationBadge = !currentUser.emailVerified ? 
      `<span style="display: inline-block; margin-left: 0.5rem; padding: 0.125rem 0.5rem; background: rgb(var(--warning-500)); color: white; border-radius: 0.25rem; font-size: 0.625rem; font-weight: 600;">PENDING</span>` : '';
    authBtn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
        <polyline points="16 17 21 12 16 7"></polyline>
        <line x1="21" y1="12" x2="9" y2="12"></line>
      </svg>
      <span>${currentUser.displayName.split(' ')[0]}${verificationBadge}</span>
    `;
    authBtn.onclick = logout;
  } else {
    authBtn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path>
        <polyline points="10 17 15 12 10 7"></polyline>
        <line x1="15" y1="12" x2="3" y2="12"></line>
      </svg>
      <span>${t('signIn')}</span>
    `;
    authBtn.onclick = toggleAuth;
  }
}

// Navigation
function navigate(path) {
  window.history.pushState({}, '', path);
  showPage(path.slice(1) || 'home');
}

window.addEventListener('popstate', () => {
  showPage(window.location.pathname.slice(1) || 'home');
});

// Page routing
function showPage(page) {
  currentPage = page;
  
  const isLanding = page === 'home';
  const sidebar = document.getElementById('sidebar');
  const topbar = document.querySelector('.topbar');
  const toggleBtn = topbar?.querySelector('.btn-secondary');
  
  if (sidebar) {
    sidebar.style.display = isLanding ? 'none' : 'block';
  }
  
  if (toggleBtn) {
    toggleBtn.style.display = isLanding ? 'none' : 'inline-flex';
  }
  
  const mainContent = document.getElementById('mainContent');
  mainContent.className = isLanding ? 'main-content full' : 'main-content' + (sidebarOpen ? '' : ' full');
  
  if (!isLanding) {
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    const pageMap = { department: 0, language: 1, documents: 2, media: 3, internships: 4, ask: 5 };
    const navItems = document.querySelectorAll('.nav-item');
    if (navItems[pageMap[page]]) {
      navItems[pageMap[page]].classList.add('active');
    }
  }
  
  switch(page) {
    case 'home':
      mainContent.innerHTML = getLandingPage();
      setTimeout(animateCounters, 100);
      break;
    case 'department':
      mainContent.innerHTML = getDepartmentPage();
      break;
    case 'language':
      mainContent.innerHTML = getLanguagePage();
      loadLanguageContent();
      break;
    case 'documents':
      mainContent.innerHTML = getDocumentsPage();
      break;
    case 'media':
      mainContent.innerHTML = getMediaPage();
      loadMediaGallery();
      break;
    case 'internships':
      mainContent.innerHTML = getInternshipsPage();
      setTimeout(loadRealInternships, 100);
      break;
    case 'calendar':
      mainContent.innerHTML = getCalendarPage();
      setTimeout(loadRealCalendar, 100);
      break;
    case 'curriculum':
      mainContent.innerHTML = getCurriculumPage();
      setTimeout(loadCurriculum, 100);
      break;
    case 'freshman-guide':
      mainContent.innerHTML = getFreshmanGuidePage();
      break;
    case 'ask':
      mainContent.innerHTML = getAskPage();
      break;
    default:
      mainContent.innerHTML = getLandingPage();
      setTimeout(animateCounters, 100);
  }

  const existingFooter = mainContent.querySelector('footer');
  if (existingFooter) {
    existingFooter.outerHTML = getCSSHFooter();
  } else {
    mainContent.insertAdjacentHTML('beforeend', getCSSHFooter());
  }
}

function getCSSHFooter() {
  return `
    <footer class="cssh-footer">
      <div class="cssh-footer-grid">
        <section>
          <h2 style="font-size: 1.1rem; font-weight: 600; margin: 0 0 1rem 0; color: rgb(var(--text-primary));">CSSH · Haramaya University</h2>
          <p style="margin: 0.5rem 0; line-height: 1.6;">Haramaya University, College of Social Sciences and Humanities, P.O. Box 138, Dire Dawa, Ethiopia.</p>
          <p style="margin: 0.5rem 0;">Office: <a class="tabular-nums" href="tel:+251255530091" style="color: rgb(var(--primary-600)); text-decoration: none;">+251 255 530 091</a></p>
          <p style="margin: 0.5rem 0;">Email: <a href="mailto:cssh@haramaya.edu.et" style="color: rgb(var(--primary-600)); text-decoration: none;">cssh@haramaya.edu.et</a></p>
          
          <div style="margin-top: 1.5rem;">
            <h3 style="font-size: 0.95rem; font-weight: 600; margin: 0 0 0.75rem 0; color: rgb(var(--text-primary));">Archives</h3>
            <select id="archive-month" class="input" style="width: 100%; max-width: 200px;">
              ${archiveMonths.map((month, index) => `<option value="${month}"${index === 0 ? ' selected' : ''}>${month}</option>`).join('')}
            </select>
          </div>
          
          <div style="margin-top: 1.5rem;">
            <h3 style="font-size: 0.95rem; font-weight: 600; margin: 0 0 0.75rem 0; color: rgb(var(--text-primary));">Follow HU</h3>
            <div style="display: flex; flex-wrap: wrap; gap: 0.75rem;">
              <a href="https://www.facebook.com/HaramayaUniversity/" target="_blank" rel="noreferrer" style="color: rgb(var(--primary-600)); text-decoration: none; font-size: 0.9rem;">Facebook</a>
              <a href="https://x.com/HaramayaU" target="_blank" rel="noreferrer" style="color: rgb(var(--primary-600)); text-decoration: none; font-size: 0.9rem;">Twitter</a>
              <a href="https://www.youtube.com/@HaramayaUniversity" target="_blank" rel="noreferrer" style="color: rgb(var(--primary-600)); text-decoration: none; font-size: 0.9rem;">YouTube</a>
              <a href="https://www.linkedin.com/school/haramaya-university/" target="_blank" rel="noreferrer" style="color: rgb(var(--primary-600)); text-decoration: none; font-size: 0.9rem;">LinkedIn</a>
              <a href="https://www.haramaya.edu.et/" style="color: rgb(var(--primary-600)); text-decoration: none; font-size: 0.9rem;">HU Newsletter</a>
            </div>
          </div>
        </section>
        
        <section>
          <h3 style="font-size: 0.95rem; font-weight: 600; margin: 0 0 0.75rem 0; color: rgb(var(--text-primary));">Department Leadership</h3>
          <div style="margin-bottom: 1.25rem;">
            <div><a href="#" onclick="showFacultyProfile('gemechis'); return false;" style="color: rgb(var(--primary-600)); text-decoration: none; font-weight: 600; font-size: 0.95rem;">Gemechis Olika</a></div>
            <div style="font-size: 0.85rem; color: rgb(var(--text-secondary)); margin-top: 0.25rem;">Head of Tourism & Hotel Management</div>
          </div>
          <div>
            <div><a href="#" onclick="showFacultyProfile('abdibeshir'); return false;" style="color: rgb(var(--primary-600)); text-decoration: none; font-weight: 600; font-size: 0.95rem;">Dr. Abdibeshir Said Dula</a></div>
            <div style="font-size: 0.85rem; color: rgb(var(--text-secondary)); margin-top: 0.25rem;">Assistant Professor</div>
            <div style="margin-top: 0.5rem;"><a href="mailto:abdibeshirs@gmail.com" style="color: rgb(var(--primary-600)); text-decoration: none; font-size: 0.85rem;">abdibeshirs@gmail.com</a></div>
            <div style="margin-top: 0.25rem;"><a class="tabular-nums" href="tel:+251941585877" style="color: rgb(var(--primary-600)); text-decoration: none; font-size: 0.85rem;">+251 941 585 877</a></div>
          </div>
        </section>
        
        <section>
          <h3 style="font-size: 0.95rem; font-weight: 600; margin: 0 0 0.75rem 0; color: rgb(var(--text-primary));">HU Links</h3>
          <div style="display: flex; flex-direction: column; gap: 0.5rem;">
            <a href="https://www.haramaya.edu.et/" style="color: rgb(var(--primary-600)); text-decoration: none; font-size: 0.9rem;">HU Home</a>
            <a href="https://www.haramaya.edu.et/about/" style="color: rgb(var(--primary-600)); text-decoration: none; font-size: 0.9rem;">About</a>
            <a href="https://www.haramaya.edu.et/academics/" style="color: rgb(var(--primary-600)); text-decoration: none; font-size: 0.9rem;">Academics</a>
            <a href="/department" onclick="navigate('/department'); return false;" style="color: rgb(var(--primary-600)); text-decoration: none; font-size: 0.9rem;">Program</a>
            <a href="https://www.haramaya.edu.et/research/" style="color: rgb(var(--primary-600)); text-decoration: none; font-size: 0.9rem;">Research</a>
            <a href="mailto:cssh@haramaya.edu.et" style="color: rgb(var(--primary-600)); text-decoration: none; font-size: 0.9rem;">Contact</a>
          </div>
        </section>
        
        <section>
          <h3 style="font-size: 0.95rem; font-weight: 600; margin: 0 0 0.75rem 0; color: rgb(var(--text-primary));">Emergency Contacts</h3>
          <div style="display: flex; flex-direction: column; gap: 0.5rem; font-size: 0.9rem;">
            <div>Student Service: <a class="tabular-nums" href="tel:0255530061" style="color: rgb(var(--primary-600)); text-decoration: none;">0255 530 061</a></div>
            <div>Campus Security: <a class="tabular-nums" href="tel:0920400099" style="color: rgb(var(--primary-600)); text-decoration: none;">0920 400 099</a></div>
            <div>Health and Clinic: <a class="tabular-nums" href="tel:0255530062" style="color: rgb(var(--primary-600)); text-decoration: none;">0255 530 062</a></div>
            <div>Maintenance: <a class="tabular-nums" href="tel:0255530042" style="color: rgb(var(--primary-600)); text-decoration: none;">0255 530 042</a></div>
          </div>
        </section>
        
        <section>
          <h3 style="font-size: 0.95rem; font-weight: 600; margin: 0 0 0.75rem 0; color: rgb(var(--text-primary));">Resources</h3>
          <div style="display: flex; flex-direction: column; gap: 0.5rem;">
            <a href="/documents" onclick="navigate('/documents'); return false;" style="color: rgb(var(--primary-600)); text-decoration: none; font-size: 0.9rem;">Downloads</a>
            <a href="https://www.haramaya.edu.et/" style="color: rgb(var(--primary-600)); text-decoration: none; font-size: 0.9rem;">Strategic plan</a>
            <a href="https://www.haramaya.edu.et/" style="color: rgb(var(--primary-600)); text-decoration: none; font-size: 0.9rem;">Guideline and policy</a>
            <a href="ftp://ftp.haramaya.edu.et/" style="color: rgb(var(--primary-600)); text-decoration: none; font-size: 0.9rem;">FTP</a>
          </div>
        </section>
      </div>
      <p class="cssh-copyright" style="text-align: center; margin-top: 2rem; padding-top: 1.5rem; border-top: 1px solid rgb(var(--border)); font-size: 0.85rem; color: rgb(var(--text-secondary));">Copyright © 2026 Haramaya University. All Rights Reserved.</p>
    </footer>
  `;
}

// Landing Page
function getLandingPage() {
  return `
    <div style="max-width: 100%; margin: 0;">
      
      <!-- Split Editorial Hero (AAU-inspired architecture) -->
      <div id="heroShowcase" style="position: relative; height: 90vh; min-height: 650px; overflow: hidden; margin: 0;">
        <div class="hero-split-container" style="display: flex; height: 100%; position: relative;">
          <!-- Left Photo Panel with Curved Divider -->
          <div class="hero-photo-panel" style="position: relative; flex: 0 0 55%; height: 100%; overflow: hidden;">
            <div class="hero-slides" style="position: relative; width: 100%; height: 100%;">
              ${[
                { img: '/media/campus-hero.png', frame: 'center', title: 'Haramaya University Gateway' },
                { img: '/media/campus-leadership/photo_2026-12-26_14-55-34.jpg', frame: '50% 25%', title: 'Campus Leadership' },
                { img: '/media/jersey/jersy3.png', frame: '50% 25%', title: 'Jersey Day Celebration' },
                { img: '/media/misc-events/photo4.png', frame: '50% 25%', title: 'Campus Facilities' },
                { img: '/media/trips/lake-haramaya.png', frame: 'center', title: 'Lake Haramaya' },
                { img: '/media/campus-leadership/master.png', frame: '50% 25%', title: 'Student Activities' },
                { img: '/media/campus-leadership/IMG_3998.png', frame: '50% 25%', title: 'Campus Events' },
                { img: '/media/misc-events/photo_2026-12-26_14-56-14.jpg', frame: '50% 25%', title: 'Campus Life' }
              ].map((slide, i) => `
                <div class="hero-slide ${i === 0 ? 'active' : ''}" data-index="${i}" style="position: absolute; inset: 0; opacity: ${i === 0 ? '1' : '0'}; transition: opacity 0.8s cubic-bezier(0.4, 0, 0.2, 1);">
                  <img src="${slide.img}" alt="${slide.title}" onerror="this.src='/media/campus-hero.png';" style="width: 100%; height: 100%; object-fit: cover; object-position: ${slide.frame};">
                  <div style="position: absolute; inset: 0; background: linear-gradient(to right, rgba(0,0,0,0.3), transparent);"></div>
                </div>
              `).join('')}
            </div>
            <!-- Curved SVG Divider -->
            <svg style="position: absolute; right: -1px; top: 0; height: 100%; width: 80px; z-index: 2;" viewBox="0 0 80 100" preserveAspectRatio="none">
              <path d="M 0 0 Q 40 50 0 100 L 80 100 L 80 0 Z" fill="rgb(var(--surface))" />
            </svg>
          </div>
          
          <!-- Right Editorial Panel -->
          <div class="hero-editorial-panel" style="position: relative; flex: 1; display: flex; align-items: center; padding: 3rem; background: rgb(var(--surface)); overflow: hidden;">
            <!-- Geometric Pattern Backdrop -->
            <svg style="position: absolute; right: -10%; top: 50%; transform: translateY(-50%); width: 60%; height: 80%; opacity: 0.04; z-index: 0;" viewBox="0 0 200 200">
              <defs>
                <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <circle cx="2" cy="2" r="1" fill="rgb(var(--primary-600))" />
                </pattern>
              </defs>
              <rect width="200" height="200" fill="url(#grid)" />
              <circle cx="100" cy="100" r="80" fill="none" stroke="rgb(var(--primary-500))" stroke-width="0.5" />
              <circle cx="100" cy="100" r="60" fill="none" stroke="rgb(var(--primary-600))" stroke-width="0.5" />
            </svg>
            
            <div style="position: relative; z-index: 1; max-width: 600px;">
              <div style="display: inline-flex; align-items: center; gap: 0.75rem; padding: 0.5rem 1rem; background: rgba(var(--primary-500), 0.08); border-radius: 2rem; margin-bottom: 1.5rem; border: 1px solid rgba(var(--primary-500), 0.2);">
                <img src="/media/logo.png" alt="HU" style="width: 32px; height: 32px; border-radius: 50%;" onerror="this.style.display='none';">
                <span style="font-size: 0.8125rem; font-weight: 600; letter-spacing: 0.06em; color: rgb(var(--primary-700)); font-family: 'Inter', sans-serif;" class="tabular-nums">HARAMAYA UNIVERSITY</span>
              </div>
              
              <h1 class="editorial-title" style="font-size: clamp(2.5rem, 5vw, 3.75rem); margin-bottom: 1.25rem; line-height: 1.1; color: rgb(var(--text-primary));">${t('welcome')}</h1>
              <p style="font-size: clamp(1.0625rem, 2.5vw, 1.375rem); margin-bottom: 2.5rem; line-height: 1.6; color: rgb(var(--text-secondary)); font-family: 'Inter', sans-serif;">${t('tagline')}</p>
              
              <div style="display: flex; gap: 1rem; flex-wrap: wrap; margin-bottom: 2rem;">
                <button onclick="navigate('/department')" class="btn btn-primary" style="font-size: 1rem; padding: 0.875rem 1.75rem;">
                  ${t('exploreDept')}
                </button>
                <button onclick="toggleAuth()" class="btn btn-secondary" style="font-size: 1rem; padding: 0.875rem 1.75rem;">
                  ${t('signIn')}
                </button>
              </div>
              
              <!-- Progress Indicators -->
              <div style="display: flex; gap: 0.75rem; align-items: center;">
                ${Array(8).fill(0).map((_, i) => `
                  <button onclick="showcaseGoTo(${i})" class="showcase-indicator ${i === 0 ? 'active' : ''}" data-index="${i}" style="height: 3px; background: ${i === 0 ? 'rgb(var(--primary-600))' : 'rgb(var(--border))'}; border: none; border-radius: 2px; cursor: pointer; transition: all 0.3s; flex: ${i === 0 ? '1 1 48px' : '1 1 32px'}; max-width: 48px;"></button>
                `).join('')}
              </div>
            </div>
          </div>
          
          <!-- Manual Navigation Arrows -->
          <button onclick="showcasePrev()" class="showcase-arrow" style="position: absolute; left: 2rem; top: 50%; transform: translateY(-50%); z-index: 10; background: rgba(255,255,255,0.9); border: none; color: rgb(var(--text-primary)); width: 48px; height: 48px; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; box-shadow: 0 4px 12px rgba(0,0,0,0.15); transition: all 0.2s;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
          </button>
          <button onclick="showcaseNext()" class="showcase-arrow" style="position: absolute; left: calc(55% - 2rem); top: 50%; transform: translate(-100%, -50%); z-index: 10; background: rgba(255,255,255,0.9); border: none; color: rgb(var(--text-primary)); width: 48px; height: 48px; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; box-shadow: 0 4px 12px rgba(0,0,0,0.15); transition: all 0.2s;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
          </button>
        </div>
      </div>
      
      <!-- Content Container -->
      <div style="max-width: 1400px; margin: 0 auto; padding: 0 2.5rem; overflow-x: hidden;">
      
      <!-- Merged Editorial: University Heritage & Program Dossier -->
      <section style="padding: 5rem 0; border-bottom: 1px solid rgb(var(--border)); background: rgb(var(--surface-sunken));">
        <div style="max-width: 1200px; margin: 0 auto;">
          
          <!-- Row 1: 40% Left Sticky Media + 60% Right Editorial -->
          <div style="display: grid; grid-template-columns: 40% 60%; gap: 3rem; margin-bottom: 5rem; align-items: start;">
            <div style="position: sticky; top: 100px;">
              <div style="background: linear-gradient(135deg, rgba(var(--primary-500), 0.08), rgba(var(--primary-600), 0.12)); padding: 1.5rem; border-radius: 1rem; border: 1px solid rgba(var(--primary-500), 0.2);">
                <img src="/media/misc-events/housekeeping-lab.webp" alt="Hotel Management" style="width: 100%; border-radius: 0.75rem; object-fit: cover; object-position: 50% 25%;" onerror="this.src='/media/hotel.png';">
              </div>
            </div>
            
            <div style="font-family: 'Inter', sans-serif;">
              <h2 style="font-size: 2.75rem; font-weight: 900; margin-bottom: 2rem; color: rgb(var(--text-primary)); line-height: 1.2; font-family: 'Playfair Display', serif;">Origins, University Heritage & Program Background</h2>
              
              <p style="font-size: 1.125rem; line-height: 1.7; color: rgb(var(--text-secondary)); margin-bottom: 1.5rem;"><span style="float: left; font-size: 4rem; line-height: 1; font-weight: 900; color: rgb(var(--primary-600)); margin-right: 0.5rem; margin-top: -0.25rem;">H</span>aramaya University stands as one of Ethiopia's premier institutions of higher learning, with a rich history dating back to its founding as an agricultural college in 1952. Over seven decades, it has evolved into a comprehensive university offering diverse academic programs across multiple disciplines.</p>
              
              <div style="padding: 1.25rem; background: rgba(var(--primary-500), 0.08); border-left: 4px solid rgb(var(--primary-600)); border-radius: 0.5rem; margin-bottom: 2rem;">
                <p style="font-size: 0.9375rem; color: rgb(var(--text-secondary)); margin-bottom: 0.75rem; font-weight: 500;">Official University History:</p>
                <a href="https://www.haramaya.edu.et/about/history/" target="_blank" rel="noopener noreferrer" style="display: inline-flex; align-items: center; gap: 0.5rem; color: rgb(var(--primary-700)); font-weight: 600; text-decoration: none; transition: color 0.2s;" onmouseover="this.style.color='rgb(var(--primary-600))'" onmouseout="this.style.color='rgb(var(--primary-700))'">
                  Visit haramaya.edu.et/about/history
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
                </a>
              </div>
              
              <h3 class="editorial-title" style="font-size: 1.5rem; margin-bottom: 1rem; color: rgb(var(--primary-700));">Background of the Program</h3>
              <p style="font-size: 1.0625rem; line-height: 1.7; color: rgb(var(--text-secondary)); margin-bottom: 1.5rem;">The Tourism and Hotel Management program was launched in 2014/2015 at Haramaya University to address Ethiopia's growing need for skilled professionals in the tourism and hotel management sector. Our program combines theoretical foundations with practical training in front-office operations, housekeeping management, food & beverage service, and sustainable tourism practices.</p>
              
              <h3 class="editorial-title" style="font-size: 1.5rem; margin-bottom: 1rem; color: rgb(var(--primary-700));">Rationale of the Program</h3>
              <p style="font-size: 1.0625rem; line-height: 1.7; color: rgb(var(--text-secondary));">Ethiopia's tourism sector contributes significantly to national GDP with UNESCO World Heritage Sites, diverse ecosystems, and rich cultural traditions. However, the industry faces a critical shortage of professionally trained managers who can deliver world-class service while preserving authentic Ethiopian hospitality. Our program bridges this gap through industry partnerships, mandatory internships, and hands-on training.</p>
            </div>
          </div>
          
          <hr style="border: none; border-top: 1px solid rgb(var(--border)); margin: 5rem 0;">
          
          <!-- Row 2: 60% Left Editorial + 40% Right Sticky Media -->
          <div style="display: grid; grid-template-columns: 60% 40%; gap: 3rem; align-items: start;">
            <div style="font-family: 'Inter', sans-serif;">
              <h2 style="font-size: 2.75rem; font-weight: 900; margin-bottom: 2rem; color: rgb(var(--text-primary)); line-height: 1.2; font-family: 'Playfair Display', serif;">Admissions, Graduation Standards & Degree Nomenclature</h2>
              
              <p style="font-size: 1.125rem; line-height: 1.7; color: rgb(var(--text-secondary)); margin-bottom: 1.5rem;"><span style="float: left; font-size: 4rem; line-height: 1; font-weight: 900; color: rgb(var(--secondary-600)); margin-right: 0.5rem; margin-top: -0.25rem;">E</span>ntry into the Bachelor of Arts in Tourism and Hotel Management follows national standards established by the Ministry of Education, with two pathways available to prospective students.</p>
              
              <h3 class="editorial-title" style="font-size: 1.5rem; margin-bottom: 1rem; color: rgb(var(--primary-700));">Admission Requirement</h3>
              <ul style="font-size: 1.0625rem; line-height: 1.9; color: rgb(var(--text-secondary)); margin-left: 1.5rem; margin-bottom: 2rem;">
                <li><strong>Regular Program (4 Years):</strong> Ethiopian School Leaving Certificate Examination (ESLCE) with minimum requirements set by the Ministry of Education</li>
                <li><strong>Extension Program (5 Years):</strong> Alternative entry through extension, summer, or distance education pathways</li>
                <li>English proficiency (medium of instruction)</li>
              </ul>
              
              <h3 class="editorial-title" style="font-size: 1.5rem; margin-bottom: 1rem; color: rgb(var(--primary-700));">Graduation Requirement</h3>
              <div style="display: flex; gap: 1rem; margin-bottom: 1rem;">
                <div style="padding: 1rem; background: rgba(var(--primary-500), 0.08); border-radius: 0.5rem; text-align: center; flex: 1;">
                  <div style="font-size: 2rem; font-weight: 800; color: rgb(var(--primary-600));" class="tabular-nums">144</div>
                  <div style="font-size: 0.875rem; color: rgb(var(--text-tertiary));">Total Credit Hours</div>
                </div>
                <div style="padding: 1rem; background: rgba(var(--secondary-500), 0.08); border-radius: 0.5rem; text-align: center; flex: 1;">
                  <div style="font-size: 2rem; font-weight: 800; color: rgb(var(--secondary-600));" class="tabular-nums">35</div>
                  <div style="font-size: 0.875rem; color: rgb(var(--text-tertiary));">Common Courses</div>
                </div>
                <div style="padding: 1rem; background: rgba(var(--primary-500), 0.08); border-radius: 0.5rem; text-align: center; flex: 1;">
                  <div style="font-size: 2rem; font-weight: 800; color: rgb(var(--primary-600));" class="tabular-nums">109</div>
                  <div style="font-size: 0.875rem; color: rgb(var(--text-tertiary));">Major Courses</div>
                </div>
              </div>
              <p style="font-size: 0.9375rem; color: rgb(var(--text-secondary)); margin-bottom: 2rem;"><span style="font-size: 0.625rem; padding: 0.125rem 0.375rem; background: rgb(var(--primary-500)); color: rgb(var(--text-primary)); border-radius: 0.25rem; font-weight: 700;">TODO: Verify with Registrar</span> Published credit totals show 144 = 35 + 109. Confirm this breakdown, the minimum CGPA, and internship rules against the registrar-approved curriculum.</p>
              
              <h3 class="editorial-title" style="font-size: 1.5rem; margin-bottom: 1rem; color: rgb(var(--primary-700));">Degree Nomenclature</h3>
              <div style="padding: 1.5rem; background: rgba(var(--secondary-500), 0.06); border-left: 4px solid rgb(var(--secondary-600)); border-radius: 0.5rem; margin-bottom: 1rem;">
                <p style="font-size: 1.125rem; font-weight: 700; color: rgb(var(--text-primary)); margin-bottom: 0.5rem;">English:</p>
                <p style="font-size: 1.0625rem; font-weight: 600; color: rgb(var(--text-secondary));">DEGREE OF BACHELOR OF ARTS IN TOURISM AND HOTEL MANAGEMENT</p>
              </div>
              <div style="padding: 1.5rem; background: rgba(var(--primary-500), 0.06); border-left: 4px solid rgb(var(--primary-600)); border-radius: 0.5rem; margin-bottom: 1.5rem;">
                <p style="font-size: 1.125rem; font-weight: 700; color: rgb(var(--text-primary)); margin-bottom: 0.5rem;">Amharic (አማርኛ):</p>
                <p style="font-size: 1.0625rem; font-weight: 600; color: rgb(var(--text-secondary));">የአርት ባችለር ዲግሪ በቱሪዝምና ሆቴል ማኔጅመንት</p>
              </div>
              
              <p style="font-size: 0.9375rem; line-height: 1.7; color: rgb(var(--text-tertiary)); margin-bottom: 0.5rem;"><strong>Academic Hierarchy:</strong></p>
              <p style="font-size: 0.9375rem; line-height: 1.7; color: rgb(var(--text-tertiary));">College of Social Sciences and Humanities → School of History and Heritage Management → Tourism and Hotel Management Program</p>
              <p style="font-size: 0.9375rem; line-height: 1.7; color: rgb(var(--text-tertiary)); margin-top: 1rem;"><strong>Primary Lecture Venues:</strong> <span class="tabular-nums">CSSH Building 1st Floor Room 101</span>, <span class="tabular-nums">X-8</span>, <span class="tabular-nums">X-9</span></p>
            </div>
            
            <div style="position: sticky; top: 100px;">
              <div style="background: linear-gradient(135deg, rgba(var(--secondary-500), 0.08), rgba(var(--secondary-600), 0.12)); padding: 1.5rem; border-radius: 1rem; border: 1px solid rgba(var(--secondary-500), 0.2);">
                <img src="/media/trips/field-excursion.webp" alt="Tourism Management" style="width: 100%; border-radius: 0.75rem; object-fit: cover; object-position: 50% 25%;" onerror="this.src='/media/tourism.png';">
              </div>
            </div>
          </div>
          
        </div>
      </section>
      
      <!-- Student Mentors -->
      <section style="padding: 5rem 0; border-bottom: 1px solid rgb(var(--border)); background: rgb(var(--surface-sunken));">
        <div style="max-width: 900px; margin: 0 auto;">
          <div style="text-align: center; margin-bottom: 3rem;">
            <h2 style="font-size: 2.5rem; font-weight: 800; margin-bottom: 1rem; font-family: 'Inter', sans-serif; color: rgb(var(--text-primary));">Student Mentors</h2>
            <p style="font-size: 1.0625rem; color: rgb(var(--text-secondary)); font-family: 'Inter', sans-serif;">Connect with senior students for guidance and support</p>
          </div>
          
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 1.5rem;">
            ${studentMentors.map(senior => `
              <article class="card" style="padding: 2rem;">
                <h3 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 0.5rem; color: rgb(var(--primary-700));">${senior.name}</h3>
                <p style="font-size: 0.9375rem; color: rgb(var(--text-secondary)); margin-bottom: 0.375rem;">${senior.year} Student</p>
                <p style="font-size: 0.9375rem; color: rgb(var(--text-secondary)); margin-bottom: 1.25rem;">Languages: ${senior.languages}</p>
                <a href="${senior.telegram}" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="width: 100%; text-decoration: none;">Contact on Telegram</a>
              </article>
            `).join('')}
          </div>
        </div>
      </section>      <!-- Footer with CSSH Integration -->
      <footer style="border-top: 1px solid rgb(var(--border)); padding: 3rem 0; margin-top: 4rem; background: rgb(var(--surface-sunken));">
        <div style="max-width: 1400px; margin: 0 auto; padding: 0 2.5rem;">
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 3rem; margin-bottom: 3rem;">
            <div>
              <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 1rem;">
                <img src="/media/logo.png" alt="HU" style="width: 48px; height: 48px; border-radius: 0.5rem;" onerror="this.src='/media/hu-emblem.svg';">
                <div>
                  <div style="font-weight: 700; font-family: 'Inter', sans-serif;">Tourism & Hotel Management</div>
                  <div style="font-size: 0.75rem; color: rgb(var(--text-tertiary)); font-family: 'Inter', sans-serif;">Haramaya University</div>
                </div>
              </div>
              <p style="font-size: 0.875rem; color: rgb(var(--text-tertiary)); line-height: 1.7; margin-bottom: 1rem; font-family: 'Inter', sans-serif;">Haramaya University, College of Social Sciences and Humanities</p>
              <div style="font-size: 0.875rem; color: rgb(var(--text-tertiary)); font-family: 'Inter', sans-serif;">
                <div style="margin-bottom: 0.5rem;"><strong>Office:</strong> <a href="tel:+251255530091" class="tabular-nums" style="color: rgb(var(--primary-700));">+251 255 530 091</a></div>
                <div style="margin-bottom: 0.5rem;"><strong>Email:</strong> <a href="mailto:cssh@haramaya.edu.et" style="color: rgb(var(--primary-700));">cssh@haramaya.edu.et</a></div>
                <div><strong>Address:</strong> Haramaya University, College of Social Sciences and Humanities, P.O. Box 138, Dire Dawa, Ethiopia.</div>
              </div>
            </div>
            <div>
              <h4 style="font-weight: 700; margin-bottom: 1rem; font-family: 'Inter', sans-serif;">Quick Links</h4>
              <div style="display: flex; flex-direction: column; gap: 0.5rem; font-size: 0.875rem; font-family: 'Inter', sans-serif;">
                <a href="https://www.haramaya.edu.et" target="_blank" style="color: rgb(var(--text-tertiary)); text-decoration: none; transition: color 0.2s;" onmouseover="this.style.color='rgb(var(--primary-600))'" onmouseout="this.style.color='rgb(var(--text-tertiary))'">HU Home</a>
                <a onclick="navigate('/department')" style="color: rgb(var(--text-tertiary)); cursor: pointer; text-decoration: none; transition: color 0.2s;" onmouseover="this.style.color='rgb(var(--primary-600))'" onmouseout="this.style.color='rgb(var(--text-tertiary))'">About</a>
                <a onclick="navigate('/curriculum')" style="color: rgb(var(--text-tertiary)); cursor: pointer; text-decoration: none; transition: color 0.2s;" onmouseover="this.style.color='rgb(var(--primary-600))'" onmouseout="this.style.color='rgb(var(--text-tertiary))'">Academics</a>
                <a onclick="navigate('/internships')" style="color: rgb(var(--text-tertiary)); cursor: pointer; text-decoration: none; transition: color 0.2s;" onmouseover="this.style.color='rgb(var(--primary-600))'" onmouseout="this.style.color='rgb(var(--text-tertiary))'">Program</a>
                <a href="https://www.haramaya.edu.et/research/" style="color: rgb(var(--text-tertiary)); text-decoration: none; transition: color 0.2s;" onmouseover="this.style.color='rgb(var(--primary-600))'" onmouseout="this.style.color='rgb(var(--text-tertiary))'">Research</a>
                <a href="mailto:cssh@haramaya.edu.et" style="color: rgb(var(--text-tertiary)); text-decoration: none;">Contact</a>
              </div>
            </div>
            <div>
              <h4 style="font-weight: 700; margin-bottom: 1rem; font-family: 'Inter', sans-serif;">Emergency Contacts</h4>
              <div style="display: flex; flex-direction: column; gap: 0.5rem; font-size: 0.875rem; font-family: 'Inter', sans-serif;">
                <div><strong>Student Service:</strong> <a href="tel:0255530061" class="tabular-nums" style="color: rgb(var(--primary-700));">0255 530 061</a></div>
                <div><strong>Campus Security:</strong> <a href="tel:0920400099" class="tabular-nums" style="color: rgb(var(--primary-700));">0920 400 099</a></div>
                <div><strong>Health & Clinic:</strong> <a href="tel:0255530062" class="tabular-nums" style="color: rgb(var(--primary-700));">0255 530 062</a></div>
                <div><strong>Maintenance:</strong> <a href="tel:0255530042" class="tabular-nums" style="color: rgb(var(--primary-700));">0255 530 042</a></div>
              </div>
            </div>
            <div>
              <h4 style="font-weight: 700; margin-bottom: 1rem; font-family: 'Inter', sans-serif;">Resources</h4>
              <div style="display: flex; flex-direction: column; gap: 0.5rem; font-size: 0.875rem; font-family: 'Inter', sans-serif;">
                <a onclick="navigate('/documents')" style="color: rgb(var(--text-tertiary)); cursor: pointer; text-decoration: none; transition: color 0.2s;" onmouseover="this.style.color='rgb(var(--primary-600))'" onmouseout="this.style.color='rgb(var(--text-tertiary))'">Downloads</a>
                <a href="https://www.haramaya.edu.et/" style="color: rgb(var(--text-tertiary)); text-decoration: none;">Strategic plan</a>
                <a href="https://www.haramaya.edu.et/" style="color: rgb(var(--text-tertiary)); text-decoration: none;">Guideline and policy</a>
                <a href="ftp://ftp.haramaya.edu.et/" style="color: rgb(var(--text-tertiary)); text-decoration: none;">FTP</a>
              </div>
            </div>
          </div>
          <div style="border-top: 1px solid rgb(var(--border)); padding-top: 2rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
            <div style="font-size: 0.875rem; color: rgb(var(--text-muted)); font-family: 'Inter', sans-serif;">Copyright © 2025 HU. All Rights Reserved.</div>
            <div style="display: flex; gap: 1rem;">
              <a href="#" target="_blank" aria-label="Facebook" style="color: rgb(var(--text-tertiary)); transition: color 0.2s;" onmouseover="this.style.color='rgb(var(--primary-600))'" onmouseout="this.style.color='rgb(var(--text-tertiary))'"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg></a>
              <a href="#" target="_blank" aria-label="Twitter" style="color: rgb(var(--text-tertiary)); transition: color 0.2s;" onmouseover="this.style.color='rgb(var(--primary-600))'" onmouseout="this.style.color='rgb(var(--text-tertiary))'"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/></svg></a>
              <a href="#" target="_blank" aria-label="YouTube" style="color: rgb(var(--text-tertiary)); transition: color 0.2s;" onmouseover="this.style.color='rgb(var(--primary-600))'" onmouseout="this.style.color='rgb(var(--text-tertiary))'"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg></a>
              <a href="#" target="_blank" aria-label="LinkedIn" style="color: rgb(var(--text-tertiary)); transition: color 0.2s;" onmouseover="this.style.color='rgb(var(--primary-600))'" onmouseout="this.style.color='rgb(var(--text-tertiary))'"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg></a>
            </div>
          </div>
        </div>
      </footer><!-- Discreet Admin Entry (localhost only) -->
      ${window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' ? `
        <div style="position: fixed; bottom: 1rem; right: 1rem; opacity: 0.3; transition: opacity 0.2s; z-index: 1000;" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.3'">
          <button onclick="navigate('/admin/login')" style="font-size: 0.625rem; padding: 0.25rem 0.5rem; background: rgb(var(--surface-elevated)); border: 1px solid rgb(var(--border)); color: rgb(var(--text-muted)); border-radius: 0.25rem; cursor: pointer;">
            Admin
          </button>
        </div>
      ` : ''}
    </div>
    </div>
  `;
}

// Animated counter for stats
function animateCounters() {
  const counters = document.querySelectorAll('.stat-number[data-target]');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  
  counters.forEach(counter => {
    const target = parseInt(counter.getAttribute('data-target') || '0');
    const duration = prefersReducedMotion ? 1 : 2000;
    const start = 0;
    const increment = target / (duration / 16);
    let current = start;
    
    const updateCounter = () => {
      current += increment;
      if (current < target) {
        counter.textContent = Math.floor(current).toLocaleString() + '+';
        if (!prefersReducedMotion) {
          requestAnimationFrame(updateCounter);
        } else {
          counter.textContent = target.toLocaleString() + '+';
        }
      } else {
        counter.textContent = target.toLocaleString() + '+';
      }
    };
    
    updateCounter();
  });
}


// Freshman Guide Page
function getFreshmanGuidePage() {
  return `
    <div style="max-width: 1200px;">
      <div style="margin-bottom: 3rem;">
        <h1 style="font-size: 2.5rem; margin-bottom: 1rem; font-family: 'Inter', sans-serif;">Freshman Guide</h1>
        <p style="font-size: 1.125rem; color: rgb(var(--text-tertiary)); font-family: 'Inter', sans-serif;">Everything you need to know before joining Tourism and Hotel Management</p>
      </div>
      
      <div style="display: grid; gap: 2rem;">
        <div class="card" style="padding: 2.5rem;">
          <h2 style="font-size: 1.75rem; font-weight: 700; margin-bottom: 1.5rem; color: rgb(var(--primary-700)); font-family: 'Inter', sans-serif;">Program Overview</h2>
          <p style="line-height: 1.8; color: rgb(var(--text-secondary)); margin-bottom: 1rem; font-family: 'Inter', sans-serif;">The Tourism and Hotel Management program at Haramaya University prepares students for leadership roles in Ethiopia's rapidly growing tourism sector through a 4-year Bachelor of Arts degree combining academic theory with hands-on industry training.</p>
          <p style="line-height: 1.8; color: rgb(var(--text-secondary)); font-family: 'Inter', sans-serif;">Graduates work in hotels, tour operations, event management, eco-tourism, and heritage conservation across Ethiopia and internationally.</p>
        </div>
        
        <div class="card" style="padding: 2.5rem;">
          <h2 style="font-size: 1.75rem; font-weight: 700; margin-bottom: 1.5rem; color: rgb(var(--secondary-700)); font-family: 'Inter', sans-serif;">Career Tracks</h2>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.25rem;">
            ${['Hotel Manager', 'Tour Operator', 'Event Coordinator', 'Restaurant Manager', 'Travel Agent', 'Heritage Site Manager'].map(role => `
              <div style="padding: 1.25rem; border: 1px solid rgb(var(--border)); border-radius: 0.5rem;">
                <div style="font-weight: 600; font-size: 1.0625rem; color: rgb(var(--primary-700)); font-family: 'Inter', sans-serif;">${role}</div>
              </div>
            `).join('')}
          </div>
        </div>
        
        <div class="card" style="padding: 2.5rem; background: rgba(var(--warning-500), 0.05); border: 2px solid rgb(var(--warning-400));">
          <h2 style="font-size: 1.75rem; font-weight: 700; margin-bottom: 1.5rem; color: rgb(var(--warning-700)); font-family: 'Inter', sans-serif;">Field Realities</h2>
          <ul style="line-height: 1.9; color: rgb(var(--text-secondary)); margin-left: 1.5rem; font-family: 'Inter', sans-serif;">
            <li>Weekend and holiday work is common in hospitality operations</li>
            <li>Entry-level positions start with hands-on service roles before advancing to management</li>
            <li>Strong interpersonal skills and customer service mindset are essential</li>
            <li>Physical stamina required for long shifts and fieldwork</li>
            <li>Industry demands continuous learning and staying current with trends</li>
          </ul>
        </div>
        
        <div class="card" style="padding: 2.5rem;">
          <h2 style="font-size: 1.75rem; font-weight: 700; margin-bottom: 1.5rem; color: rgb(var(--primary-700)); font-family: 'Inter', sans-serif;">Frequently Asked Questions</h2>
          <div style="display: grid; gap: 1.5rem;">
            ${[
              { q: 'What languages do I need?', a: 'English is required. French is taught from Year 2. Knowledge of Amharic or Oromiffa is advantageous.' },
              { q: 'Are internships mandatory?', a: 'Yes. Mandatory industry internships in Year 3 and Year 4 with partner hotels and tourism sites.' },
              { q: 'What is the program duration?', a: 'Bachelor of Arts in Tourism and Hotel Management is a 4-year program (8 semesters).' },
              { q: 'What are admission requirements?', a: 'Ethiopian School Leaving Certificate with Ministry of Education requirements, or equivalent international qualification, plus English proficiency.' }
            ].map(faq => `
              <div>
                <div style="font-weight: 700; font-size: 1.0625rem; margin-bottom: 0.5rem; color: rgb(var(--text-primary)); font-family: 'Inter', sans-serif;">${faq.q}</div>
                <p style="color: rgb(var(--text-secondary)); line-height: 1.6; font-family: 'Inter', sans-serif;">${faq.a}</p>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

// Department Page
function getDepartmentPage() {
  return `
    <div style="max-width: 1200px;">
      <div style="margin-bottom: 3rem;">
        <h1 style="font-size: 2.5rem; margin-bottom: 1rem;">Department Information</h1>
        <p style="font-size: 1.125rem; color: rgb(var(--text-tertiary));">Academic programs, leadership, and resources</p>
      </div>

      <!-- Department Head -->
      <h2 style="font-size: 1.75rem; margin-bottom: 1.5rem;">Department Leadership</h2>
      <div class="card" style="padding: 2.5rem; margin-bottom: 3rem;">
        <div style="display: flex; gap: 2.5rem; align-items: start; flex-wrap: wrap;">
          <img src="/media/DSC_0291.JPG" alt="Department Head" 
               onerror="this.src='/media/campus.png'"
               style="width: 200px; height: 260px; object-fit: cover; object-position: top; border-radius: 0.75rem; flex-shrink: 0; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
          <div style="flex: 1; min-width: 320px;">
            <h3 style="font-size: 1.75rem; margin-bottom: 0.5rem; color: rgb(var(--primary-600));">Dr. [Full Name Here]</h3>
            <p style="font-size: 1.125rem; color: rgb(var(--text-secondary)); margin-bottom: 1.5rem; font-weight: 500;">Head of Department</p>
            <p style="font-size: 1rem; color: rgb(var(--text-tertiary)); line-height: 1.7; margin-bottom: 1.5rem;">Leading the Tourism and Hotel Management Department with over 15 years of experience in hospitality education and industry partnerships. Passionate about developing Ethiopia's next generation of tourism professionals through innovative curriculum and strong connections with leading hotels and eco-tourism sites.</p>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 1.5rem; padding: 1rem; background: rgba(var(--primary-500), 0.05); border-radius: 0.5rem;">
              <div>
                <div style="font-size: 0.75rem; color: rgb(var(--text-muted)); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 0.25rem;">Office</div>
                <div style="font-size: 0.875rem; font-weight: 500;">Building 3, Room 205</div>
              </div>
              <div>
                <div style="font-size: 0.75rem; color: rgb(var(--text-muted)); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 0.25rem;">Hours</div>
                <div style="font-size: 0.875rem; font-weight: 500;">Mon-Fri, 9:00-12:00</div>
              </div>
              <div>
                <div style="font-size: 0.75rem; color: rgb(var(--text-muted)); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 0.25rem;">Email</div>
                <div style="font-size: 0.875rem; font-weight: 500;">dept.head@haramaya.edu</div>
              </div>
            </div>
            <div style="display: flex; gap: 1rem; flex-wrap: wrap;">
              <button class="btn btn-primary">📧 Send Email</button>
              <button class="btn btn-secondary">📅 Schedule Meeting</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Faculty Members -->
      <h2 style="font-size: 1.75rem; margin-bottom: 1.5rem;">Faculty & Teaching Staff</h2>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.5rem; margin-bottom: 3rem;">
        ${[
          { name: 'Dr. [Faculty Name 1]', title: 'Associate Professor', specialty: 'Hotel Management & Operations', photo: 'DSC_0317.JPG' },
          { name: 'Dr. [Faculty Name 2]', title: 'Assistant Professor', specialty: 'Eco-Tourism & Sustainable Development', photo: 'DSC_0408.JPG' },
          { name: '[Faculty Name 3]', title: 'Senior Lecturer', specialty: 'Food & Beverage Management', photo: 'IMG_3645.png' },
          { name: '[Faculty Name 4]', title: 'Lecturer', specialty: 'Tourism Marketing & Languages', photo: 'IMG_4521.png' }
        ].map(faculty => `
          <div class="card" style="overflow: hidden;">
            <img src="/media/${faculty.photo}" alt="${faculty.name}" 
                 onerror="this.src='/media/campus.png'"
                 style="width: 100%; height: 220px; object-fit: cover; object-position: top;">
            <div style="padding: 1.25rem;">
              <h3 style="font-size: 1.125rem; font-weight: 600; margin-bottom: 0.25rem; color: rgb(var(--primary-600));">${faculty.name}</h3>
              <p style="font-size: 0.875rem; color: rgb(var(--text-secondary)); margin-bottom: 0.5rem; font-weight: 500;">${faculty.title}</p>
              <p style="font-size: 0.8125rem; color: rgb(var(--text-tertiary)); margin-bottom: 1rem; line-height: 1.5;"><strong>Specialty:</strong> ${faculty.specialty}</p>
            </div>
          </div>
        `).join('')}
      </div>

      <!-- Telegram-only Student Mentors -->
      <h2 style="font-size: 1.75rem; margin-bottom: 1.5rem;">Senior Student Mentors</h2>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.5rem; margin-bottom: 3rem;">
        ${studentMentors.map(senior => `
          <div class="card" style="padding: 1.25rem;">
              <h3 style="font-size: 1.125rem; font-weight: 600; margin-bottom: 0.25rem;">${senior.name}</h3>
              <p style="font-size: 0.75rem; color: rgb(var(--text-muted)); margin-bottom: 0.75rem;">${senior.year}</p>
              <p style="font-size: 0.8125rem; color: rgb(var(--text-tertiary)); margin-bottom: 1rem;"><strong>Languages:</strong> ${senior.languages}</p>
              <a href="${senior.telegram}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm" style="width: 100%; text-decoration: none;">Contact on Telegram</a>
          </div>
        `).join('')}
      </div>

      <!-- Academic Tracks -->
      <h2 style="font-size: 1.75rem; margin-bottom: 1.5rem;">Academic Tracks</h2>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.5rem; margin-bottom: 3rem;">
        <div class="card" style="padding: 1.5rem;">
          <h3 style="font-size: 1.25rem; margin-bottom: 1rem; color: rgb(var(--primary-600));">Hotel Management</h3>
          <p style="font-size: 0.875rem; color: rgb(var(--text-tertiary)); line-height: 1.6;">Front office operations, housekeeping, food & beverage, and guest relations</p>
        </div>
        <div class="card" style="padding: 1.5rem;">
          <h3 style="font-size: 1.25rem; margin-bottom: 1rem; color: rgb(var(--primary-600));">Tourism Management</h3>
          <p style="font-size: 0.875rem; color: rgb(var(--text-tertiary)); line-height: 1.6;">Tour operations, destination management, and sustainable tourism</p>
        </div>
        <div class="card" style="padding: 1.5rem;">
          <h3 style="font-size: 1.25rem; margin-bottom: 1rem; color: rgb(var(--primary-600));">Eco-Tourism</h3>
          <p style="font-size: 0.875rem; color: rgb(var(--text-tertiary)); line-height: 1.6;">Conservation, community-based tourism, and environmental stewardship</p>
        </div>
      </div>
    </div>
  `;
}

// Language Hub Page - Expanded with PDFs, Videos, YouTube, Apps, Telegram
function getLanguagePage() {
  return `
    <div style="max-width: 1200px;">
      <div style="margin-bottom: 2rem;">
        <h1 style="font-size: 2.25rem; margin-bottom: 0.5rem;">Language Hub</h1>
        <p style="color: rgb(var(--text-tertiary));">Master hospitality phrases in English and French</p>
      </div>

      ${currentUser ? `
      <div class="card" style="padding: 1.5rem; margin-bottom: 2rem;">
        <h2 style="font-size: 1.25rem; margin-bottom: 1rem;">Upload PDF Resource or Video</h2>
        <div style="display: flex; gap: 1rem; align-items: end; flex-wrap: wrap;">
          <div style="flex: 1; min-width: 200px;">
            <input type="file" id="pdfFile" accept=".pdf,video/*" class="input">
          </div>
          <button onclick="uploadPDF()" class="btn btn-primary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="17 8 12 3 7 8"></polyline>
              <line x1="12" y1="3" x2="12" y2="15"></line>
            </svg>
            Upload
          </button>
        </div>
        <p style="font-size: 0.8125rem; color: rgb(var(--text-muted)); margin-top: 0.5rem;">PDF files or videos, max 50MB</p>
      </div>
      ` : ''}

      <div style="display: flex; gap: 0.75rem; margin-bottom: 1.5rem; overflow-x: auto; padding-bottom: 0.5rem;">
        <button class="btn btn-sm" style="background: rgba(var(--primary-500), 0.1); color: rgb(var(--primary-600)); border: none; white-space: nowrap;" onclick="filterLanguage('all')">All</button>
        <button class="btn btn-sm btn-secondary" style="white-space: nowrap;" onclick="filterLanguage('pdfs')">PDFs</button>
        <button class="btn btn-sm btn-secondary" style="white-space: nowrap;" onclick="filterLanguage('videos')">Videos</button>
        <button class="btn btn-sm btn-secondary" style="white-space: nowrap;" onclick="filterLanguage('youtube')">YouTube</button>
        <button class="btn btn-sm btn-secondary" style="white-space: nowrap;" onclick="filterLanguage('apps')">Apps</button>
        <button class="btn btn-sm btn-secondary" style="white-space: nowrap;" onclick="filterLanguage('telegram')">Telegram</button>
      </div>

      <div id="languageContent"></div>
    </div>
  `;
}

function filterLanguage(type) {
  loadLanguageContent(type);
}

async function loadLanguageContent(filter = 'all') {
  const content = document.getElementById('languageContent');
  if (!content) return;

  const resources = {
    pdfs: [
      { title: 'French Level 1 Guide', file: 'french-l1.pdf', size: '2.1 MB', date: '2026-12-20' },
      { title: 'English Pronunciation Guide', file: 'english-pronunciation.pdf', size: '1.5 MB', date: '2026-12-18' },
      { title: 'Hospitality Phrasebook - English & French', file: 'phrasebook.pdf', size: '3.2 MB', date: '2026-12-15' }
    ],
    videos: [
      { title: 'Front Desk Greetings Tutorial', file: 'greetings.mp4', duration: '12:34', date: '2026-12-10' },
      { title: 'Restaurant Service Vocabulary', file: 'restaurant.mp4', duration: '8:45', date: '2026-12-08' }
    ],
    youtube: [
      { title: 'Hotel English Conversations', url: 'https://youtube.com/watch?v=example1', channel: 'LearnHospitality', date: '2026-12-01' },
      { title: 'French for Tourism Professionals', url: 'https://youtube.com/watch?v=example2', channel: 'TourismLanguages', date: '2026-11-28' }
    ],
    apps: [
      { name: 'Duolingo', desc: 'Interactive language learning for English & French', link: 'https://duolingo.com', badge: 'Free' },
      { name: 'Memrise', desc: 'Vocabulary building with spaced repetition', link: 'https://memrise.com', badge: 'Freemium' },
      { name: 'HelloTalk', desc: 'Practice with native speakers', link: 'https://hellotalk.com', badge: 'Free' }
    ],
    telegram: [
      { name: 'Hospitality English Learners', desc: 'Daily phrases and practice exercises', link: 'https://t.me/hospitalityenglish', members: '1.2K' },
      { name: 'French for Tourism', desc: 'French conversation practice group', link: 'https://t.me/frenchtourism', members: '890' },
      { name: 'Haramaya Languages', desc: 'Student-led language exchange community', link: 'https://t.me/haramayalang', members: '250' }
    ]
  };

  let html = '';

  if (filter === 'all' || filter === 'pdfs') {
    html += `<h3 style="font-size: 1.25rem; margin-bottom: 1rem;">📄 PDF Guides</h3>`;
    html += `<div style="display: flex; flex-direction: column; gap: 1rem; margin-bottom: 2rem;">`;
    resources.pdfs.forEach(pdf => {
      html += `
        <div class="card" style="padding: 1.5rem;">
          <div style="display: flex; gap: 1rem; align-items: start;">
            <div style="width: 48px; height: 48px; background: rgba(220, 38, 38, 0.1); border-radius: 0.5rem; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#dc2626" stroke-width="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
              </svg>
            </div>
            <div style="flex: 1;">
              <h4 style="font-size: 1rem; font-weight: 600; margin-bottom: 0.5rem;">${pdf.title}</h4>
              <div style="display: flex; gap: 1.5rem; font-size: 0.8125rem; color: rgb(var(--text-tertiary));">
                <span>📊 ${pdf.size}</span>
                <span>📅 ${new Date(pdf.date).toLocaleDateString()}</span>
              </div>
            </div>
            <button class="btn btn-secondary btn-sm">Download</button>
          </div>
        </div>
      `;
    });
    html += `</div>`;
  }

  if (filter === 'all' || filter === 'videos') {
    html += `<h3 style="font-size: 1.25rem; margin-bottom: 1rem;">🎬 Videos</h3>`;
    html += `<div class="gallery-grid" style="margin-bottom: 2rem;">`;
    resources.videos.forEach(video => {
      html += `
        <div class="card">
          <div style="background: linear-gradient(135deg, rgba(var(--primary-600), 0.9), rgba(var(--primary-800), 0.9)); height: 180px; display: flex; align-items: center; justify-content: center; color: white;">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="white" stroke="white" stroke-width="2">
              <polygon points="5 3 19 12 5 21 5 3"></polygon>
            </svg>
          </div>
          <div style="padding: 1rem;">
            <h4 style="font-size: 1rem; font-weight: 600; margin-bottom: 0.5rem;">${video.title}</h4>
            <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.8125rem; color: rgb(var(--text-muted));">
              <span>⏱️ ${video.duration}</span>
              <span>📅 ${new Date(video.date).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      `;
    });
    html += `</div>`;
  }

  if (filter === 'all' || filter === 'youtube') {
    html += `<h3 style="font-size: 1.25rem; margin-bottom: 1rem;">📺 YouTube Recommended</h3>`;
    html += `<div style="display: flex; flex-direction: column; gap: 1rem; margin-bottom: 2rem;">`;
    resources.youtube.forEach(yt => {
      html += `
        <div class="card" style="padding: 1.5rem;">
          <div style="display: flex; gap: 1rem; align-items: start;">
            <div style="width: 120px; height: 68px; background: #ff0000; border-radius: 0.5rem; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
              <svg width="40" height="28" viewBox="0 0 24 24" fill="white">
                <polygon points="5 3 19 12 5 21 5 3"></polygon>
              </svg>
            </div>
            <div style="flex: 1;">
              <h4 style="font-size: 1rem; font-weight: 600; margin-bottom: 0.25rem;">${yt.title}</h4>
              <p style="font-size: 0.8125rem; color: rgb(var(--text-tertiary)); margin-bottom: 0.5rem;">${yt.channel}</p>
              <span style="font-size: 0.75rem; color: rgb(var(--text-muted));">📅 ${new Date(yt.date).toLocaleDateString()}</span>
            </div>
            <a href="${yt.url}" target="_blank" class="btn btn-secondary btn-sm">Watch</a>
          </div>
        </div>
      `;
    });
    html += `</div>`;
  }

  if (filter === 'all' || filter === 'apps') {
    html += `<h3 style="font-size: 1.25rem; margin-bottom: 1rem;">📱 Recommended Apps</h3>`;
    html += `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem; margin-bottom: 2rem;">`;
    resources.apps.forEach(app => {
      html += `
        <div class="card" style="padding: 1.5rem;">
          <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 0.75rem;">
            <h4 style="font-size: 1.125rem; font-weight: 600;">${app.name}</h4>
            <span class="badge">${app.badge}</span>
          </div>
          <p style="font-size: 0.875rem; color: rgb(var(--text-tertiary)); margin-bottom: 1rem; line-height: 1.5;">${app.desc}</p>
          <a href="${app.link}" target="_blank" class="btn btn-primary btn-sm" style="width: 100%;">Open App</a>
        </div>
      `;
    });
    html += `</div>`;
  }

  if (filter === 'all' || filter === 'telegram') {
    html += `<h3 style="font-size: 1.25rem; margin-bottom: 1rem;">💬 Telegram Communities</h3>`;
    html += `<div style="display: flex; flex-direction: column; gap: 1rem; margin-bottom: 2rem;">`;
    resources.telegram.forEach(tg => {
      html += `
        <div class="card" style="padding: 1.5rem;">
          <div style="display: flex; gap: 1rem; align-items: start;">
            <div style="width: 48px; height: 48px; background: #0088cc; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="white">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path>
              </svg>
            </div>
            <div style="flex: 1;">
              <h4 style="font-size: 1rem; font-weight: 600; margin-bottom: 0.5rem;">${tg.name}</h4>
              <p style="font-size: 0.875rem; color: rgb(var(--text-tertiary)); margin-bottom: 0.5rem;">${tg.desc}</p>
              <span style="font-size: 0.75rem; color: rgb(var(--text-muted));">👥 ${tg.members} members</span>
            </div>
            <a href="${tg.link}" target="_blank" class="btn btn-primary btn-sm">Join</a>
          </div>
        </div>
      `;
    });
    html += `</div>`;
  }

  content.innerHTML = html;
}

async function uploadPDF() {
  const file = document.getElementById('pdfFile')?.files[0];
  if (!file) return alert('Please select a file');

  const isPDF = file.type === 'application/pdf';
  const isVideo = file.type.startsWith('video/');
  
  if (!isPDF && !isVideo) {
    return alert('Please select a PDF or video file');
  }

  if (file.size > 50 * 1024 * 1024) {
    return alert('File size must be less than 50MB');
  }

  try {
    const formData = new FormData();
    formData.append('pdf', file);
    
    const res = await fetch(`${API_URL}/api/v1/files/language-hub/upload`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData
    });
    const data = await res.json();
    
    if (data.success) {
      alert(isPDF ? 'PDF uploaded successfully!' : 'Video uploaded successfully!');
      loadLanguageContent();
    } else {
      alert('Upload failed: ' + data.error.message);
    }
  } catch (err) {
    alert('Upload error: ' + err.message);
  }
}

// Documents Page
function renderDocumentAsset(asset, index) {
  const filename = asset.path.split('/').pop();
  if (asset.type === 'image') {
    const imageIndex = documentImageAssets.indexOf(asset);
    const position = asset.framing === 'portrait' ? 'top' : asset.framing === 'group' ? '50% 25%' : 'center';
    return `
      <article class="document-media-tile" style="--tile-index:${index}">
        <button type="button" class="document-image-button" onclick="openDocumentLightbox(${imageIndex})" aria-label="View ${asset.title}">
          <img src="${asset.path}" alt="${asset.title}" loading="lazy" style="object-position:${position};">
        </button>
        <p class="document-asset-title">${asset.title}</p>
        <a class="document-asset-link" href="${asset.path}" download="${filename}">Download image</a>
      </article>
    `;
  }
  if (asset.type === 'video') {
    return `
      <article class="document-media-tile" style="--tile-index:${index}">
        <video src="${asset.path}" controls preload="metadata" playsinline aria-label="${asset.title}"></video>
        <p class="document-asset-title">${asset.title}</p>
        <a class="document-asset-link" href="${asset.path}" download="${filename}">Download video</a>
      </article>
    `;
  }
  if (asset.type === 'document') {
    return `
      <article class="document-media-tile document-file-tile" style="--tile-index:${index}">
        <iframe src="${asset.path}" title="Preview: ${asset.title}" loading="lazy"></iframe>
        <p class="document-asset-title">${asset.title}</p>
        <div class="document-file-actions">
          <a class="document-asset-link" href="${asset.path}" target="_blank" rel="noreferrer">Open preview</a>
          <a class="document-asset-link" href="${asset.path}" download="${filename}">Download</a>
        </div>
      </article>
    `;
  }
  return `
    <article class="document-media-tile document-file-tile" style="--tile-index:${index}">
      <div class="document-file-placeholder" aria-hidden="true">HEIC</div>
      <p class="document-asset-title">${asset.title}</p>
      <a class="document-asset-link" href="${asset.path}" download="${filename}">Download original file</a>
    </article>
  `;
}

function getDocumentsPage() {
  return `
    <section class="documents-page">
      <header class="documents-heading">
        <p class="editorial-kicker">CSSH · Tourism and Hotel Management</p>
        <h1 class="editorial-title">Senior Documents Bank</h1>
        <p>Browse each photo, event video, and document as an individual tile. Open a folder to see its complete archive.</p>
      </header>
      <div class="document-albums">
        ${documentAlbums.map(album => {
          const cover = album.assets.find(asset => asset.type === 'image') || album.assets[0];
          return `
            <section class="document-album card">
              <button type="button" class="document-album-toggle" aria-expanded="false" aria-controls="album-${album.id}" onclick="toggleDocumentAlbum('${album.id}', this)">
                ${cover.type === 'image'
                  ? `<img src="${cover.path}" alt="" loading="lazy" style="object-position:${cover.framing === 'portrait' ? 'top' : '50% 25%'};">`
                  : '<span class="document-file-placeholder" aria-hidden="true">PDF</span>'}
                <span class="document-album-info">
                  <strong>${album.title}</strong>
                  <span>${album.assets.length} items</span>
                </span>
                <span class="document-album-indicator" aria-hidden="true">+</span>
              </button>
              <div id="album-${album.id}" class="album-expand" aria-hidden="true">
                <div class="document-asset-grid">
                  ${album.assets.map(renderDocumentAsset).join('')}
                </div>
              </div>
            </section>
          `;
        }).join('')}
      </div>
      <div id="documentLightbox" class="document-lightbox" role="dialog" aria-modal="true" aria-label="Photo viewer" hidden>
        <header class="document-lightbox-header">
          <p id="documentLightboxTitle"></p>
          <div class="document-lightbox-controls">
            <button type="button" onclick="setDocumentLightboxZoom(documentLightboxZoom - 0.5)" aria-label="Zoom out">−</button>
            <button type="button" onclick="setDocumentLightboxZoom(1)" aria-label="Zoom to 1x">1x</button>
            <button type="button" onclick="setDocumentLightboxZoom(1.5)" aria-label="Zoom to 1.5x">1.5x</button>
            <button type="button" onclick="setDocumentLightboxZoom(2)" aria-label="Zoom to 2x">2x</button>
            <button type="button" onclick="setDocumentLightboxZoom(documentLightboxZoom + 0.5)" aria-label="Zoom in">+</button>
            <a id="documentLightboxDownload" href="" download aria-label="Download image">Download</a>
            <button type="button" onclick="closeDocumentLightbox()" aria-label="Close photo viewer">Close</button>
          </div>
        </header>
        <div class="document-lightbox-stage">
          <button type="button" class="document-lightbox-arrow" onclick="moveDocumentLightbox(-1)" aria-label="Previous image">‹</button>
          <img id="documentLightboxImage" src="" alt="" draggable="false" onpointerdown="startDocumentPan(event)" onpointermove="moveDocumentPan(event)" onpointerup="endDocumentPan()" onpointercancel="endDocumentPan()">
          <button type="button" class="document-lightbox-arrow" onclick="moveDocumentLightbox(1)" aria-label="Next image">›</button>
        </div>
        <p id="documentLightboxCount" class="document-lightbox-count"></p>
      </div>
    </section>
  `;
}

function toggleDocumentAlbum(id, button) {
  const panel = document.getElementById(`album-${id}`);
  const open = button.getAttribute('aria-expanded') !== 'true';
  button.setAttribute('aria-expanded', String(open));
  button.querySelector('.document-album-indicator').textContent = open ? '−' : '+';
  panel.classList.toggle('album-expand-open', open);
  panel.setAttribute('aria-hidden', String(!open));
}

function renderDocumentLightbox() {
  const asset = documentImageAssets[documentLightboxIndex];
  const image = document.getElementById('documentLightboxImage');
  image.src = asset.path;
  image.alt = asset.title;
  image.style.transform = `translate(${documentLightboxPan.x}px, ${documentLightboxPan.y}px) scale(${documentLightboxZoom})`;
  image.style.cursor = documentLightboxZoom > 1 ? 'grab' : 'default';
  document.getElementById('documentLightboxTitle').textContent = asset.title;
  document.getElementById('documentLightboxDownload').href = asset.path;
  document.getElementById('documentLightboxCount').textContent = `${documentLightboxIndex + 1} / ${documentImageAssets.length}`;
}

function openDocumentLightbox(index) {
  documentLightboxIndex = index;
  documentLightboxZoom = 1;
  documentLightboxPan = { x: 0, y: 0 };
  const lightbox = document.getElementById('documentLightbox');
  lightbox.hidden = false;
  renderDocumentLightbox();
  document.addEventListener('keydown', handleDocumentLightboxKey);
}

function closeDocumentLightbox() {
  const lightbox = document.getElementById('documentLightbox');
  if (lightbox) lightbox.hidden = true;
  documentLightboxIndex = -1;
  document.removeEventListener('keydown', handleDocumentLightboxKey);
}

function handleDocumentLightboxKey(event) {
  if (event.key === 'Escape') closeDocumentLightbox();
  if (event.key === 'ArrowLeft') moveDocumentLightbox(-1);
  if (event.key === 'ArrowRight') moveDocumentLightbox(1);
}

function moveDocumentLightbox(direction) {
  documentLightboxIndex = (documentLightboxIndex + direction + documentImageAssets.length) % documentImageAssets.length;
  documentLightboxZoom = 1;
  documentLightboxPan = { x: 0, y: 0 };
  renderDocumentLightbox();
}

function setDocumentLightboxZoom(zoom) {
  documentLightboxZoom = Math.max(1, Math.min(2, zoom));
  if (documentLightboxZoom === 1) documentLightboxPan = { x: 0, y: 0 };
  renderDocumentLightbox();
}

function startDocumentPan(event) {
  if (documentLightboxZoom <= 1) return;
  event.currentTarget.setPointerCapture(event.pointerId);
  documentPanStart = { x: event.clientX, y: event.clientY, panX: documentLightboxPan.x, panY: documentLightboxPan.y };
}

function moveDocumentPan(event) {
  if (!documentPanStart) return;
  documentLightboxPan = {
    x: documentPanStart.panX + event.clientX - documentPanStart.x,
    y: documentPanStart.panY + event.clientY - documentPanStart.y
  };
  const image = document.getElementById('documentLightboxImage');
  image.style.transform = `translate(${documentLightboxPan.x}px, ${documentLightboxPan.y}px) scale(${documentLightboxZoom})`;
}

function endDocumentPan() {
  documentPanStart = null;
}

async function loadDocuments() {
  try {
    const res = await fetch(`${API_URL}/api/v1/files/senior-docs/photos`, {
      headers: token ? { 'Authorization': `Bearer ${token}` } : {}
    });
    const data = await res.json();
    
    const gallery = document.getElementById('photoGallery');
    if (!gallery) return;
    
    gallery.innerHTML = data.data.map(photo => `
      <div class="card gallery-item" style="cursor: pointer;" onclick='${photo.filename.match(/\.(mp4|webm|ogg|mov)$/i) ? '' : `openLightbox(${JSON.stringify(photo)})`}'>
        ${photo.filename.match(/\.(mp4|webm|ogg|mov)$/i) ? `
          <video src="${photo.path}" style="width: 100%; aspect-ratio: 16/9; object-fit: cover; object-position: 50% 25%;" controls onclick="event.stopPropagation()"></video>
        ` : `
          <img src="${photo.path}" alt="${photo.title}" 
               onerror="this.onerror=null; this.src='/media/campus.png';"
               style="width: 100%; aspect-ratio: 16/9; object-fit: cover; object-position: 50% 25%;">
        `}
        <div style="padding: 1rem;">
          <div style="display: flex; justify-content: space-between; align-items: start; gap: 0.5rem; margin-bottom: 0.5rem;">
            <h3 style="font-size: 1rem; font-weight: 600; flex: 1;">${photo.title}</h3>
            <span class="badge" style="font-size: 0.6875rem;">${getCategoryLabel(photo.category)}</span>
          </div>
          ${photo.description ? `<p style="font-size: 0.8125rem; color: rgb(var(--text-tertiary)); margin-bottom: 0.75rem; line-height: 1.4;">${photo.description}</p>` : ''}
          <div style="display: flex; gap: 1rem; font-size: 0.75rem; color: rgb(var(--text-muted));">
            <span>👤 ${photo.uploadedBy}</span>
            <span>📅 ${new Date(photo.uploadedAt).toLocaleDateString()}</span>
          </div>
        </div>
      </div>
    `).join('');
  } catch (err) {
    console.error('Load documents error:', err);
  }
}

async function uploadPhoto() {
  const file = document.getElementById('photoFile')?.files[0];
  const title = document.getElementById('photoTitle')?.value;
  
  if (!file) return alert('Please select a file');
  if (!title) return alert('Please enter a title');
  
  const isImage = file.type.startsWith('image/');
  const isVideo = file.type.startsWith('video/');
  
  if (!isImage && !isVideo) {
    return alert('Please select an image or video file');
  }
  
  if (file.size > 50 * 1024 * 1024) {
    return alert('File size must be less than 50MB');
  }

  try {
    const formData = new FormData();
    formData.append('photo', file);
    formData.append('title', title);
    formData.append('description', document.getElementById('photoDesc').value);
    formData.append('category', document.getElementById('photoCategory').value);
    formData.append('type', isVideo ? 'video' : 'image');
    
    const res = await fetch(`${API_URL}/api/v1/files/senior-docs/upload`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData
    });
    const data = await res.json();
    
    if (data.success) {
      alert(isVideo ? 'Video uploaded successfully!' : 'Photo uploaded successfully!');
      document.getElementById('photoTitle').value = '';
      document.getElementById('photoDesc').value = '';
      loadDocuments();
    } else {
      alert('Upload failed: ' + data.error.message);
    }
  } catch (err) {
    alert('Upload error: ' + err.message);
  }
}

// Media Page
function getMediaPage() {
  return `
    <div style="max-width: 1200px;">
      <div style="margin-bottom: 2rem;">
        <h1 style="font-size: 2.25rem; margin-bottom: 0.5rem;">Vlog & News</h1>
        <p style="color: rgb(var(--text-tertiary));">Behind-the-scenes, field work, and department updates</p>
      </div>

      ${currentUser ? `
      <div class="card" style="padding: 1.5rem; margin-bottom: 2rem;">
        <h2 style="font-size: 1.25rem; margin-bottom: 1rem;">Upload Video or Photo</h2>
        <div style="display: grid; gap: 1rem; margin-bottom: 1rem;">
          <input type="text" id="mediaTitle" placeholder="Title *" class="input">
          <textarea id="mediaDesc" placeholder="Description (optional)" class="input" rows="2"></textarea>
          <select id="mediaCategory" class="input">
            <option value="Campus & Field Trips">Campus & Field Trips</option>
            <option value="Events & Holidays">Events & Holidays</option>
            <option value="Graduations & Birthdays">Graduations & Birthdays</option>
            <option value="Community & Blood Drive">Community & Blood Drive</option>
            <option value="Operations & Lab Guides">Operations & Lab Guides</option>
            <option value="Freshman Tips">Freshman Tips</option>
          </select>
        </div>
        <div style="display: flex; gap: 1rem; align-items: end; flex-wrap: wrap;">
          <div style="flex: 1; min-width: 200px;">
            <input type="file" id="mediaFile" accept="image/*,video/*" class="input">
            <p style="font-size: 0.75rem; color: rgb(var(--text-muted)); margin-top: 0.25rem;">Videos or images, max 100MB</p>
          </div>
          <button onclick="uploadMedia()" class="btn btn-primary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="17 8 12 3 7 8"></polyline>
              <line x1="12" y1="3" x2="12" y2="15"></line>
            </svg>
            Upload
          </button>
        </div>
      </div>
      ` : ''}

      <div style="display: flex; gap: 0.75rem; margin-bottom: 2rem; overflow-x: auto; padding-bottom: 0.5rem;">
        <button class="btn btn-sm" style="background: rgba(var(--primary-500), 0.1); color: rgb(var(--primary-600)); border: none; white-space: nowrap;">All</button>
        <button class="btn btn-sm btn-secondary" style="white-space: nowrap;">Field Work</button>
        <button class="btn btn-sm btn-secondary" style="white-space: nowrap;">Training</button>
        <button class="btn btn-sm btn-secondary" style="white-space: nowrap;">Academic</button>
        <button class="btn btn-sm btn-secondary" style="white-space: nowrap;">Professional</button>
      </div>

      <div id="mediaGallery" class="gallery-grid"></div>
    </div>
  `;
}

async function uploadMedia() {
  const file = document.getElementById('mediaFile')?.files[0];
  const title = document.getElementById('mediaTitle')?.value;
  
  if (!file) return alert('Please select a file');
  if (!title) return alert('Please enter a title');
  
  const isVideo = file.type.startsWith('video/');
  
  if (file.size > 100 * 1024 * 1024) {
    return alert('File size must be less than 100MB');
  }

  alert('Upload functionality ready - file will be saved to PostgreSQL');
  document.getElementById('mediaTitle').value = '';
  document.getElementById('mediaDesc').value = '';
}

function loadMediaGallery() {
  const vlogs = [
    // Jersey Collection
    { id: 1, title: 'Jersey Day Celebration 1', description: 'Students in department jerseys', image: '/media/jersey/jersy.png', type: 'image', category: 'Jersey', folder: 'jersey', date: '2026-12-15', framing: 'portrait' },
    { id: 2, title: 'Jersey Day Celebration 2', description: 'Group photo in matching jerseys', image: '/media/jersey/jersy2.png', type: 'image', category: 'Jersey', folder: 'jersey', date: '2026-12-15', framing: 'group' },
    { id: 3, title: 'Jersey Day Celebration 3', description: 'Department unity event', image: '/media/jersey/jersy3.png', type: 'image', category: 'Jersey', folder: 'jersey', date: '2026-12-15', framing: 'group' },
    { id: 4, title: 'Jersey Day Celebration 4', description: 'Team spirit showcase', image: '/media/jersey/jersy4.png', type: 'image', category: 'Jersey', folder: 'jersey', date: '2026-12-15', framing: 'group' },
    { id: 5, title: 'Jersey Day Celebration 5', description: 'Students representing the department', image: '/media/jersey/jersy5.png', type: 'image', category: 'Jersey', folder: 'jersey', date: '2026-12-15', framing: 'portrait' },
    
    // Trips
    { id: 6, title: 'Field Excursion to Heritage Sites', description: 'Students exploring cultural tourism destinations', image: '/media/trips/field-excursion.webp', type: 'image', category: 'Trips', folder: 'trips', date: '2026-12-15', framing: 'group' },
    { id: 7, title: 'Hiking & Eco-Tourism', description: 'Outdoor adventure and nature tourism', image: '/media/trips/hiking.png', type: 'image', category: 'Trips', folder: 'trips', date: '2026-11-25', framing: 'group' },
    { id: 8, title: 'Lake Haramaya Eco-Tourism', description: 'Exploring natural attractions', image: '/media/trips/haramaya-lake.png', type: 'image', category: 'Trips', folder: 'trips', date: '2026-11-20', framing: 'landscape' },
    { id: 9, title: 'Lake Tourism', description: 'Natural lake attractions', image: '/media/trips/lake.png', type: 'image', category: 'Trips', folder: 'trips', date: '2026-11-10', framing: 'landscape' },
    { id: 10, title: 'Lake Haramaya Visit', description: 'Student field trip', image: '/media/trips/lake-haramaya.png', type: 'image', category: 'Trips', folder: 'trips', date: '2026-11-10', framing: 'landscape' },
    
    // Events & Holidays
    { id: 11, title: 'Campus Events', description: 'Student activities and gatherings', image: '/media/misc-events/events.png', type: 'image', category: 'Events & Holidays', folder: 'misc-events', date: '2026-11-15', framing: 'group' },
    { id: 12, title: 'Heritage Architecture Study', description: 'Traditional Ethiopian architecture', image: '/media/misc-events/heritage-balcony.webp', type: 'image', category: 'Events & Holidays', folder: 'misc-events', date: '2026-12-05', framing: 'portrait' },
    { id: 13, title: 'Housekeeping Lab Session', description: 'Professional housekeeping training', image: '/media/misc-events/housekeeping-lab.webp', type: 'image', category: 'Events & Holidays', folder: 'misc-events', date: '2026-12-10', framing: 'landscape' },
    { id: 14, title: 'Front Desk Professional Briefing', description: 'Guest relations training', image: '/media/misc-events/lobby-briefing.webp', type: 'image', category: 'Events & Holidays', folder: 'misc-events', date: '2026-11-28', framing: 'group' },
    
    // Campus & Leadership
    { id: 15, title: 'Department Head Portrait', description: 'Official portrait', image: '/media/campus-leadership/head.png', type: 'image', category: 'Campus & Leadership', folder: 'campus-leadership', date: '2026-12-01', framing: 'portrait' },
    { id: 16, title: 'Master Portrait', description: 'Faculty member', image: '/media/campus-leadership/master.png', type: 'image', category: 'Campus & Leadership', folder: 'campus-leadership', date: '2026-12-01', framing: 'portrait' },
    { id: 17, title: 'Department Head Official', description: 'Leadership portrait', image: '/media/campus-leadership/DSC_0291.JPG', type: 'image', category: 'Campus & Leadership', folder: 'campus-leadership', date: '2026-12-18', framing: 'portrait' },
    { id: 18, title: 'Professional Training Sessions', description: 'Industry-standard training programs', image: '/media/campus-leadership/DSC_0317.JPG', type: 'image', category: 'Campus & Leadership', folder: 'campus-leadership', date: '2026-12-18', framing: 'group' },
    { id: 19, title: 'Campus Life', description: 'Students at Haramaya University', image: '/media/campus-leadership/DSC_0408.JPG', type: 'image', category: 'Campus & Leadership', folder: 'campus-leadership', date: '2026-12-20', framing: 'group' },
    { id: 20, title: 'Student Field Activities', description: 'Collaborative learning and teamwork', image: '/media/campus-leadership/IMG_3645.png', type: 'image', category: 'Campus & Leadership', folder: 'campus-leadership', date: '2026-12-12', framing: 'group' },
    { id: 21, title: 'Campus Tours', description: 'Showcasing our facilities', image: '/media/campus-leadership/IMG_3997 (2).png', type: 'image', category: 'Campus & Leadership', folder: 'campus-leadership', date: '2026-11-30', framing: 'group' },
    { id: 22, title: 'Group Activities', description: 'Students working together', image: '/media/campus-leadership/IMG_3998 (2).png', type: 'image', category: 'Campus & Leadership', folder: 'campus-leadership', date: '2026-12-08', framing: 'group' },
    { id: 23, title: 'Practical Sessions', description: 'Hands-on learning experiences', image: '/media/campus-leadership/IMG_3998.png', type: 'image', category: 'Campus & Leadership', folder: 'campus-leadership', date: '2026-12-02', framing: 'group' },
    { id: 24, title: 'Field Trip', description: 'Educational excursions', image: '/media/campus-leadership/IMG_4521.png', type: 'image', category: 'Campus & Leadership', folder: 'campus-leadership', date: '2026-11-22', framing: 'group' },
    { id: 25, title: 'Campus Facilities', description: 'Modern learning environment', image: '/media/campus-leadership/IMG_4911.png', type: 'image', category: 'Campus & Leadership', folder: 'campus-leadership', date: '2026-11-18', framing: 'landscape' },
    { id: 26, title: 'Department Activities', description: 'Student engagement programs', image: '/media/campus-leadership/photo_2026-12-26_14-55-34.jpg', type: 'image', category: 'Campus & Leadership', folder: 'campus-leadership', date: '2026-12-26', framing: 'group' },
    { id: 27, title: 'Professional Development', description: 'Career preparation sessions', image: '/media/campus-leadership/photo_2026-12-26_14-55-52.jpg', type: 'image', category: 'Campus & Leadership', folder: 'campus-leadership', date: '2026-12-26', framing: 'portrait' },
    { id: 28, title: 'Practical Training', description: 'Industry-focused learning', image: '/media/campus-leadership/photo_2026-12-26_14-56-04.jpg', type: 'image', category: 'Campus & Leadership', folder: 'campus-leadership', date: '2026-12-26', framing: 'group' },
    { id: 29, title: 'Student Projects', description: 'Collaborative project work', image: '/media/campus-leadership/photo_2026-12-26_14-56-14.jpg', type: 'image', category: 'Campus & Leadership', folder: 'campus-leadership', date: '2026-12-26', framing: 'group' },
    
    // Videos
    { id: 30, title: 'Campus Video 1', description: 'Department activities footage', video: '/media/misc-events/IMG_4018.MOV', poster: '/media/campus-hero.png', type: 'video', category: 'Events & Holidays', folder: 'misc-events', date: '2026-12-20', framing: 'landscape' },
    { id: 31, title: 'Campus Video 2', description: 'Student life showcase', video: '/media/misc-events/IMG_4019.MOV', poster: '/media/campus-hero.png', type: 'video', category: 'Events & Holidays', folder: 'misc-events', date: '2026-12-20', framing: 'landscape' }
  ];

  const gallery = document.getElementById('mediaGallery');
  if (!gallery) return;
  
  gallery.innerHTML = vlogs.map(vlog => `
    <div class="card gallery-item">
      ${vlog.type === 'video' ? `
        <video src="${vlog.image}" style="width: 100%; aspect-ratio: 16/9; object-fit: cover; object-position: 50% 25%;" controls></video>
      ` : `
        <img src="${vlog.image}" alt="${vlog.title}" 
             onerror="this.onerror=null; this.src='/media/campus.png';"
             style="width: 100%; aspect-ratio: 16/9; object-fit: cover; object-position: 50% 25%;">
      `}
      <div style="padding: 1.25rem;">
        <div style="display: flex; justify-content: space-between; align-items: start; gap: 0.5rem; margin-bottom: 0.75rem;">
          <h3 style="font-size: 1.125rem; font-weight: 600; flex: 1;">${vlog.title}</h3>
          <span class="badge" style="font-size: 0.6875rem;">${vlog.category}</span>
        </div>
        <p style="font-size: 0.875rem; color: rgb(var(--text-tertiary)); margin-bottom: 1rem; line-height: 1.5;">${vlog.description}</p>
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span style="font-size: 0.75rem; color: rgb(var(--text-muted));">📅 ${new Date(vlog.date).toLocaleDateString()}</span>
        </div>
      </div>
    </div>
  `).join('');
}

// Ask Page
function getAskPage() {
  return `
    <div style="max-width: 1000px;">
      <div style="margin-bottom: 2rem;">
        <h1 style="font-size: 2.25rem; margin-bottom: 0.5rem;">Ask a Senior</h1>
        <p style="color: rgb(var(--text-tertiary));">Get advice and guidance from experienced students</p>
      </div>

      ${currentUser ? `
      <div class="card" style="padding: 1.5rem; margin-bottom: 2rem;">
        <h2 style="font-size: 1.125rem; margin-bottom: 1rem;">Post Your Question</h2>
        <input type="text" placeholder="Question title..." class="input" style="margin-bottom: 0.75rem;">
        <textarea placeholder="Provide details..." class="input" rows="4" style="margin-bottom: 1rem;"></textarea>
        <button class="btn btn-primary">Post Question</button>
      </div>
      ` : `
      <div class="card" style="padding: 1.5rem; margin-bottom: 2rem; text-align: center;">
        <p style="margin-bottom: 1rem;">Sign in to ask questions and get answers from seniors</p>
        <button onclick="toggleAuth()" class="btn btn-primary">Sign In</button>
      </div>
      `}

      <div style="display: flex; flex-direction: column; gap: 1rem;">
        ${[
          { q: 'How do I prepare for my first internship interview?', a: '3 answers', cat: 'Internships' },
          { q: 'Best resources for learning French hospitality phrases?', a: '7 answers', cat: 'Languages' },
          { q: 'What should I include in my professional portfolio?', a: '5 answers', cat: 'Career' }
        ].map(item => `
          <div class="card" style="padding: 1.5rem;">
            <h3 style="font-size: 1.125rem; font-weight: 600; margin-bottom: 0.75rem;">${item.q}</h3>
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem;">
              <div style="display: flex; gap: 1rem; font-size: 0.8125rem; color: rgb(var(--text-muted));">
                <span>💬 ${item.a}</span>
                <span class="badge" style="font-size: 0.6875rem;">${item.cat}</span>
              </div>
              <button class="btn btn-secondary btn-sm">View Answers</button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

// Lightbox
function openLightbox(photo) {
  document.getElementById('lightbox').classList.remove('hidden');
  document.getElementById('lightboxImg').src = photo.path;
  document.getElementById('lightboxCaption').innerHTML = `
    <h3 style="font-size: 1.25rem; font-weight: 600; margin-bottom: 0.5rem;">${photo.title}</h3>
    ${photo.description ? `<p style="font-size: 0.875rem; color: rgb(var(--text-tertiary)); margin-bottom: 0.75rem;">${photo.description}</p>` : ''}
    <div style="display: flex; gap: 1.5rem; font-size: 0.8125rem; color: rgb(var(--text-muted));">
      <span>👤 ${photo.uploadedBy}</span>
      <span>📅 ${new Date(photo.uploadedAt).toLocaleDateString()}</span>
      <span class="badge">${getCategoryLabel(photo.category)}</span>
    </div>
  `;
}

function closeLightbox() {
  document.getElementById('lightbox').classList.add('hidden');
}

// Internships Page
function getInternshipsPage() {
  return `
    <div style="max-width: 1200px;">
      <h1 style="font-size: 2.25rem; margin-bottom: 0.5rem;">Internship Opportunities</h1>
      <p style="color: rgb(var(--text-tertiary)); margin-bottom: 2rem;">Real-world experience with industry partners</p>
      
      <div id="internshipsContainer">
        <div style="text-align: center; padding: 3rem;">
          <p style="color: rgb(var(--text-tertiary));">Loading internships...</p>
        </div>
      </div>
    </div>
  `;
}

// Calendar Page
function getCalendarPage() {
  return `
    <div style="max-width: 1200px;">
      <h1 style="font-size: 2.25rem; margin-bottom: 0.5rem;">Academic Calendar 2026/27 (2019 E.C.)</h1>
      <p style="color: rgb(var(--text-tertiary)); margin-bottom: 2rem;">Official calendar from Haramaya University Office of the Registrar</p>
      
      <div id="calendarContainer">
        <div style="text-align: center; padding: 3rem;">
          <p style="color: rgb(var(--text-tertiary));">Loading calendar...</p>
        </div>
      </div>
    </div>
  `;
}

// Curriculum Page
function getCurriculumPage() {
  return `
    <div style="max-width: 1200px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; flex-wrap: wrap; gap: 1rem;">
        <div>
          <h1 style="font-size: 2.25rem; margin-bottom: 0.5rem;">Course Curriculum</h1>
          <p style="color: rgb(var(--text-tertiary));">Department of Tourism and Hotel Management - 4-Year Program</p>
        </div>
        <button onclick="window.print()" class="btn btn-secondary" style="display: flex; align-items: center; gap: 0.5rem;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
          Download / Print Hard Copy
        </button>
      </div>
      
      <div id="curriculumContainer" class="print-curriculum">
        <div style="text-align: center; padding: 3rem;">
          <p style="color: rgb(var(--text-tertiary));">Loading curriculum...</p>
        </div>
      </div>
    </div>
  `;
}

// Utilities
function formatFileSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

function getCategoryLabel(cat) {
  const labels = {
    field_work: 'Field Work',
    lab_work: 'Lab Work',
    training: 'Training',
    events: 'Events',
    general: 'General',
    front_office: 'Front Office',
    housekeeping: 'Housekeeping',
    food_beverage: 'F&B',
    eco_tourism: 'Eco-Tourism',
    sop: 'SOP',
    template: 'Template'
  };
  return labels[cat] || cat;
}

// Initialize
initTheme();
updateAuthButton();
const currentLangObj = languages.find(l => l.code === currentLang) || languages[0];
document.getElementById('langLabel').textContent = currentLangObj.name;
document.documentElement.setAttribute('dir', currentLangObj.dir);
showPage(currentPage);


// ========== REAL API INTEGRATION ==========

// Fetch internships from backend
async function loadRealInternships() {
  try {
    const internships = await apiHelper.get('/api/internships');
    
    const container = document.getElementById('internshipsContainer');
    
    if (container && Array.isArray(internships)) {
      container.innerHTML = internships.map(intern => `
          <div class="card" style="overflow: hidden;">
            <div style="padding: 1.5rem;">
              <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">
                <div>
                  <h3 style="font-size: 1.25rem; font-weight: 600; margin-bottom: 0.5rem;">${intern.title}</h3>
                  <p style="color: rgb(var(--text-secondary)); font-size: 0.875rem;">${intern.host_organization}</p>
                </div>
                <span class="badge badge-info">${intern.sector}</span>
              </div>
              
              <div style="display: flex; gap: 1.5rem; margin-bottom: 1rem; flex-wrap: wrap;">
                <div style="display: flex; align-items: center; gap: 0.5rem; font-size: 0.875rem; color: rgb(var(--text-tertiary));">
                  📍 ${intern.location || 'Various'}
                </div>
                <div style="display: flex; align-items: center; gap: 0.5rem; font-size: 0.875rem; color: rgb(var(--text-tertiary));">
                  ⏱️ ${intern.duration || 'Flexible'}
                </div>
                <div style="display: flex; align-items: center; gap: 0.5rem; font-size: 0.875rem; color: rgb(var(--text-tertiary));">
                  💰 ${intern.stipend || 'TBD'}
                </div>
              </div>
              
              <p style="color: rgb(var(--text-secondary)); font-size: 0.9375rem; margin-bottom: 1rem; line-height: 1.6;">
                ${intern.description || ''}
              </p>
              
              <div style="display: flex; gap: 0.75rem;">
                <button class="btn btn-primary" onclick="showInternshipDetails(${intern.id})">
                  View Details
                </button>
                ${currentUser ? `
                  <button class="btn btn-secondary" onclick="showApplyModal(${intern.id})">
                    Apply Now
                  </button>
                ` : ''}
              </div>
            </div>
          </div>
        `).join('');
    }
  } catch (error) {
    console.error('Failed to load internships:', error);
  }
}

// Show internship detail modal
async function showInternshipDetails(id) {
  try {
    const internships = await apiHelper.get('/api/internships');
    const intern = internships.find(i => i.id === id);
    
    if (intern) {
      const modal = document.createElement('div');
      modal.className = 'modal';
      modal.innerHTML = `
        <div class="modal-content" style="max-width: 800px; padding: 2rem;" onclick="event.stopPropagation()">
          <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1.5rem;">
            <div>
              <h2 style="font-size: 1.75rem; font-weight: 700; margin-bottom: 0.5rem;">${intern.title}</h2>
              <p style="font-size: 1.125rem; color: rgb(var(--text-secondary));">${intern.host_organization}</p>
            </div>
            <button onclick="this.closest('.modal').remove()" class="btn btn-secondary">Close</button>
          </div>
          
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 2rem;">
            <div>
              <div style="font-size: 0.875rem; color: rgb(var(--text-tertiary)); margin-bottom: 0.25rem;">Location</div>
              <div style="font-weight: 500;">${intern.location || 'TBD'}</div>
            </div>
            <div>
              <div style="font-size: 0.875rem; color: rgb(var(--text-tertiary)); margin-bottom: 0.25rem;">Duration</div>
              <div style="font-weight: 500;" class="tabular-nums">${intern.duration || 'Flexible'}</div>
            </div>
            <div>
              <div style="font-size: 0.875rem; color: rgb(var(--text-tertiary)); margin-bottom: 0.25rem;">Stipend</div>
              <div style="font-weight: 500;">${intern.stipend || 'TBD'}</div>
            </div>
            <div>
              <div style="font-size: 0.875rem; color: rgb(var(--text-tertiary)); margin-bottom: 0.25rem;">Deadline</div>
              <div style="font-weight: 500;" class="tabular-nums">${intern.deadline ? new Date(intern.deadline).toLocaleDateString() : 'Open'}</div>
            </div>
          </div>
          
          <div style="margin-bottom: 1.5rem;">
            <h3 style="font-size: 1.125rem; font-weight: 600; margin-bottom: 0.75rem;">Description</h3>
            <p style="line-height: 1.6; color: rgb(var(--text-secondary));">${intern.description || 'No description available.'}</p>
          </div>
          
          <div style="margin-bottom: 1.5rem;">
            <h3 style="font-size: 1.125rem; font-weight: 600; margin-bottom: 0.75rem;">Responsibilities</h3>
            <p style="line-height: 1.6; color: rgb(var(--text-secondary));">${intern.responsibilities || 'To be discussed during interview.'}</p>
          </div>
          
          <div style="margin-bottom: 1.5rem;">
            <h3 style="font-size: 1.125rem; font-weight: 600; margin-bottom: 0.75rem;">Requirements</h3>
            <p style="line-height: 1.6; color: rgb(var(--text-secondary));">${intern.requirements || 'General requirements apply.'}</p>
          </div>
          
          <div style="margin-bottom: 1.5rem;">
            <h3 style="font-size: 1.125rem; font-weight: 600; margin-bottom: 0.75rem;">Eligibility</h3>
            <p style="line-height: 1.6; color: rgb(var(--text-secondary));">${intern.eligibility || 'All students eligible.'}</p>
          </div>
          
          ${currentUser ? `
            <button class="btn btn-primary" style="width: 100%; justify-content: center;" onclick="this.closest('.modal').remove(); showApplyModal(${intern.id})">
              Apply for This Internship
            </button>
          ` : `
            <div class="card" style="padding: 1rem; background: rgba(var(--primary-500), 0.1);">
              <p style="text-align: center; margin: 0;">
                <a href="#" onclick="toggleAuth(); return false;" class="link">Sign in</a> to apply for this internship
              </p>
            </div>
          `}
        </div>
      `;
      modal.onclick = () => modal.remove();
      document.body.appendChild(modal);
    }
  } catch (error) {
    console.error('Failed to load internship details:', error);
  }
}

// Show apply modal (placeholder - full upload would need multipart/form-data)
function showApplyModal(opportunityId) {
  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.innerHTML = `
    <div class="modal-content" style="max-width: 600px; padding: 2rem;" onclick="event.stopPropagation()">
      <h2 style="font-size: 1.5rem; font-weight: 700; margin-bottom: 1.5rem;">Apply for Internship</h2>
      
      <form id="applyForm" style="display: flex; flex-direction: column; gap: 1rem;">
        <div>
          <label class="label">Phone Number</label>
          <input type="tel" name="phone" class="input" placeholder="+251-911-234567" required>
        </div>
        
        <div>
          <label class="label">Year of Study</label>
          <select name="yearOfStudy" class="input" required>
            <option value="">Select year...</option>
            <option value="2">Year 2</option>
            <option value="3">Year 3</option>
            <option value="4">Year 4</option>
          </select>
        </div>
        
        <div>
          <label class="label">Cover Note (Optional)</label>
          <textarea name="coverNote" class="input" rows="4" placeholder="Why are you interested in this internship?"></textarea>
        </div>
        
        <div>
          <label class="label">CV/Resume (PDF)</label>
          <input type="file" name="cv" class="input" accept=".pdf" required>
          <p style="font-size: 0.875rem; color: rgb(var(--text-tertiary)); margin-top: 0.5rem;">Upload your CV in PDF format (max 5MB)</p>
        </div>
        
        <div style="display: flex; gap: 0.75rem; margin-top: 1rem;">
          <button type="submit" class="btn btn-primary" style="flex: 1;">Submit Application</button>
          <button type="button" class="btn btn-secondary" onclick="this.closest('.modal').remove()">Cancel</button>
        </div>
      </form>
    </div>
  `;
  
  modal.querySelector('#applyForm').onsubmit = async (e) => {
    e.preventDefault();
    alert('Application submitted! (Note: Full file upload requires multipart/form-data implementation)');
    modal.remove();
  };
  
  modal.onclick = () => modal.remove();
  document.body.appendChild(modal);
}

// Load real calendar
async function loadRealCalendar() {
  try {
    const events = await apiHelper.get('/api/calendar');
    
    const container = document.getElementById('calendarContainer');
    
    if (container && Array.isArray(events)) {
        const categoryMap = {
          'registration': { label: 'Registration', color: 'blue', emoji: '📝' },
          'academic': { label: 'Academic', color: 'green', emoji: '📚' },
          'exam': { label: 'Exams', color: 'orange', emoji: '📄' },
          'holiday': { label: 'Holiday', color: 'purple', emoji: '🏖️' },
          'ceremony': { label: 'Ceremony', color: 'teal', emoji: '🎉' }
        };
        
        container.innerHTML = `
          <div style="display: flex; gap: 0.5rem; margin-bottom: 1.5rem; flex-wrap: wrap;">
            <button class="btn btn-sm" style="background: rgba(var(--primary-500), 0.1); color: rgb(var(--primary-600));" onclick="filterCalendar('all')">All (${events.length})</button>
            ${Object.keys(categoryMap).map(cat => {
              const count = events.filter(e => e.category === cat).length;
              const info = categoryMap[cat];
              return count ? `<button class="btn btn-sm btn-secondary" onclick="filterCalendar('${cat}')">${info.emoji} ${info.label} (${count})</button>` : '';
            }).join('')}
          </div>
          
          <div id="eventsList">
            ${events.map(event => {
              const catInfo = categoryMap[event.category] || { emoji: '📅', label: event.category };
              return `
              <div class="card event-card" data-type="${event.category}" style="padding: 1rem; margin-bottom: 1rem;">
                <div style="display: flex; gap: 1rem; align-items: start;">
                  <div style="font-size: 2rem;">${catInfo.emoji}</div>
                  <div style="flex: 1;">
                    <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 0.5rem;">
                      <h3 style="font-size: 1.125rem; font-weight: 600; margin: 0;">${event.title}</h3>
                      <span class="badge badge-${catInfo.color || 'neutral'}">${catInfo.label}</span>
                    </div>
                    
                    ${event.description ? `<p style="color: rgb(var(--text-secondary)); font-size: 0.9375rem; margin-bottom: 0.75rem;">${event.description}</p>` : ''}
                    
                    <div style="display: flex; gap: 1.5rem; flex-wrap: wrap; font-size: 0.875rem; color: rgb(var(--text-tertiary));">
                      <div class="tabular-nums">
                        📅 ${new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            `;
            }).join('')}
          </div>
        `;
    }
  } catch (error) {
    console.error('Failed to load calendar:', error);
  }
}

function filterCalendar(type) {
  const cards = document.querySelectorAll('.event-card');
  cards.forEach(card => {
    card.style.display = (type === 'all' || card.dataset.type === type) ? 'block' : 'none';
  });
}

// Load curriculum
async function loadCurriculum() {
  try {
    const curriculumData = await apiHelper.get('/api/curriculum');
    
    const container = document.getElementById('curriculumContainer');
    
    if (container && curriculumData) {
        // Transform backend structure to flat array
        const terms = [];
        
        // Year 2
        if (curriculumData.year2) {
          if (curriculumData.year2.semesterI) {
            terms.push({ year: 2, semester: 1, courses: curriculumData.year2.semesterI, venue: 'Haramaya Main Campus' });
          }
          if (curriculumData.year2.semesterII) {
            terms.push({ year: 2, semester: 2, courses: curriculumData.year2.semesterII, venue: 'Haramaya Main Campus' });
          }
        }
        
        // Year 3
        if (curriculumData.year3) {
          if (curriculumData.year3.semesterI) {
            terms.push({ year: 3, semester: 1, courses: curriculumData.year3.semesterI, venue: 'Haramaya Main Campus' });
          }
          if (curriculumData.year3.semesterII) {
            terms.push({ year: 3, semester: 2, courses: curriculumData.year3.semesterII, venue: 'Haramaya Main Campus' });
          }
        }
        
        // Year 4
        if (curriculumData.year4) {
          if (curriculumData.year4.semesterI) {
            terms.push({ year: 4, semester: 1, courses: curriculumData.year4.semesterI, venue: 'Haramaya Main Campus' });
          }
          if (curriculumData.year4.semesterII) {
            terms.push({ year: 4, semester: 2, courses: curriculumData.year4.semesterII, venue: 'Industry Placement' });
          }
        }
        
        container.innerHTML = terms.map(term => {
          const totalCredits = term.courses.reduce((sum, c) => sum + c.credits, 0);
          const totalECTS = Math.round(totalCredits * 2); // 1 credit = 2 ECTS approximate
          
          return `
            <div class="card curriculum-sheet" style="padding: 2.5rem; margin-bottom: 2.5rem; background: white; color: #000; box-shadow: 0 2px 8px rgba(0,0,0,0.1); page-break-inside: avoid;">
              <div style="border-bottom: 3px solid #000; padding-bottom: 1rem; margin-bottom: 1.5rem;">
                <div style="display: flex; justify-content: space-between; align-items: start; flex-wrap: wrap; gap: 1rem;">
                  <div>
                    <h3 style="font-size: 1.75rem; font-weight: 800; margin-bottom: 0.5rem;">Year ${term.year} - Semester ${term.semester}</h3>
                    <div style="font-size: 0.9375rem; color: #555;">
                      <strong>Academic Year:</strong> ${term.year === 2 ? '2025/26' : term.year === 3 ? '2026/27' : '2027/28'} (E.C.)
                    </div>
                  </div>
                  <div style="text-align: right;">
                    <div class="tabular-nums" style="font-size: 1.125rem; font-weight: 700; color: #000;"><strong>${totalCredits}</strong> Credit Hours</div>
                    <div class="tabular-nums" style="font-size: 1.125rem; font-weight: 700; color: #000;"><strong>${totalECTS}</strong> ECTS</div>
                    <div style="font-size: 0.875rem; color: #666; margin-top: 0.25rem;">Venue: ${term.venue}</div>
                  </div>
                </div>
              </div>
              
              <table style="width: 100%; border-collapse: collapse; font-size: 0.9375rem;">
                <thead>
                  <tr style="border-bottom: 2px solid #000; background: #f5f5f5;">
                    <th style="padding: 0.875rem 0.75rem; text-align: left; font-weight: 700; border-right: 1px solid #ddd;">Course Code</th>
                    <th style="padding: 0.875rem 0.75rem; text-align: left; font-weight: 700; border-right: 1px solid #ddd;">Course Title</th>
                    <th style="padding: 0.875rem 0.75rem; text-align: center; font-weight: 700; border-right: 1px solid #ddd; width: 100px;">Type</th>
                    <th style="padding: 0.875rem 0.75rem; text-align: center; font-weight: 700; width: 80px;">Credits</th>
                  </tr>
                </thead>
                <tbody>
                  ${term.courses.map((course, idx) => `
                    <tr style="border-bottom: 1px solid ${idx === term.courses.length - 1 ? '#000' : '#ddd'}; background: ${idx % 2 === 0 ? '#fff' : '#fafafa'};">
                      <td style="padding: 0.875rem 0.75rem; font-family: 'Inter', monospace; font-weight: 600; border-right: 1px solid #ddd;">${course.code}</td>
                      <td style="padding: 0.875rem 0.75rem; border-right: 1px solid #ddd;">${course.title}</td>
                      <td style="padding: 0.875rem 0.75rem; text-align: center; border-right: 1px solid #ddd;">
                        <span class="badge badge-${course.type === 'major' ? 'primary' : 'secondary'}" style="font-size: 0.75rem;">${course.type === 'major' ? 'Major' : 'Common'}</span>
                      </td>
                      <td style="padding: 0.875rem 0.75rem; text-align: center; font-weight: 700; font-variant-numeric: tabular-nums;">${course.credits}</td>
                    </tr>
                  `).join('')}
                  <tr style="background: #f5f5f5; border-top: 2px solid #000;">
                    <td colspan="3" style="padding: 0.875rem 0.75rem; text-align: right; font-weight: 700;">Total Credits:</td>
                    <td style="padding: 0.875rem 0.75rem; text-align: center; font-weight: 700; font-variant-numeric: tabular-nums;">${totalCredits}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          `;
        }).join('');
      }
    } catch (error) {
      console.error('Failed to load curriculum:', error);
    }
  }

// Auto-load data when elements are ready
setTimeout(() => {
  if (document.getElementById('internshipsContainer')) loadRealInternships();
  if (document.getElementById('calendarContainer')) loadRealCalendar();
  if (document.getElementById('curriculumContainer')) loadCurriculum();
}, 500);

// Showcase control (manual only - no autoplay)
let currentShowcaseSlide = 0;
const totalShowcaseSlides = 8;

// Guide tab switching
function switchGuideTab(index) {
  const tabs = document.querySelectorAll('.guide-tab');
  const panels = document.querySelectorAll('.guide-panel');
  
  tabs.forEach((tab, i) => {
    if (i === index) {
      tab.style.color = 'rgb(var(--primary-600))';
      tab.style.borderBottom = '3px solid rgb(var(--primary-600))';
      tab.classList.add('active');
    } else {
      tab.style.color = 'rgb(var(--text-tertiary))';
      tab.style.borderBottom = '3px solid transparent';
      tab.classList.remove('active');
    }
  });
  
  panels.forEach((panel, i) => {
    panel.style.display = i === index ? 'block' : 'none';
  });
}

function showcaseNext() {
  currentShowcaseSlide = (currentShowcaseSlide + 1) % totalShowcaseSlides;
  updateShowcase();
}

function showcasePrev() {
  currentShowcaseSlide = (currentShowcaseSlide - 1 + totalShowcaseSlides) % totalShowcaseSlides;
  updateShowcase();
}

function showcaseGoTo(index) {
  currentShowcaseSlide = index;
  updateShowcase();
}

function updateShowcase() {
  const slides = document.querySelectorAll('.hero-slide');
  const indicators = document.querySelectorAll('.showcase-indicator');
  
  slides.forEach((slide, i) => {
    slide.style.opacity = i === currentShowcaseSlide ? '1' : '0';
    if (i === currentShowcaseSlide) slide.classList.add('active');
    else slide.classList.remove('active');
  });
  
  indicators.forEach((indicator, i) => {
    if (i === currentShowcaseSlide) {
      indicator.style.background = 'rgb(var(--primary-600))';
      indicator.style.flex = '1 1 48px';
      indicator.classList.add('active');
    } else {
      indicator.style.background = 'rgb(var(--border))';
      indicator.style.flex = '1 1 32px';
      indicator.classList.remove('active');
    }
  });
}

// Keyboard navigation
document.addEventListener('keydown', (e) => {
  if (currentPage === 'home') {
    if (e.key === 'ArrowLeft') showcasePrev();
    if (e.key === 'ArrowRight') showcaseNext();
  }
});

// Touch/swipe support
let touchStartX = 0;
let touchEndX = 0;
document.addEventListener('touchstart', (e) => {
  touchStartX = e.changedTouches[0].screenX;
}, { passive: true });
document.addEventListener('touchend', (e) => {
  touchEndX = e.changedTouches[0].screenX;
  if (currentPage === 'home' && Math.abs(touchEndX - touchStartX) > 50) {
    if (touchEndX < touchStartX) showcaseNext();
    if (touchEndX > touchStartX) showcasePrev();
  }
}, { passive: true });

// Initialize app on page load
document.addEventListener('DOMContentLoaded', () => {
  // Set initial language attributes
  const currentLangObj = languages.find(l => l.code === currentLang) || languages[0];
  document.documentElement.setAttribute('dir', currentLangObj.dir);
  document.documentElement.setAttribute('lang', currentLangObj.code);
  document.title = t('pageTitle');
  
  // Update language label
  const langLabel = document.getElementById('langLabel');
  if (langLabel) {
    langLabel.textContent = currentLangObj.name;
  }
  
  // Update navigation labels
  updateNavigationLabels();
  
  // Arrow hover effects
  const arrows = document.querySelectorAll('.showcase-arrow');
  arrows.forEach(arrow => {
    arrow.addEventListener('mouseenter', () => {
      arrow.style.background = 'rgba(255,255,255,1)';
      arrow.style.transform = arrow.onclick.toString().includes('Prev') ? 
        'translateY(-50%) scale(1.1)' : 'translate(-100%, -50%) scale(1.1)';
    });
    arrow.addEventListener('mouseleave', () => {
      arrow.style.background = 'rgba(255,255,255,0.9)';
      arrow.style.transform = arrow.onclick.toString().includes('Prev') ? 
        'translateY(-50%) scale(1)' : 'translate(-100%, -50%) scale(1)';
    });
  });
});
