const bcrypt = require('bcryptjs');
const pool = require('./db');

async function initDatabase() {
  try {
    console.log('Creating CampusConnect tables...');

    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(150) UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role VARCHAR(20) NOT NULL CHECK (role IN ('student', 'faculty', 'admin')),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS courses (
        id SERIAL PRIMARY KEY,
        code VARCHAR(20) UNIQUE NOT NULL,
        title VARCHAR(150) NOT NULL,
        department VARCHAR(100) NOT NULL,
        credits INT DEFAULT 4,
        faculty_id INT REFERENCES users(id) ON DELETE SET NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS enrollments (
        id SERIAL PRIMARY KEY,
        student_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        course_id INT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
        enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE (student_id, course_id)
      );

      CREATE TABLE IF NOT EXISTS attendance (
        id SERIAL PRIMARY KEY,
        student_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        course_id INT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
        date DATE NOT NULL DEFAULT CURRENT_DATE,
        status VARCHAR(10) NOT NULL CHECK (status IN ('present', 'absent')),
        UNIQUE (student_id, course_id, date)
      );

      CREATE TABLE IF NOT EXISTS announcements (
        id SERIAL PRIMARY KEY,
        title VARCHAR(200) NOT NULL,
        content TEXT NOT NULL,
        category VARCHAR(50) DEFAULT 'General',
        author_id INT REFERENCES users(id) ON DELETE SET NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log('Seeding starter accounts and academic data...');
    const defaultPassword = await bcrypt.hash('pass1234', 10);

    await pool.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES
         ('Nisha Kumari', 'nisha@campus.edu', $1, 'student'),
         ('Dr. Rajesh Verma', 'verma@campus.edu', $1, 'faculty'),
         ('System Admin', 'admin@campus.edu', $1, 'admin')
       ON CONFLICT (email) DO NOTHING;`,
      [defaultPassword]
    );

    const facultyRes = await pool.query(
      `SELECT id FROM users WHERE email = 'verma@campus.edu'`
    );
    const facultyId = facultyRes.rows[0]?.id;

    await pool.query(
      `INSERT INTO courses (code, title, department, credits, faculty_id)
       VALUES
         ('CS301', 'Database Management Systems', 'Computer Science', 4, $1),
         ('CS302', 'Operating Systems', 'Computer Science', 4, $1),
         ('MA305', 'Optimization Techniques', 'Mathematics & Computing', 3, $1)
       ON CONFLICT (code) DO NOTHING;`,
      [facultyId]
    );

    const studentRes = await pool.query(
      `SELECT id FROM users WHERE email = 'nisha@campus.edu'`
    );
    const studentId = studentRes.rows[0]?.id;
    const coursesRes = await pool.query(`SELECT id, code FROM courses`);

    for (const course of coursesRes.rows) {
      await pool.query(
        `INSERT INTO enrollments (student_id, course_id)
         VALUES ($1, $2)
         ON CONFLICT (student_id, course_id) DO NOTHING;`,
        [studentId, course.id]
      );
    }

    // Seed sample attendance logs across recent dates
    const sampleLogs = [
      { code: 'CS301', daysAgo: 4, status: 'present' },
      { code: 'CS301', daysAgo: 3, status: 'present' },
      { code: 'CS301', daysAgo: 2, status: 'present' },
      { code: 'CS301', daysAgo: 1, status: 'absent' },
      { code: 'CS302', daysAgo: 3, status: 'present' },
      { code: 'CS302', daysAgo: 2, status: 'present' },
      { code: 'CS302', daysAgo: 1, status: 'present' },
      { code: 'MA305', daysAgo: 2, status: 'present' },
      { code: 'MA305', daysAgo: 1, status: 'absent' },
    ];

    for (const log of sampleLogs) {
      const course = coursesRes.rows.find((c) => c.code === log.code);
      if (course) {
        await pool.query(
          `INSERT INTO attendance (student_id, course_id, date, status)
           VALUES ($1, $2, CURRENT_DATE - $3::INT, $4)
           ON CONFLICT (student_id, course_id, date) DO NOTHING;`,
          [studentId, course.id, log.daysAgo, log.status]
        );
      }
    }

    const existingNotices = await pool.query(`SELECT COUNT(*) FROM announcements`);
    if (Number(existingNotices.rows[0].count) === 0) {
      await pool.query(
        `INSERT INTO announcements (title, content, category, author_id)
         VALUES
           ('Mid-Semester Examination Schedule', 'Mid-semester exams begin next Monday. Seating arrangements are posted on the academic portal.', 'Academics', $1),
           ('DBMS Lab Assignment Submission', 'Submit your ER diagram and SQL normalization report by Friday 5:00 PM.', 'Coursework', $1);`,
        [facultyId]
      );
    }

    console.log('Database initialized and seeded successfully!');
  } catch (err) {
    console.error('Error initializing database:', err);
  } finally {
    await pool.end();
  }
}

initDatabase();