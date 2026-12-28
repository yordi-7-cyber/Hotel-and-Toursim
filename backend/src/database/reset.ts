import { sql } from 'kysely';
import { db } from './connection.js';
import { logger } from '../shared/logger.js';

async function reset() {
  try {
    logger.warn('⚠️  Resetting database...');

    // Drop all tables in reverse order of dependencies
    const tables = [
      'audit_events',
      'student_stories',
      'events',
      'internship_eligibility_applications',
      'internship_applications',
      'internship_opportunities',
      'answers',
      'questions',
      'learning_resources',
      'language_hub_resources',
      'content_items',
      'role_permissions',
      'user_roles',
      'permissions',
      'roles',
      'users',
    ];

    for (const table of tables) {
      await sql`DROP TABLE IF EXISTS ${sql.table(table)} CASCADE`.execute(db);
    }

    logger.info('✅ All tables dropped');
    logger.info('🔄 Run migrations and seed to restore database');
  } catch (error) {
    logger.error('❌ Reset failed:', error);
    throw error;
  }
}

reset()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
