// Environment configuration injected at build/deploy time
// This will be replaced by Vercel with actual environment variables
// Force redeploy: 2025-01-14
window.__VITE_API_BASE_URL__ = '__VITE_API_BASE_URL_PLACEHOLDER__';

// Fallback to localhost for local development
if (window.__VITE_API_BASE_URL__ === '__VITE_API_BASE_URL_PLACEHOLDER__' || !window.__VITE_API_BASE_URL__) {
  window.__VITE_API_BASE_URL__ = 'http://localhost:3001';
}
