const express = require('express');
const router = express.Router();
const { query } = require('../config/db');
const { isAuthenticated, isStudent } = require('../middleware/auth');

// Get student profile
router.get('/profile', isAuthenticated, isStudent, async (req, res) => {
    try {
        const students = await query(
            'SELECT * FROM students WHERE user_id = ?',
            [req.session.userId]
        );

        if (students.length === 0) {
            return res.status(404).json({ message: 'Profile not found' });
        }

        res.json(students[0]);
    } catch (error) {
        console.error('Profile fetch error:', error);
        res.status(500).json({ message: 'Failed to fetch profile' });
    }
});

// Update student profile
router.put('/profile', isAuthenticated, isStudent, async (req, res) => {
    try {
        const { name, phone, department, cgpa, graduationYear } = req.body;

        await query(
            `UPDATE students SET 
                name = COALESCE(?, name),
                phone = COALESCE(?, phone),
                department = COALESCE(?, department),
                cgpa = COALESCE(?, cgpa),
                graduation_year = COALESCE(?, graduation_year)
            WHERE user_id = ?`,
            [name, phone, department, cgpa, graduationYear, req.session.userId]
        );

        res.json({ message: 'Profile updated successfully' });
    } catch (error) {
        console.error('Profile update error:', error);
        res.status(500).json({ message: 'Failed to update profile' });
    }
});

// Get available jobs
router.get('/jobs', isAuthenticated, isStudent, async (req, res) => {
    try {
        // Get student's CGPA and department for eligibility check
        const students = await query(
            'SELECT cgpa, department FROM students WHERE user_id = ?',
            [req.session.userId]
        );

        if (students.length === 0) {
            return res.status(404).json({ message: 'Student not found' });
        }

        const student = students[0];

        // Get active jobs where student is eligible
        const jobs = await query(
            `SELECT j.*, c.name as company_name 
             FROM jobs j 
             JOIN companies c ON j.company_id = c.company_id 
             WHERE j.is_active = TRUE 
             AND j.deadline >= CURDATE()
             AND j.min_cgpa <= ?
             AND (j.eligible_departments LIKE ? OR j.eligible_departments IS NULL)
             ORDER BY j.created_at DESC`,
            [student.cgpa, `%${student.department}%`]
        );

        res.json(jobs);
    } catch (error) {
        console.error('Jobs fetch error:', error);
        res.status(500).json({ message: 'Failed to fetch jobs' });
    }
});

// Apply for a job
router.post('/apply/:jobId', isAuthenticated, isStudent, async (req, res) => {
    try {
        const { jobId } = req.params;

        // Get student ID
        const students = await query(
            'SELECT student_id, cgpa, department FROM students WHERE user_id = ?',
            [req.session.userId]
        );

        if (students.length === 0) {
            return res.status(404).json({ message: 'Student not found' });
        }

        const student = students[0];

        // Check if job exists and is active
        const jobs = await query(
            'SELECT * FROM jobs WHERE job_id = ? AND is_active = TRUE AND deadline >= CURDATE()',
            [jobId]
        );

        if (jobs.length === 0) {
            return res.status(404).json({ message: 'Job not found or no longer available' });
        }

        const job = jobs[0];

        // Check eligibility
        if (student.cgpa < job.min_cgpa) {
            return res.status(400).json({ message: 'CGPA requirement not met' });
        }

        // Check if already applied
        const existingApplication = await query(
            'SELECT * FROM applications WHERE student_id = ? AND job_id = ?',
            [student.student_id, jobId]
        );

        if (existingApplication.length > 0) {
            return res.status(400).json({ message: 'Already applied for this job' });
        }

        // Create application
        await query(
            'INSERT INTO applications (student_id, job_id) VALUES (?, ?)',
            [student.student_id, jobId]
        );

        res.status(201).json({ message: 'Application submitted successfully' });
    } catch (error) {
        console.error('Application error:', error);
        res.status(500).json({ message: 'Failed to submit application' });
    }
});

// Get my applications
router.get('/applications', isAuthenticated, isStudent, async (req, res) => {
    try {
        const students = await query(
            'SELECT student_id FROM students WHERE user_id = ?',
            [req.session.userId]
        );

        if (students.length === 0) {
            return res.status(404).json({ message: 'Student not found' });
        }

        const applications = await query(
            `SELECT a.*, j.title as job_title, j.salary_package, c.name as company_name
             FROM applications a
             JOIN jobs j ON a.job_id = j.job_id
             JOIN companies c ON j.company_id = c.company_id
             WHERE a.student_id = ?
             ORDER BY a.applied_at DESC`,
            [students[0].student_id]
        );

        res.json(applications);
    } catch (error) {
        console.error('Applications fetch error:', error);
        res.status(500).json({ message: 'Failed to fetch applications' });
    }
});

// Get my offers
router.get('/offers', isAuthenticated, isStudent, async (req, res) => {
    try {
        const students = await query(
            'SELECT student_id FROM students WHERE user_id = ?',
            [req.session.userId]
        );

        if (students.length === 0) {
            return res.status(404).json({ message: 'Student not found' });
        }

        const offers = await query(
            `SELECT o.*, j.title as job_title, c.name as company_name, o.offered_salary
             FROM offers o
             JOIN applications a ON o.application_id = a.application_id
             JOIN jobs j ON a.job_id = j.job_id
             JOIN companies c ON j.company_id = c.company_id
             WHERE a.student_id = ?
             ORDER BY o.created_at DESC`,
            [students[0].student_id]
        );

        res.json(offers);
    } catch (error) {
        console.error('Offers fetch error:', error);
        res.status(500).json({ message: 'Failed to fetch offers' });
    }
});

module.exports = router;
