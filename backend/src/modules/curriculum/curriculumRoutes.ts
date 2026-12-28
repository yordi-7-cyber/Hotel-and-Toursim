import { Router } from 'express';
import { db } from '../../database/connection.js';
import { successResponse } from '../../shared/response.js';

const router = Router();

// Get all curriculum courses grouped by year/semester
router.get('/', async (req, res, next) => {
  try {
    const courses = await db
      .selectFrom('curriculum_courses')
      .selectAll()
      .orderBy('year', 'asc')
      .orderBy('semester', 'asc')
      .orderBy('course_code', 'asc')
      .execute();

    // Group by year/semester
    const grouped = courses.reduce((acc, course) => {
      const key = `year${course.year}_sem${course.semester}`;
      if (!acc[key]) {
        acc[key] = {
          year: course.year,
          semester: course.semester,
          courses: [],
          total_credits: 0,
          total_ects: 0,
          pending: false,
        };
      }
      
      acc[key].courses.push(course);
      acc[key].total_credits += course.credit_hours;
      acc[key].total_ects += course.ects;
      
      if (course.pending_upload) {
        acc[key].pending = true;
      }
      
      return acc;
    }, {} as Record<string, any>);

    res.json(successResponse(grouped));
  } catch (error) {
    next(error);
  }
});

export default router;
