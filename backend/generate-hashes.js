// Generate bcrypt hashes for the sample accounts
const bcrypt = require('bcryptjs');

async function generateHashes() {
  console.log('Generating bcrypt hashes for sample accounts...\n');
  
  // Admin password: AdminTHM#2026
  const adminHash = await bcrypt.hash('AdminTHM#2026', 10);
  console.log('Admin Account:');
  console.log('  Email: admin@haramaya.edu.et');
  console.log('  Password: AdminTHM#2026');
  console.log('  Hash:', adminHash);
  console.log('');
  
  // Student password: StudentTHM#2026
  const studentHash = await bcrypt.hash('StudentTHM#2026', 10);
  console.log('Student Account:');
  console.log('  Email: student@haramaya.edu.et');
  console.log('  Password: StudentTHM#2026');
  console.log('  Hash:', studentHash);
  console.log('');
  
  // Verify the hashes work
  const adminValid = await bcrypt.compare('AdminTHM#2026', adminHash);
  const studentValid = await bcrypt.compare('StudentTHM#2026', studentHash);
  
  console.log('Verification:');
  console.log('  Admin hash valid:', adminValid);
  console.log('  Student hash valid:', studentValid);
}

generateHashes().catch(console.error);
