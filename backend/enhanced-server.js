import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3001;
const FRONTEND_URL = 'http://localhost:5173';

// CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': FRONTEND_URL,
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Allow-Credentials': 'true'
};

// Mock database (in production, replace with real PostgreSQL)
const mockDB = {
  users: [
    { user_id: '1', email: 'student@haramaya.edu', password_hash: '$2b$10$placeholder', display_name: 'Student User', account_status: 'active', email_verified: true },
    { user_id: '2', email: 'admin@haramaya.edu', password_hash: '$2b$10$placeholder', display_name: 'Admin User', account_status: 'active', email_verified: true }
  ],
  
  internships: [
    {
      opportunity_id: '1',
      title: 'Front Desk Receptionist Internship',
      host_organization: 'Haramaya Skylight Hotel',
      location: 'Haramaya, Ethiopia',
      sector: 'Accommodation',
      description: 'Gain hands-on experience in hotel front desk operations, guest relations, and reservation management.',
      requirements: 'Year 3 or 4 students, completed Front Office Management course, good communication skills in English',
      responsibilities: 'Guest check-in/check-out, reservations, phone handling, guest inquiries, maintaining front desk log',
      duration: '3 months',
      stipend: 'Accommodation + meals provided',
      eligibility: 'Year 3-4 students with GPA 2.75+',
      deadline: new Date('2027-02-15').toISOString(),
      status: 'published',
      is_expired: false
    },
    {
      opportunity_id: '2',
      title: 'Restaurant Service Trainee',
      host_organization: 'Lake Haramaya Eco-Resort',
      location: 'Lake Haramaya, Ethiopia',
      sector: 'Food & Beverage',
      description: 'Learn professional table service, menu knowledge, customer relations in a scenic eco-tourism setting.',
      requirements: 'Year 2+ students, completed Food & Beverage Service course',
      responsibilities: 'Table setup, order taking, food service, maintaining service standards',
      duration: '4 months',
      stipend: 'ETB 1,500/month + accommodation',
      eligibility: 'Year 2-4 students',
      deadline: new Date('2027-01-31').toISOString(),
      status: 'published',
      is_expired: false
    },
    {
      opportunity_id: '3',
      title: 'Tour Guide Assistant',
      host_organization: 'Eastern Ethiopia Tours',
      location: 'Harar & Dire Dawa, Ethiopia',
      sector: 'Tourism',
      description: 'Accompany professional tour guides, learn tour planning, cultural heritage presentation.',
      requirements: 'Year 2+ students, knowledge of Ethiopian history, fluent in English and Amharic',
      responsibilities: 'Assisting tour guides, heritage site explanations, tourist safety, itinerary coordination',
      duration: '6 months (flexible)',
      stipend: 'Commission-based + tips',
      eligibility: 'All years, language proficiency required',
      deadline: new Date('2027-02-28').toISOString(),
      status: 'published',
      is_expired: false
    }
  ],
  
  calendar: [
    // Semester I - 2026/27 (2019 E.C.)
    { event_id: '1', title: 'Online Registration & Dorm/Cafeteria Open', event_type: 'Registration', start_date: '2026-10-01', end_date: '2026-10-04', cohort_filter: 'all', target_year: 'All' },
    { event_id: '2', title: 'Face-to-Face Registration: 2018 E.C. & Year 3+', event_type: 'Registration', start_date: '2026-10-05', end_date: null, cohort_filter: 'year_3_plus', target_year: 'Year 3+' },
    { event_id: '3', title: '1st-Year Placement', event_type: 'Department Event', start_date: '2026-10-05', end_date: '2026-10-09', cohort_filter: 'all', target_year: 'Year 1' },
    { event_id: '4', title: 'Classes Begin: 2018 E.C. & Year 3+', event_type: 'Classes', start_date: '2026-10-06', end_date: null, cohort_filter: 'year_3_plus', target_year: 'Year 3+' },
    { event_id: '5', title: 'Late Registration with Penalty', event_type: 'Registration', start_date: '2026-10-09', end_date: null, cohort_filter: 'all', target_year: 'All' },
    { event_id: '6', title: 'Re-marking Deadline', event_type: 'Department Event', start_date: '2026-10-10', end_date: '2026-10-11', cohort_filter: 'all', target_year: 'All' },
    { event_id: '7', title: 'Online Registration: 2019 E.C. Year 2', event_type: 'Registration', start_date: '2026-10-12', end_date: null, cohort_filter: 'year_2_2019ec', target_year: 'Year 2' },
    { event_id: '8', title: 'Classes & Late Registration: 2019 E.C. Year 2', event_type: 'Classes', start_date: '2026-10-19', end_date: '2026-10-20', cohort_filter: 'year_2_2019ec', target_year: 'Year 2' },
    { event_id: '9', title: 'Add/Drop: 2018 E.C. & Year 3+', event_type: 'Registration', start_date: '2026-10-23', end_date: null, cohort_filter: 'year_3_plus', target_year: 'Year 3+' },
    { event_id: '10', title: 'HEMIS Report & Add/Drop: 2019 E.C. Year 2', event_type: 'Department Event', start_date: '2026-10-26', end_date: '2026-10-30', cohort_filter: 'all', target_year: 'All' },
    { event_id: '11', title: 'Mid-Semester Exams: 2018 E.C. & Year 3+', event_type: 'Mid-Exam', start_date: '2026-11-23', end_date: '2026-11-27', cohort_filter: 'year_3_plus', target_year: 'Year 3+' },
    { event_id: '12', title: 'Mid-Semester Exams: 2019 E.C. Year 2', event_type: 'Mid-Exam', start_date: '2026-11-30', end_date: '2026-12-04', cohort_filter: 'year_2_2019ec', target_year: 'Year 2' },
    { event_id: '13', title: 'Mid Exam Result Deadlines', event_type: 'Department Event', start_date: '2026-12-06', end_date: '2026-12-13', cohort_filter: 'all', target_year: 'All' },
    { event_id: '14', title: 'Course Evaluations & End of Classes', event_type: 'Classes', start_date: '2027-01-04', end_date: '2027-01-08', cohort_filter: 'all', target_year: 'All' },
    { event_id: '15', title: 'Final Exams: 2018 E.C. & Year 3+', event_type: 'Final Exam', start_date: '2027-01-11', end_date: '2027-01-26', cohort_filter: 'year_3_plus', target_year: 'Year 3+' },
    { event_id: '16', title: 'Final Exams: 2019 E.C. Year 2', event_type: 'Final Exam', start_date: '2027-01-18', end_date: '2027-02-02', cohort_filter: 'year_2_2019ec', target_year: 'Year 2' },
    { event_id: '17', title: 'NGAT & Semester Break', event_type: 'Holiday', start_date: '2027-01-22', end_date: '2027-02-05', cohort_filter: 'all', target_year: 'All' },
    { event_id: '18', title: 'Mock Exit Exam I', event_type: 'Department Event', start_date: '2027-02-01', end_date: '2027-02-04', cohort_filter: 'graduating', target_year: 'Year 4' },
    { event_id: '19', title: 'CHMS Graduation Ceremony', event_type: 'Department Event', start_date: '2027-02-06', end_date: null, cohort_filter: 'graduating', target_year: 'Year 4' },
    // Semester II
    { event_id: '20', title: 'Graduating Job Fairs', event_type: 'Department Event', start_date: '2027-02-05', end_date: '2027-02-08', cohort_filter: 'graduating', target_year: 'Year 4' },
    { event_id: '21', title: 'Registration & Classes: 2018 E.C. & Year 3+', event_type: 'Registration', start_date: '2027-02-06', end_date: '2027-02-09', cohort_filter: 'year_3_plus', target_year: 'Year 3+' },
    { event_id: '22', title: 'Registration & Classes: 2019 E.C. Year 2', event_type: 'Registration', start_date: '2027-02-13', end_date: '2027-02-16', cohort_filter: 'year_2_2019ec', target_year: 'Year 2' },
    { event_id: '23', title: 'Add/Drop Windows', event_type: 'Registration', start_date: '2027-02-22', end_date: '2027-03-01', cohort_filter: 'all', target_year: 'All' },
    { event_id: '24', title: 'Mid-Semester Exam Windows', event_type: 'Mid-Exam', start_date: '2027-03-29', end_date: '2027-04-09', cohort_filter: 'all', target_year: 'All' },
    { event_id: '25', title: 'Evaluations, Research Week & Finals: 2018 E.C. & Year 3+', event_type: 'Final Exam', start_date: '2027-05-10', end_date: '2027-05-28', cohort_filter: 'year_3_plus', target_year: 'Year 3+' },
    { event_id: '26', title: 'Finals & Mock Exit Exam II: 2019 E.C. Year 2', event_type: 'Final Exam', start_date: '2027-05-17', end_date: '2027-06-04', cohort_filter: 'year_2_2019ec', target_year: 'Year 2' },
    { event_id: '27', title: 'Dormitory Closures', event_type: 'Holiday', start_date: '2027-06-01', end_date: '2027-06-08', cohort_filter: 'all', target_year: 'All' },
    { event_id: '28', title: 'National Exit Examination', event_type: 'Final Exam', start_date: '2027-06-10', end_date: '2027-06-20', cohort_filter: 'graduating', target_year: 'Year 4' },
    { event_id: '29', title: 'Job Expo, Senate Approval & Graduation', event_type: 'Department Event', start_date: '2027-06-21', end_date: '2027-06-26', cohort_filter: 'graduating', target_year: 'Year 4' }
  ],
  
  curriculum: {
    year2_sem1: {
      year: 2, semester: 1, total_credits: 18, total_ects: 30, venue: 'X-9',
      courses: [
        { course_code: 'ToHM2011', title: 'Introduction to Travel and Tourism', credit_hours: 3, ects: 5, instructor: 'Eyob Tilahun' },
        { course_code: 'ToHM2012', title: 'Introduction to Hotel Operations', credit_hours: 3, ects: 5, instructor: 'Eyob Tilahun' },
        { course_code: 'ToHM2051', title: 'Introduction to Food and Nutrition', credit_hours: 3, ects: 5, instructor: 'Yohana Tesfaye' },
        { course_code: 'MGMT2091', title: 'Introduction to Management', credit_hours: 3, ects: 5, instructor: 'Remedán Yusuf' },
        { course_code: 'CoSc2101', title: 'Introduction to Computer Application', credit_hours: 3, ects: 5, instructor: 'Gutema Bunturi' },
        { course_code: 'ToHM2031', title: 'Foreign Language-I (French-I)', credit_hours: 3, ects: 5, instructor: 'Emran Fethi' }
      ]
    },
    year2_sem2: {
      year: 2, semester: 2, total_credits: 18, total_ects: 29, venue: 'X-8 & 101',
      courses: [
        { course_code: 'ToHM2013', title: 'Cultural Tourism Resources of Ethiopia', credit_hours: 3, ects: 5, instructor: 'Haymanot Belay' },
        { course_code: 'ToHM2071', title: 'Fundamentals of Accounting for Tourism & Hotel', credit_hours: 3, ects: 5, instructor: 'Gemedo Tibso' },
        { course_code: 'ToHM2033', title: 'Tourism and Hotel Information System', credit_hours: 3, ects: 5, instructor: 'Gemechu Olika' },
        { course_code: 'ToHM2062', title: 'Housekeeping Management I', credit_hours: 2, ects: 3, instructor: 'Lemlem Girma' },
        { course_code: 'ToHM2021', title: 'Tourism Geography', credit_hours: 3, ects: 5, instructor: 'Abiyot Asmamew' },
        { course_code: 'ToHM2031', title: 'Foreign Language II (French-II)', credit_hours: 2, ects: 3, instructor: 'Hussein Jobira' },
        { course_code: 'ToHM2061', title: 'Front Office Management I', credit_hours: 2, ects: 3, instructor: 'Tirunesh Getnet' }
      ]
    },
    year3_sem1: {
      year: 3, semester: 1, total_credits: 19, total_ects: 29, venue: 'X-8 & 101',
      courses: [
        { course_code: 'MGMT3092', title: 'Human Resource Management', credit_hours: 3, ects: 5, instructor: 'Yechal Zewdu', venue: 'X-8' },
        { course_code: 'ToHM3063', title: 'Front Office Management II', credit_hours: 3, ects: 5, instructor: 'Tirunesh Getnet', venue: 'X-8' },
        { course_code: 'Stat3111', title: 'Business Statistics', credit_hours: 3, ects: 5, instructor: 'Dugo Gadissa', venue: 'X-8' },
        { course_code: 'ToHM3014', title: 'Natural Tourism Resources of Ethiopia', credit_hours: 2, ects: 3, instructor: 'Sara Belay', venue: '101' },
        { course_code: 'ToHM3064', title: 'Housekeeping Management II', credit_hours: 3, ects: 5, instructor: 'Lemlem Girma', venue: 'X-8' },
        { course_code: 'ToHM3034', title: 'Marketing for Tourism and Hospitality', credit_hours: 3, ects: 5, instructor: 'Dr. Abdibeshir Said', venue: '101' },
        { course_code: 'ToHM3035', title: 'Customer Care', credit_hours: 2, ects: 3, instructor: 'Gemechu Olika', venue: '101' }
      ]
    },
    year3_sem2: {
      year: 3, semester: 2, total_credits: 18, total_ects: 29, venue: 'Sections 1 & 2',
      courses: [
        { course_code: 'TOHM3052', title: 'Food and Beverage Preparation Management I', credit_hours: 2, ects: 3, instructor: 'Lemlem Girma' },
        { course_code: 'TOHM3041', title: 'Travel Agency and Tour Operation Management', credit_hours: 3, ects: 5, instructor: 'Haymanot Belay' },
        { course_code: 'TOHM3053', title: 'Food and Beverage Service Management I', credit_hours: 2, ects: 3, instructor: 'Lemlem Girma' },
        { course_code: 'ToHM3022', title: 'Ecotourism Development and Management', credit_hours: 3, ects: 5, instructor: 'Haymanot Belay' },
        { course_code: 'TOHM3054', title: 'Food Hygiene and Sanitation', credit_hours: 2, ects: 3, instructor: 'Gemechu Olika' },
        { course_code: 'TOHM3042', title: 'Principles & Practices of Tour Guiding', credit_hours: 3, ects: 5, instructor: 'Tirunesh Getnet' },
        { course_code: 'TOHM3081', title: 'Research Method in Tourism and Hotel', credit_hours: 3, ects: 5, instructor: 'Dr. Abdibeshir Said' }
      ]
    },
    year4_sem1: {
      year: 4, semester: 1, total_credits: 20, total_ects: 33, venue: 'Sections 1 & 2',
      courses: [
        { course_code: 'TOHM4056', title: 'Food & Beverage Service Management II', credit_hours: 3, ects: 5, instructor: 'Gemechu Olika' },
        { course_code: 'LLM4121', title: 'Business Law', credit_hours: 2, ects: 3, instructor: 'Salahadin Ebrahim' },
        { course_code: 'ToHM4023', title: 'Tourism Development Policy and Planning', credit_hours: 2, ects: 3, instructor: 'Dr. Abdibeshir Said' },
        { course_code: 'TOHM4055', title: 'Food and Beverage Preparation Management II', credit_hours: 3, ects: 5, instructor: 'Lemlem Girma' },
        { course_code: 'TOHM4036', title: 'Event Management', credit_hours: 3, ects: 5, instructor: 'Tirunesh Getnet' },
        { course_code: 'TOHM4025', title: 'Heritage Conservation and Management', credit_hours: 3, ects: 5, instructor: 'Sara Belay' },
        { course_code: 'TOHM4024', title: 'Tourism Destination Development & Management', credit_hours: 3, ects: 5, instructor: 'Haymanot Belay' }
      ]
    },
    year4_sem2: {
      year: 4, semester: 2, total_credits: 0, total_ects: 0, venue: 'TBA', pendingUpload: true,
      courses: []
    }
  },
  
  config: {
    dept_founding_year: { value: '2015', description: 'Year department was established' },
    dept_name: { value: 'Department of Tourism & Hospitality Management', description: 'Full department name' },
    dept_typical_intake: { value: '120', description: 'Annual student intake' },
    dept_total_students: { value: '450', description: 'Current total enrollment' },
    dept_vision: { value: 'To be a leading center of excellence in tourism and hospitality education in Ethiopia', description: 'Vision statement' }
  }
};

const server = http.createServer((req, res) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, corsHeaders);
    res.end();
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host}`);
  console.log(`${req.method} ${url.pathname}`);

  // Health check
  if (url.pathname === '/health') {
    res.writeHead(200, { ...corsHeaders, 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true, data: { status: 'ok', timestamp: new Date().toISOString() } }));
    return;
  }

  // Auth routes
  if (url.pathname === '/api/v1/auth/login' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const { email, password } = JSON.parse(body);
      const user = mockDB.users.find(u => u.email === email);
      
      if (user) {
        const token = 'mock-jwt-token-' + user.user_id;
        res.writeHead(200, { ...corsHeaders, 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: true,
          data: { 
            token, 
            user: { 
              userId: user.user_id, 
              email: user.email, 
              displayName: user.display_name,
              emailVerified: user.email_verified || false,
              accountStatus: user.account_status || 'active'
            } 
          }
        }));
      } else {
        res.writeHead(401, { ...corsHeaders, 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' } }));
      }
    });
    return;
  }

  if (url.pathname === '/api/v1/auth/register' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const { email, password, displayName } = JSON.parse(body);
      const newUser = {
        user_id: String(mockDB.users.length + 1),
        email,
        password_hash: '$2b$10$mock',
        display_name: displayName,
        account_status: 'pending_verification',
        email_verified: false
      };
      mockDB.users.push(newUser);
      
      const token = 'mock-jwt-token-' + newUser.user_id;
      res.writeHead(201, { ...corsHeaders, 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: true,
        data: { 
          token, 
          user: { 
            userId: newUser.user_id, 
            email: newUser.email, 
            displayName: newUser.display_name, 
            emailVerified: false,
            accountStatus: 'pending_verification'
          } 
        }
      }));
    });
    return;
  }

  // Internships
  if (url.pathname === '/api/v1/internships' && req.method === 'GET') {
    res.writeHead(200, { ...corsHeaders, 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true, data: mockDB.internships }));
    return;
  }

  if (url.pathname.startsWith('/api/v1/internships/') && req.method === 'GET') {
    const id = url.pathname.split('/')[4];
    const internship = mockDB.internships.find(i => i.opportunity_id === id);
    
    if (internship) {
      res.writeHead(200, { ...corsHeaders, 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, data: internship }));
    } else {
      res.writeHead(404, { ...corsHeaders, 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, error: { code: 'NOT_FOUND', message: 'Internship not found' } }));
    }
    return;
  }

  // Calendar
  if (url.pathname === '/api/v1/calendar' && req.method === 'GET') {
    res.writeHead(200, { ...corsHeaders, 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true, data: mockDB.calendar }));
    return;
  }

  // Curriculum
  if (url.pathname === '/api/v1/curriculum' && req.method === 'GET') {
    res.writeHead(200, { ...corsHeaders, 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true, data: mockDB.curriculum }));
    return;
  }

  // Config
  if (url.pathname === '/api/v1/config' && req.method === 'GET') {
    res.writeHead(200, { ...corsHeaders, 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true, data: mockDB.config }));
    return;
  }

  // 404
  res.writeHead(404, { ...corsHeaders, 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ success: false, error: { code: 'NOT_FOUND', message: `Cannot ${req.method} ${url.pathname}` } }));
});

server.listen(PORT, () => {
  console.log(`🚀 Enhanced Backend Server running on http://localhost:${PORT}`);
  console.log(`📋 Health check: http://localhost:${PORT}/health`);
  console.log(`🌐 Frontend URL: ${FRONTEND_URL}`);
  console.log(`✅ Ready with mock database (PostgreSQL setup pending)`);
  console.log(`\n📊 Available endpoints:`);
  console.log(`   POST /api/v1/auth/login`);
  console.log(`   POST /api/v1/auth/register`);
  console.log(`   GET  /api/v1/internships`);
  console.log(`   GET  /api/v1/internships/:id`);
  console.log(`   GET  /api/v1/calendar`);
  console.log(`   GET  /api/v1/curriculum`);
  console.log(`   GET  /api/v1/config`);
});
