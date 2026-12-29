import http from 'http';
import pg from 'pg';
const { Client } = pg;

const PORT = 3001;
const FRONTEND_URL = 'http://localhost:5173';
const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://postgres@localhost:5432/haramaya_tourism';

const corsHeaders = {
  'Access-Control-Allow-Origin': FRONTEND_URL,
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Allow-Credentials': 'true'
};

let db;

async function initDB() {
  db = new Client({ connectionString: DATABASE_URL });
  await db.connect();
  
  // Create tables
  await db.query(`
    CREATE TABLE IF NOT EXISTS users (
      user_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      display_name VARCHAR(255) NOT NULL,
      account_status VARCHAR(50) DEFAULT 'active',
      created_at TIMESTAMP DEFAULT NOW()
    );
    
    CREATE TABLE IF NOT EXISTS internship_opportunities (
      opportunity_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      title VARCHAR(500) NOT NULL,
      host_organization VARCHAR(255) NOT NULL,
      location VARCHAR(255),
      sector VARCHAR(100),
      description TEXT,
      requirements TEXT,
      responsibilities TEXT,
      duration VARCHAR(100),
      stipend VARCHAR(100),
      eligibility TEXT,
      deadline TIMESTAMP,
      status VARCHAR(50) DEFAULT 'published',
      created_at TIMESTAMP DEFAULT NOW()
    );
    
    CREATE TABLE IF NOT EXISTS internship_applications (
      application_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      opportunity_id UUID REFERENCES internship_opportunities(opportunity_id),
      student_id UUID REFERENCES users(user_id),
      cover_note TEXT,
      phone VARCHAR(50) NOT NULL,
      year_of_study INTEGER NOT NULL,
      cv_path VARCHAR(500) NOT NULL,
      cv_filename VARCHAR(255) NOT NULL,
      status VARCHAR(50) DEFAULT 'pending',
      created_at TIMESTAMP DEFAULT NOW(),
      UNIQUE(student_id, opportunity_id)
    );
    
    CREATE TABLE IF NOT EXISTS calendar_events (
      event_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      title VARCHAR(500) NOT NULL,
      description TEXT,
      event_type VARCHAR(50) NOT NULL,
      start_date TIMESTAMP NOT NULL,
      end_date TIMESTAMP,
      cohort_filter VARCHAR(50),
      target_year VARCHAR(20),
      created_at TIMESTAMP DEFAULT NOW()
    );
    
    CREATE TABLE IF NOT EXISTS curriculum_courses (
      course_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      year INTEGER NOT NULL,
      semester INTEGER NOT NULL,
      course_code VARCHAR(50) NOT NULL,
      course_title VARCHAR(500) NOT NULL,
      credit_hours INTEGER NOT NULL,
      ects INTEGER NOT NULL,
      instructor VARCHAR(255),
      venue VARCHAR(100),
      pending_upload BOOLEAN DEFAULT false
    );
    
    CREATE TABLE IF NOT EXISTS department_config (
      config_key VARCHAR(100) PRIMARY KEY,
      config_value TEXT NOT NULL,
      description TEXT
    );
  `);
  
  // Seed data
  const userCount = await db.query('SELECT COUNT(*) FROM users');
  if (userCount.rows[0].count === '0') {
    
    await db.query(`
      INSERT INTO users (email, password_hash, display_name) VALUES
      ('student@haramaya.edu', 'student123', 'Student User'),
      ('admin@haramaya.edu', 'admin123', 'Admin User')
    `);
    
    // Seed internships
    await db.query(`
      INSERT INTO internship_opportunities (title, host_organization, location, sector, description, requirements, responsibilities, duration, stipend, eligibility, deadline, status) VALUES
      ('Front Desk Receptionist Internship', 'Haramaya Skylight Hotel', 'Haramaya, Ethiopia', 'Accommodation', 
       'Gain hands-on experience in hotel front desk operations, guest relations, and reservation management.',
       'Year 3 or 4 students, completed Front Office Management course, good communication skills in English',
       'Guest check-in/check-out, reservations, phone handling, guest inquiries, maintaining front desk log',
       '3 months', 'Accommodation + meals provided', 'Year 3-4 students with GPA 2.75+', '2027-02-15', 'published'),
      ('Restaurant Service Trainee', 'Lake Haramaya Eco-Resort', 'Lake Haramaya, Ethiopia', 'Food & Beverage',
       'Learn professional table service, menu knowledge, customer relations in a scenic eco-tourism setting.',
       'Year 2+ students, completed Food & Beverage Service course',
       'Table setup, order taking, food service, maintaining service standards',
       '4 months', 'ETB 1,500/month + accommodation', 'Year 2-4 students', '2027-01-31', 'published'),
      ('Tour Guide Assistant', 'Eastern Ethiopia Tours', 'Harar & Dire Dawa, Ethiopia', 'Tourism',
       'Accompany professional tour guides, learn tour planning, cultural heritage presentation.',
       'Year 2+ students, knowledge of Ethiopian history, fluent in English and Amharic',
       'Assisting tour guides, heritage site explanations, tourist safety, itinerary coordination',
       '6 months (flexible)', 'Commission-based + tips', 'All years, language proficiency required', '2027-02-28', 'published')
    `);
    
    // Seed full calendar (29 events from 2019 E.C.)
    await db.query(`
      INSERT INTO calendar_events (title, description, event_type, start_date, end_date, cohort_filter, target_year) VALUES
      ('Online Registration & Dorm/Cafeteria Open', 'Online registration begins. Dormitory and cafeteria services open.', 'Registration', '2026-10-01', '2026-10-04', 'all', 'All'),
      ('Face-to-Face Registration: 2018 E.C. & Year 3+', 'In-person registration for 2018 E.C. cohort and Year 3+ students.', 'Registration', '2026-10-05', NULL, 'year_3_plus', 'Year 3+'),
      ('1st-Year Placement', 'First year student placement and orientation.', 'Department Event', '2026-10-05', '2026-10-09', 'all', 'Year 1'),
      ('Classes Begin: 2018 E.C. & Year 3+', 'First day of classes for 2018 E.C. cohort and Year 3+ students.', 'Classes', '2026-10-06', NULL, 'year_3_plus', 'Year 3+'),
      ('Late Registration with Penalty', 'Last day for late registration (penalty fees apply).', 'Registration', '2026-10-09', NULL, 'all', 'All'),
      ('Re-marking Deadline', 'Final deadline for grade re-marking requests.', 'Department Event', '2026-10-10', '2026-10-11', 'all', 'All'),
      ('Online Registration: 2019 E.C. Year 2', 'Online registration opens for 2019 E.C. Year 2 cohort.', 'Registration', '2026-10-12', NULL, 'year_2_2019ec', 'Year 2'),
      ('Classes & Late Registration: 2019 E.C. Year 2', 'Classes begin and late registration closes for 2019 E.C. Year 2 students.', 'Classes', '2026-10-19', '2026-10-20', 'year_2_2019ec', 'Year 2'),
      ('Add/Drop: 2018 E.C. & Year 3+', 'Add/drop period for 2018 E.C. and Year 3+ students.', 'Registration', '2026-10-23', NULL, 'year_3_plus', 'Year 3+'),
      ('HEMIS Report & Add/Drop: 2019 E.C. Year 2', 'HEMIS enrollment report due. Add/drop closes for 2019 E.C. Year 2.', 'Department Event', '2026-10-26', '2026-10-30', 'all', 'All'),
      ('Mid-Semester Exams: 2018 E.C. & Year 3+', 'Mid-term examinations for 2018 E.C. and Year 3+ students.', 'Mid-Exam', '2026-11-23', '2026-11-27', 'year_3_plus', 'Year 3+'),
      ('Mid-Semester Exams: 2019 E.C. Year 2', 'Mid-term examinations for 2019 E.C. Year 2 students.', 'Mid-Exam', '2026-11-30', '2026-12-04', 'year_2_2019ec', 'Year 2'),
      ('Mid Exam Result Deadlines', 'Faculty must submit mid-exam results.', 'Department Event', '2026-12-06', '2026-12-13', 'all', 'All'),
      ('Course Evaluations & End of Classes', 'Student course evaluations and last day of instruction.', 'Classes', '2027-01-04', '2027-01-08', 'all', 'All'),
      ('Final Exams: 2018 E.C. & Year 3+', 'End-of-semester final examinations.', 'Final Exam', '2027-01-11', '2027-01-26', 'year_3_plus', 'Year 3+'),
      ('Final Exams: 2019 E.C. Year 2', 'End-of-semester final examinations for Year 2 students.', 'Final Exam', '2027-01-18', '2027-02-02', 'year_2_2019ec', 'Year 2'),
      ('NGAT & Semester Break', 'National General Aptitude Test and inter-semester break.', 'Holiday', '2027-01-22', '2027-02-05', 'all', 'All'),
      ('Mock Exit Exam I', 'First round of mock national exit examination.', 'Department Event', '2027-02-01', '2027-02-04', 'graduating', 'Year 4'),
      ('CHMS Graduation Ceremony', 'College of Health and Medical Sciences graduation.', 'Department Event', '2027-02-06', NULL, 'graduating', 'Year 4'),
      ('Graduating Job Fairs', 'Career fairs and recruitment events for graduating students.', 'Department Event', '2027-02-05', '2027-02-08', 'graduating', 'Year 4'),
      ('Registration & Classes: 2018 E.C. & Year 3+', 'Semester II registration and first day of classes.', 'Registration', '2027-02-06', '2027-02-09', 'year_3_plus', 'Year 3+'),
      ('Registration & Classes: 2019 E.C. Year 2', 'Semester II registration and classes begin for Year 2.', 'Registration', '2027-02-13', '2027-02-16', 'year_2_2019ec', 'Year 2'),
      ('Add/Drop Windows', 'Course add/drop periods for all cohorts.', 'Registration', '2027-02-22', '2027-03-01', 'all', 'All'),
      ('Mid-Semester Exam Windows', 'Mid-term examinations across two windows.', 'Mid-Exam', '2027-03-29', '2027-04-09', 'all', 'All'),
      ('Evaluations, Research Week & Finals: 2018 E.C. & Year 3+', 'Course evaluations, research presentations, and final exams.', 'Final Exam', '2027-05-10', '2027-05-28', 'year_3_plus', 'Year 3+'),
      ('Finals & Mock Exit Exam II: 2019 E.C. Year 2', 'Final exams for Year 2 and second mock exit exam.', 'Final Exam', '2027-05-17', '2027-06-04', 'year_2_2019ec', 'Year 2'),
      ('Dormitory Closures', 'Residence halls close for summer break.', 'Holiday', '2027-06-01', '2027-06-08', 'all', 'All'),
      ('National Exit Examination', 'Official national exit exam for graduating students.', 'Final Exam', '2027-06-10', '2027-06-20', 'graduating', 'Year 4'),
      ('Job Expo, Senate Approval & Graduation', 'Final job expo, senate degree approval, and commencement ceremony.', 'Department Event', '2027-06-21', '2027-06-26', 'graduating', 'Year 4')
    `);
    
    // Seed curriculum
    await db.query(`
      INSERT INTO curriculum_courses (year, semester, course_code, course_title, credit_hours, ects, instructor, venue, pending_upload) VALUES
      (2, 1, 'ToHM2011', 'Introduction to Travel and Tourism', 3, 5, 'Eyob Tilahun', 'X-9', false),
      (2, 1, 'ToHM2012', 'Introduction to Hotel Operations', 3, 5, 'Eyob Tilahun', 'X-9', false),
      (2, 1, 'ToHM2051', 'Introduction to Food and Nutrition', 3, 5, 'Yohana Tesfaye', 'X-9', false),
      (2, 1, 'MGMT2091', 'Introduction to Management', 3, 5, 'Remedán Yusuf', 'X-9', false),
      (2, 1, 'CoSc2101', 'Introduction to Computer Application', 3, 5, 'Gutema Bunturi', 'X-9', false),
      (2, 1, 'ToHM2031', 'Foreign Language-I (French-I)', 3, 5, 'Emran Fethi', 'X-9', false),
      (3, 1, 'MGMT3092', 'Human Resource Management', 3, 5, 'Yechal Zewdu', 'X-8', false),
      (3, 1, 'ToHM3063', 'Front Office Management II', 3, 5, 'Tirunesh Getnet', 'X-8', false),
      (3, 1, 'Stat3111', 'Business Statistics', 3, 5, 'Dugo Gadissa', 'X-8', false),
      (3, 1, 'ToHM3014', 'Natural Tourism Resources of Ethiopia', 2, 3, 'Sara Belay', '101', false),
      (3, 1, 'ToHM3064', 'Housekeeping Management II', 3, 5, 'Lemlem Girma', 'X-8', false),
      (3, 1, 'ToHM3034', 'Marketing for Tourism and Hospitality', 3, 5, 'Dr. Abdibeshir Said', '101', false),
      (3, 1, 'ToHM3035', 'Customer Care', 2, 3, 'Gemechu Olika', '101', false)
    `);
    
    // Seed config
    await db.query(`
      INSERT INTO department_config (config_key, config_value, description) VALUES
      ('dept_founding_year', '2015', 'Year department was established'),
      ('dept_name', 'Department of Tourism and Hotel Management', 'Full department name'),
      ('dept_typical_intake', '120', 'Annual student intake'),
      ('dept_total_students', '450', 'Current total enrollment'),
      ('dept_vision', 'To be a leading center of excellence in tourism and hotel management education in Ethiopia', 'Vision statement')
      ON CONFLICT (config_key) DO NOTHING
    `);
    
    console.log('✅ Database seeded with full 2019 E.C. calendar (29 events)');
  }
  
  console.log('✅ PostgreSQL connected and ready');
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, corsHeaders);
    res.end();
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host}`);
  
  try {
    if (url.pathname === '/health') {
      res.writeHead(200, { ...corsHeaders, 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, data: { status: 'ok', db: 'postgresql' } }));
      return;
    }
    
    if (url.pathname === '/api/v1/auth/login' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', async () => {
        const { email, password } = JSON.parse(body);
        const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
        
        if (result.rows.length && result.rows[0].password_hash === password) {
          const user = result.rows[0];
          res.writeHead(200, { ...corsHeaders, 'Content-Type': 'application/json' });
          res.end(JSON.stringify({
            success: true,
            data: { token: 'jwt-' + user.user_id, user: { userId: user.user_id, email: user.email, displayName: user.display_name } }
          }));
        } else {
          res.writeHead(401, { ...corsHeaders, 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: false, error: { message: 'Invalid credentials' } }));
        }
      });
      return;
    }
    
    if (url.pathname === '/api/v1/internships') {
      const result = await db.query('SELECT * FROM internship_opportunities WHERE status = $1 ORDER BY created_at DESC', ['published']);
      res.writeHead(200, { ...corsHeaders, 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, data: result.rows }));
      return;
    }
    
    if (url.pathname === '/api/v1/calendar') {
      const result = await db.query('SELECT * FROM calendar_events ORDER BY start_date');
      res.writeHead(200, { ...corsHeaders, 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, data: result.rows }));
      return;
    }
    
    if (url.pathname === '/api/v1/curriculum') {
      const result = await db.query('SELECT * FROM curriculum_courses ORDER BY year, semester');
      res.writeHead(200, { ...corsHeaders, 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, data: result.rows }));
      return;
    }
    
    if (url.pathname === '/api/v1/config') {
      const result = await db.query('SELECT * FROM department_config');
      const config = {};
      result.rows.forEach(row => config[row.config_key] = { value: row.config_value, description: row.description });
      res.writeHead(200, { ...corsHeaders, 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, data: config }));
      return;
    }
    
    res.writeHead(404, { ...corsHeaders, 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: false, error: { message: 'Not found' } }));
  } catch (error) {
    console.error('Error:', error);
    res.writeHead(500, { ...corsHeaders, 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: false, error: { message: error.message } }));
  }
});

initDB().then(() => {
  server.listen(PORT, () => {
    console.log(`🚀 PostgreSQL Backend on http://localhost:${PORT}`);
    console.log(`📊 Database: ${DATABASE_URL.split('@')[1]}`);
  });
});
