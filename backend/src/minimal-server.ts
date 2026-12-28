/**
 * Minimal server for quick start - works without full npm install
 * Replace with proper server.ts once dependencies are installed
 */

import http from 'http';
import { URL } from 'url';

const PORT = process.env.PORT || 3001;

// Mock data
const mockFiles = {
  languageHub: [
    {
      id: '1',
      filename: 'French Level 1 Guide.pdf',
      path: '/uploads/french-l1.pdf',
      size: 2048000,
      uploadedBy: 'admin',
      uploadedAt: new Date(Date.now() - 86400000).toISOString(),
      type: 'language_resource'
    }
  ],
  seniorDocs: [
    {
      id: '1',
      filename: 'field-excursion.webp',
      path: '/media/field-excursion.webp',
      size: 512000,
      title: 'Field Excursion to Heritage Site',
      description: 'Students exploring cultural heritage',
      category: 'field_work',
      uploadedBy: 'senior1',
      uploadedAt: new Date(Date.now() - 259200000).toISOString(),
      type: 'senior_document'
    },
    {
      id: '2',
      filename: 'housekeeping-lab.webp',
      path: '/media/housekeeping-lab.webp',
      size: 448000,
      title: 'Housekeeping Lab Session',
      description: 'Practical training in housekeeping standards',
      category: 'lab_work',
      uploadedBy: 'senior2',
      uploadedAt: new Date(Date.now() - 345600000).toISOString(),
      type: 'senior_document'
    },
    {
      id: '3',
      filename: 'heritage-balcony.webp',
      path: '/media/heritage-balcony.webp',
      size: 384000,
      title: 'Heritage Architecture Study',
      description: 'Group studying traditional balcony designs',
      category: 'field_work',
      uploadedBy: 'senior3',
      uploadedAt: new Date(Date.now() - 432000000).toISOString(),
      type: 'senior_document'
    },
    {
      id: '4',
      filename: 'lobby-briefing.webp',
      path: '/media/lobby-briefing.webp',
      size: 576000,
      title: 'Front Desk Training Briefing',
      description: 'Professional briefing session in lobby setting',
      category: 'training',
      uploadedBy: 'senior4',
      uploadedAt: new Date(Date.now() - 518400000).toISOString(),
      type: 'senior_document'
    }
  ]
};

// Mock user - credentials: admin@haramaya.edu / admin123
const mockUser = {
  userId: '1',
  email: 'admin@haramaya.edu',
  displayName: 'Admin User',
  accountStatus: 'active',
  verificationStatus: 'verified',
  roles: ['admin']
};
const mockAdminTokens = new Set<string>();

function sendJSON(res: http.ServerResponse, data: any, status = 200) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': 'http://localhost:5173',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Credentials': 'true'
  });
  res.end(JSON.stringify(data));
}

function successResponse(data: any, message = 'Success') {
  return { success: true, data, message };
}

function errorResponse(message: string, code = 'ERROR') {
  return { success: false, error: { code, message } };
}

function requireMockAdmin(req: http.IncomingMessage, res: http.ServerResponse) {
  const authorization = req.headers.authorization;
  const token = authorization?.startsWith('Bearer ') ? authorization.slice(7) : '';
  if (!token || !mockAdminTokens.has(token)) {
    sendJSON(res, errorResponse('Administrator access required', 'FORBIDDEN'), 403);
    return false;
  }
  return true;
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '', `http://${req.headers.host}`);
  const path = url.pathname;
  const method = req.method;

  console.log(`${method} ${path}`);

  // Handle CORS preflight
  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': 'http://localhost:5173',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Credentials': 'true'
    });
    res.end();
    return;
  }

  // Health check
  if (path === '/health') {
    return sendJSON(res, successResponse({
      status: 'ok',
      timestamp: new Date().toISOString(),
      environment: 'development',
      message: 'Minimal server running - npm dependencies pending'
    }));
  }

  // Auth endpoints
  if (path === '/api/v1/auth/login' && method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        const { email, password } = JSON.parse(body);
        
        // Local fallback credentials; the full server uses PostgreSQL-backed auth.
        if (email === 'admin@haramaya.edu' && password === 'admin123') {
          const accessToken = 'mock-jwt-token-' + Date.now();
          mockAdminTokens.add(accessToken);
          return sendJSON(res, successResponse({
            accessToken,
            user: mockUser
          }, 'Login successful'));
        }
        
        return sendJSON(res, errorResponse('Invalid credentials', 'INVALID_CREDENTIALS'), 401);
      } catch (err) {
        return sendJSON(res, errorResponse('Invalid request body'), 400);
      }
    });
    return;
  }

  if (path === '/api/v1/auth/me' && method === 'GET') {
    if (!requireMockAdmin(req, res)) return;
    return sendJSON(res, successResponse(mockUser));
  }

  // Language Hub - List files
  if (path === '/api/v1/files/language-hub/files' && method === 'GET') {
    return sendJSON(res, successResponse(mockFiles.languageHub, 'Files retrieved successfully'));
  }

  // Language Hub - Upload PDF
  if (path === '/api/v1/files/language-hub/upload' && method === 'POST') {
    if (!requireMockAdmin(req, res)) return;
    const newFile = {
      id: Date.now().toString(),
      filename: 'uploaded-document.pdf',
      path: '/uploads/uploaded-document.pdf',
      size: 1024000,
      uploadedBy: 'admin',
      uploadedAt: new Date().toISOString(),
      type: 'language_resource'
    };
    mockFiles.languageHub.push(newFile);
    return sendJSON(res, successResponse(newFile, 'PDF uploaded successfully'), 201);
  }

  // Senior Docs - List photos
  if (path === '/api/v1/files/senior-docs/photos' && method === 'GET') {
    return sendJSON(res, successResponse(mockFiles.seniorDocs, 'Photos retrieved successfully'));
  }

  // Senior Docs - Upload photo or video
  if (path === '/api/v1/files/senior-docs/upload' && method === 'POST') {
    if (!requireMockAdmin(req, res)) return;
    const isVideo = Math.random() > 0.5; // Mock determination
    const newItem = {
      id: Date.now().toString(),
      filename: isVideo ? 'uploaded-video.mp4' : 'uploaded-photo.jpg',
      path: isVideo ? '/uploads/video-' + Date.now() + '.mp4' : '/media/placeholder-1.webp',
      size: isVideo ? 5120000 : 512000,
      title: 'New Upload',
      description: 'Uploaded via UI',
      category: 'general',
      uploadedBy: 'admin',
      uploadedAt: new Date().toISOString(),
      type: 'senior_document'
    };
    mockFiles.seniorDocs.push(newItem);
    return sendJSON(res, successResponse(newItem, isVideo ? 'Video uploaded successfully' : 'Photo uploaded successfully'), 201);
  }
  
  if (path === '/admin/login' && method === 'GET') {
    const isLocalhost = req.headers.host?.includes('localhost') || req.headers.host?.includes('127.0.0.1');
    if (!isLocalhost || process.env.VITE_ENABLE_ADMIN_LOGIN !== 'true') {
      return sendJSON(res, errorResponse('Admin login is not enabled for this host', 'FORBIDDEN'), 403);
    }
    res.writeHead(302, { Location: 'http://localhost:5173/admin/login' });
    res.end();
    return;
  }

  // 404
  sendJSON(res, errorResponse(`Cannot ${method} ${path}`, 'NOT_FOUND'), 404);
});

server.listen(PORT, () => {
  console.log(`\n🚀 Minimal Backend Server running on http://localhost:${PORT}`);
  console.log(`📋 Health check: http://localhost:${PORT}/health`);
  console.log(`\n⚠️  Running with mock data - npm dependencies pending`);
  console.log(`\n✅ Ready to test file uploads:\n`);
  console.log(`   - Language Hub: http://localhost:5173 (PDF uploads)`);
  console.log(`   - Senior Docs: http://localhost:5173 (Photo uploads)`);
  console.log(`\n🔑 Test credentials: admin@haramaya.edu / admin123\n`);
});
