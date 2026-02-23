const express = require('express');
const router = express.Router();
const { query } = require('../config/db');
const { isAuthenticated, isCompany } = require('../middleware/auth');

// Get company profile
router.get('/profile', isAuthenticated, isCompany, async (req, res) => {
    try {
        const companies = await query(
            'SELECT * FROM companies WHERE user_id = ?',
            [req.session.userId]
        );

        if (companies.length === 0) {
            return res.status(404).json({ message: 'Company not found' });
        }

        res.json(companies[0]);
    } catch (error) {
        console.error('Profile fetch error:', error);
        res.status(500).json({ message: 'Failed to fetch profile' });
    }
});

// Update company profile
router.put('/profile', isAuthenticated, isCompany, async (req, res) => {
    try {
        const { name, description, website } = req.body;

        await query(
            `UPDATE companies SET 
                name = COALESCE(?, name),
                description = COALESCE(?, description),
                website = COALESCE(?, website)
            WHERE user_id = ?`,
            [name, description, website, req.session.userId]
        );

        res.json({ message: 'Profile updated successfully' });
    } catch (error) {
        console.error('Profile update error:', error);
        res.status(500).json({ message: 'Failed to update profile' });
    }
});

// Post a new job
router.post('/jobs', isAuthenticated, isCompany, async (req, res) => {
    try {
        const { title, description, location, salaryPackage, minCgpa, eligibleDepartments, deadline } = req.body;

        // Get company ID
        const companies = await query(
            'SELECT company_id, is_approved FROM companies WHERE user_id = ?',
            [req.session.userId]
        );

        if (companies.length === 0) {
            return res.status(404).json({ message: 'Company not found' });
        }

        const company = companies[0];

        // Check if company is approved
        if (!company.is_approved) {
            return res.status(403).json({ message: 'Company not approved yet. Please wait for admin approval.' });
        }

        // Create job
        const result = await query(
            `INSERT INTO jobs (company_id, title, description, location, salary_package, min_cgpa, eligible_departments, deadline)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [company.company_id, title, description, location, salaryPackage, minCgpa || 0, eligibleDepartments, deadline]
        );

        res.status(201).json({ message: 'Job posted successfully', jobId: result.insertId });
    } catch (error) {
        console.error('Job posting error:', error);
        res.status(500).json({ message: 'Failed to post job' });
    }
});

// Get company's jobs
router.get('/jobs', isAuthenticated, isCompany, async (req, res) => {
    try {
        const companies = await query(
            'SELECT company_id FROM companies WHERE user_id = ?',
            [req.session.userId]
        );

        if (companies.length === 0) {
            return res.status(404).json({ message: 'Company not found' });
        }

        const jobs = await query(
            'SELECT * FROM jobs WHERE company_id = ? ORDER BY created_at DESC',
            [companies[0].company_id]
        );

        res.json(jobs);
    } catch (error) {
        console.error('Jobs fetch error:', error);
        res.status(500).json({ message: 'Failed to fetch jobs' });
    }
});

// Update job
router.put('/jobs/:jobId', isAuthenticated, isCompany, async (req, res) => {
    try {
        const { jobId } = req.params;
        const { title, description, location, salaryPackage, minCgpa, eligibleDepartments, deadline, isActive } = req.body;

        // Verify ownership
        const companies = await query(
            'SELECT company_id FROM companies WHERE user_id = ?',
            [req.session.userId]
        );

        const jobs = await query(
            'SELECT * FROM jobs WHERE job_id = ? AND company_id = ?',
            [jobId, companies[0].company_id]
        );

        if (jobs.length === 0) {
            return res.status(404).json({ message: 'Job not found' });
        }

        await query(
            `UPDATE jobs SET 
                title = COALESCE(?, title),
                description = COALESCE(?, description),
                location = COALESCE(?, location),
                salary_package = COALESCE(?, salary_package),
                min_cgpa = COALESCE(?, min_cgpa),
                eligible_departments = COALESCE(?, eligible_departments),
                deadline = COALESCE(?, deadline),
                is_active = COALESCE(?, is_active)
            WHERE job_id = ?`,
            [title, description, location, salaryPackage, minCgpa, eligibleDepartments, deadline, isActive, jobId]
        );

        res.json({ message: 'Job updated successfully' });
    } catch (error) {
        console.error('Job update error:', error);
        res.status(500).json({ message: 'Failed to update job' });
    }
});

// Get applicants for a job
router.get('/jobs/:jobId/applicants', isAuthenticated, isCompany, async (req, res) => {
    try {
        const { jobId } = req.params;

        // Verify ownership
        const companies = await query(
            'SELECT company_id FROM companies WHERE user_id = ?',
            [req.session.userId]
        );

        const jobs = await query(
            'SELECT * FROM jobs WHERE job_id = ? AND company_id = ?',
            [jobId, companies[0].company_id]
        );

        if (jobs.length === 0) {
            return res.status(404).json({ message: 'Job not found' });
        }

        const applicants = await query(
            `SELECT a.*, s.name, s.email, s.roll_number, s.department, s.cgpa, s.phone
             FROM applications a
             JOIN students s ON a.student_id = s.student_id
             WHERE a.job_id = ?
             ORDER BY a.applied_at DESC`,
            [jobId]
        );

        res.json(applicants);
    } catch (error) {
        console.error('Applicants fetch error:', error);
        res.status(500).json({ message: 'Failed to fetch applicants' });
    }
});

// Update application status (shortlist/reject)
router.put('/applications/:applicationId/status', isAuthenticated, isCompany, async (req, res) => {
    try {
        const { applicationId } = req.params;
        const { status } = req.body;

        if (!['pending', 'shortlisted', 'rejected', 'selected'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        // Verify ownership through job
        const companies = await query(
            'SELECT company_id FROM companies WHERE user_id = ?',
            [req.session.userId]
        );

        const applications = await query(
            `SELECT a.* FROM applications a
             JOIN jobs j ON a.job_id = j.job_id
             WHERE a.application_id = ? AND j.company_id = ?`,
            [applicationId, companies[0].company_id]
        );

        if (applications.length === 0) {
            return res.status(404).json({ message: 'Application not found' });
        }

        await query(
            'UPDATE applications SET status = ? WHERE application_id = ?',
            [status, applicationId]
        );

        // If selected, create an offer
        if (status === 'selected') {
            const application = applications[0];
            const jobs = await query('SELECT salary_package FROM jobs WHERE job_id = ?', [application.job_id]);
            
            await query(
                'INSERT INTO offers (application_id, offered_salary, offer_date) VALUES (?, ?, CURDATE())',
                [applicationId, jobs[0].salary_package]
            );
        }

        res.json({ message: 'Application status updated successfully' });
    } catch (error) {
        console.error('Status update error:', error);
        res.status(500).json({ message: 'Failed to update status' });
    }
});

module.exports = router;
