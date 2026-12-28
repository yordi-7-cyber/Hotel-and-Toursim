export type CourseCategory = 'Common Course' | 'Core Module' | 'Practicum / Internship' | 'Research';

export interface CurriculumCourse {
  courseCode: string;
  title: string;
  creditHours: number;
  ects: number;
  category: CourseCategory;
}

export interface CurriculumSemester {
  year: number;
  semester: number;
  courses: CurriculumCourse[];
  pending: boolean;
}

export interface CurriculumApiCourse {
  course_code?: string;
  course_title?: string;
  title?: string;
  credit_hours?: number;
  ects?: number;
  pending_upload?: boolean;
}

export interface CurriculumApiTerm {
  year?: number;
  semester?: number;
  courses?: CurriculumApiCourse[];
}

function course(
  courseCode: string,
  title: string,
  creditHours: number,
  ects: number,
  category: CourseCategory = 'Core Module',
): CurriculumCourse {
  return { courseCode, title, creditHours, ects, category };
}

const suppliedTerms: CurriculumSemester[] = [
  {
    year: 2,
    semester: 1,
    pending: false,
    courses: [
      course('ToHM2011', 'Introduction to Travel and Tourism', 3, 5),
      course('ToHM2012', 'Introduction to Hotel Operations', 3, 5, 'Practicum / Internship'),
      course('ToHM2051', 'Introduction to Food and Nutrition', 3, 5),
      course('MGMT2091', 'Introduction to Management', 3, 5, 'Common Course'),
      course('CoSc2101', 'Introduction to Computer Application', 3, 5, 'Common Course'),
      course('ToHM2031', 'Foreign Language-I (French-I)', 3, 5, 'Common Course'),
    ],
  },
  {
    year: 2,
    semester: 2,
    pending: false,
    courses: [
      course('ToHM2013', 'Cultural Tourism Resources of Ethiopia', 3, 5),
      course('ToHM2071', 'Fundamentals of Accounting for Tourism & Hotel', 3, 5, 'Common Course'),
      course('ToHM2033', 'Tourism and Hotel Information System', 3, 5),
      course('ToHM2062', 'Housekeeping Management I', 2, 3, 'Practicum / Internship'),
      course('ToHM2021', 'Tourism Geography', 3, 5),
      course('ToHM2031', 'Foreign Language II (French-II)', 2, 3, 'Common Course'),
      course('ToHM2061', 'Front Office Management I', 2, 3, 'Practicum / Internship'),
    ],
  },
  {
    year: 3,
    semester: 1,
    pending: false,
    courses: [
      course('MGMT3092', 'Human Resource Management', 3, 5, 'Common Course'),
      course('ToHM3063', 'Front Office Management II', 3, 5, 'Practicum / Internship'),
      course('Stat3111', 'Business Statistics', 3, 5, 'Common Course'),
      course('ToHM3014', 'Natural Tourism Resources of Ethiopia', 2, 3),
      course('ToHM3064', 'Housekeeping Management II', 3, 5, 'Practicum / Internship'),
      course('ToHM3034', 'Marketing for Tourism and Hospitality', 3, 5),
      course('ToHM3035', 'Customer Care', 2, 3, 'Practicum / Internship'),
    ],
  },
  {
    year: 3,
    semester: 2,
    pending: false,
    courses: [
      course('TOHM3052', 'Food and Beverage Preparation Management I', 2, 3, 'Practicum / Internship'),
      course('TOHM3041', 'Travel Agency and Tour Operation Management', 3, 5, 'Practicum / Internship'),
      course('TOHM3053', 'Food and Beverage Service Management I', 2, 3, 'Practicum / Internship'),
      course('ToHM3022', 'Ecotourism Development and Management', 3, 5),
      course('TOHM3054', 'Food Hygiene and Sanitation', 2, 3, 'Practicum / Internship'),
      course('TOHM3042', 'Principles & Practices of Tour Guiding', 3, 5, 'Practicum / Internship'),
      course('TOHM3081', 'Research Method in Tourism and Hotel', 3, 5, 'Research'),
    ],
  },
  {
    year: 4,
    semester: 1,
    pending: false,
    courses: [
      course('TOHM4056', 'Food & Beverage Service Management II', 3, 5, 'Practicum / Internship'),
      course('LLM4121', 'Business Law', 2, 3, 'Common Course'),
      course('ToHM4023', 'Tourism Development Policy and Planning', 2, 3),
      course('TOHM4055', 'Food and Beverage Preparation Management II', 3, 5, 'Practicum / Internship'),
      course('TOHM4036', 'Event Management', 3, 5),
      course('TOHM4025', 'Heritage Conservation and Management', 3, 5),
      course('TOHM4024', 'Tourism Destination Development & Management', 3, 5),
    ],
  },
  { year: 4, semester: 2, pending: true, courses: [] },
];

export function getCurriculumTerms(apiTerms?: Record<string, CurriculumApiTerm>): CurriculumSemester[] {
  const terms = new Map(
    suppliedTerms.map(term => [`${term.year}-${term.semester}`, { ...term, courses: [...term.courses] }]),
  );

  Object.values(apiTerms ?? {}).forEach(apiTerm => {
    if (!apiTerm.year || !apiTerm.semester) return;
    const key = `${apiTerm.year}-${apiTerm.semester}`;
    const current = terms.get(key) ?? {
      year: apiTerm.year,
      semester: apiTerm.semester,
      pending: false,
      courses: [],
    };
    const knownCourses = new Map(current.courses.map(item => [item.courseCode, item]));

    (apiTerm.courses ?? []).forEach(item => {
      if (!item.course_code || item.course_code === 'PENDING' || item.pending_upload) return;
      const title = item.course_title ?? item.title;
      if (!title || item.credit_hours === undefined || item.ects === undefined) return;
      const existing = knownCourses.get(item.course_code);
      knownCourses.set(item.course_code, {
        courseCode: item.course_code,
        title,
        creditHours: item.credit_hours,
        ects: item.ects,
        category: existing?.category ?? 'Core Module',
      });
    });

    terms.set(key, key === '4-2'
      ? { ...current, pending: true, courses: [] }
      : { ...current, courses: [...knownCourses.values()] });
  });

  return [...terms.values()].sort((a, b) => a.year - b.year || a.semester - b.semester);
}

export const courseCategoryLabels: CourseCategory[] = [
  'Common Course',
  'Core Module',
  'Practicum / Internship',
  'Research',
];
