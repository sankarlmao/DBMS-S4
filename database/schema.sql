-- Student Placement Management System
-- Database Schema

-- Create Database
CREATE DATABASE IF NOT EXISTS placement_system;
USE placement_system;

-- =============================================
-- TABLE: users
-- Stores login credentials and roles
-- =============================================
CREATE TABLE users (
    user_id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('student', 'company', 'admin') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- =============================================
-- TABLE: students
-- Stores student profile information
-- =============================================
CREATE TABLE students (
    student_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    roll_number VARCHAR(20) UNIQUE NOT NULL,
    email VARCHAR(100) NOT NULL,
    phone VARCHAR(15),
    department VARCHAR(50),
    cgpa DECIMAL(3,2),
    graduation_year INT,
    resume_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- =============================================
-- TABLE: companies
-- Stores company profile information
-- =============================================
CREATE TABLE companies (
    company_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    description TEXT,
    website VARCHAR(255),
    is_approved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- =============================================
-- TABLE: jobs
-- Stores job postings by companies
-- =============================================
CREATE TABLE jobs (
    job_id INT PRIMARY KEY AUTO_INCREMENT,
    company_id INT NOT NULL,
    title VARCHAR(100) NOT NULL,
    description TEXT,
    location VARCHAR(100),
    salary_package DECIMAL(10,2),
    min_cgpa DECIMAL(3,2) DEFAULT 0.00,
    eligible_departments VARCHAR(255),
    deadline DATE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(company_id) ON DELETE CASCADE
);

-- =============================================
-- TABLE: applications
-- Stores student job applications
-- =============================================
CREATE TABLE applications (
    application_id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT NOT NULL,
    job_id INT NOT NULL,
    status ENUM('pending', 'shortlisted', 'rejected', 'selected') DEFAULT 'pending',
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE,
    FOREIGN KEY (job_id) REFERENCES jobs(job_id) ON DELETE CASCADE,
    UNIQUE KEY unique_application (student_id, job_id)
);

-- =============================================
-- TABLE: offers
-- Stores final placement offers
-- =============================================
CREATE TABLE offers (
    offer_id INT PRIMARY KEY AUTO_INCREMENT,
    application_id INT UNIQUE NOT NULL,
    offered_salary DECIMAL(10,2),
    offer_date DATE,
    status ENUM('pending', 'accepted', 'declined') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (application_id) REFERENCES applications(application_id) ON DELETE CASCADE
);

-- =============================================
-- TABLE: audit_log
-- Tracks important system events
-- =============================================
CREATE TABLE audit_log (
    log_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    action VARCHAR(100) NOT NULL,
    table_name VARCHAR(50),
    record_id INT,
    details TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL
);

-- =============================================
-- INDEXES for Performance
-- =============================================
CREATE INDEX idx_students_cgpa ON students(cgpa);
CREATE INDEX idx_students_department ON students(department);
CREATE INDEX idx_jobs_company ON jobs(company_id);
CREATE INDEX idx_jobs_active ON jobs(is_active);
CREATE INDEX idx_applications_status ON applications(status);
CREATE INDEX idx_applications_student ON applications(student_id);
CREATE INDEX idx_applications_job ON applications(job_id);

-- =============================================
-- Sample Data
-- =============================================

-- Insert admin user (password: admin123)
INSERT INTO users (email, password_hash, role) VALUES
('admin@college.edu', '$2b$10$YourHashedPasswordHere', 'admin');

-- Insert sample company user (password: company123)
INSERT INTO users (email, password_hash, role) VALUES
('hr@techcorp.com', '$2b$10$YourHashedPasswordHere', 'company');

-- Insert sample student user (password: student123)
INSERT INTO users (email, password_hash, role) VALUES
('john@student.edu', '$2b$10$YourHashedPasswordHere', 'student');

-- Insert sample company
INSERT INTO companies (user_id, name, email, description, website, is_approved) VALUES
(2, 'TechCorp Inc.', 'hr@techcorp.com', 'Leading technology company', 'https://techcorp.com', TRUE);

-- Insert sample student
INSERT INTO students (user_id, name, roll_number, email, phone, department, cgpa, graduation_year) VALUES
(3, 'John Doe', 'CS2024001', 'john@student.edu', '9876543210', 'Computer Science', 8.50, 2024);

-- Insert sample job
INSERT INTO jobs (company_id, title, description, location, salary_package, min_cgpa, eligible_departments, deadline) VALUES
(1, 'Software Engineer', 'Full-stack development role', 'Bangalore', 1200000.00, 7.00, 'Computer Science,IT', '2024-05-30');
