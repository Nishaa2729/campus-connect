const express = require('express');
const pool = require('../db');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/student/dashboard
router.get('/dashboard', verifyToken, requireRole('student'), async (req, res) => {
  const studentId = req.user.id;

  try {
    // 1. Enrolled courses + faculty details + per-course attendance counts
    const coursesResult = await pool.query(
      `SELECT
         c.id,
         c.code,
         c.title,
         c.department,
         c.credits,
         u.name AS faculty_name,
         COUNT(a.id) AS total_classes,
         COALESCE(SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END), 0) AS attended_classes
       FROM enrollments e
       JOIN courses c ON e.course_id = c.id
       LEFT JOIN users u ON c.faculty_id = u.id
       LEFT JOIN attendance a ON a.course_id = c.id AND a.student_id = e.student_id
       WHERE e.student_id = $1
       GROUP BY c.id, c.code, c.title, c.department, c.credits, u.name
       ORDER BY c.code ASC;`,
      [studentId]
    );

    const courses = coursesResult.rows.map((row) => {
      const total = Number(row.total_classes);
      const attended = Number(row.attended_classes);
      const percentage = total > 0 ? Math.round((attended / total) * 100) : 100;
      return {
        id: row.id,
        code: row.code,
        title: row.title,
        department: row.department,
        credits: row.credits,
        facultyName: row.faculty_name || 'TBA',
        totalClasses: total,
        attendedClasses: attended,
        attendancePercentage: percentage,
      };
    });

    // 2. Recent attendance log
    const attendanceResult = await pool.query(
      `SELECT
         a.id,
         c.code AS course_code,
         c.title AS course_title,
         TO_CHAR(a.date, 'DD Mon YYYY') AS date,
         a.status
       FROM attendance a
       JOIN courses c ON a.course_id = c.id
       WHERE a.student_id = $1
       ORDER BY a.date DESC, a.id DESC
       LIMIT 10;`,
      [studentId]
    );

    // 3. Campus announcements
    const announcementsResult = await pool.query(
      `SELECT
         an.id,
         an.title,
         an.content,
         an.category,
         u.name AS author_name,
         TO_CHAR(an.created_at, 'DD Mon YYYY') AS created_at
       FROM announcements an
       LEFT JOIN users u ON an.author_id = u.id
       ORDER BY an.created_at DESC
       LIMIT 10;`
    );

    // 4. Overall summary metrics
    const totalCredits = courses.reduce((sum, c) => sum + c.credits, 0);
    const totalClasses = courses.reduce((sum, c) => sum + c.totalClasses, 0);
    const totalAttended = courses.reduce((sum, c) => sum + c.attendedClasses, 0);
    const overallAttendance =
      totalClasses > 0 ? Math.round((totalAttended / totalClasses) * 100) : 100;

    res.json({
      summary: {
        enrolledCount: courses.length,
        totalCredits,
        overallAttendance,
        announcementsCount: announcementsResult.rows.length,
      },
      courses,
      recentAttendance: attendanceResult.rows,
      announcements: announcementsResult.rows,
    });
  } catch (err) {
    console.error('Error loading student dashboard:', err);
    res.status(500).json({ message: 'Failed to load student dashboard data.' });
  }
});

module.exports = router;