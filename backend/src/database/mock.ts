// Mock database for quick start without full migration
// Will be replaced with real SQLite when npm install completes

export const mockDB = {
  users: [
    {
      userId: '1',
      email: 'admin@haramaya.edu',
      displayName: 'Admin User',
      hashedPassword: '$2b$10$YourHashedPasswordHere', // bcrypt hash of 'admin123'
      isVerified: true,
      createdAt: new Date().toISOString(),
    },
    {
      userId: '2',
      email: 'student@haramaya.edu',
      displayName: 'Test Student',
      hashedPassword: '$2b$10$YourHashedPasswordHere', // bcrypt hash of 'student123'
      isVerified: false,
      createdAt: new Date().toISOString(),
    }
  ],
  roles: [
    { roleId: '1', userId: '1', role: 'admin' },
    { roleId: '2', userId: '2', role: 'student' },
  ]
};

export function findUserByEmail(email: string) {
  return mockDB.users.find(u => u.email === email);
}

export function findUserById(id: string) {
  return mockDB.users.find(u => u.userId === id);
}
