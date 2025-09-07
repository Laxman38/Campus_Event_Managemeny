const { executeQuery, getConnection } = require('../src/config/database');
const logger = require('../src/utils/logger');

const seedDatabase = async () => {
  try {
    logger.info('🌱 Starting database seeding...');

    // Sample Colleges Data
    const colleges = [
      {
        college_name: 'MIT Technology Institute',
        location: 'Mumbai, Maharashtra',
        contact_email: 'admin@mittech.edu',
        phone: '+91-22-1234-5678',
        established_year: 1990
      },
      {
        college_name: 'Delhi University of Technology', 
        location: 'New Delhi',
        contact_email: 'events@dutech.ac.in',
        phone: '+91-11-2345-6789',
        established_year: 1985
      },
      {
        college_name: 'Indian Institute of Technology Bangalore',
        location: 'Bangalore, Karnataka', 
        contact_email: 'events@iitb.ac.in',
        phone: '+91-80-3456-7890',
        established_year: 1959
      },
      {
        college_name: 'Anna University',
        location: 'Chennai, Tamil Nadu',
        contact_email: 'admin@annauniv.edu',
        phone: '+91-44-4567-8901',
        established_year: 1978
      },
      {
        college_name: 'Pune Institute of Engineering',
        location: 'Pune, Maharashtra',
        contact_email: 'events@pie.edu.in',
        phone: '+91-20-5678-9012',
        established_year: 1995
      }
    ];

    // Insert colleges
    logger.info('📚 Inserting colleges...');
    for (const college of colleges) {
      await executeQuery(
        'INSERT INTO colleges (college_name, location, contact_email, phone, established_year) VALUES (?, ?, ?, ?, ?)',
        [college.college_name, college.location, college.contact_email, college.phone, college.established_year]
      );
    }
    logger.info(`✅ Inserted ${colleges.length} colleges`);

    // Sample Events Data
    const eventTypes = ['Workshop', 'Hackathon', 'Fest', 'Seminar', 'Tech Talk'];
    const eventNamesByType = {
      Workshop: ['AI/ML Workshop', 'Web Development Bootcamp', 'Data Science Workshop', 'Cybersecurity Workshop', 'Mobile App Development'],
      Hackathon: ['Code Sprint 2025', 'Innovation Challenge', 'AI Hackathon', 'Green Tech Hackathon', 'Fintech Challenge'],
      Fest: ['TechFest 2025', 'Innovation Expo', 'Cultural Tech Meet', 'Startup Showcase', 'Digital Art Festival'],
      Seminar: ['Industry Trends Seminar', 'Career Guidance Session', 'Research Methodology', 'Entrepreneurship Talk', 'Technology Ethics'],
      'Tech Talk': ['Future of AI', 'Blockchain Explained', 'Cloud Computing Trends', 'IoT Revolution', 'Quantum Computing Basics']
    };

    logger.info('🎪 Inserting events...');
    const events = [];
    for (let collegeId = 1; collegeId <= 5; collegeId++) {
      for (const eventType of eventTypes) {
        const eventName = eventNamesByType[eventType][Math.floor(Math.random() * eventNamesByType[eventType].length)];
        const startDate = new Date();
        startDate.setDate(startDate.getDate() + Math.floor(Math.random() * 60) + 1); // 1-60 days from now
        const endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + Math.floor(Math.random() * 3) + 1); // 1-3 days duration

        const event = {
          college_id: collegeId,
          event_name: `${eventName} - ${startDate.getFullYear()}`,
          event_type: eventType,
          description: `Join us for an exciting ${eventType.toLowerCase()} focusing on ${eventName.toLowerCase()}. Learn from industry experts and network with peers.`,
          start_date: startDate.toISOString().split('T')[0],
          end_date: endDate.toISOString().split('T')[0],
          start_time: '09:00:00',
          end_time: '17:00:00',
          venue: `Venue ${Math.floor(Math.random() * 5) + 1}, ${colleges[collegeId - 1].college_name}`,
          max_capacity: Math.floor(Math.random() * 150) + 50, // 50-200 capacity
          registration_deadline: new Date(startDate.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] // 1 week before
        };

        events.push(event);
        await executeQuery(
          'INSERT INTO events (college_id, event_name, event_type, description, start_date, end_date, start_time, end_time, venue, max_capacity, registration_deadline) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [event.college_id, event.event_name, event.event_type, event.description, event.start_date, event.end_date, event.start_time, event.end_time, event.venue, event.max_capacity, event.registration_deadline]
        );
      }
    }
    logger.info(`✅ Inserted ${events.length} events`);

    // Sample Students Data
    const departments = ['Computer Science', 'Electronics', 'Information Technology', 'Mechanical', 'Civil'];
    const studentNames = [
      'Aarav Sharma', 'Vivaan Patel', 'Aditya Kumar', 'Vihaan Singh', 'Arjun Gupta',
      'Sai Reddy', 'Reyansh Jain', 'Ayaan Khan', 'Krishna Yadav', 'Ishaan Agarwal',
      'Ananya Singh', 'Diya Sharma', 'Priya Patel', 'Kavya Reddy', 'Isha Gupta',
      'Nisha Kumar', 'Riya Jain', 'Sneha Yadav', 'Pooja Agarwal', 'Meera Shah'
    ];

    logger.info('👥 Inserting students...');
    let studentCount = 0;
    for (let collegeId = 1; collegeId <= 5; collegeId++) {
      for (let i = 0; i < 100; i++) { // 100 students per college
        const randomName = studentNames[Math.floor(Math.random() * studentNames.length)];
        const rollNumber = `${new Date().getFullYear()}${collegeId}${String(i + 1).padStart(3, '0')}`;
        const email = `student${collegeId}_${i + 1}@${colleges[collegeId - 1].college_name.toLowerCase().replace(/\s+/g, '')}.edu`;
        const department = departments[Math.floor(Math.random() * departments.length)];
        const year = Math.floor(Math.random() * 4) + 1;

        await executeQuery(
          'INSERT INTO students (college_id, student_name, email, roll_number, department, year) VALUES (?, ?, ?, ?, ?, ?)',
          [collegeId, randomName, email, rollNumber, department, year]
        );
        studentCount++;
      }
    }
    logger.info(`✅ Inserted ${studentCount} students`);

    // Sample Registrations, Attendance, and Feedback
    logger.info('📝 Generating registrations, attendance, and feedback...');

    // Get all events and students
    const eventsResult = await executeQuery('SELECT event_id, max_capacity FROM events');
    const studentsResult = await executeQuery('SELECT student_id FROM students');

    const eventsList = eventsResult.data;
    const studentsList = studentsResult.data;

    let registrationCount = 0;
    let attendanceCount = 0;
    let feedbackCount = 0;

    for (const event of eventsList) {
      // Random number of registrations per event (60-120% of capacity)
      const numRegistrations = Math.min(
        studentsList.length,
        Math.floor(event.max_capacity * (0.6 + Math.random() * 0.6))
      );

      // Randomly select students for this event
      const shuffledStudents = [...studentsList].sort(() => 0.5 - Math.random());
      const selectedStudents = shuffledStudents.slice(0, numRegistrations);

      for (let i = 0; i < selectedStudents.length; i++) {
        const status = i < event.max_capacity ? 'Registered' : 'Waitlisted';

        const regResult = await executeQuery(
          'INSERT INTO registrations (event_id, student_id, status) VALUES (?, ?, ?)',
          [event.event_id, selectedStudents[i].student_id, status]
        );

        if (regResult.success && status === 'Registered') {
          registrationCount++;
          const registrationId = regResult.data.insertId;

          // 70% attendance rate
          if (Math.random() < 0.7) {
            await executeQuery(
              'INSERT INTO attendance (registration_id, check_in_time, attended) VALUES (?, ?, ?)',
              [registrationId, new Date(), true]
            );
            attendanceCount++;

            // 60% feedback rate for attended events
            if (Math.random() < 0.6) {
              const rating = Math.floor(Math.random() * 2) + 4; // Bias towards 4-5 ratings
              const comments = [
                'Great event! Learned a lot.',
                'Excellent speakers and organization.',
                'Very informative and well-structured.',
                'Good content, could use more hands-on activities.',
                'Amazing experience, would recommend!',
                null, null // Some feedback without comments
              ][Math.floor(Math.random() * 7)];

              await executeQuery(
                'INSERT INTO feedback (registration_id, rating, comments) VALUES (?, ?, ?)',
                [registrationId, rating, comments]
              );
              feedbackCount++;
            }
          }
        }
      }
    }

    logger.info(`✅ Generated ${registrationCount} registrations`);
    logger.info(`✅ Generated ${attendanceCount} attendance records`);
    logger.info(`✅ Generated ${feedbackCount} feedback entries`);

    logger.info('🎉 Database seeding completed successfully!');
    logger.info('📊 Summary:');
    logger.info(`   - Colleges: ${colleges.length}`);
    logger.info(`   - Events: ${events.length}`);
    logger.info(`   - Students: ${studentCount}`);
    logger.info(`   - Registrations: ${registrationCount}`);
    logger.info(`   - Attendance: ${attendanceCount}`);
    logger.info(`   - Feedback: ${feedbackCount}`);

  } catch (error) {
    logger.error('❌ Database seeding failed:', error);
    throw error;
  }
};

// Run seeding if called directly
if (require.main === module) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = { seedDatabase };
