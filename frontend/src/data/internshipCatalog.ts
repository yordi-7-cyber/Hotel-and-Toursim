export interface InternshipPlacement {
  opportunity_id: string;
  title: string;
  host_organization: string;
  location: string;
  sector: string;
  description: string;
  eligibility: string;
  status: 'draft' | 'published' | 'closed' | 'archived';
}

export const defaultInternships: InternshipPlacement[] = [
  {
    opportunity_id: 'a72e68f1-2e28-4a14-8d75-9f1344ea0001',
    title: 'Skylight Hotel (Ethiopian Airlines Group)',
    host_organization: 'Skylight Hotel (Ethiopian Airlines Group)',
    location: 'Bole, Addis Ababa',
    sector: '5-Star Hotel Operations · F&B · Front Office · Housekeeping',
    description: 'Explore guest services and hotel operations at a major Addis Ababa hospitality property.',
    eligibility: 'Tourism & Hotel Management students in Year 3 or 4; department placement approval required.',
    status: 'published',
  },
  {
    opportunity_id: 'a72e68f1-2e28-4a14-8d75-9f1344ea0002',
    title: 'Sheraton Addis, a Luxury Collection Hotel',
    host_organization: 'Sheraton Addis, a Luxury Collection Hotel',
    location: 'Taitu Street, Addis Ababa',
    sector: 'Luxury Hospitality · Event/MICE · Guest Relations',
    description: 'Gain exposure to luxury guest experience, events, and hotel service operations.',
    eligibility: 'Tourism & Hotel Management students in Year 3 or 4; department placement approval required.',
    status: 'published',
  },
  {
    opportunity_id: 'a72e68f1-2e28-4a14-8d75-9f1344ea0003',
    title: 'Hyatt Regency Addis Ababa',
    host_organization: 'Hyatt Regency Addis Ababa',
    location: 'Meskel Square, Addis Ababa',
    sector: 'International Hotel Management · Revenue & Sales · F&B',
    description: 'Learn about international hotel management and commercial hospitality operations.',
    eligibility: 'Tourism & Hotel Management students in Year 3 or 4; department placement approval required.',
    status: 'published',
  },
  {
    opportunity_id: 'a72e68f1-2e28-4a14-8d75-9f1344ea0004',
    title: 'Kuriftu Resort & Spa',
    host_organization: 'Kuriftu Resort & Spa',
    location: 'Bishoftu (Debre Zeit), Oromia',
    sector: 'Resort Operations · Spa/Wellness · Eco-Hospitality',
    description: 'Experience resort operations and the relationship between wellness, hospitality, and place.',
    eligibility: 'Tourism & Hotel Management students in Year 3 or 4; department placement approval required.',
    status: 'published',
  },
  {
    opportunity_id: 'a72e68f1-2e28-4a14-8d75-9f1344ea0005',
    title: 'Ras Hotel / Wonderland Hotel',
    host_organization: 'Ras Hotel / Wonderland Hotel',
    location: 'Dire Dawa, Ethiopia',
    sector: 'Regional Hotel Operations · Front Desk · Guest Services',
    description: 'Build practical experience in regional hotel operations and guest services.',
    eligibility: 'Tourism & Hotel Management students in Year 3 or 4; department placement approval required.',
    status: 'published',
  },
  {
    opportunity_id: 'a72e68f1-2e28-4a14-8d75-9f1344ea0006',
    title: 'Harar Jugol Heritage & Tourism Bureau',
    host_organization: 'Harar Jugol Heritage & Tourism Bureau',
    location: 'Harar, Harari Region',
    sector: 'UNESCO Heritage Guiding · Cultural Tourism · Destination Planning',
    description: 'Explore heritage interpretation, cultural tourism, and destination planning in Harar.',
    eligibility: 'Tourism & Hotel Management students in Year 3 or 4; department placement approval required.',
    status: 'published',
  },
  {
    opportunity_id: 'a72e68f1-2e28-4a14-8d75-9f1344ea0007',
    title: 'Awash National Park & Lodge',
    host_organization: 'Awash National Park & Lodge',
    location: 'Awash, Afar/Oromia',
    sector: 'Ecotourism · Wildlife Guiding · Sustainable Park Management',
    description: 'Connect tourism practice with wildlife guiding and sustainable protected-area management.',
    eligibility: 'Tourism & Hotel Management students in Year 3 or 4; department placement approval required.',
    status: 'published',
  },
  {
    opportunity_id: 'a72e68f1-2e28-4a14-8d75-9f1344ea0008',
    title: 'Ethiopian Airlines Ground Services & VIP Lounge',
    host_organization: 'Ethiopian Airlines Ground Services & VIP Lounge',
    location: 'Bole International Airport, Addis Ababa',
    sector: 'Aviation Hospitality · Ticketing/GDS · VIP Lounge Management',
    description: 'Discover the role of hospitality and guest care in airline ground services and lounge operations.',
    eligibility: 'Tourism & Hotel Management students in Year 3 or 4; department placement approval required.',
    status: 'published',
  },
];
