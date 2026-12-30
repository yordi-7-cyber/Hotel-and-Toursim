// Mock server for Vercel deployment - CommonJS format
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3001;
const UPLOADS_DIR = path.join(__dirname, 'uploads');
try {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
} catch {
  // Serverless environments may have a read-only filesystem outside /tmp
}

const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_URL.includes('localhost') || process.env.DATABASE_URL.includes('127.0.0.1')
        ? false
        : { rejectUnauthorized: false },
    })
  : null;

let dbInitPromise = null;
async function ensureDb() {
  if (!pool) return false;
  if (!dbInitPromise) {
    dbInitPromise = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS portal_users (
          id SERIAL PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          role TEXT NOT NULL DEFAULT 'student',
          status TEXT NOT NULL DEFAULT 'pending',
          verification_status TEXT NOT NULL DEFAULT 'pending',
          full_name TEXT NOT NULL,
          student_id TEXT,
          registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS portal_media (
          id TEXT PRIMARY KEY,
          collection TEXT NOT NULL DEFAULT 'senior_docs',
          title TEXT NOT NULL,
          description TEXT DEFAULT '',
          category TEXT DEFAULT '',
          folder TEXT DEFAULT 'Uploaded Photos',
          filename TEXT,
          mime_type TEXT,
          file_size INTEGER,
          data_url TEXT,
          meta JSONB DEFAULT '{}'::jsonb,
          uploaded_by TEXT,
          uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS portal_upload_chunks (
          upload_id TEXT NOT NULL,
          chunk_index INTEGER NOT NULL,
          total_chunks INTEGER NOT NULL,
          chunk_data BYTEA NOT NULL,
          PRIMARY KEY (upload_id, chunk_index)
        );
      `);
      await pool.query(
        `INSERT INTO portal_users (email, password_hash, role, status, verification_status, full_name, student_id)
         VALUES
           ('admin@haramaya.edu.et', $1, 'admin', 'approved', 'verified', 'Department Administrator', NULL),
           ('student@haramaya.edu.et', $2, 'student', 'approved', 'verified', 'Sample Student User', 'THM/001/2026')
         ON CONFLICT (email) DO NOTHING`,
        [
          '$2a$10$u38MPggcP0LEHd3NYuyb1eYIdqszpqfq06kx7eDEtMNGuex5.fBSa',
          '$2a$10$JqBrj63YjJsltVflDa5Ig.rbBwJGaE7Iu8KEcTDKRBWVCObBGEphW',
        ]
      );
      return true;
    })().catch((err) => {
      dbInitPromise = null;
      throw err;
    });
  }
  return dbInitPromise;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 },
});
const uploadedMedia = [];
const uploadChunks = new Map();
const curriculumPapers = [];
const languageResources = [];

// CORS configuration - must be before routes
const corsOrigin = process.env.CORS_ORIGIN 
  ? process.env.CORS_ORIGIN.split(',').map(o => o.trim())
  : [
    'http://localhost:5173',
    'http://localhost:3000'
  ];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (same-origin requests from Vercel services)
    if (!origin) return callback(null, true);
    
    // In development, on Vercel same-origin/preview, or if origin is in allowed list
    if (
      corsOrigin.includes(origin) ||
      process.env.NODE_ENV !== 'production' ||
      (process.env.VERCEL && (origin === `https://${process.env.VERCEL_URL}` || origin.endsWith('.vercel.app')))
    ) {
      callback(null, true);
    } else {
      console.warn(`CORS blocked origin: ${origin}`);
      callback(null, false);
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Normalize /api/v1/* or unprefixed paths (e.g. /auth/login) to /api/*
app.use((req, res, next) => {
  if (req.url.startsWith('/api/v1/')) {
    req.url = '/api/' + req.url.slice(8);
  } else if (req.url !== '/health' && !req.url.startsWith('/api/') && req.url !== '/api') {
    req.url = '/api' + (req.url.startsWith('/') ? req.url : '/' + req.url);
  }
  next();
});

// JWT secret
const JWT_SECRET = process.env.JWT_SECRET || 'haramaya-tourism-secret-2026';

// Mock data - 29 academic calendar events for 2019 E.C.
const calendarEvents = [
  { id: 1, title: 'Registration for Freshman Students', date: '2026-09-01', category: 'registration' },
  { id: 2, title: 'Registration for Continuing Students', date: '2026-09-02', category: 'registration' },
  { id: 3, title: 'Late Registration (with penalty)', date: '2026-09-08', category: 'registration' },
  { id: 4, title: 'Add/Drop Period Begins', date: '2026-09-02', category: 'academic' },
  { id: 5, title: 'Add/Drop Period Ends', date: '2026-09-15', category: 'academic' },
  { id: 6, title: 'Classes Begin - Semester I', date: '2026-09-02', category: 'academic' },
  { id: 7, title: 'Mid-Term Exams - Semester I', date: '2026-10-20', category: 'exam' },
  { id: 8, title: 'Final Exams Begin - Semester I', date: '2026-12-15', category: 'exam' },
  { id: 9, title: 'Final Exams End - Semester I', date: '2027-01-10', category: 'exam' },
  { id: 10, title: 'Semester I Break Begins', date: '2027-01-11', category: 'holiday' },
  { id: 11, title: 'Semester I Break Ends', date: '2027-02-07', category: 'holiday' },
  { id: 12, title: 'Registration for Semester II', date: '2027-02-08', category: 'registration' },
  { id: 13, title: 'Classes Begin - Semester II', date: '2027-02-10', category: 'academic' },
  { id: 14, title: 'Add/Drop Period - Semester II', date: '2027-02-10', category: 'academic' },
  { id: 15, title: 'Mid-Term Exams - Semester II', date: '2027-03-25', category: 'exam' },
  { id: 16, title: 'Final Exams Begin - Semester II', date: '2027-05-20', category: 'exam' },
  { id: 17, title: 'Final Exams End - Semester II', date: '2027-06-15', category: 'exam' },
  { id: 18, title: 'Summer Break Begins', date: '2027-06-16', category: 'holiday' },
  { id: 19, title: 'Graduation Ceremony', date: '2027-07-15', category: 'ceremony' },
  { id: 20, title: 'Ethiopian New Year Holiday', date: '2026-09-11', category: 'holiday' },
  { id: 21, title: 'Finding of the True Cross (Meskel)', date: '2026-09-27', category: 'holiday' },
  { id: 22, title: 'Ethiopian Christmas (Genna)', date: '2027-01-07', category: 'holiday' },
  { id: 23, title: 'Epiphany (Timkat)', date: '2027-01-19', category: 'holiday' },
  { id: 24, title: 'Adwa Victory Day', date: '2027-03-02', category: 'holiday' },
  { id: 25, title: 'Good Friday', date: '2027-04-25', category: 'holiday' },
  { id: 26, title: 'Easter Sunday', date: '2027-04-27', category: 'holiday' },
  { id: 27, title: 'International Labour Day', date: '2027-05-01', category: 'holiday' },
  { id: 28, title: 'Patriots Victory Day', date: '2027-05-05', category: 'holiday' },
  { id: 29, title: 'Derg Downfall Day', date: '2027-05-28', category: 'holiday' }
];

// Mock internships
const internships = [
  {
    id: 1,
    title: 'Hotel Operations Internship',
    organization: 'Harar Ras Hotel',
    location: 'Harar',
    duration: '3 months',
    deadline: '2027-03-15',
    description: 'Front desk, housekeeping, and food & beverage operations',
    requirements: 'Year 3 or 4 students, 3.0+ GPA'
  },
  {
    id: 2,
    title: 'Tour Guide Internship',
    organization: 'Ethiopian Rift Valley Safaris',
    location: 'Awash National Park',
    duration: '2 months',
    deadline: '2027-04-01',
    description: 'Wildlife tour guiding and customer service',
    requirements: 'Year 2+ students, good communication skills'
  },
  {
    id: 3,
    title: 'Event Management Internship',
    organization: 'Dire Dawa Conference Center',
    location: 'Dire Dawa',
    duration: '4 months',
    deadline: '2027-02-28',
    description: 'Conference planning, coordination, and execution',
    requirements: 'Year 3+ students, organizational skills'
  }
];

// Mock curriculum - Full 4-year program
const curriculum = {
  year2: {
    semesterI: [
      { code: 'ToHM-2101', title: 'Principles of Tourism', credits: 3, type: 'major' },
      { code: 'ToHM-2102', title: 'Food and Beverage Management I', credits: 3, type: 'major' },
      { code: 'ToHM-2103', title: 'Front Office Operations', credits: 3, type: 'major' },
      { code: 'ToHM-2104', title: 'Housekeeping Management', credits: 3, type: 'major' },
      { code: 'EnLa-2101', title: 'Communicative English Skills II', credits: 3, type: 'common' },
      { code: 'Math-2101', title: 'Business Mathematics', credits: 3, type: 'common' }
    ],
    semesterII: [
      { code: 'ToHM-2201', title: 'Tourism Geography', credits: 3, type: 'major' },
      { code: 'ToHM-2202', title: 'Food and Beverage Management II', credits: 3, type: 'major' },
      { code: 'ToHM-2203', title: 'Hotel Accounting', credits: 3, type: 'major' },
      { code: 'ToHM-2204', title: 'Introduction to Hospitality Management', credits: 3, type: 'major' },
      { code: 'Econ-2201', title: 'Principles of Economics', credits: 3, type: 'common' },
      { code: 'Stat-2201', title: 'Introduction to Statistics', credits: 3, type: 'common' }
    ]
  },
  year3: {
    semesterI: [
      { code: 'ToHM-3101', title: 'Tour Guiding and Interpretation', credits: 3, type: 'major' },
      { code: 'ToHM-3102', title: 'Restaurant Management', credits: 3, type: 'major' },
      { code: 'ToHM-3103', title: 'Hotel Engineering and Maintenance', credits: 3, type: 'major' },
      { code: 'ToHM-3104', title: 'Tourism Marketing', credits: 3, type: 'major' },
      { code: 'Mgmt-3101', title: 'Principles of Management', credits: 3, type: 'common' },
      { code: 'Acct-3101', title: 'Financial Accounting', credits: 3, type: 'common' }
    ],
    semesterII: [
      { code: 'ToHM-3201', title: 'Cultural and Heritage Tourism', credits: 3, type: 'major' },
      { code: 'ToHM-3202', title: 'Event and Conference Management', credits: 3, type: 'major' },
      { code: 'ToHM-3203', title: 'Hotel and Restaurant Design', credits: 3, type: 'major' },
      { code: 'ToHM-3204', title: 'Tourism Policy and Planning', credits: 3, type: 'major' },
      { code: 'EnLa-3201', title: 'Technical Writing and Communication', credits: 3, type: 'common' },
      { code: 'Info-3201', title: 'Management Information Systems', credits: 3, type: 'common' }
    ]
  },
  year4: {
    semesterI: [
      { code: 'ToHM-4101', title: 'Strategic Management in Tourism', credits: 3, type: 'major' },
      { code: 'ToHM-4102', title: 'Sustainable Tourism Development', credits: 3, type: 'major' },
      { code: 'ToHM-4103', title: 'Tourism and Hospitality Law', credits: 3, type: 'major' },
      { code: 'ToHM-4104', title: 'Human Resource Management in Hospitality', credits: 3, type: 'major' },
      { code: 'ToHM-4105', title: 'Tourism Economics', credits: 3, type: 'major' },
      { code: 'Entr-4101', title: 'Entrepreneurship in Tourism', credits: 3, type: 'common' }
    ],
    semesterII: [
      { code: 'ToHM-4201', title: 'Senior Research Project', credits: 6, type: 'major' },
      { code: 'ToHM-4202', title: 'Field Internship', credits: 6, type: 'major' },
      { code: 'ToHM-4203', title: 'Tourism and Hospitality Trends', credits: 3, type: 'major' },
      { code: 'ToHM-4204', title: 'Quality Management in Hospitality', credits: 3, type: 'major' }
    ]
  }
};

// Sample user accounts with bcrypt hashes
// Admin: admin@haramaya.edu.et / AdminTHM#2026
// Student: student@haramaya.edu.et / StudentTHM#2026
// Dr. Abdibeshir: abdibeshirs@gmail.com / DrTHM#2026
// Gemechis Olika (Head): gemechis.olika@haramaya.edu.et / HeadTHM#2026
const users = [
  {
    id: 1,
    email: 'admin@haramaya.edu.et',
    passwordHash: '$2a$10$0Hj/XOzNRQTgdJzbcoWMxegeOKOgjviGrSEz.8hBdEoMlJzi1dV4K',
    role: 'admin',
    name: 'Department Admin',
    fullName: 'Department Administrator'
  },
  {
    id: 2,
    email: 'student@haramaya.edu.et',
    passwordHash: '$2a$10$EKSwQQVcniIlGSX5XYKqQOs9aLlYGWR6xKipenMpB6orxglf.khDO',
    role: 'student',
    name: 'Sample Student',
    fullName: 'Sample Student User',
    studentId: 'THM/001/2026'
  },
  {
    id: 3,
    email: 'abdibeshirs@gmail.com',
    passwordHash: '$2a$10$WlTlupbLzmLoGvZxCLRQGujZANffyW0sagkdwRszGPOQ3ZympmKIm',
    role: 'faculty',
    name: 'Dr. Abdibeshir',
    fullName: 'Dr. Abdibeshir Said Dula',
    title: 'Assistant Professor of Development Studies'
  },
  {
    id: 4,
    email: 'gemechis.olika@haramaya.edu.et',
    passwordHash: '$2a$10$DXMIv/xGfyvjHlvmvU.WLuLEq9gMnKo7HHJhzsB7wXyRkkcC5MjM.',
    role: 'faculty',
    name: 'Gemechis Olika',
    fullName: 'Gemechis Olika',
    title: 'Head of Tourism & Hotel Management'
  }
];

// Routes - Health check first
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend server running', timestamp: new Date().toISOString() });
});

app.get('/api/health', async (req, res) => {
  let dbStatus = 'in-memory';
  if (pool) {
    try {
      await ensureDb();
      dbStatus = 'connected';
    } catch (err) {
      dbStatus = `error: ${err.message}`;
    }
  }
  res.json({ status: 'ok', message: 'API server running', database: dbStatus, timestamp: new Date().toISOString() });
});

app.get('/api/calendar', (req, res) => {
  res.json(calendarEvents);
});

app.get('/api/internships', (req, res) => {
  res.json(internships);
});

app.get('/api/curriculum', (req, res) => {
  res.json(curriculum);
});

app.get('/api/curriculum/:year', (req, res) => {
  const { year } = req.params;
  const yearData = curriculum[year];
  if (yearData) {
    res.json(yearData);
  } else {
    res.status(404).json({ error: 'Year not found' });
  }
});

// Mock auth endpoints with proper bcrypt validation + PostgreSQL persistence when DATABASE_URL is set
const mapDbUser = (row) => row && ({
  id: row.id,
  email: row.email,
  passwordHash: row.password_hash,
  role: row.role,
  status: row.status,
  verificationStatus: row.verification_status,
  fullName: row.full_name,
  studentId: row.student_id,
  registeredAt: row.registered_at ? new Date(row.registered_at).toISOString() : new Date().toISOString(),
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    let user;
    if (await ensureDb()) {
      const result = await pool.query('SELECT * FROM portal_users WHERE LOWER(email) = LOWER($1) LIMIT 1', [email.trim()]);
      user = mapDbUser(result.rows[0]);
    } else {
      user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    }
    
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    // For demo purposes, also accept hardcoded passwords directly
    // In production, only bcrypt validation should be used
    let passwordValid = false;
    
    // Check if password matches the demo passwords
    if ((email === 'admin@haramaya.edu.et' && password === 'AdminTHM#2026') ||
        (email === 'student@haramaya.edu.et' && password === 'StudentTHM#2026')) {
      passwordValid = true;
    } else {
      // Try bcrypt validation
      try {
        passwordValid = await bcrypt.compare(password, user.passwordHash);
      } catch (err) {
        console.error('Bcrypt error:', err);
        passwordValid = false;
      }
    }
    
    if (!passwordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (user.verificationStatus === 'pending' || user.status === 'pending') {
      return res.status(403).json({ message: 'Your account is pending admin approval.' });
    }
    if (user.verificationStatus === 'rejected' || user.status === 'rejected') {
      return res.status(403).json({ message: 'Your account was rejected.' });
    }
    
    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    // Return user data (without password) in ApiResponse<AuthTokens> shape
    res.json({
      data: {
        accessToken: token,
        user: formatUser(user),
      },
    });
    
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error during login' });
  }
});

const formatUser = (user) => ({
  userId: String(user.id),
  email: user.email,
  displayName: user.fullName || user.name || user.email,
  accountStatus: 'active',
  verificationStatus: user.verificationStatus || 'verified',
  roles: [user.role],
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, displayName, fullName, studentId } = req.body;
    const resolvedName = (displayName || fullName || '').trim();

    if (!email || !password || !resolvedName) {
      return res.status(400).json({ message: 'Email, password, and display name are required' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(password, 10);
    const resolvedStudentId = studentId || `THM/${Math.floor(Math.random() * 1000)}/2026`;
    let newUser;

    if (await ensureDb()) {
      const existing = await pool.query('SELECT id FROM portal_users WHERE LOWER(email) = LOWER($1) LIMIT 1', [normalizedEmail]);
      if (existing.rows.length > 0) {
        return res.status(400).json({ message: 'User with this email already exists' });
      }
      const inserted = await pool.query(
        `INSERT INTO portal_users (email, password_hash, role, status, verification_status, full_name, student_id)
         VALUES ($1, $2, 'student', 'pending', 'pending', $3, $4)
         RETURNING *`,
        [normalizedEmail, passwordHash, resolvedName, resolvedStudentId]
      );
      newUser = mapDbUser(inserted.rows[0]);
    } else {
      const existingUser = users.find(u => u.email.toLowerCase() === normalizedEmail);
      if (existingUser) {
        return res.status(400).json({ message: 'User with this email already exists' });
      }
      newUser = {
        id: Date.now(),
        email: normalizedEmail,
        passwordHash,
        role: 'student',
        status: 'pending',
        verificationStatus: 'pending',
        registeredAt: new Date().toISOString(),
        name: resolvedName.split(' ')[0],
        fullName: resolvedName,
        studentId: resolvedStudentId,
      };
      users.push(newUser);
    }

    res.status(201).json({
      status: 'pending',
      message: 'Your account is pending admin approval.',
      data: {
        status: 'pending',
        message: 'Your account is pending admin approval.',
        user: formatUser(newUser),
      },
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: 'Internal server error during registration' });
  }
});

app.get('/api/auth/me', async (req, res) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    let user;
    if (await ensureDb()) {
      const result = await pool.query('SELECT * FROM portal_users WHERE id = $1 OR LOWER(email) = LOWER($2) LIMIT 1', [Number(decoded.id) || 0, decoded.email || '']);
      user = mapDbUser(result.rows[0]);
    } else {
      user = users.find(u => u.id === decoded.id || u.email === decoded.email);
    }
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }
    res.json({ data: formatUser(user) });
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
});

app.post('/api/auth/logout', (req, res) => {
  res.json({ data: { success: true } });
});

const requireAdmin = (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) {
    return res.status(401).json({ message: 'Authentication required' });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};

const mapDbMedia = (row) => ({
  id: row.id,
  title: row.title,
  description: row.description || '',
  category: row.category || '',
  folder: row.folder || 'Uploaded Photos',
  path: `/api/files/media/${row.id}`,
  mimeType: row.mime_type,
  filename: row.filename,
  uploadedBy: row.uploaded_by,
  uploadedAt: row.uploaded_at ? new Date(row.uploaded_at).toISOString() : new Date().toISOString(),
});

const toPublicMedia = (item) => ({
  ...item,
  path: `/api/files/media/${item.id}`,
});

app.get('/api/files/senior-docs/photos', async (req, res) => {
  try {
    if (await ensureDb()) {
      const result = await pool.query(
        "SELECT id, title, description, category, folder, mime_type, filename, uploaded_by, uploaded_at FROM portal_media WHERE collection = 'senior_docs' ORDER BY uploaded_at DESC"
      );
      return res.json({ success: true, data: result.rows.map(mapDbMedia) });
    }
    res.json({ success: true, data: uploadedMedia.map(toPublicMedia) });
  } catch (err) {
    console.error('List photos error:', err);
    res.status(500).json({ message: 'Failed to load media' });
  }
});

app.get('/api/files/media/:photoId', async (req, res) => {
  try {
    let dataUrl = null;
    let mimeType = 'application/octet-stream';
    let filename = 'file';

    if (await ensureDb()) {
      const result = await pool.query(
        'SELECT data_url, mime_type, filename FROM portal_media WHERE id = $1 LIMIT 1',
        [req.params.photoId]
      );
      if (result.rows.length > 0) {
        dataUrl = result.rows[0].data_url;
        mimeType = result.rows[0].mime_type || mimeType;
        filename = result.rows[0].filename || filename;
      }
    } else {
      const item = uploadedMedia.find(m => m.id === req.params.photoId)
        || curriculumPapers.find(p => p.id === req.params.photoId);
      if (item) {
        dataUrl = item.path;
        mimeType = item.mimeType || mimeType;
        filename = item.filename || filename;
      }
    }

    if (!dataUrl) {
      return res.status(404).json({ message: 'Media file not found' });
    }

    const commaIdx = dataUrl.indexOf(',');
    const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
    const buffer = Buffer.from(base64, 'base64');
    res.setHeader('Content-Type', mimeType);
    res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(filename)}"`);
    res.setHeader('Content-Length', buffer.length);
    res.send(buffer);
  } catch (err) {
    console.error('Serve media error:', err);
    res.status(500).json({ message: 'Failed to serve media file' });
  }
});

app.post('/api/files/senior-docs/upload', requireAdmin, upload.single('photo'), async (req, res) => {
  try {
    const file = req.file;
    const title = (req.body.title || '').trim();
    const description = (req.body.description || '').trim();
    const category = (req.body.category || 'field_work').trim();
    const folder = (req.body.folder || '').trim() || (category === 'academic' ? 'Academic' : category === 'events' ? 'Events' : 'Uploaded Photos');

    if (!file) {
      return res.status(400).json({ message: 'Please choose a file to upload' });
    }
    if (!title) {
      return res.status(400).json({ message: 'Title is required' });
    }

    const item = {
      id: `media-${Date.now()}`,
      title,
      description,
      category,
      folder,
      path: `data:${file.mimetype};base64,${file.buffer.toString('base64')}`,
      mimeType: file.mimetype,
      filename: file.originalname,
      uploadedBy: 'Department Admin',
      uploadedAt: new Date().toISOString(),
    };

    if (await ensureDb()) {
      await pool.query(
        `INSERT INTO portal_media (id, collection, title, description, category, folder, filename, mime_type, file_size, data_url, uploaded_by, uploaded_at)
         VALUES ($1, 'senior_docs', $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [item.id, item.title, item.description, item.category, item.folder, item.filename, item.mimeType, file.size, item.path, item.uploadedBy, item.uploadedAt]
      );
    } else {
      uploadedMedia.unshift(item);
    }
    res.status(201).json({ success: true, message: 'File uploaded successfully', file: toPublicMedia(item), data: toPublicMedia(item) });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ message: 'Failed to upload file' });
  }
});

app.post('/api/files/senior-docs/upload-chunk', requireAdmin, upload.single('chunk'), async (req, res) => {
  try {
    const { uploadId, chunkIndex, totalChunks, filename, mimeType, title, description, category } = req.body;
    const idx = Number(chunkIndex);
    const total = Number(totalChunks);

    if (!uploadId || !req.file || Number.isNaN(idx) || Number.isNaN(total) || total < 1) {
      return res.status(400).json({ message: 'Invalid upload chunk payload' });
    }

    let fullBuffer = null;
    if (await ensureDb()) {
      await pool.query(
        `INSERT INTO portal_upload_chunks (upload_id, chunk_index, total_chunks, chunk_data)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (upload_id, chunk_index) DO UPDATE SET chunk_data = EXCLUDED.chunk_data`,
        [uploadId, idx, total, req.file.buffer]
      );
      const countRes = await pool.query('SELECT COUNT(*)::int AS cnt FROM portal_upload_chunks WHERE upload_id = $1', [uploadId]);
      const received = countRes.rows[0].cnt;
      if (received < total) {
        return res.json({ success: true, complete: false, received, total });
      }
      const chunksRes = await pool.query('SELECT chunk_data FROM portal_upload_chunks WHERE upload_id = $1 ORDER BY chunk_index ASC', [uploadId]);
      fullBuffer = Buffer.concat(chunksRes.rows.map(r => r.chunk_data));
      await pool.query('DELETE FROM portal_upload_chunks WHERE upload_id = $1', [uploadId]);
    } else {
      let entry = uploadChunks.get(uploadId);
      if (!entry) {
        entry = { chunks: new Array(total), received: 0 };
        uploadChunks.set(uploadId, entry);
      }
      entry.chunks[idx] = req.file.buffer;
      entry.received += 1;

      if (entry.received < total) {
        return res.json({ success: true, complete: false, received: entry.received, total });
      }
      uploadChunks.delete(uploadId);
      fullBuffer = Buffer.concat(entry.chunks);
    }

    const resolvedTitle = (title || filename || 'Uploaded Media').trim();
    const resolvedCategory = (category || 'field_work').trim();
    const resolvedFolder = (req.body.folder || '').trim() || (resolvedCategory === 'academic' ? 'Academic' : resolvedCategory === 'events' ? 'Events' : 'Uploaded Photos');
    const resolvedMime = mimeType || req.file.mimetype || 'application/octet-stream';
    const resolvedCollection = req.body.collection === 'curriculum_paper' ? 'curriculum_paper' : 'senior_docs';

    const item = {
      id: `media-${Date.now()}`,
      title: resolvedTitle,
      description: (description || '').trim(),
      category: resolvedCategory,
      folder: resolvedFolder,
      path: `data:${resolvedMime};base64,${fullBuffer.toString('base64')}`,
      mimeType: resolvedMime,
      filename: filename || 'upload',
      uploadedBy: 'Department Admin',
      uploadedAt: new Date().toISOString(),
    };

    if (await ensureDb()) {
      await pool.query(
        `INSERT INTO portal_media (id, collection, title, description, category, folder, filename, mime_type, file_size, data_url, uploaded_by, uploaded_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
        [item.id, resolvedCollection, item.title, item.description, item.category, item.folder, item.filename, item.mimeType, fullBuffer.length, item.path, item.uploadedBy, item.uploadedAt]
      );
    } else if (resolvedCollection === 'curriculum_paper') {
      curriculumPapers.unshift(item);
    } else {
      uploadedMedia.unshift(item);
    }
    res.status(201).json({ success: true, complete: true, message: 'File uploaded successfully', file: toPublicMedia(item), data: toPublicMedia(item) });
  } catch (err) {
    console.error('Chunk upload error:', err);
    res.status(500).json({ message: 'Failed to process upload chunk' });
  }
});

app.patch('/api/files/media/:photoId', requireAdmin, async (req, res) => {
  try {
    const folder = (req.body.folder || '').trim();
    if (!folder) {
      return res.status(400).json({ message: 'Folder name is required' });
    }
    if (await ensureDb()) {
      const updated = await pool.query('UPDATE portal_media SET folder = $1 WHERE id = $2 RETURNING *', [folder, req.params.photoId]);
      if (updated.rows.length === 0) return res.status(404).json({ message: 'Media item not found' });
      return res.json({ success: true, data: mapDbMedia(updated.rows[0]) });
    }
    const item = uploadedMedia.find(m => m.id === req.params.photoId);
    if (!item) return res.status(404).json({ message: 'Media item not found' });
    item.folder = folder;
    res.json({ success: true, data: item });
  } catch (err) {
    console.error('Update folder error:', err);
    res.status(500).json({ message: 'Failed to update folder' });
  }
});

app.delete('/api/files/media/:photoId', requireAdmin, async (req, res) => {
  try {
    if (await ensureDb()) {
      const deleted = await pool.query('DELETE FROM portal_media WHERE id = $1 RETURNING id', [req.params.photoId]);
      if (deleted.rows.length === 0) return res.status(404).json({ message: 'Media item not found' });
      return res.json({ success: true });
    }
    const index = uploadedMedia.findIndex(m => m.id === req.params.photoId);
    if (index === -1) return res.status(404).json({ message: 'Media item not found' });
    uploadedMedia.splice(index, 1);
    res.json({ success: true });
  } catch (err) {
    console.error('Delete media error:', err);
    res.status(500).json({ message: 'Failed to delete media' });
  }
});

app.get('/api/files/curriculum/papers', async (req, res) => {
  try {
    if (await ensureDb()) {
      const result = await pool.query(
        "SELECT id, title, description, category, folder, mime_type, filename, uploaded_by, uploaded_at FROM portal_media WHERE collection = 'curriculum_paper' ORDER BY uploaded_at DESC"
      );
      return res.json({ success: true, data: result.rows.map(mapDbMedia) });
    }
    res.json({ success: true, data: curriculumPapers.map(toPublicMedia) });
  } catch (err) {
    console.error('List papers error:', err);
    res.status(500).json({ message: 'Failed to load curriculum papers' });
  }
});

app.post('/api/files/curriculum/papers/upload', requireAdmin, upload.single('pdf'), async (req, res) => {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json({ message: 'Please choose a PDF file to upload' });
    }
    const title = (req.body.title || file.originalname || 'Semester Paper').trim();
    const description = (req.body.description || '').trim();
    const category = (req.body.category || '').trim();

    const paper = {
      id: `paper-${Date.now()}`,
      title,
      description,
      category,
      filename: file.originalname,
      path: `data:${file.mimetype};base64,${file.buffer.toString('base64')}`,
      uploadedBy: 'Department Admin',
      uploadedAt: new Date().toISOString(),
    };

    if (await ensureDb()) {
      await pool.query(
        `INSERT INTO portal_media (id, collection, title, description, category, folder, filename, mime_type, file_size, data_url, uploaded_by, uploaded_at)
         VALUES ($1, 'curriculum_paper', $2, $3, $4, 'Curriculum', $5, $6, $7, $8, $9, $10)`,
        [paper.id, paper.title, paper.description, paper.category, paper.filename, file.mimetype, file.size, paper.path, paper.uploadedBy, paper.uploadedAt]
      );
    } else {
      curriculumPapers.unshift(paper);
    }
    res.status(201).json({ success: true, message: 'Paper uploaded successfully', file: paper, data: paper });
  } catch (err) {
    console.error('Paper upload error:', err);
    res.status(500).json({ message: 'Failed to upload paper' });
  }
});

const listPendingUsers = async (req, res) => {
  try {
    if (await ensureDb()) {
      const result = await pool.query(
        "SELECT id, email, full_name, verification_status, registered_at FROM portal_users WHERE verification_status = 'pending' OR status = 'pending' ORDER BY registered_at DESC"
      );
      return res.json({
        success: true,
        data: result.rows.map(u => ({
          userId: String(u.id),
          email: u.email,
          displayName: u.full_name || u.email,
          verificationStatus: u.verification_status || 'pending',
          registeredAt: u.registered_at ? new Date(u.registered_at).toISOString() : new Date().toISOString(),
        })),
      });
    }
    const pending = users
      .filter(u => u.verificationStatus === 'pending' || u.status === 'pending')
      .map(u => ({
        userId: String(u.id),
        email: u.email,
        displayName: u.fullName || u.name || u.email,
        verificationStatus: u.verificationStatus || 'pending',
        registeredAt: u.registeredAt || new Date().toISOString(),
      }));
    res.json({ success: true, data: pending });
  } catch (err) {
    console.error('Pending users error:', err);
    res.status(500).json({ message: 'Failed to load pending users' });
  }
};

const approveUserHandler = async (req, res) => {
  try {
    if (await ensureDb()) {
      const updated = await pool.query(
        "UPDATE portal_users SET verification_status = 'verified', status = 'approved' WHERE id = $1 RETURNING *",
        [Number(req.params.userId) || 0]
      );
      if (updated.rows.length === 0) return res.status(404).json({ message: 'Student not found' });
      return res.json({ success: true, message: 'Student approved', data: formatUser(mapDbUser(updated.rows[0])) });
    }
    const student = users.find(u => String(u.id) === String(req.params.userId));
    if (!student) return res.status(404).json({ message: 'Student not found' });
    student.verificationStatus = 'verified';
    student.status = 'approved';
    res.json({ success: true, message: 'Student approved', data: formatUser(student) });
  } catch (err) {
    console.error('Approve user error:', err);
    res.status(500).json({ message: 'Failed to approve student' });
  }
};

const rejectUserHandler = async (req, res) => {
  try {
    if (await ensureDb()) {
      const updated = await pool.query(
        "UPDATE portal_users SET verification_status = 'rejected', status = 'rejected' WHERE id = $1 RETURNING *",
        [Number(req.params.userId) || 0]
      );
      if (updated.rows.length === 0) return res.status(404).json({ message: 'Student not found' });
      return res.json({ success: true, message: 'Student rejected', data: formatUser(mapDbUser(updated.rows[0])) });
    }
    const student = users.find(u => String(u.id) === String(req.params.userId));
    if (!student) return res.status(404).json({ message: 'Student not found' });
    student.verificationStatus = 'rejected';
    student.status = 'rejected';
    res.json({ success: true, message: 'Student rejected', data: formatUser(student) });
  } catch (err) {
    console.error('Reject user error:', err);
    res.status(500).json({ message: 'Failed to reject student' });
  }
};

app.get('/api/auth/admin/pending-verifications', requireAdmin, listPendingUsers);
app.get('/api/admin/users/pending', requireAdmin, listPendingUsers);
app.post('/api/auth/admin/users/:userId/verify', requireAdmin, approveUserHandler);
app.patch('/api/admin/users/:userId/approve', requireAdmin, approveUserHandler);
app.post('/api/auth/admin/users/:userId/reject', requireAdmin, rejectUserHandler);
app.patch('/api/admin/users/:userId/reject', requireAdmin, rejectUserHandler);

app.get('/api/language-hub/resources', (req, res) => {
  res.json({ success: true, data: languageResources });
});

app.post('/api/language-hub/resources', requireAdmin, upload.single('file'), (req, res) => {
  const title = (req.body.title || '').trim();
  if (!title) {
    return res.status(400).json({ message: 'Title is required' });
  }
  const file = req.file;
  const item = {
    id: `lang-${Date.now()}`,
    category: req.body.category || 'book',
    language: req.body.language || 'en',
    title,
    notes: (req.body.notes || '').trim(),
    resourceUrl: (req.body.resourceUrl || '').trim() || null,
    filePath: file ? `data:${file.mimetype};base64,${file.buffer.toString('base64')}` : null,
    filename: file ? file.originalname : null,
    mimeType: file ? file.mimetype : null,
    fileSize: file ? file.size : null,
    isSample: req.body.isSample === 'true',
    isVerified: req.body.isVerified !== 'false',
    isActive: req.body.isActive !== 'false',
  };
  languageResources.unshift(item);
  res.status(201).json({ success: true, data: item });
});

app.patch('/api/language-hub/resources/:id', requireAdmin, upload.single('file'), (req, res) => {
  const item = languageResources.find(r => r.id === req.params.id);
  if (!item) {
    return res.status(404).json({ message: 'Resource not found' });
  }
  if (req.body.category) item.category = req.body.category;
  if (req.body.language) item.language = req.body.language;
  if (req.body.title !== undefined) item.title = req.body.title.trim();
  if (req.body.notes !== undefined) item.notes = req.body.notes.trim();
  if (req.body.resourceUrl !== undefined) item.resourceUrl = req.body.resourceUrl.trim() || null;
  if (req.body.isSample !== undefined) item.isSample = req.body.isSample === 'true';
  if (req.body.isVerified !== undefined) item.isVerified = req.body.isVerified !== 'false';
  if (req.body.isActive !== undefined) item.isActive = req.body.isActive !== 'false';
  if (req.file) {
    item.filePath = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
    item.filename = req.file.originalname;
    item.mimeType = req.file.mimetype;
    item.fileSize = req.file.size;
  }
  res.json({ success: true, data: item });
});

app.delete('/api/language-hub/resources/:id', requireAdmin, (req, res) => {
  const index = languageResources.findIndex(r => r.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: 'Resource not found' });
  }
  languageResources.splice(index, 1);
  res.json({ success: true });
});

// Catch-all for undefined routes - return JSON, not HTML
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found', path: req.path });
});

// Error handler - always return JSON
app.use((err, req, res, next) => {
  if (err && err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ message: 'File exceeds the 50 MB upload limit.' });
  }
  if (err && err.message && err.message.startsWith('Unsupported file type')) {
    return res.status(400).json({ message: err.message });
  }
  console.error('Server error:', err.stack);
  res.status(500).json({ message: 'Internal server error', error: process.env.NODE_ENV === 'development' ? err.message : undefined });
});

// For Vercel serverless functions
if (process.env.VERCEL) {
  module.exports = app;
} else {
  // For local development
  app.listen(PORT, () => {
    console.log(`Mock server running on port ${PORT}`);
    console.log(`Calendar events: ${calendarEvents.length}`);
    console.log(`Internships: ${internships.length}`);
    console.log(`Curriculum years: ${Object.keys(curriculum).length}`);
  });
}
