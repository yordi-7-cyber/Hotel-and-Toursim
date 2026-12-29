# Quick Reference - Render Deployment

## Sample Accounts

### Admin
- **Email**: `admin@haramaya.edu.et`
- **Password**: `AdminTHM#2026`

### Student
- **Email**: `student@haramaya.edu.et`
- **Password**: `StudentTHM#2026`

## Render Settings

### Backend (Web Service)
```
Root Directory: backend
Build Command: npm install
Start Command: node enhanced-server.js
Health Check: /health
```

### Frontend (Static Site)
```
Root Directory: frontend
Build Command: npm install && npm run build
Publish Directory: dist
Rewrite Rule: /* → /index.html
```

## Environment Variables

### Backend
```bash
NODE_ENV=production
PORT=5000
JWT_SECRET=<32-char-secret>
SESSION_SECRET=<32-char-secret>
CORS_ORIGIN=https://your-frontend.onrender.com
DATABASE_URL=<postgres-url>
```

### Frontend
```bash
VITE_API_BASE_URL=https://your-backend.onrender.com
```

## Seed Database
```bash
cd backend
DATABASE_URL="<your-url>" node dist/database/seed.js
```

## Build Verification
```bash
cd frontend
npm run build
# Should see: ✓ built in ~12s with exit code 0
```

## Test After Deployment
1. Health: `https://your-backend.onrender.com/health`
2. Login as admin
3. Upload file (any type)
4. Login as student
5. Switch language (English → Amharic → French)

## Files Changed
- `backend/enhanced-server.js` - Health checks, CORS, port 5000
- `frontend/src/vite-env.d.ts` - CSS modules, VITE_API_BASE_URL
- `frontend/src/services/api.ts` - Error handling, timeout
- `frontend/src/main.tsx` - ErrorBoundary
- `frontend/src/components/ErrorBoundary.tsx` - New file
- `render.yaml` - Blueprint file
- `package.json` - Cleaned up

## Documentation
- **Full Guide**: `RENDER_DEPLOYMENT.md`
- **Summary**: `DEPLOYMENT_SUMMARY.md`
- **This**: `QUICK_REFERENCE.md`
