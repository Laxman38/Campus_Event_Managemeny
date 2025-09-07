-- Campus Event Management System - MySQL Database Schema
-- Created for Webknot Technologies Campus Drive Assignment
-- Tech Stack: Node.js + Express.js + MySQL

-- Create database
CREATE DATABASE IF NOT EXISTS campus_event_management;
USE campus_event_management;

-- Table: colleges
-- Stores information about different colleges/institutions
CREATE TABLE colleges (
    college_id INT AUTO_INCREMENT PRIMARY KEY,
    college_name VARCHAR(255) NOT NULL,
    location VARCHAR(255),
    contact_email VARCHAR(255),
    phone VARCHAR(20),
    established_year YEAR,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Table: students  
-- Stores student information
CREATE TABLE students (
    student_id INT AUTO_INCREMENT PRIMARY KEY,
    college_id INT NOT NULL,
    student_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    roll_number VARCHAR(50) NOT NULL,
    department VARCHAR(100),
    year INT CHECK (year >= 1 AND year <= 4),
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (college_id) REFERENCES colleges(college_id) ON DELETE CASCADE,
    UNIQUE KEY unique_college_roll (college_id, roll_number)
);

-- Table: events
-- Stores event information
CREATE TABLE events (
    event_id INT AUTO_INCREMENT PRIMARY KEY,
    college_id INT NOT NULL,
    event_name VARCHAR(255) NOT NULL,
    event_type ENUM('Workshop', 'Hackathon', 'Fest', 'Seminar', 'Tech Talk') NOT NULL,
    description TEXT,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    start_time TIME,
    end_time TIME,
    venue VARCHAR(255),
    max_capacity INT NOT NULL CHECK (max_capacity > 0),
    registration_deadline DATE,
    event_status ENUM('Active', 'Cancelled', 'Completed') DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (college_id) REFERENCES colleges(college_id) ON DELETE CASCADE
);

-- Table: registrations
-- Stores student registrations for events
CREATE TABLE registrations (
    registration_id INT AUTO_INCREMENT PRIMARY KEY,
    event_id INT NOT NULL,
    student_id INT NOT NULL,
    registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('Registered', 'Cancelled', 'Waitlisted') DEFAULT 'Registered',
    registration_source VARCHAR(50) DEFAULT 'Web',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (event_id) REFERENCES events(event_id) ON DELETE CASCADE,
    FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE,
    UNIQUE KEY unique_registration (event_id, student_id)
);

-- Table: attendance
-- Tracks actual attendance at events
CREATE TABLE attendance (
    attendance_id INT AUTO_INCREMENT PRIMARY KEY,
    registration_id INT NOT NULL,
    check_in_time TIMESTAMP NULL,
    check_out_time TIMESTAMP NULL,
    attended BOOLEAN DEFAULT FALSE,
    attendance_method ENUM('Manual', 'QR Code', 'NFC') DEFAULT 'Manual',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (registration_id) REFERENCES registrations(registration_id) ON DELETE CASCADE
);

-- Table: feedback
-- Stores event feedback from students
CREATE TABLE feedback (
    feedback_id INT AUTO_INCREMENT PRIMARY KEY,
    registration_id INT NOT NULL,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comments TEXT,
    feedback_categories JSON, -- Store structured feedback data
    feedback_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_anonymous BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (registration_id) REFERENCES registrations(registration_id) ON DELETE CASCADE
);

-- Create indexes for better performance
CREATE INDEX idx_students_college ON students(college_id);
CREATE INDEX idx_students_email ON students(email);
CREATE INDEX idx_events_college ON events(college_id);
CREATE INDEX idx_events_type ON events(event_type);
CREATE INDEX idx_events_date ON events(start_date);
CREATE INDEX idx_registrations_event ON registrations(event_id);
CREATE INDEX idx_registrations_student ON registrations(student_id);
CREATE INDEX idx_registrations_status ON registrations(status);
CREATE INDEX idx_attendance_registration ON attendance(registration_id);
CREATE INDEX idx_feedback_registration ON feedback(registration_id);
CREATE INDEX idx_feedback_rating ON feedback(rating);

-- Create views for common queries
-- View: event_summary
CREATE VIEW event_summary AS
SELECT 
    e.event_id,
    e.event_name,
    e.event_type,
    c.college_name,
    e.start_date,
    e.end_date,
    e.venue,
    e.max_capacity,
    COUNT(r.registration_id) as total_registrations,
    COUNT(CASE WHEN r.status = 'Registered' THEN 1 END) as confirmed_registrations,
    COUNT(CASE WHEN a.attended = TRUE THEN 1 END) as total_attendance,
    ROUND(AVG(f.rating), 2) as average_rating,
    COUNT(f.feedback_id) as feedback_count
FROM events e
LEFT JOIN colleges c ON e.college_id = c.college_id
LEFT JOIN registrations r ON e.event_id = r.event_id
LEFT JOIN attendance a ON r.registration_id = a.registration_id
LEFT JOIN feedback f ON r.registration_id = f.registration_id
GROUP BY e.event_id;

-- View: student_participation
CREATE VIEW student_participation AS
SELECT 
    s.student_id,
    s.student_name,
    s.email,
    s.roll_number,
    s.department,
    c.college_name,
    COUNT(r.registration_id) as events_registered,
    COUNT(CASE WHEN a.attended = TRUE THEN 1 END) as events_attended,
    ROUND(COUNT(CASE WHEN a.attended = TRUE THEN 1 END) * 100.0 / COUNT(r.registration_id), 2) as attendance_rate,
    COUNT(f.feedback_id) as feedback_given,
    COALESCE(ROUND(AVG(f.rating), 2), 0) as avg_rating_given
FROM students s
LEFT JOIN colleges c ON s.college_id = c.college_id
LEFT JOIN registrations r ON s.student_id = r.student_id AND r.status = 'Registered'
LEFT JOIN attendance a ON r.registration_id = a.registration_id
LEFT JOIN feedback f ON r.registration_id = f.registration_id
GROUP BY s.student_id;
