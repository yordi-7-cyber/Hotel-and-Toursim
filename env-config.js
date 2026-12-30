// Environment configuration for API base URL
// In production on Vercel: use relative path '' (same origin, /api routes to backend service)
// In local development: use localhost backend server
window.__VITE_API_BASE_URL__ = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
  ? 'http://localhost:3001'
  : ''; // Empty string = same origin, relies on Vercel rewrites for /api/*
