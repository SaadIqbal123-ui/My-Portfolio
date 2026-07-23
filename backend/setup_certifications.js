const { initPool, query } = require('./db');

async function setup() {
  await initPool();
  
  await query(`
    CREATE TABLE IF NOT EXISTS certifications (
      id SERIAL PRIMARY KEY,
      title VARCHAR(200) NOT NULL,
      issuer VARCHAR(200) NOT NULL,
      description TEXT,
      image_url TEXT,
      credential_url TEXT,
      issue_date VARCHAR(100),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  console.log('✅ Table "certifications" created or already exists.');

  const checkCount = await query('SELECT COUNT(*) FROM certifications');
  if (parseInt(checkCount.rows[0].count, 10) === 0) {
    await query(`
      INSERT INTO certifications (title, issuer, description, image_url) VALUES
      (
        'Full Stack Development Intern',
        'Tech Luminary Labs',
        'Developed scalable MERN applications, optimized database queries, and contributed to front-end component libraries.',
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDl9vGGTlbYm44fPF6R1WONhN05G6e3orVo02z--sLYLZAHNyRJ69715SHFj50fHpJiE9WIPTnS8y6RQb74QxXWoGA8j7hYce68vSyl6Mcok6zWM6AO0uHP5TI_H3kwBf-ggU_gfrZSFvfm1OXOsZfGeRMZdERPfMeIgYqnqfiddc_aNISvqN9yqUQDeeX8U9pbFzjFDLYc2HLi9rdskZszAWpklzl5ddC0w1nGElMEzo36BXRH0BqJJ-iE19-LP1WtvGLOkXk1y2IF'
      ),
      (
        'AWS Certified Solutions Architect',
        'Amazon Web Services',
        'Demonstrated expertise in designing distributed systems on AWS, focusing on scalability, security, and cost-optimization.',
        'https://lh3.googleusercontent.com/aida-public/AB6AXuADmCUAzSDjeyYcZjTj_8HdgsuERkItJM8C9d26GYkmu3YNqtecmkY3-VqEuPD939VHzpiDjFcW1gW4ozhG50ZSBdQg9IOoQSzIHL4dP1opSMNOogggS4SWfBpo6sLQ7Myc9B5xQ2BUDxVN0tz7i7JQCSTDsjv232ienQxNWYIsNUnIOAaYmfLUgSET2eG9haN9xEj5qsTee47N_XwDPXgkHTPPXfwcBgcm86NIX5UzFDkdvfarM2ve_MyWuQyZ58CJ_QCJog7Il_qz'
      ),
      (
        'Google UX Design Professional',
        'Coursera / Google',
        'Mastered the user-centered design process, including user research, wireframing, prototyping, and usability testing.',
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDA4hmTDFbbrSiOTMqDg3kk5eRrOB6n1mV8Yrcj6eRSh0uwJJ-on-KiDEM4WbdEGvCJJ9C3zj_yM1VpAzlBP1K8t3S-uQpceshpQ9T5uFN442qmYTD2iALF4Gvw0utbudJjeyfs_oDGYHp_vB2F0Q_s38R_ShjeqrZc6YbgFm9C0xzheo4FFX23hRIw-e-YGJ1SH9cJsOfYy4emATx8If8PzpDLHlywZXVmiUswTbAiLSzyXJynKXv3BbwhoIMnzQuJr3cETBiEFmJ8'
      );
    `);
    console.log('✅ Seeded default certifications.');
  }

  const res = await query('SELECT * FROM certifications');
  console.log('Certifications in DB:', res.rows);
  process.exit(0);
}

setup().catch(console.error);
