// Auto-generated registry of all media files in frontend/public/media/
// All files are wired into Senior Documents Bank and Vlog & News

export interface MediaItem {
  id: string;
  filename: string;
  path: string;
  title: string;
  description: string;
  category: string;
  type: 'image' | 'video' | 'document';
  uploadedBy: string;
  uploadedAt: string;
  featured?: boolean;
}

export const mediaRegistry: MediaItem[] = [
  // Hero & Primary Assets
  {
    id: 'hero-1',
    filename: 'campus-hero.png',
    path: '/media/campus-hero.png',
    title: 'Haramaya University Campus',
    description: 'Main campus view showcasing our Tourism and Hotel Management facilities',
    category: 'campus',
    type: 'image',
    uploadedBy: 'admin',
    uploadedAt: '2026-12-20T10:00:00Z',
    featured: true
  },
  {
    id: 'hero-2',
    filename: 'campus-.png',
    path: '/media/campus-.png',
    title: 'Campus Grounds',
    description: 'Students gathering at the central campus area',
    category: 'campus',
    type: 'image',
    uploadedBy: 'admin',
    uploadedAt: '2026-12-20T10:05:00Z',
    featured: true
  },
  
  // Field Work & Excursions
  {
    id: 'field-1',
    filename: 'field-excursion.webp',
    path: '/media/trips/field-excursion.webp',
    title: 'Field Excursion to Heritage Sites',
    description: 'Students exploring cultural tourism destinations and learning about heritage preservation',
    category: 'field_work',
    type: 'image',
    uploadedBy: 'senior1',
    uploadedAt: '2026-12-15T08:30:00Z',
    featured: true
  },
  {
    id: 'field-2',
    filename: '20251201_111913.jpg',
    path: '/media/20251201_111913.jpg',
    title: 'Campus Field Activity',
    description: 'Students engaging in outdoor practical training session',
    category: 'field_work',
    type: 'image',
    uploadedBy: 'senior2',
    uploadedAt: '2026-12-01T11:19:00Z'
  },
  
  // Professional Training
  {
    id: 'training-1',
    filename: 'housekeeping-lab.webp',
    path: '/media/misc-events/housekeeping-lab.webp',
    title: 'Housekeeping Lab Session',
    description: 'Professional housekeeping training demonstrating hotel standards and best practices',
    category: 'training',
    type: 'image',
    uploadedBy: 'faculty3',
    uploadedAt: '2026-12-10T14:00:00Z',
    featured: true
  },
  {
    id: 'training-2',
    filename: 'lobby-briefing.webp',
    path: '/media/misc-events/lobby-briefing.webp',
    title: 'Front Desk Professional Briefing',
    description: 'Guest relations and lobby management training session',
    category: 'training',
    type: 'image',
    uploadedBy: 'faculty1',
    uploadedAt: '2026-11-28T09:00:00Z',
    featured: true
  },
  
  // Architecture & Heritage Studies
  {
    id: 'heritage-1',
    filename: 'heritage-balcony.webp',
    path: '/media/misc-events/heritage-balcony.webp',
    title: 'Heritage Architecture Study',
    description: 'Students analyzing traditional Ethiopian architectural elements for modern hospitality design',
    category: 'academic',
    type: 'image',
    uploadedBy: 'senior2',
    uploadedAt: '2026-12-05T16:30:00Z',
    featured: true
  },
  
  // Department Photos (DSC series - professional shots)
  {
    id: 'dept-1',
    filename: 'DSC_0291.JPG',
    path: '/media/gc-birthday/DSC_0291.JPG',
    title: 'Department Leadership Portrait',
    description: 'Head of Tourism and Hotel Management Department',
    category: 'department',
    type: 'image',
    uploadedBy: 'admin',
    uploadedAt: '2026-11-15T10:00:00Z'
  },
  {
    id: 'dept-2',
    filename: 'DSC_0317.JPG',
    path: '/media/gc-birthday/DSC_0317.JPG',
    title: 'Faculty Member Portrait',
    description: 'Hotel Management & Operations Specialist',
    category: 'department',
    type: 'image',
    uploadedBy: 'admin',
    uploadedAt: '2026-11-15T10:15:00Z'
  },
  {
    id: 'dept-3',
    filename: 'DSC_0408.JPG',
    path: '/media/gc-birthday/DSC_0408.JPG',
    title: 'Faculty Member Portrait',
    description: 'Eco-Tourism & Sustainable Development Expert',
    category: 'department',
    type: 'image',
    uploadedBy: 'admin',
    uploadedAt: '2026-11-15T10:30:00Z'
  },
  
  // Student Activities (IMG series)
  {
    id: 'student-1',
    filename: 'IMG_3645.png',
    path: '/media/campus-leadership/IMG_3645.png',
    title: 'Culinary Arts Workshop',
    description: 'Students learning professional food preparation and presentation',
    category: 'training',
    type: 'image',
    uploadedBy: 'faculty3',
    uploadedAt: '2026-11-20T14:00:00Z'
  },
  {
    id: 'student-5',
    filename: 'IMG_4521.png',
    path: '/media/campus-leadership/IMG_4521.png',
    title: 'Language Training Session',
    description: 'Students practicing multilingual hospitality communication',
    category: 'academic',
    type: 'image',
    uploadedBy: 'faculty4',
    uploadedAt: '2026-11-22T11:00:00Z'
  },
];

// Filter helpers
export const getFeaturedMedia = () => mediaRegistry.filter(m => m.featured);
export const getMediaByCategory = (category: string) => 
  mediaRegistry.filter(m => m.category === category);
export const getCampusHero = () => 
  mediaRegistry.find(m => m.filename === 'campus-hero.png') || mediaRegistry[0];
