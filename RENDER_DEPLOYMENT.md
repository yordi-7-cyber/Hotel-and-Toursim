# Render Deployment Guide

## Overview

This application consists of two services:
- **Backend**: Express.js API (Web Service)
- **Frontend**: Vite + React + TypeScript (Static Site)

## Prerequisites

1. Render account: https://render.com
2. PostgreSQL database (Render provides free PostgreSQL databases)
3. GitHub repository connected to Render

## Backend Deployment (Web Service)

### Settings:

- **Name**: `haramaya-tourism-backend`
- **Runtime**: Node
- **Region**: Oregon (or closest to you)
- **Branch**: `main`
- **Root Directory**: `backend`
- **Build Command**: `npm install`
- **Start Command**: `node enhanced-server.js`
- **Plan**: Free

### Environment Variables:

```bash
NODE_ENV=production
PORT=5000
JWT_SECRET=<generate-secure-32-char-secret>
SESSION_SECRET=<generate-secure-32-char-secret>
CORS_ORIGIN=https://your-frontend.onrender.com,http://localhost:5173
DATABASE_URL=<your-postgres-connection-string>
```

### Health Check:

- **Health Check Path**: `/health`
- Expected response: `{ "status": "ok", "message": "Backend server running", "timestamp": "..." }`

## Frontend Deployment (Static Site)

### Settings:

- **Name**: `haramaya-tourism-frontend`
- **Runtime**: Static Site
- **Region**: Oregon (or closest to you)
- **Branch**: `main`
- **Root Directory**: `frontend`
- **Build Command**: `npm install && npm run build`
- **Publish Directory**: `dist`
- **Plan**: Free

### Environment Variables:

```bash
VITE_API_BASE_URL=https://haramaya-tourism-backend.onrender.com
VITE_APP_NAME=Haramaya Tourism and Hotel Management Platform
VITE_APP_VERSION=1.0.0
```

### Rewrite Rule:

Add this rewrite rule in Render dashboard for single-page app routing:

- **Source**: `/*`
- **Destination**: `/index.html`
- **Action**: Rewrite

## Database Setup

### Create PostgreSQL Database on Render:

1. Go to Render Dashboard → New → PostgreSQL
2. **Name**: `haramaya-tourism-db`
3. **Plan**: Free
4. **Region**: Same as backend service
5. Click "Create Database"
6. Copy the **Internal Database URL**
7. Add it as `DATABASE_URL` environment variable in backend service

### Run Seed Script:

After database is created, run the seed script to create tables and sample data:

```bash
# If using the TypeScript seed script (backend/src/database/seed.ts)
cd backend
npm install
npm run build
DATABASE_URL="<your-postgres-url>" node dist/database/seed.js
```

This creates:
- **Admin account**: `admin@haramaya.edu.et` / `AdminTHM#2026`
- **Student account**: `student@haramaya.edu.et` / `StudentTHM#2026`
- Sample internship opportunities
- Calendar events
- Language hub resources

## Sample Accounts

### Admin:
- **Email**: `admin@haramaya.edu.et`
- **Password**: `AdminTHM#2026`
- **Access**: Full admin dashboard, can upload any file type

### Student:
- **Email**: `student@haramaya.edu.et`
- **Password**: `StudentTHM#2026`
- **Access**: Student dashboard, can view/download resources

## Deployment Steps

### Option 1: Using render.yaml Blueprint (Recommended)

1. Push code to GitHub
2. Go to Render Dashboard
3. Click "New" → "Blueprint"
4. Select your repository
5. Render will auto-detect `render.yaml` and create both services
6. Set the required environment variables in each service
7. Deploy!

### Option 2: Manual Deployment

#### Deploy Backend:
1. Go to Render Dashboard → New → Web Service
2. Connect your GitHub repository
3. Configure settings as listed above
4. Add environment variables
5. Click "Create Web Service"
6. Wait for deployment (takes ~2-3 minutes)

#### Deploy Frontend:
1. Go to Render Dashboard → New → Static Site
2. Connect your GitHub repository
3. Configure settings as listed above
4. Add environment variables
5. Add rewrite rule: `/*` → `/index.html`
6. Click "Create Static Site"
7. Wait for deployment (takes ~2-3 minutes)

## Post-Deployment

### 1. Update CORS:
After frontend is deployed, update backend `CORS_ORIGIN`:
```
CORS_ORIGIN=https://your-frontend-name.onrender.com,http://localhost:5173
```

### 2. Test Functionality:

- Visit frontend URL
- Try language switching (English → Amharic → French → Somali → Oromo)
- Login as admin: `admin@haramaya.edu.et` / `AdminTHM#2026`
- Test file upload (admin can upload any file type)
- Login as student: `student@haramaya.edu.et` / `StudentTHM#2026`
- View/download uploaded files

### 3. Verify API Connection:

- Backend health: `https://your-backend.onrender.com/health`
- API health: `https://your-backend.onrender.com/api/health`
- Should return JSON with `"status": "ok"`

## Troubleshooting

### "No open ports detected" Error:
- Ensure `Start Command` is `node enhanced-server.js`
- Verify backend binds to `process.env.PORT` (defaults to 5000)
- Check health check endpoint returns 200 OK

### CORS Errors:
- Verify `CORS_ORIGIN` includes your frontend URL
- Check both URLs use HTTPS (not HTTP)
- Ensure no trailing slashes in URLs

### 404 on Frontend Routes:
- Verify rewrite rule is set: `/*` → `/index.html`
- Check `Publish Directory` is `dist` (not `frontend/dist`)

### Database Connection Errors:
- Verify `DATABASE_URL` is set correctly
- Check database is in same region as backend
- Ensure database is not paused (free tier databases pause after inactivity)

### TypeScript Build Errors:
- Verify `@types/react` and `@types/react-dom` are in `devDependencies`
- Check `frontend/src/vite-env.d.ts` exists and has correct declarations
- Run `npm run build` locally to verify

## Admin File Upload

Admins can upload **any file type** including:
- Documents: PDF, DOCX, PPTX, XLSX
- Images: JPG, PNG, GIF, WEBP
- Videos: MP4, WEBM, AVI
- Archives: ZIP, RAR, 7Z
- And more...

Maximum file size: 50 MB (configurable via `MAX_FILE_SIZE_MB` env var)

## Language Switching

The app supports full-page translation in 5 languages:
- English (en)
- Amharic (am)
- French (fr)
- Somali (so)
- Afaan Oromoo (om)

Translation uses Google Translate API (free, no key required). All UI text, buttons, placeholders, error messages, and page titles translate immediately without page reload.

## Support

For issues or questions:
1. Check Render logs: Dashboard → Service → Logs
2. Check browser console for frontend errors
3. Verify environment variables are set correctly
4. Test API endpoints directly with curl/Postman
