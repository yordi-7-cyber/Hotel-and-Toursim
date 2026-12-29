# Haramaya University Tourism & Hospitality Platform - Deployment Guide

## Sample Accounts

### Admin Account
- **Email:** `admin@haramaya.edu.et`
- **Password:** `AdminTHM#2026`

### Student Account
- **Email:** `student@haramaya.edu.et`
- **Password:** `StudentTHM#2026`

## Environment Variables

### Backend (Render/Vercel)

Set these environment variables in your backend hosting service:

```bash
PORT=3001
NODE_ENV=production

# CORS - comma-separated list of allowed frontend origins
CORS_ORIGIN=https://hotel-and-toursim-d.vercel.app,http://localhost:5173

# JWT Secret - generate a strong random string
JWT_SECRET=your-very-long-random-secret-key-here

# Optional: PostgreSQL Database URL (if using real database)
# DATABASE_URL=postgresql://user:password@host:5432/database
```

### Frontend (Vercel)

Set these environment variables in Vercel:

```bash
# API Base URL - points to your backend
VITE_API_BASE_URL=https://your-backend.render.com

# Or if using Vercel serverless functions:
VITE_API_BASE_URL=https://hotel-and-toursim-d.vercel.app/api
```

## Deployment Steps

### 1. Backend Deployment (Render/Railway/Heroku)

#### Option A: Using Render

1. Create a new Web Service on Render
2. Connect your GitHub repository
3. Set build command: `cd backend && npm install`
4. Set start command: `cd backend && node enhanced-server.js`
5. Add environment variables from above
6. Deploy

#### Option B: Using Railway

1. Create new project on Railway
2. Connect GitHub repository
3. Set root directory to `backend`
4. Railway will auto-detect Node.js and deploy
5. Add environment variables

### 2. Frontend Deployment (Vercel)

The frontend is already deployed at `https://hotel-and-toursim-d.vercel.app`

To redeploy:

1. Push changes to GitHub main branch
2. Vercel will automatically redeploy
3. Or manually trigger deployment:
   ```bash
   cd frontend
   vercel --prod
   ```

### 3. Environment Variable Setup

#### On Render (Backend):
```bash
# In Render dashboard:
# Settings → Environment → Add Environment Variable

PORT=3001
NODE_ENV=production
CORS_ORIGIN=https://hotel-and-toursim-d.vercel.app,http://localhost:5173
JWT_SECRET=generate-a-long-random-string-here
```

#### On Vercel (Frontend):
```bash
# In Vercel dashboard:
# Settings → Environment Variables

VITE_API_BASE_URL=https://your-backend-url.onrender.com
```

Or use Vercel CLI:
```bash
vercel env add VITE_API_BASE_URL production
# Enter: https://your-backend-url.onrender.com
```

## Database Seed Script (Optional - PostgreSQL)

If you want to use a real PostgreSQL database instead of mock data:

1. Set `DATABASE_URL` environment variable
2. Create migration/seed script:

```javascript
// backend/seed-database.js
const { Client } = require('pg');
const bcrypt = require('bcryptjs');

async function seed() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  await client.connect();

  // Create users table
  await client.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      role VARCHAR(50) NOT NULL,
      name VARCHAR(255),
      full_name VARCHAR(255),
      student_id VARCHAR(50),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Insert admin
  const adminHash = await bcrypt.hash('AdminTHM#2026', 10);
  await client.query(`
    INSERT INTO users (email, password_hash, role, name, full_name)
    VALUES ($1, $2, $3, $4, $5)
    ON CONFLICT (email) DO UPDATE 
    SET password_hash = $2
  `, ['admin@haramaya.edu.et', adminHash, 'admin', 'Department Admin', 'Department Administrator']);

  // Insert student
  const studentHash = await bcrypt.hash('StudentTHM#2026', 10);
  await client.query(`
    INSERT INTO users (email, password_hash, role, name, full_name, student_id)
    VALUES ($1, $2, $3, $4, $5, $6)
    ON CONFLICT (email) DO UPDATE 
    SET password_hash = $2
  `, ['student@haramaya.edu.et', studentHash, 'student', 'Sample Student', 'Sample Student User', 'THM/001/2026']);

  console.log('✅ Database seeded successfully');
  await client.end();
}

seed().catch(console.error);
```

Run the seed script:
```bash
cd backend
DATABASE_URL="your-postgres-url" node seed-database.js
```

## Testing Locally

### Backend:
```bash
cd backend
npm install
node enhanced-server.js
# Server runs on http://localhost:3001
```

### Frontend:
```bash
cd frontend
npm install
npm run dev
# Or use the serve script:
node serve.cjs
# Server runs on http://localhost:5173
```

### Test Authentication:
1. Open http://localhost:5173
2. Click "Sign In" button
3. Use student account: `student@haramaya.edu.et` / `StudentTHM#2026`
4. Or admin account: `admin@haramaya.edu.et` / `AdminTHM#2026`

## Verification Checklist

- [ ] Backend health check responds: `GET https://your-backend.com/health`
- [ ] CORS allows frontend origin
- [ ] Login works with both accounts
- [ ] Language switching updates entire UI
- [ ] API calls use environment variable for base URL
- [ ] No console errors on page load
- [ ] Error messages display in selected language
- [ ] Auth modal shows loading states
- [ ] Network timeouts handled gracefully

## Troubleshooting

### "Network error" on login:
- Check `VITE_API_BASE_URL` is set correctly
- Verify backend is running and accessible
- Check browser console for CORS errors
- Verify `CORS_ORIGIN` includes frontend URL

### "Invalid credentials":
- Passwords are case-sensitive
- Use exact passwords: `AdminTHM#2026` or `StudentTHM#2026`
- Check backend logs for authentication errors

### Language not switching:
- Clear browser localStorage
- Hard refresh (Ctrl+Shift+R)
- Check browser console for JavaScript errors

### Backend not responding:
- Free tier services sleep after inactivity
- First request may take 30-60 seconds to wake up
- Frontend shows "Request timeout" message during wake-up
