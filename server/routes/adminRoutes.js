const express = require('express');
const router = express.Router();
const { query } = require('../config/db');
const { isAuthenticated, isAdmin } = require('../middleware/auth');

// Get dashboard statistics
router.get('/stats', isAuthenticated, isAdmin, async (req, res) => {
    try {
        const [students] = await query('SELECT COUNT(*) as count FROM students');
        const [companies] = await query('SELECT COUNT(*) as count FROM companies');
        const [jobs] = await query('SELECT COUNT(*) as count FROM jobs WHERE is_active = TRUE');
        const [applications] = await query('SELECT COUNT(*) as count FROM applications');
        const [placements] = await query("SELECT COUNT(*) as count FROM applications WHERE status = 'selected'");
        const [pendingCompanies] = await query('SELECT COUNT(*) as count FROM companies WHERE is_approved = FALSE');

        res.json({
            totalStudents: students.count,
            totalCompanies: companies.count,
            activeJobs: jobs.count,
            totalApplications: applications.count,
            totalPlacements: placements.count,
            pendingApprovals: pendingCompanies.count
        });
    } catch (error) {
        console.error('Stats fetch error:', error);
        res.status(500).json({ message: 'Failed to fetch statistics' });
    }
});

// Get all students
router.get('/students', isAuthenticated, isAdmin, async (req, res) => {
    try {
        const students = await query(
            `SELECT s.*, u.email as user_email, u.created_at as registered_at
             FROM students s
             JOIN users u ON s.user_id = u.user_id
             ORDER BY s.created_at DESC`
        );
        res.json(students);
    } catch (error) {
        console.error('Students fetch error:', error);
        res.status(500).json({ message: 'Failed to fetch students' });
    }
});

// Get all companies
router.get('/companies', isAuthenticated, isAdmin, async (req, res) => {
    try {
        const companies = await query(
            `SELECT c.*, u.email as user_email, u.created_at as registered_at,
             (SELECT COUNT(*) FROM jobs WHERE company_id = c.company_id) as job_count
             FROM companies c
             JOIN users u ON c.user_id = u.user_id
             ORDER BY c.created_at DESC`
        );
        res.json(companies);
    } catch (error) {
        console.error('Companies fetch error:', error);
        res.status(500).json({ message: 'Failed to fetch companies' });
    }
});

// Approve or reject company
router.put('/companies/:companyId/approve', isAuthenticated, isAdmin, async (req, res) => {
    try {
        const { companyId } = req.params;
        const { approved } = req.body;

        await query(
            'UPDATE companies SET is_approved = ? WHERE company_id = ?',
            [approved, companyId]
        );

        // Log the action
        await query(
            'INSERT INTO audit_log (user_id, action, table_name, record_id, details) VALUES (?, ?, ?, ?, ?)',
            [req.session.userId, approved ? 'APPROVE_COMPANY' : 'REJECT_COMPANY', 'companies', companyId, null]
        );

        res.json({ message: `Company ${approved ? 'approved' : 'rejected'} successfully` });
    } catch (error) {
        console.error('Approval error:', error);
        res.status(500).json({ message: 'Failed to update company status' });
    }
});

// Get all jobs
router.get('/jobs', isAuthenticated, isAdmin, async (req, res) => {
    try {
        const jobs = await query(
            `SELECT j.*, c.name as company_name,
             (SELECT COUNT(*) FROM applications WHERE job_id = j.job_id) as application_count
             FROM jobs j
             JOIN companies c ON j.company_id = c.company_id
             ORDER BY j.created_at DESC`
        );
        res.json(jobs);
    } catch (error) {
        console.error('Jobs fetch error:', error);
        res.status(500).json({ message: 'Failed to fetch jobs' });
    }
});

// Get placement report
router.get('/reports/placements', isAuthenticated, isAdmin, async (req, res) => {
    try {
        const placements = await query(
            `SELECT s.name as student_name, s.roll_number, s.department, s.cgpa,
                    c.name as company_name, j.title as job_title, o.offered_salary, o.offer_date, o.status
             FROM offers o
             JOIN applications a ON o.application_id = a.application_id
             JOIN students s ON a.student_id = s.student_id
             JOIN jobs j ON a.job_id = j.job_id
             JOIN companies c ON j.company_id = c.company_id
             ORDER BY o.offer_date DESC`
        );

        res.json(placements);
    } catch (error) {
        console.error('Report fetch error:', error);
        res.status(500).json({ message: 'Failed to generate report' });
    }
});

// Get department-wise placement statistics
router.get('/reports/department-stats', isAuthenticated, isAdmin, async (req, res) => {
    try {
        const stats = await query(
            `SELECT 
                s.department,
                COUNT(DISTINCT s.student_id) as total_students,
                COUNT(DISTINCT CASE WHEN a.status = 'selected' THEN s.student_id END) as placed_students,
                AVG(CASE WHEN o.status = 'accepted' THEN o.offered_salary END) as avg_package,
                MAX(CASE WHEN o.status = 'accepted' THEN o.offered_salary END) as highest_package
             FROM students s
             LEFT JOIN applications a ON s.student_id = a.student_id
             LEFT JOIN offers o ON a.application_id = o.application_id
             GROUP BY s.department
             ORDER BY s.department`
        );

        res.json(stats);
    } catch (error) {
        console.error('Department stats error:', error);
        res.status(500).json({ message: 'Failed to fetch department statistics' });
    }
});

// Get audit log
router.get('/audit-log', isAuthenticated, isAdmin, async (req, res) => {
    try {
        const logs = await query(
            `SELECT al.*, u.email as user_email
             FROM audit_log al
             LEFT JOIN users u ON al.user_id = u.user_id
             ORDER BY al.created_at DESC
             LIMIT 100`
        );
        res.json(logs);
    } catch (error) {
        console.error('Audit log fetch error:', error);
        res.status(500).json({ message: 'Failed to fetch audit log' });
    }
});

module.exports = router;
