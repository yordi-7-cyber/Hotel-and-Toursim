// Department Leadership, Faculty & Senior Student Contacts
// EDIT THIS FILE to add real names, bios, and portrait filenames

export interface Person {
  id: string;
  name: string;
  title: string;
  role: 'head' | 'faculty' | 'senior_student';
  bio: string;
  specialty?: string;
  track?: string;
  year?: string;
  languages?: string[];
  office?: string;
  hours?: string;
  email?: string;
  phone?: string;
  photo?: string; // filename in /media/
  telegram?: string;
}

export const departmentLeadership: Person[] = [
  {
    id: 'dept-head-1',
    name: 'Dr. [Full Name Here]',
    title: 'Head of Department',
    role: 'head',
    bio: 'Leading the Tourism & Hospitality Management Department with over 15 years of experience in hospitality education and industry partnerships. Passionate about developing Ethiopia\'s next generation of tourism professionals.',
    office: 'Building 3, Room 205',
    hours: 'Monday-Friday, 9:00 AM - 12:00 PM',
    email: 'dept.head@haramaya.edu',
    phone: '+251-25-553-xxxx',
    photo: 'DSC_0291.JPG' // Replace with actual portrait
  }
];

export const facultyMembers: Person[] = [
  {
    id: 'faculty-1',
    name: 'Dr. [Faculty Name 1]',
    title: 'Associate Professor',
    role: 'faculty',
    specialty: 'Hotel Management & Operations',
    bio: 'Expert in front office operations and guest services with extensive industry experience from leading Ethiopian hotels.',
    office: 'Building 3, Room 207',
    email: 'faculty1@haramaya.edu',
    photo: 'DSC_0317.JPG'
  },
  {
    id: 'faculty-2',
    name: 'Dr. [Faculty Name 2]',
    title: 'Assistant Professor',
    role: 'faculty',
    specialty: 'Eco-Tourism & Sustainable Development',
    bio: 'Specializes in community-based tourism and environmental conservation with field research across Ethiopia.',
    office: 'Building 3, Room 209',
    email: 'faculty2@haramaya.edu',
    photo: 'DSC_0408.JPG'
  },
  {
    id: 'faculty-3',
    name: '[Faculty Name 3]',
    title: 'Senior Lecturer',
    role: 'faculty',
    specialty: 'Food & Beverage Management',
    bio: 'Professional chef and hospitality educator with certifications from international culinary institutes.',
    office: 'Building 3, Room 211',
    email: 'faculty3@haramaya.edu',
    photo: 'IMG_3645.png'
  },
  {
    id: 'faculty-4',
    name: '[Faculty Name 4]',
    title: 'Lecturer',
    role: 'faculty',
    specialty: 'Tourism Marketing & Languages',
    bio: 'Multilingual tourism specialist focusing on destination marketing and cross-cultural communication.',
    office: 'Building 3, Room 213',
    email: 'faculty4@haramaya.edu',
    photo: 'IMG_4521.png'
  }
];

export const seniorStudents: Person[] = [
  {
    id: 'senior-1',
    name: 'Abdi Tefera',
    title: 'Senior Student Mentor',
    role: 'senior_student',
    year: '4th Year',
    languages: ['English', 'Amharic', 'Oromiffa'],
    bio: 'Connect on Telegram for student guidance and support.',
    telegram: 'https://t.me/abditefera'
  },
  {
    id: 'senior-2',
    name: 'Meron Alemu',
    title: 'Senior Student Mentor',
    role: 'senior_student',
    year: '4th Year',
    languages: ['English', 'Amharic', 'French'],
    bio: 'Connect on Telegram for student guidance and support.',
    telegram: 'https://t.me/meronalemu'
  }
];

export const allPeople = [...departmentLeadership, ...facultyMembers, ...seniorStudents];
