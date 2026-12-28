import { Kysely, sql } from 'kysely';
import { db } from './connection.js';
import { logger } from '../shared/logger.js';

async function migrate() {
  try {
    logger.info('🔄 Running migrations...');

    // Users table
    await db.schema
      .createTable('users')
      .ifNotExists()
      .addColumn('user_id', 'uuid', (col) => col.primaryKey().defaultTo(sql`gen_random_uuid()`))
      .addColumn('email', 'varchar(255)', (col) => col.notNull().unique())
      .addColumn('password_hash', 'varchar(255)', (col) => col.notNull())
      .addColumn('display_name', 'varchar(255)', (col) => col.notNull())
      .addColumn('account_status', 'varchar(50)', (col) => col.notNull().defaultTo('pending'))
      .addColumn('verification_status', 'varchar(50)', (col) => col.notNull().defaultTo('unverified'))
      .addColumn('created_at', 'timestamp', (col) => col.notNull().defaultTo(sql`now()`))
      .addColumn('updated_at', 'timestamp', (col) => col.notNull().defaultTo(sql`now()`))
      .addColumn('last_login_at', 'timestamp')
      .execute();

    // Roles table
    await db.schema
      .createTable('roles')
      .ifNotExists()
      .addColumn('role_id', 'uuid', (col) => col.primaryKey().defaultTo(sql`gen_random_uuid()`))
      .addColumn('role_name', 'varchar(100)', (col) => col.notNull().unique())
      .addColumn('description', 'text', (col) => col.notNull())
      .addColumn('created_at', 'timestamp', (col) => col.notNull().defaultTo(sql`now()`))
      .execute();

    // Permissions table
    await db.schema
      .createTable('permissions')
      .ifNotExists()
      .addColumn('permission_id', 'uuid', (col) => col.primaryKey().defaultTo(sql`gen_random_uuid()`))
      .addColumn('permission_key', 'varchar(100)', (col) => col.notNull().unique())
      .addColumn('description', 'text', (col) => col.notNull())
      .addColumn('created_at', 'timestamp', (col) => col.notNull().defaultTo(sql`now()`))
      .execute();

    // User roles junction table
    await db.schema
      .createTable('user_roles')
      .ifNotExists()
      .addColumn('user_id', 'uuid', (col) => col.notNull().references('users.user_id').onDelete('cascade'))
      .addColumn('role_id', 'uuid', (col) => col.notNull().references('roles.role_id').onDelete('cascade'))
      .addColumn('assigned_by', 'uuid', (col) => col.notNull().references('users.user_id'))
      .addColumn('assigned_at', 'timestamp', (col) => col.notNull().defaultTo(sql`now()`))
      .addPrimaryKeyConstraint('user_roles_pk', ['user_id', 'role_id'])
      .execute();

    // Role permissions junction table
    await db.schema
      .createTable('role_permissions')
      .ifNotExists()
      .addColumn('role_id', 'uuid', (col) => col.notNull().references('roles.role_id').onDelete('cascade'))
      .addColumn('permission_id', 'uuid', (col) => col.notNull().references('permissions.permission_id').onDelete('cascade'))
      .addPrimaryKeyConstraint('role_permissions_pk', ['role_id', 'permission_id'])
      .execute();

    // Content items table
    await db.schema
      .createTable('content_items')
      .ifNotExists()
      .addColumn('content_id', 'uuid', (col) => col.primaryKey().defaultTo(sql`gen_random_uuid()`))
      .addColumn('content_type', 'varchar(50)', (col) => col.notNull())
      .addColumn('title', 'varchar(500)', (col) => col.notNull())
      .addColumn('body', 'text')
      .addColumn('summary', 'text')
      .addColumn('language', 'varchar(10)', (col) => col.notNull().defaultTo('en'))
      .addColumn('author_id', 'uuid', (col) => col.notNull().references('users.user_id'))
      .addColumn('status', 'varchar(50)', (col) => col.notNull().defaultTo('draft'))
      .addColumn('category', 'varchar(100)')
      .addColumn('access_level', 'varchar(50)', (col) => col.notNull().defaultTo('public'))
      .addColumn('reviewed_by', 'uuid', (col) => col.references('users.user_id'))
      .addColumn('reviewed_at', 'timestamp')
      .addColumn('published_at', 'timestamp')
      .addColumn('created_at', 'timestamp', (col) => col.notNull().defaultTo(sql`now()`))
      .addColumn('updated_at', 'timestamp', (col) => col.notNull().defaultTo(sql`now()`))
      .execute();

    // Learning resources table
    await db.schema
      .createTable('learning_resources')
      .ifNotExists()
      .addColumn('resource_id', 'uuid', (col) => col.primaryKey().defaultTo(sql`gen_random_uuid()`))
      .addColumn('content_id', 'uuid', (col) => col.notNull().references('content_items.content_id').onDelete('cascade'))
      .addColumn('topic', 'varchar(255)')
      .addColumn('resource_type', 'varchar(50)', (col) => col.notNull())
      .addColumn('file_path', 'varchar(500)')
      .addColumn('file_name', 'varchar(255)')
      .addColumn('file_size', 'integer')
      .addColumn('mime_type', 'varchar(100)')
      .addColumn('external_url', 'varchar(500)')
      .addColumn('description', 'text')
      .addColumn('created_at', 'timestamp', (col) => col.notNull().defaultTo(sql`now()`))
      .execute();

    // Questions table
    await db.schema
      .createTable('questions')
      .ifNotExists()
      .addColumn('question_id', 'uuid', (col) => col.primaryKey().defaultTo(sql`gen_random_uuid()`))
      .addColumn('author_id', 'uuid', (col) => col.notNull().references('users.user_id'))
      .addColumn('title', 'varchar(500)', (col) => col.notNull())
      .addColumn('body', 'text', (col) => col.notNull())
      .addColumn('category', 'varchar(100)')
      .addColumn('status', 'varchar(50)', (col) => col.notNull().defaultTo('open'))
      .addColumn('is_flagged', 'boolean', (col) => col.notNull().defaultTo(false))
      .addColumn('created_at', 'timestamp', (col) => col.notNull().defaultTo(sql`now()`))
      .addColumn('updated_at', 'timestamp', (col) => col.notNull().defaultTo(sql`now()`))
      .execute();

    // Answers table
    await db.schema
      .createTable('answers')
      .ifNotExists()
      .addColumn('answer_id', 'uuid', (col) => col.primaryKey().defaultTo(sql`gen_random_uuid()`))
      .addColumn('question_id', 'uuid', (col) => col.notNull().references('questions.question_id').onDelete('cascade'))
      .addColumn('author_id', 'uuid', (col) => col.notNull().references('users.user_id'))
      .addColumn('body', 'text', (col) => col.notNull())
      .addColumn('status', 'varchar(50)', (col) => col.notNull().defaultTo('pending_review'))
      .addColumn('is_flagged', 'boolean', (col) => col.notNull().defaultTo(false))
      .addColumn('created_at', 'timestamp', (col) => col.notNull().defaultTo(sql`now()`))
      .addColumn('updated_at', 'timestamp', (col) => col.notNull().defaultTo(sql`now()`))
      .execute();

    // Internship opportunities table
    await db.schema
      .createTable('internship_opportunities')
      .ifNotExists()
      .addColumn('opportunity_id', 'uuid', (col) => col.primaryKey().defaultTo(sql`gen_random_uuid()`))
      .addColumn('title', 'varchar(500)', (col) => col.notNull())
      .addColumn('host_organization', 'varchar(255)', (col) => col.notNull())
      .addColumn('location', 'varchar(255)')
      .addColumn('sector', 'varchar(100)')
      .addColumn('description', 'text')
      .addColumn('requirements', 'text')
      .addColumn('responsibilities', 'text')
      .addColumn('duration', 'varchar(100)')
      .addColumn('stipend', 'varchar(100)')
      .addColumn('eligibility', 'text')
      .addColumn('deadline', 'timestamp')
      .addColumn('contact_info', 'text')
      .addColumn('application_guidance', 'text')
      .addColumn('verification_status', 'varchar(50)', (col) => col.notNull().defaultTo('pending'))
      .addColumn('verified_by', 'uuid', (col) => col.references('users.user_id'))
      .addColumn('verified_at', 'timestamp')
      .addColumn('status', 'varchar(50)', (col) => col.notNull().defaultTo('draft'))
      .addColumn('created_by', 'uuid', (col) => col.notNull().references('users.user_id'))
      .addColumn('created_at', 'timestamp', (col) => col.notNull().defaultTo(sql`now()`))
      .addColumn('updated_at', 'timestamp', (col) => col.notNull().defaultTo(sql`now()`))
      .execute();

    // Internship applications table
    await db.schema
      .createTable('internship_applications')
      .ifNotExists()
      .addColumn('application_id', 'uuid', (col) => col.primaryKey().defaultTo(sql`gen_random_uuid()`))
      .addColumn('opportunity_id', 'uuid', (col) => col.notNull().references('internship_opportunities.opportunity_id').onDelete('cascade'))
      .addColumn('student_id', 'uuid', (col) => col.notNull().references('users.user_id').onDelete('cascade'))
      .addColumn('cover_note', 'text')
      .addColumn('phone', 'varchar(50)', (col) => col.notNull())
      .addColumn('year_of_study', 'integer', (col) => col.notNull())
      .addColumn('cv_path', 'varchar(500)', (col) => col.notNull())
      .addColumn('cv_filename', 'varchar(255)', (col) => col.notNull())
      .addColumn('cv_mime_type', 'varchar(100)', (col) => col.notNull())
      .addColumn('cv_size', 'integer', (col) => col.notNull())
      .addColumn('status', 'varchar(50)', (col) => col.notNull().defaultTo('pending'))
      .addColumn('reviewed_by', 'uuid', (col) => col.references('users.user_id'))
      .addColumn('reviewed_at', 'timestamp')
      .addColumn('review_notes', 'text')
      .addColumn('created_at', 'timestamp', (col) => col.notNull().defaultTo(sql`now()`))
      .addColumn('updated_at', 'timestamp', (col) => col.notNull().defaultTo(sql`now()`))
      .execute();

    // Eligibility form submissions do not require a CV upload.
    await db.schema
      .createTable('internship_eligibility_applications')
      .ifNotExists()
      .addColumn('application_id', 'uuid', (col) => col.primaryKey().defaultTo(sql`gen_random_uuid()`))
      .addColumn('opportunity_id', 'uuid', (col) => col.notNull().references('internship_opportunities.opportunity_id').onDelete('cascade'))
      .addColumn('student_id', 'uuid', (col) => col.notNull().references('users.user_id').onDelete('cascade'))
      .addColumn('applicant_name', 'varchar(255)', (col) => col.notNull())
      .addColumn('applicant_email', 'varchar(255)', (col) => col.notNull())
      .addColumn('year_of_study', 'integer', (col) => col.notNull())
      .addColumn('cgpa', 'numeric(3, 2)', (col) => col.notNull())
      .addColumn('preferred_department', 'varchar(255)', (col) => col.notNull())
      .addColumn('motivation_note', 'text', (col) => col.notNull())
      .addColumn('status', 'varchar(50)', (col) => col.notNull().defaultTo('pending'))
      .addColumn('created_at', 'timestamp', (col) => col.notNull().defaultTo(sql`now()`))
      .addColumn('updated_at', 'timestamp', (col) => col.notNull().defaultTo(sql`now()`))
      .execute();

    // Calendar events table
    await db.schema
      .createTable('calendar_events')
      .ifNotExists()
      .addColumn('event_id', 'uuid', (col) => col.primaryKey().defaultTo(sql`gen_random_uuid()`))
      .addColumn('title', 'varchar(500)', (col) => col.notNull())
      .addColumn('description', 'text')
      .addColumn('event_type', 'varchar(50)', (col) => col.notNull())
      .addColumn('start_date', 'timestamp', (col) => col.notNull())
      .addColumn('end_date', 'timestamp')
      .addColumn('target_year', 'varchar(20)')
      .addColumn('cohort_filter', 'varchar(50)')
      .addColumn('department_notes', 'text')
      .addColumn('created_by', 'uuid', (col) => col.notNull().references('users.user_id'))
      .addColumn('created_at', 'timestamp', (col) => col.notNull().defaultTo(sql`now()`))
      .addColumn('updated_at', 'timestamp', (col) => col.notNull().defaultTo(sql`now()`))
      .execute();

    // Curriculum courses table
    await db.schema
      .createTable('curriculum_courses')
      .ifNotExists()
      .addColumn('course_id', 'uuid', (col) => col.primaryKey().defaultTo(sql`gen_random_uuid()`))
      .addColumn('year', 'integer', (col) => col.notNull())
      .addColumn('semester', 'integer', (col) => col.notNull())
      .addColumn('course_code', 'varchar(50)', (col) => col.notNull())
      .addColumn('course_title', 'varchar(500)', (col) => col.notNull())
      .addColumn('credit_hours', 'integer', (col) => col.notNull())
      .addColumn('ects', 'integer', (col) => col.notNull())
      .addColumn('instructor', 'varchar(255)')
      .addColumn('venue', 'varchar(100)')
      .addColumn('pending_upload', 'boolean', (col) => col.notNull().defaultTo(false))
      .addColumn('created_at', 'timestamp', (col) => col.notNull().defaultTo(sql`now()`))
      .addColumn('updated_at', 'timestamp', (col) => col.notNull().defaultTo(sql`now()`))
      .execute();

    // Department configuration table
    await db.schema
      .createTable('department_config')
      .ifNotExists()
      .addColumn('config_key', 'varchar(100)', (col) => col.primaryKey())
      .addColumn('config_value', 'text', (col) => col.notNull())
      .addColumn('description', 'text')
      .addColumn('updated_at', 'timestamp', (col) => col.notNull().defaultTo(sql`now()`))
      .execute();

    // Media content is stored in PostgreSQL so uploads survive deploys and restarts.
    await db.schema
      .createTable('media_files')
      .ifNotExists()
      .addColumn('media_id', 'uuid', (col) => col.primaryKey().defaultTo(sql`gen_random_uuid()`))
      .addColumn('collection', 'varchar(50)', (col) => col.notNull())
      .addColumn('original_filename', 'varchar(255)', (col) => col.notNull())
      .addColumn('mime_type', 'varchar(100)', (col) => col.notNull())
      .addColumn('file_size', 'integer', (col) => col.notNull())
      .addColumn('file_data', 'bytea', (col) => col.notNull())
      .addColumn('title', 'varchar(255)', (col) => col.notNull())
      .addColumn('description', 'text')
      .addColumn('folder_name', 'varchar(120)')
      .addColumn('uploaded_by', 'uuid', (col) => col.notNull().references('users.user_id'))
      .addColumn('created_at', 'timestamp', (col) => col.notNull().defaultTo(sql`now()`))
      .execute();

    await db.schema
      .createTable('language_hub_resources')
      .ifNotExists()
      .addColumn('resource_id', 'uuid', (col) => col.primaryKey().defaultTo(sql`gen_random_uuid()`))
      .addColumn('category', 'varchar(20)', (col) => col.notNull())
      .addColumn('language', 'varchar(10)', (col) => col.notNull())
      .addColumn('title', 'varchar(255)', (col) => col.notNull())
      .addColumn('notes', 'text', (col) => col.notNull())
      .addColumn('resource_url', 'varchar(1000)')
      .addColumn('file_media_id', 'uuid', (col) => col.references('media_files.media_id').onDelete('set null'))
      .addColumn('is_sample', 'boolean', (col) => col.notNull().defaultTo(false))
      .addColumn('is_verified', 'boolean', (col) => col.notNull().defaultTo(false))
      .addColumn('is_active', 'boolean', (col) => col.notNull().defaultTo(true))
      .addColumn('created_by', 'uuid', (col) => col.notNull().references('users.user_id'))
      .addColumn('created_at', 'timestamp', (col) => col.notNull().defaultTo(sql`now()`))
      .addColumn('updated_at', 'timestamp', (col) => col.notNull().defaultTo(sql`now()`))
      .execute();

    // Events table
    await db.schema
      .createTable('events')
      .ifNotExists()
      .addColumn('event_id', 'uuid', (col) => col.primaryKey().defaultTo(sql`gen_random_uuid()`))
      .addColumn('content_id', 'uuid', (col) => col.notNull().references('content_items.content_id').onDelete('cascade'))
      .addColumn('event_date', 'timestamp')
      .addColumn('event_time', 'varchar(50)')
      .addColumn('venue', 'varchar(255)')
      .addColumn('organizer', 'varchar(255)')
      .addColumn('registration_info', 'text')
      .addColumn('created_at', 'timestamp', (col) => col.notNull().defaultTo(sql`now()`))
      .execute();

    // Student stories table
    await db.schema
      .createTable('student_stories')
      .ifNotExists()
      .addColumn('story_id', 'uuid', (col) => col.primaryKey().defaultTo(sql`gen_random_uuid()`))
      .addColumn('content_id', 'uuid', (col) => col.notNull().references('content_items.content_id').onDelete('cascade'))
      .addColumn('media_path', 'varchar(500)')
      .addColumn('media_type', 'varchar(50)')
      .addColumn('consent_obtained', 'boolean', (col) => col.notNull().defaultTo(false))
      .addColumn('consent_date', 'timestamp')
      .addColumn('created_at', 'timestamp', (col) => col.notNull().defaultTo(sql`now()`))
      .execute();

    // Audit events table
    await db.schema
      .createTable('audit_events')
      .ifNotExists()
      .addColumn('audit_id', 'uuid', (col) => col.primaryKey().defaultTo(sql`gen_random_uuid()`))
      .addColumn('actor_id', 'uuid', (col) => col.notNull().references('users.user_id'))
      .addColumn('action', 'varchar(100)', (col) => col.notNull())
      .addColumn('target_type', 'varchar(50)')
      .addColumn('target_id', 'uuid')
      .addColumn('metadata', 'jsonb')
      .addColumn('ip_address', 'varchar(50)')
      .addColumn('user_agent', 'text')
      .addColumn('created_at', 'timestamp', (col) => col.notNull().defaultTo(sql`now()`))
      .execute();

    // Create indexes
    await db.schema.createIndex('idx_users_email').ifNotExists().on('users').column('email').execute();
    await db.schema.createIndex('idx_content_status').ifNotExists().on('content_items').column('status').execute();
    await db.schema.createIndex('idx_content_type').ifNotExists().on('content_items').column('content_type').execute();
    await db.schema.createIndex('idx_questions_status').ifNotExists().on('questions').column('status').execute();
    await db.schema.createIndex('idx_opportunities_status').ifNotExists().on('internship_opportunities').column('status').execute();
    await db.schema.createIndex('idx_applications_student').ifNotExists().on('internship_applications').column('student_id').execute();
    await db.schema.createIndex('idx_applications_opportunity').ifNotExists().on('internship_applications').column('opportunity_id').execute();
    await db.schema.createIndex('idx_eligibility_applications_student').ifNotExists().on('internship_eligibility_applications').column('student_id').execute();
    await db.schema
      .createIndex('idx_unique_eligibility_student_opportunity')
      .ifNotExists()
      .unique()
      .on('internship_eligibility_applications')
      .columns(['student_id', 'opportunity_id'])
      .execute();
    await db.schema.createIndex('idx_calendar_start_date').ifNotExists().on('calendar_events').column('start_date').execute();
    await db.schema.createIndex('idx_audit_created').ifNotExists().on('audit_events').column('created_at').execute();
    await db.schema.createIndex('idx_media_collection_created').ifNotExists().on('media_files').columns(['collection', 'created_at']).execute();
    await db.schema.createIndex('idx_language_hub_category_language').ifNotExists().on('language_hub_resources').columns(['category', 'language']).execute();
    await db.schema.createIndex('idx_language_hub_active').ifNotExists().on('language_hub_resources').column('is_active').execute();

    // Create unique constraint for one application per student per opportunity
    await db.schema
      .createIndex('idx_unique_student_opportunity')
      .ifNotExists()
      .unique()
      .on('internship_applications')
      .columns(['student_id', 'opportunity_id'])
      .execute();

    logger.info('✅ Migrations completed successfully');
  } catch (error) {
    logger.error('❌ Migration failed:', error);
    throw error;
  }
}

migrate()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
