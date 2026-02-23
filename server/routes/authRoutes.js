const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const { query } = require('../config/db');

// Register new user
router.post('/register', async (req, res) => {
    try {
        const { email, password, role, name, rollNumber, department, companyName } = req.body;

        // Validate input
        if (!email || !password || !role) {
            return res.status(400).json({ message: 'Email, password, and role are required' });
        }

        // Check if user exists
        const existingUser = await query('SELECT * FROM users WHERE email = ?', [email]);
        if (existingUser.length > 0) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash password
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);

        // Create user
        const userResult = await query(
            'INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)',
            [email, passwordHash, role]
        );
        const userId = userResult.insertId;

        // Create role-specific profile
        if (role === 'student') {
            await query(
                'INSERT INTO students (user_id, name, roll_number, email, department) VALUES (?, ?, ?, ?, ?)',
                [userId, name, rollNumber, email, department]
            );
        } else if (role === 'company') {
            await query(
                'INSERT INTO companies (user_id, name, email) VALUES (?, ?, ?)',
                [userId, companyName, email]
            );
        }

        res.status(201).json({ message: 'Registration successful', userId });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Registration failed' });
    }
});

// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        // Find user
        const users = await query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const user = users[0];

        // Verify password
        const isValidPassword = await bcrypt.compare(password, user.password_hash);
        if (!isValidPassword) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Set session
        req.session.userId = user.user_id;
        req.session.role = user.role;
        req.session.email = user.email;

        // Determine redirect based on role
        let redirectUrl = '/login';
        if (user.role === 'student') redirectUrl = '/student/dashboard';
        else if (user.role === 'company') redirectUrl = '/company/dashboard';
        else if (user.role === 'admin') redirectUrl = '/admin/dashboard';

        res.json({
            message: 'Login successful',
            role: user.role,
            redirectUrl
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Login failed' });
    }
});

// Logout
router.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ message: 'Logout failed' });
        }
        res.json({ message: 'Logout successful' });
    });
});

// Check authentication status
router.get('/status', (req, res) => {
    if (req.session.userId) {
        res.json({
            authenticated: true,
            userId: req.session.userId,
            role: req.session.role,
            email: req.session.email
        });
    } else {
        res.json({ authenticated: false });
    }
});

module.exports = router;
