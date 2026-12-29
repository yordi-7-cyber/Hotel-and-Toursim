import bcrypt from 'bcrypt';
import { db } from './connection.js';
import { env } from '../config/env.js';
import { logger } from '../shared/logger.js';

async function seed() {
  try {
    logger.info('🌱 Seeding database...');

    // Create roles
    const roles = [
      { role_name: 'admin', description: 'Platform administrator with full system access' },
      { role_name: 'focal_person', description: 'Department focal person coordinating priorities' },
      { role_name: 'reviewer', description: 'Content reviewer who approves submissions' },
      { role_name: 'moderator', description: 'Student moderator managing community content' },
      { role_name: 'senior_contributor', description: 'Senior student who answers questions' },
      { role_name: 'verified_student', description: 'Verified department student' },
      { role_name: 'student', description: 'Registered student' },
    ];

    for (const role of roles) {
      await db
        .insertInto('roles')
        .values(role)
        .onConflict((oc) => oc.column('role_name').doNothing())
        .execute();
    }

    // Create permissions
    const permissions = [
      { permission_key: 'content:create', description: 'Create content' },
      { permission_key: 'content:edit', description: 'Edit content' },
      { permission_key: 'content:delete', description: 'Delete content' },
      { permission_key: 'content:review', description: 'Review and approve content' },
      { permission_key: 'content:publish', description: 'Publish approved content' },
      { permission_key: 'question:create', description: 'Create questions' },
      { permission_key: 'answer:create', description: 'Create answers' },
      { permission_key: 'resource:upload', description: 'Upload resources' },
      { permission_key: 'opportunity:manage', description: 'Manage internship opportunities' },
      { permission_key: 'user:manage', description: 'Manage user accounts' },
      { permission_key: 'role:assign', description: 'Assign roles to users' },
      { permission_key: 'moderation:manage', description: 'Moderate community content' },
      { permission_key: 'audit:view', description: 'View audit logs' },
    ];

    for (const permission of permissions) {
      await db
        .insertInto('permissions')
        .values(permission)
        .onConflict((oc) => oc.column('permission_key').doNothing())
        .execute();
    }

    // Assign permissions to roles
    const rolePermissions = [
      // Admin - all permissions
      { role: 'admin', permissions: permissions.map((p) => p.permission_key) },
      // Focal person
      { role: 'focal_person', permissions: ['content:create', 'content:edit', 'content:review', 'content:publish', 'opportunity:manage'] },
      // Reviewer
      { role: 'reviewer', permissions: ['content:review', 'content:publish'] },
      // Moderator
      { role: 'moderator', permissions: ['moderation:manage'] },
      // Senior contributor
      { role: 'senior_contributor', permissions: ['question:create', 'answer:create', 'resource:upload'] },
      // Verified student
      { role: 'verified_student', permissions: ['question:create', 'resource:upload'] },
      // Student
      { role: 'student', permissions: ['question:create'] },
    ];

    for (const rp of rolePermissions) {
      const role = await db
        .selectFrom('roles')
        .select('role_id')
        .where('role_name', '=', rp.role)
        .executeTakeFirst();

      if (role) {
        for (const permKey of rp.permissions) {
          const permission = await db
            .selectFrom('permissions')
            .select('permission_id')
            .where('permission_key', '=', permKey)
            .executeTakeFirst();

          if (permission) {
            await db
              .insertInto('role_permissions')
              .values({
                role_id: role.role_id,
                permission_id: permission.permission_id,
              })
              .onConflict((oc) => oc.columns(['role_id', 'permission_id']).doNothing())
              .execute();
          }
        }
      }
    }

    let adminUser = await db
      .selectFrom('users')
      .selectAll()
      .where('email', '=', 'admin@haramaya.edu.et')
      .executeTakeFirst();

    if (env.isProduction) {
      adminUser = await db
        .selectFrom('users')
        .innerJoin('user_roles', 'user_roles.user_id', 'users.user_id')
        .innerJoin('roles', 'roles.role_id', 'user_roles.role_id')
        .selectAll('users')
        .where('roles.role_name', '=', 'admin')
        .executeTakeFirst();
    } else {
      const adminPassword = await bcrypt.hash('AdminTHM#2026', 10);
      adminUser = await db
        .insertInto('users')
        .values({
          email: 'admin@haramaya.edu.et',
          password_hash: adminPassword,
          display_name: 'Tourism & Hotel Management Administrator',
          account_status: 'active',
          verification_status: 'verified',
        })
        .onConflict((oc) => oc.column('email').doUpdateSet({
          password_hash: adminPassword,
          display_name: 'Tourism & Hotel Management Administrator',
          account_status: 'active',
          verification_status: 'verified',
          updated_at: new Date(),
        }))
        .returningAll()
        .executeTakeFirst();

      if (adminUser) {
        const adminRole = await db
          .selectFrom('roles')
          .select('role_id')
          .where('role_name', '=', 'admin')
          .executeTakeFirst();
        if (adminRole) {
          await db
            .insertInto('user_roles')
            .values({
              user_id: adminUser.user_id,
              role_id: adminRole.role_id,
              assigned_by: adminUser.user_id,
            })
            .onConflict((oc) => oc.columns(['user_id', 'role_id']).doNothing())
            .execute();
        }

        const studentPassword = await bcrypt.hash('StudentTHM#2026', 10);
        const studentUser = await db
          .insertInto('users')
          .values({
            email: 'student@haramaya.edu.et',
            password_hash: studentPassword,
            display_name: 'Tourism & Hotel Management Student',
            account_status: 'active',
            verification_status: 'verified',
          })
          .onConflict((oc) => oc.column('email').doUpdateSet({
            password_hash: studentPassword,
            display_name: 'Tourism & Hotel Management Student',
            account_status: 'active',
            verification_status: 'verified',
            updated_at: new Date(),
          }))
          .returningAll()
          .executeTakeFirst();

        const studentRole = await db
          .selectFrom('roles')
          .select('role_id')
          .where('role_name', '=', 'student')
          .executeTakeFirst();
        const verifiedStudentRole = await db
          .selectFrom('roles')
          .select('role_id')
          .where('role_name', '=', 'verified_student')
          .executeTakeFirst();
        if (studentUser) {
          for (const role of [studentRole, verifiedStudentRole]) {
            if (!role) continue;
            await db
              .insertInto('user_roles')
              .values({
                user_id: studentUser.user_id,
                role_id: role.role_id,
                assigned_by: adminUser.user_id,
              })
              .onConflict((oc) => oc.columns(['user_id', 'role_id']).doNothing())
              .execute();
          }
        }
      }
    }

    if (adminUser) {
      const languageHubDefaults = [
        {
          resource_id: 'b6f12796-8e02-4ca7-9a13-8a482ac10001',
          category: 'website',
          language: 'multi',
          title: 'Assimil',
          notes: 'Official Assimil language-learning website.',
          resource_url: 'https://www.assimil.com/en/',
          is_sample: false,
          is_verified: true,
          is_active: true,
        },
        {
          resource_id: 'b6f12796-8e02-4ca7-9a13-8a482ac10002',
          category: 'website',
          language: 'multi',
          title: 'Duolingo',
          notes: 'Official Duolingo language-learning website.',
          resource_url: 'https://www.duolingo.com/',
          is_sample: false,
          is_verified: true,
          is_active: true,
        },
        {
          resource_id: 'b6f12796-8e02-4ca7-9a13-8a482ac10003',
          category: 'book',
          language: 'en',
          title: 'Starter Book Resource',
          notes: 'Sample/admin-managed placeholder. An administrator can add a verified book file or resource link.',
          resource_url: null,
          is_sample: true,
          is_verified: false,
          is_active: true,
        },
        {
          resource_id: 'b6f12796-8e02-4ca7-9a13-8a482ac10004',
          category: 'youtube',
          language: 'multi',
          title: 'Starter YouTube Resource',
          notes: 'Sample/admin-managed placeholder. Add a verified YouTube URL before sharing.',
          resource_url: null,
          is_sample: true,
          is_verified: false,
          is_active: true,
        },
        {
          resource_id: 'b6f12796-8e02-4ca7-9a13-8a482ac10005',
          category: 'telegram',
          language: 'multi',
          title: 'Starter Telegram Resource',
          notes: 'Sample/admin-managed placeholder. Add a verified Telegram URL before sharing.',
          resource_url: null,
          is_sample: true,
          is_verified: false,
          is_active: true,
        },
      ] as const;

      for (const resource of languageHubDefaults) {
        await db
          .insertInto('language_hub_resources')
          .values({ ...resource, created_by: adminUser.user_id })
          .onConflict(conflict => conflict.column('resource_id').doNothing())
          .execute();
      }
    }

    // Create sample welcome content
    if (adminUser) {
      await db
        .insertInto('content_items')
        .values({
          content_type: 'welcome',
          title: 'Welcome to Tourism & Hotel Management',
          body: 'Welcome to your digital home! This platform connects students, shares resources, and builds our community.',
          language: 'en',
          author_id: adminUser.user_id,
          status: 'published',
          category: 'orientation',
          access_level: 'public',
          published_at: new Date(),
        })
        .onConflict((oc) => oc.doNothing())
        .execute();

      await db
        .insertInto('content_items')
        .values({
          content_type: 'welcome',
          title: 'Campus Survival Tips',
          body: 'Here are essential tips for navigating campus life, from finding the library to managing your schedule.',
          language: 'en',
          author_id: adminUser.user_id,
          status: 'published',
          category: 'survival_tips',
          access_level: 'registered',
          published_at: new Date(),
        })
        .onConflict((oc) => oc.doNothing())
        .execute();
    }

    logger.info('✅ Database seeded successfully');
    
    // Seed department configuration
    const deptConfig = [
      { config_key: 'dept_founding_year', config_value: '2015', description: 'Year the department was established' },
      { config_key: 'dept_name', config_value: 'Department of Tourism and Hotel Management', description: 'Full department name' },
      { config_key: 'dept_typical_intake', config_value: '120', description: 'Typical annual student intake' },
      { config_key: 'dept_total_students', config_value: '450', description: 'Current total student enrollment' },
      { config_key: 'dept_vision', config_value: 'To be a leading center of excellence in tourism and hotel management education in Ethiopia', description: 'Department vision statement' },
    ];
    
    for (const config of deptConfig) {
      await db
        .insertInto('department_config')
        .values(config)
        .onConflict((oc) => oc.column('config_key').doUpdateSet({
          config_value: config.config_value,
          updated_at: new Date(),
        }))
        .execute();
    }
    
    // Seed internship opportunities
    if (adminUser) {
      const defaultInternshipPlacements = [
        { id: 'a72e68f1-2e28-4a14-8d75-9f1344ea0001', name: 'Skylight Hotel (Ethiopian Airlines Group)', location: 'Bole, Addis Ababa', sector: '5-Star Hotel Operations · F&B · Front Office · Housekeeping', description: 'Explore guest services and hotel operations at a major Addis Ababa hospitality property.' },
        { id: 'a72e68f1-2e28-4a14-8d75-9f1344ea0002', name: 'Sheraton Addis, a Luxury Collection Hotel', location: 'Taitu Street, Addis Ababa', sector: 'Luxury Hospitality · Event/MICE · Guest Relations', description: 'Gain exposure to luxury guest experience, events, and hotel service operations.' },
        { id: 'a72e68f1-2e28-4a14-8d75-9f1344ea0003', name: 'Hyatt Regency Addis Ababa', location: 'Meskel Square, Addis Ababa', sector: 'International Hotel Management · Revenue & Sales · F&B', description: 'Learn about international hotel management and commercial hospitality operations.' },
        { id: 'a72e68f1-2e28-4a14-8d75-9f1344ea0004', name: 'Kuriftu Resort & Spa', location: 'Bishoftu (Debre Zeit), Oromia', sector: 'Resort Operations · Spa/Wellness · Eco-Hospitality', description: 'Experience resort operations and the relationship between wellness, hospitality, and place.' },
        { id: 'a72e68f1-2e28-4a14-8d75-9f1344ea0005', name: 'Ras Hotel / Wonderland Hotel', location: 'Dire Dawa, Ethiopia', sector: 'Regional Hotel Operations · Front Desk · Guest Services', description: 'Build practical experience in regional hotel operations and guest services.' },
        { id: 'a72e68f1-2e28-4a14-8d75-9f1344ea0006', name: 'Harar Jugol Heritage & Tourism Bureau', location: 'Harar, Harari Region', sector: 'UNESCO Heritage Guiding · Cultural Tourism · Destination Planning', description: 'Explore heritage interpretation, cultural tourism, and destination planning in Harar.' },
        { id: 'a72e68f1-2e28-4a14-8d75-9f1344ea0007', name: 'Awash National Park & Lodge', location: 'Awash, Afar/Oromia', sector: 'Ecotourism · Wildlife Guiding · Sustainable Park Management', description: 'Connect tourism practice with wildlife guiding and sustainable protected-area management.' },
        { id: 'a72e68f1-2e28-4a14-8d75-9f1344ea0008', name: 'Ethiopian Airlines Ground Services & VIP Lounge', location: 'Bole International Airport, Addis Ababa', sector: 'Aviation Hospitality · Ticketing/GDS · VIP Lounge Management', description: 'Discover the role of hospitality and guest care in airline ground services and lounge operations.' },
      ] as const;

      for (const placement of defaultInternshipPlacements) {
        await db
          .insertInto('internship_opportunities')
          .values({
            opportunity_id: placement.id,
            title: placement.name,
            host_organization: placement.name,
            location: placement.location,
            sector: placement.sector,
            description: placement.description,
            eligibility: 'Tourism & Hotel Management students in Year 3 or 4; department placement approval required.',
            verification_status: 'verified',
            verified_by: adminUser.user_id,
            verified_at: new Date(),
            status: 'published',
            created_by: adminUser.user_id,
          })
          .onConflict((conflict) => conflict.column('opportunity_id').doNothing())
          .execute();
      }

      await db
        .updateTable('internship_opportunities')
        .set({ status: 'archived', updated_at: new Date() })
        .where('host_organization', 'in', [
          'Haramaya Skylight Hotel',
          'Lake Haramaya Eco-Resort',
          'Ethiopian Airlines Hotel',
          'Eastern Ethiopia Tours',
        ])
        .execute();

      const internships = [
        {
          title: 'Front Desk Receptionist Internship',
          host_organization: 'Haramaya Skylight Hotel',
          location: 'Haramaya, Ethiopia',
          sector: 'Accommodation',
          description: 'Gain hands-on experience in hotel front desk operations, guest relations, and reservation management.',
          requirements: 'Year 3 or 4 students, completed Front Office Management course, good communication skills in English',
          responsibilities: 'Guest check-in/check-out, reservations, phone handling, guest inquiries, maintaining front desk log',
          duration: '3 months',
          stipend: 'Accommodation + meals provided',
          eligibility: 'Year 3-4 students with GPA 2.75+',
          deadline: new Date('2027-02-15'),
          contact_info: 'Mr. Tesfaye Bekele, HR Manager, tesfaye@skylight.et, +251-911-234567',
          application_guidance: 'Submit CV, cover letter, and academic transcript. Indicate availability dates.',
          verification_status: 'verified',
          verified_by: adminUser.user_id,
          verified_at: new Date(),
          status: 'archived',
          created_by: adminUser.user_id,
        },
        {
          title: 'Restaurant Service Trainee',
          host_organization: 'Lake Haramaya Eco-Resort',
          location: 'Lake Haramaya, Ethiopia',
          sector: 'Food & Beverage',
          description: 'Learn professional table service, menu knowledge, customer relations, and restaurant operations in a scenic eco-tourism setting.',
          requirements: 'Year 2+ students, completed Food & Beverage Service course, passion for customer service',
          responsibilities: 'Table setup, order taking, food service, maintaining service standards, customer feedback handling',
          duration: '4 months',
          stipend: 'ETB 1,500/month + accommodation',
          eligibility: 'Year 2-4 students',
          deadline: new Date('2027-01-31'),
          contact_info: 'Ms. Frehiwot Alemayehu, Operations Manager, frehiwot@lakeresort.et, +251-912-345678',
          application_guidance: 'Email CV and brief statement explaining your interest in eco-tourism hospitality.',
          verification_status: 'verified',
          verified_by: adminUser.user_id,
          verified_at: new Date(),
          status: 'archived',
          created_by: adminUser.user_id,
        },
        {
          title: 'Housekeeping Department Assistant',
          host_organization: 'Ethiopian Airlines Hotel',
          location: 'Dire Dawa, Ethiopia',
          sector: 'Accommodation',
          description: 'Professional training in housekeeping operations, linen management, room inspection, and hotel hygiene standards.',
          requirements: 'Year 3 students, completed Accommodation Operations course, attention to detail',
          responsibilities: 'Room cleaning, linen inventory, inspection protocols, coordinating with maintenance, guest special requests',
          duration: '3 months',
          stipend: 'ETB 2,000/month',
          eligibility: 'Year 3 students only',
          deadline: new Date('2027-03-01'),
          contact_info: 'Mr. Daniel Worku, Housekeeping Manager, daniel@ethiopianairlines.com, +251-913-456789',
          application_guidance: 'Apply through department office. Interview required.',
          verification_status: 'verified',
          verified_by: adminUser.user_id,
          verified_at: new Date(),
          status: 'archived',
          created_by: adminUser.user_id,
        },
        {
          title: 'Tour Guide Assistant',
          host_organization: 'Eastern Ethiopia Tours',
          location: 'Harar & Dire Dawa, Ethiopia',
          sector: 'Tourism',
          description: 'Accompany professional tour guides, learn tour planning, cultural heritage presentation, and customer engagement in historic cities.',
          requirements: 'Year 2+ students, knowledge of Ethiopian history, fluent in English and Amharic',
          responsibilities: 'Assisting tour guides, heritage site explanations, tourist safety, itinerary coordination, feedback collection',
          duration: '6 months (flexible)',
          stipend: 'Commission-based + tips',
          eligibility: 'All years, language proficiency required',
          deadline: new Date('2027-02-28'),
          contact_info: 'Mr. Ahmed Hassan, Lead Guide, ahmed@easterntours.et, +251-914-567890',
          application_guidance: 'Submit CV with language certifications. Video introduction (2 min) preferred.',
          verification_status: 'verified',
          verified_by: adminUser.user_id,
          verified_at: new Date(),
          status: 'archived',
          created_by: adminUser.user_id,
        },
      ] as const;
      
      for (const internship of internships) {
        if (internship.status === 'archived') continue;
        await db.insertInto('internship_opportunities').values(internship).execute();
      }
      
      // Seed calendar events from 2026/27 (2019 E.C.) Academic Calendar
      const calendarEvents = [
        // Semester I
        { title: 'Online Registration & Dorm/Cafeteria Open', description: 'Online registration begins. Dormitory and cafeteria services open.', event_type: 'Registration', start_date: new Date('2026-10-01'), end_date: new Date('2026-10-04'), target_year: 'All', cohort_filter: 'all', department_notes: 'All students must register online during this period.', created_by: adminUser.user_id },
        { title: 'Face-to-Face Registration: 2018 E.C. & Year 3+', description: 'In-person registration for 2018 E.C. cohort and Year 3+ students.', event_type: 'Registration', start_date: new Date('2026-10-05'), end_date: null, target_year: 'Year 3+', cohort_filter: 'year_3_plus', department_notes: null, created_by: adminUser.user_id },
        { title: '1st-Year Placement', description: 'First year student placement and orientation.', event_type: 'Department Event', start_date: new Date('2026-10-05'), end_date: new Date('2026-10-09'), target_year: 'Year 1', cohort_filter: 'all', department_notes: null, created_by: adminUser.user_id },
        { title: 'Classes Begin: 2018 E.C. & Year 3+', description: 'First day of classes for 2018 E.C. cohort and Year 3+ students.', event_type: 'Classes', start_date: new Date('2026-10-06'), end_date: null, target_year: 'Year 3+', cohort_filter: 'year_3_plus', department_notes: 'Attendance mandatory from day one.', created_by: adminUser.user_id },
        { title: 'Late Registration with Penalty', description: 'Last day for late registration (penalty fees apply).', event_type: 'Registration', start_date: new Date('2026-10-09'), end_date: null, target_year: 'All', cohort_filter: 'all', department_notes: 'ETB 50 penalty fee applies.', created_by: adminUser.user_id },
        { title: 'Re-marking Deadline', description: 'Final deadline for grade re-marking requests.', event_type: 'Department Event', start_date: new Date('2026-10-10'), end_date: new Date('2026-10-11'), target_year: 'All', cohort_filter: 'all', department_notes: null, created_by: adminUser.user_id },
        { title: 'Online Registration: 2019 E.C. Year 2', description: 'Online registration opens for 2019 E.C. Year 2 cohort.', event_type: 'Registration', start_date: new Date('2026-10-12'), end_date: null, target_year: 'Year 2', cohort_filter: 'year_2_2019ec', department_notes: null, created_by: adminUser.user_id },
        { title: 'Classes & Late Registration: 2019 E.C. Year 2', description: 'Classes begin and late registration closes for 2019 E.C. Year 2 students.', event_type: 'Classes', start_date: new Date('2026-10-19'), end_date: new Date('2026-10-20'), target_year: 'Year 2', cohort_filter: 'year_2_2019ec', department_notes: null, created_by: adminUser.user_id },
        { title: 'Add/Drop: 2018 E.C. & Year 3+', description: 'Add/drop period for 2018 E.C. and Year 3+ students.', event_type: 'Registration', start_date: new Date('2026-10-23'), end_date: null, target_year: 'Year 3+', cohort_filter: 'year_3_plus', department_notes: null, created_by: adminUser.user_id },
        { title: 'HEMIS Report & Add/Drop: 2019 E.C. Year 2', description: 'HEMIS enrollment report due. Add/drop closes for 2019 E.C. Year 2.', event_type: 'Department Event', start_date: new Date('2026-10-26'), end_date: new Date('2026-10-30'), target_year: 'All', cohort_filter: 'all', department_notes: 'President/VPAA report also due Oct 30.', created_by: adminUser.user_id },
        { title: 'Mid-Semester Exams: 2018 E.C. & Year 3+', description: 'Mid-term examinations for 2018 E.C. and Year 3+ students.', event_type: 'Mid-Exam', start_date: new Date('2026-11-23'), end_date: new Date('2026-11-27'), target_year: 'Year 3+', cohort_filter: 'year_3_plus', department_notes: 'Exam schedule posted 2 weeks prior.', created_by: adminUser.user_id },
        { title: 'Mid-Semester Exams: 2019 E.C. Year 2', description: 'Mid-term examinations for 2019 E.C. Year 2 students.', event_type: 'Mid-Exam', start_date: new Date('2026-11-30'), end_date: new Date('2026-12-04'), target_year: 'Year 2', cohort_filter: 'year_2_2019ec', department_notes: null, created_by: adminUser.user_id },
        { title: 'Mid Exam Result Deadlines', description: 'Faculty must submit mid-exam results.', event_type: 'Department Event', start_date: new Date('2026-12-06'), end_date: new Date('2026-12-13'), target_year: 'All', cohort_filter: 'all', department_notes: 'Two-phase deadline: Dec 6 & Dec 13.', created_by: adminUser.user_id },
        { title: 'Course Evaluations & End of Classes', description: 'Student course evaluations and last day of instruction.', event_type: 'Classes', start_date: new Date('2027-01-04'), end_date: new Date('2027-01-08'), target_year: 'All', cohort_filter: 'all', department_notes: 'Evaluation participation mandatory.', created_by: adminUser.user_id },
        { title: 'Final Exams: 2018 E.C. & Year 3+', description: 'End-of-semester final examinations.', event_type: 'Final Exam', start_date: new Date('2027-01-11'), end_date: new Date('2027-01-26'), target_year: 'Year 3+', cohort_filter: 'year_3_plus', department_notes: 'Readmission window opens Jan 15.', created_by: adminUser.user_id },
        { title: 'Final Exams: 2019 E.C. Year 2', description: 'End-of-semester final examinations for Year 2 students.', event_type: 'Final Exam', start_date: new Date('2027-01-18'), end_date: new Date('2027-02-02'), target_year: 'Year 2', cohort_filter: 'year_2_2019ec', department_notes: null, created_by: adminUser.user_id },
        { title: 'NGAT & Semester Break', description: 'National General Aptitude Test and inter-semester break.', event_type: 'Holiday', start_date: new Date('2027-01-22'), end_date: new Date('2027-02-05'), target_year: 'All', cohort_filter: 'all', department_notes: 'Campus facilities open with reduced hours.', created_by: adminUser.user_id },
        { title: 'Mock Exit Exam I', description: 'First round of mock national exit examination.', event_type: 'Department Event', start_date: new Date('2027-02-01'), end_date: new Date('2027-02-04'), target_year: 'Year 4', cohort_filter: 'graduating', department_notes: null, created_by: adminUser.user_id },
        { title: 'CHMS Graduation Ceremony', description: 'College of Health and Medical Sciences graduation.', event_type: 'Department Event', start_date: new Date('2027-02-06'), end_date: null, target_year: 'Year 4', cohort_filter: 'graduating', department_notes: null, created_by: adminUser.user_id },
        
        // Semester II
        { title: 'Graduating Job Fairs', description: 'Career fairs and recruitment events for graduating students.', event_type: 'Department Event', start_date: new Date('2027-02-05'), end_date: new Date('2027-02-08'), target_year: 'Year 4', cohort_filter: 'graduating', department_notes: 'Bring printed CVs and dress professionally.', created_by: adminUser.user_id },
        { title: 'Registration & Classes: 2018 E.C. & Year 3+', description: 'Semester II registration and first day of classes.', event_type: 'Registration', start_date: new Date('2027-02-06'), end_date: new Date('2027-02-09'), target_year: 'Year 3+', cohort_filter: 'year_3_plus', department_notes: null, created_by: adminUser.user_id },
        { title: 'Registration & Classes: 2019 E.C. Year 2', description: 'Semester II registration and classes begin for Year 2.', event_type: 'Registration', start_date: new Date('2027-02-13'), end_date: new Date('2027-02-16'), target_year: 'Year 2', cohort_filter: 'year_2_2019ec', department_notes: null, created_by: adminUser.user_id },
        { title: 'Add/Drop Windows', description: 'Course add/drop periods for all cohorts.', event_type: 'Registration', start_date: new Date('2027-02-22'), end_date: new Date('2027-03-01'), target_year: 'All', cohort_filter: 'all', department_notes: 'Three distinct windows: Feb 22-23 & Mar 1.', created_by: adminUser.user_id },
        { title: 'Mid-Semester Exam Windows', description: 'Mid-term examinations across two windows.', event_type: 'Mid-Exam', start_date: new Date('2027-03-29'), end_date: new Date('2027-04-09'), target_year: 'All', cohort_filter: 'all', department_notes: 'Two windows: Mar 29-Apr 02 & Apr 05-09.', created_by: adminUser.user_id },
        { title: 'Evaluations, Research Week & Finals: 2018 E.C. & Year 3+', description: 'Course evaluations, research presentations, and final exams.', event_type: 'Final Exam', start_date: new Date('2027-05-10'), end_date: new Date('2027-05-28'), target_year: 'Year 3+', cohort_filter: 'year_3_plus', department_notes: 'Research week showcases student projects.', created_by: adminUser.user_id },
        { title: 'Finals & Mock Exit Exam II: 2019 E.C. Year 2', description: 'Final exams for Year 2 and second mock exit exam.', event_type: 'Final Exam', start_date: new Date('2027-05-17'), end_date: new Date('2027-06-04'), target_year: 'Year 2', cohort_filter: 'year_2_2019ec', department_notes: 'Mock II: May 31-Jun 04.', created_by: adminUser.user_id },
        { title: 'Dormitory Closures', description: 'Residence halls close for summer break.', event_type: 'Holiday', start_date: new Date('2027-06-01'), end_date: new Date('2027-06-08'), target_year: 'All', cohort_filter: 'all', department_notes: 'Two-phase closure: Jun 1 & Jun 8. Final closure Jun 29.', created_by: adminUser.user_id },
        { title: 'National Exit Examination', description: 'Official national exit exam for graduating students.', event_type: 'Final Exam', start_date: new Date('2027-06-10'), end_date: new Date('2027-06-20'), target_year: 'Year 4', cohort_filter: 'graduating', department_notes: 'Mandatory for degree completion.', created_by: adminUser.user_id },
        { title: 'Job Expo, Senate Approval & Graduation', description: 'Final job expo, senate degree approval, and commencement ceremony.', event_type: 'Department Event', start_date: new Date('2027-06-21'), end_date: new Date('2027-06-26'), target_year: 'Year 4', cohort_filter: 'graduating', department_notes: 'Dorms close permanently Jun 29.', created_by: adminUser.user_id },
      ] as const;
      
      for (const event of calendarEvents) {
        await db.insertInto('calendar_events').values(event).execute();
      }
      
      // Seed curriculum courses
      const courses = [
        // Year II, Sem-I (18 Cr.Hr / 30 ECTS, Venue X-9, CSSH / School of History & Heritage Management)
        { year: 2, semester: 1, course_code: 'ToHM2011', course_title: 'Introduction to Travel and Tourism', credit_hours: 3, ects: 5, instructor: 'Eyob Tilahun', venue: 'X-9', pending_upload: false },
        { year: 2, semester: 1, course_code: 'ToHM2012', course_title: 'Introduction to Hotel Operations', credit_hours: 3, ects: 5, instructor: 'Eyob Tilahun', venue: 'X-9', pending_upload: false },
        { year: 2, semester: 1, course_code: 'ToHM2051', course_title: 'Introduction to Food and Nutrition', credit_hours: 3, ects: 5, instructor: 'Yohana Tesfaye', venue: 'X-9', pending_upload: false },
        { year: 2, semester: 1, course_code: 'MGMT2091', course_title: 'Introduction to Management', credit_hours: 3, ects: 5, instructor: 'Remedán Yusuf', venue: 'X-9', pending_upload: false },
        { year: 2, semester: 1, course_code: 'CoSc2101', course_title: 'Introduction to Computer Application', credit_hours: 3, ects: 5, instructor: 'Gutema Bunturi', venue: 'X-9', pending_upload: false },
        { year: 2, semester: 1, course_code: 'ToHM2031', course_title: 'Foreign Language-I (French-I)', credit_hours: 3, ects: 5, instructor: 'Emran Fethi', venue: 'X-9', pending_upload: false },
        
        // Year III, Sem-I (19 Cr.Hr / 29 ECTS, Venues X-8 & 101)
        { year: 3, semester: 1, course_code: 'MGMT3092', course_title: 'Human Resource Management', credit_hours: 3, ects: 5, instructor: 'Yechal Zewdu', venue: 'X-8', pending_upload: false },
        { year: 3, semester: 1, course_code: 'ToHM3063', course_title: 'Front Office Management II', credit_hours: 3, ects: 5, instructor: 'Tirunesh Getnet', venue: 'X-8', pending_upload: false },
        { year: 3, semester: 1, course_code: 'Stat3111', course_title: 'Business Statistics', credit_hours: 3, ects: 5, instructor: 'Dugo Gadissa', venue: 'X-8', pending_upload: false },
        { year: 3, semester: 1, course_code: 'ToHM3014', course_title: 'Natural Tourism Resources of Ethiopia', credit_hours: 2, ects: 3, instructor: 'Sara Belay', venue: '101', pending_upload: false },
        { year: 3, semester: 1, course_code: 'ToHM3064', course_title: 'Housekeeping Management II', credit_hours: 3, ects: 5, instructor: 'Lemlem Girma', venue: 'X-8', pending_upload: false },
        { year: 3, semester: 1, course_code: 'ToHM3034', course_title: 'Marketing for Tourism and Hospitality', credit_hours: 3, ects: 5, instructor: 'Dr. Abdibeshir Said', venue: '101', pending_upload: false },
        { year: 3, semester: 1, course_code: 'ToHM3035', course_title: 'Customer Care', credit_hours: 2, ects: 3, instructor: 'Gemechu Olika', venue: '101', pending_upload: false },
        
        // Pending slots
        { year: 2, semester: 2, course_code: 'PENDING', course_title: 'Year II Sem-II courses pending upload', credit_hours: 0, ects: 0, instructor: null, venue: null, pending_upload: true },
        { year: 3, semester: 2, course_code: 'PENDING', course_title: 'Year III Sem-II courses pending upload', credit_hours: 0, ects: 0, instructor: null, venue: null, pending_upload: true },
        { year: 4, semester: 1, course_code: 'PENDING', course_title: 'Year IV Sem-I courses pending upload', credit_hours: 0, ects: 0, instructor: null, venue: null, pending_upload: true },
        { year: 4, semester: 2, course_code: 'PENDING', course_title: 'Year IV Sem-II courses pending upload', credit_hours: 0, ects: 0, instructor: null, venue: null, pending_upload: true },
      ];
      
      for (const course of courses) {
        await db.insertInto('curriculum_courses').values(course).execute();
      }
      
      logger.info('✅ Internships, calendar, and curriculum seeded');
    }
  } catch (error) {
    logger.error('❌ Seeding failed:', error);
    throw error;
  }
}

seed()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
