// Database schema types for Kysely
import { Generated } from 'kysely';

export interface Database {
  users: UserTable;
  roles: RoleTable;
  permissions: PermissionTable;
  user_roles: UserRoleTable;
  role_permissions: RolePermissionTable;
  content_items: ContentItemTable;
  learning_resources: LearningResourceTable;
  questions: QuestionTable;
  answers: AnswerTable;
  internship_opportunities: InternshipOpportunityTable;
  internship_applications: InternshipApplicationTable;
  internship_eligibility_applications: InternshipEligibilityApplicationTable;
  calendar_events: CalendarEventTable;
  curriculum_courses: CurriculumCourseTable;
  events: EventTable;
  student_stories: StudentStoryTable;
  audit_events: AuditEventTable;
  department_config: DepartmentConfigTable;
  media_files: MediaFileTable;
  language_hub_resources: LanguageHubResourceTable;
}

// User Management
export interface UserTable {
  user_id: Generated<string>;
  email: string;
  password_hash: string;
  display_name: string;
  account_status: 'pending' | 'active' | 'suspended' | 'deactivated';
  verification_status: 'unverified' | 'pending' | 'verified';
  created_at: Generated<Date>;
  updated_at: Generated<Date>;
  last_login_at: Date | null;
}

export interface RoleTable {
  role_id: Generated<string>;
  role_name: string;
  description: string;
  created_at: Generated<Date>;
}

export interface PermissionTable {
  permission_id: Generated<string>;
  permission_key: string;
  description: string;
  created_at: Generated<Date>;
}

export interface UserRoleTable {
  user_id: string;
  role_id: string;
  assigned_by: string;
  assigned_at: Generated<Date>;
}

export interface RolePermissionTable {
  role_id: string;
  permission_id: string;
}

// Content Management
export interface ContentItemTable {
  content_id: Generated<string>;
  content_type: 'welcome' | 'announcement' | 'event' | 'story' | 'showcase' | 'language_resource';
  title: string;
  body: string | null;
  summary: string | null;
  language: Generated<string>;
  author_id: string;
  status: Generated<'draft' | 'pending_review' | 'approved' | 'published' | 'rejected' | 'archived'>;
  category: string | null;
  access_level: Generated<'public' | 'registered' | 'verified' | 'staff' | 'admin'>;
  reviewed_by: string | null;
  reviewed_at: Date | null;
  published_at: Date | null;
  created_at: Generated<Date>;
  updated_at: Generated<Date>;
}

export interface LearningResourceTable {
  resource_id: Generated<string>;
  content_id: string;
  topic: string | null;
  resource_type: 'document' | 'link' | 'video' | 'exercise';
  file_path: string | null;
  file_name: string | null;
  file_size: number | null;
  mime_type: string | null;
  external_url: string | null;
  description: string | null;
  created_at: Generated<Date>;
}

// Q&A
export interface QuestionTable {
  question_id: Generated<string>;
  author_id: string;
  title: string;
  body: string;
  category: string | null;
  status: Generated<'open' | 'answered' | 'closed'>;
  is_flagged: Generated<boolean>;
  created_at: Generated<Date>;
  updated_at: Generated<Date>;
}

export interface AnswerTable {
  answer_id: Generated<string>;
  question_id: string;
  author_id: string;
  body: string;
  status: Generated<'pending_review' | 'approved' | 'rejected'>;
  is_flagged: Generated<boolean>;
  created_at: Generated<Date>;
  updated_at: Generated<Date>;
}

// Internships
export interface InternshipOpportunityTable {
  opportunity_id: Generated<string>;
  title: string;
  host_organization: string;
  location: string | null;
  sector: string | null;
  description: string | null;
  requirements: string | null;
  responsibilities: string | null;
  duration: string | null;
  stipend: string | null;
  eligibility: string | null;
  deadline: Date | null;
  contact_info: string | null;
  application_guidance: string | null;
  verification_status: Generated<'pending' | 'verified' | 'expired'>;
  verified_by: string | null;
  verified_at: Date | null;
  status: Generated<'draft' | 'published' | 'closed' | 'archived'>;
  created_by: string;
  created_at: Generated<Date>;
  updated_at: Generated<Date>;
}

export interface InternshipApplicationTable {
  application_id: Generated<string>;
  opportunity_id: string;
  student_id: string;
  cover_note: string | null;
  phone: string;
  year_of_study: number;
  cv_path: string;
  cv_filename: string;
  cv_mime_type: string;
  cv_size: number;
  status: Generated<'pending' | 'under_review' | 'accepted' | 'rejected' | 'withdrawn'>;
  reviewed_by: string | null;
  reviewed_at: Date | null;
  review_notes: string | null;
  created_at: Generated<Date>;
  updated_at: Generated<Date>;
}

export interface InternshipEligibilityApplicationTable {
  application_id: Generated<string>;
  opportunity_id: string;
  student_id: string;
  applicant_name: string;
  applicant_email: string;
  year_of_study: number;
  cgpa: number;
  preferred_department: string;
  motivation_note: string;
  status: Generated<'pending' | 'under_review' | 'accepted' | 'rejected'>;
  created_at: Generated<Date>;
  updated_at: Generated<Date>;
}

// Calendar
export interface CalendarEventTable {
  event_id: Generated<string>;
  title: string;
  description: string | null;
  event_type: 'Registration' | 'Classes' | 'Mid-Exam' | 'Final Exam' | 'Internship' | 'Holiday' | 'Department Event';
  start_date: Date;
  end_date: Date | null;
  target_year: string | null; // 'Year 1', 'Year 2', 'Year 3', 'Year 4', 'All'
  cohort_filter: string | null; // 'year_2_2018ec', 'year_2_2019ec', 'year_3_plus', 'graduating', 'all'
  department_notes: string | null;
  created_by: string;
  created_at: Generated<Date>;
  updated_at: Generated<Date>;
}

// Curriculum
export interface CurriculumCourseTable {
  course_id: Generated<string>;
  year: number; // 2, 3, 4
  semester: number; // 1, 2
  course_code: string;
  course_title: string;
  credit_hours: number;
  ects: number;
  instructor: string | null;
  venue: string | null;
  pending_upload: Generated<boolean>;
  created_at: Generated<Date>;
  updated_at: Generated<Date>;
}

// Department Configuration
export interface DepartmentConfigTable {
  config_key: string;
  config_value: string;
  description: string | null;
  updated_at: Generated<Date>;
}

export interface MediaFileTable {
  media_id: Generated<string>;
  collection: string;
  original_filename: string;
  mime_type: string;
  file_size: number;
  file_data: Buffer;
  title: string;
  description: string | null;
  folder_name: string | null;
  uploaded_by: string;
  created_at: Generated<Date>;
}

export interface LanguageHubResourceTable {
  resource_id: Generated<string>;
  category: 'book' | 'website' | 'youtube' | 'telegram';
  language: 'en' | 'am' | 'fr' | 'so' | 'om' | 'multi';
  title: string;
  notes: string;
  resource_url: string | null;
  file_media_id: string | null;
  is_sample: Generated<boolean>;
  is_verified: Generated<boolean>;
  is_active: Generated<boolean>;
  created_by: string;
  created_at: Generated<Date>;
  updated_at: Generated<Date>;
}

// Events & Stories
export interface EventTable {
  event_id: Generated<string>;
  content_id: string;
  event_date: Date | null;
  event_time: string | null;
  venue: string | null;
  organizer: string | null;
  registration_info: string | null;
  created_at: Generated<Date>;
}

export interface StudentStoryTable {
  story_id: Generated<string>;
  content_id: string;
  media_path: string | null;
  media_type: string | null;
  consent_obtained: Generated<boolean>;
  consent_date: Date | null;
  created_at: Generated<Date>;
}

// Audit
export interface AuditEventTable {
  audit_id: Generated<string>;
  actor_id: string;
  action: string;
  target_type: string | null;
  target_id: string | null;
  metadata: string | null; // JSON string
  ip_address: string | null;
  user_agent: string | null;
  created_at: Generated<Date>;
}
