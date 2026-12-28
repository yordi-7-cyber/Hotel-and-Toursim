import { Kysely, PostgresDialect, SqliteDialect } from 'kysely';
import Database_Sqlite from 'better-sqlite3';
import pkg from 'pg';
const { Pool } = pkg;
import { Database } from './schema.js';
import { env } from '../config/env.js';
import { logger } from '../shared/logger.js';

// Use SQLite for quick local dev if PostgreSQL not available
const useSqlite = env.databaseUrl.includes('sqlite') || !env.databaseUrl.includes('postgresql');

const dialect = useSqlite
  ? new SqliteDialect({
      database: new Database_Sqlite('./dev.db'),
    })
  : new PostgresDialect({
      pool: new Pool({
        connectionString: env.databaseUrl,
        max: 10,
      }),
    });

export const db = new Kysely<Database>({
  dialect,
  log(event) {
    if (event.level === 'query') {
      logger.debug('Query:', {
        sql: event.query.sql,
        parameters: event.query.parameters,
        duration: event.queryDurationMillis,
      });
    }
    if (event.level === 'error') {
      logger.error('Database error:', event.error);
    }
  },
});

export async function testConnection(): Promise<boolean> {
  try {
    await db.selectFrom('users').select('user_id').limit(1).execute();
    logger.info(`✅ Database connection established (${useSqlite ? 'SQLite' : 'PostgreSQL'})`);
    return true;
  } catch (error) {
    logger.error('❌ Database connection failed:', error);
    return false;
  }
}
