# Student Placement Management System - Quick Reference

## Database Credentials

| Field | Value |
|-------|-------|
| Host | localhost |
| Port | 3306 |
| Database | placement_system |
| Username | placement_user |
| Password | placement123 |

## Test User Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@college.edu | admin123 |
| Student | test@student.edu | student123 |
| Company | hr@newcompany.com | company123 |

## Server Details

| Field | Value |
|-------|-------|
| URL | http://localhost:3000 |
| Port | 3000 |
| Session Secret | placement-system-secret-key-2026 |

## Quick Commands

### Start MariaDB
```bash
sudo systemctl start mariadb
```

### Start the Application
```bash
cd ~/DBMS-S4 && npm start
```

### Start in Development Mode (auto-reload)
```bash
cd ~/DBMS-S4 && npm run dev
```

### Access MySQL CLI
```bash
mysql -u placement_user -pplacement123 placement_system
```

### View All Users
```bash
mysql -u placement_user -pplacement123 placement_system -e "SELECT * FROM users;"
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/status` - Check auth status

### Student
- `GET /api/student/profile` - Get profile
- `PUT /api/student/profile` - Update profile
- `GET /api/student/jobs` - View available jobs
- `POST /api/student/apply/:jobId` - Apply for job
- `GET /api/student/applications` - View applications
- `GET /api/student/offers` - View offers

### Company
- `GET /api/company/profile` - Get profile
- `PUT /api/company/profile` - Update profile
- `POST /api/company/jobs` - Post new job
- `GET /api/company/jobs` - View posted jobs
- `PUT /api/company/jobs/:jobId` - Update job
- `GET /api/company/jobs/:jobId/applicants` - View applicants
- `PUT /api/company/applications/:id/status` - Update application status

### Admin
- `GET /api/admin/stats` - Dashboard statistics
- `GET /api/admin/students` - All students
- `GET /api/admin/companies` - All companies
- `PUT /api/admin/companies/:id/approve` - Approve/reject company
- `GET /api/admin/jobs` - All jobs
- `GET /api/admin/reports/placements` - Placement report
- `GET /api/admin/reports/department-stats` - Department statistics

## Database Tables

1. `users` - Login credentials and roles
2. `students` - Student profiles
3. `companies` - Company profiles
4. `jobs` - Job postings
5. `applications` - Job applications
6. `offers` - Placement offers
7. `audit_log` - System audit trail

## Important Notes

- Companies must be approved by admin before posting jobs
- Students can only see jobs they're eligible for (based on CGPA and department)
- Passwords are hashed using bcrypt (10 rounds)
- Sessions expire after 24 hours

---

## Step-by-Step Guide: How to Start and Run This Project

### Step 1: Prerequisites Check

Make sure you have the following installed:
```bash
# Check Node.js (v18+ required)
node --version

# Check npm
npm --version

# Check MySQL/MariaDB
mysql --version
```

### Step 2: Start MariaDB/MySQL Service

```bash
# Start MariaDB service
sudo systemctl start mariadb

# Verify it's running
sudo systemctl status mariadb
```

### Step 3: Create Database and User

```bash
# Login to MySQL as root
sudo mysql -u root

# Run these SQL commands inside MySQL:
CREATE DATABASE IF NOT EXISTS placement_system;
CREATE USER IF NOT EXISTS 'placement_user'@'localhost' IDENTIFIED BY 'placement123';
GRANT ALL PRIVILEGES ON placement_system.* TO 'placement_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### Step 4: Import Database Schema

```bash
# Navigate to project directory
cd /home/sankar/DBMS-S4

# Import the schema
mysql -u placement_user -pplacement123 placement_system < database/schema.sql
```

### Step 5: Install Node.js Dependencies

```bash
# Navigate to project root
cd /home/sankar/DBMS-S4

# Install all packages
npm install
```

### Step 6: Create .env File (if not exists)

```bash
# Create .env file in project root
cat > .env << 'EOF'
DB_HOST=localhost
DB_USER=placement_user
DB_PASSWORD=placement123
DB_NAME=placement_system
SESSION_SECRET=super_secret_session_key_change_in_production
PORT=3000
EOF
```

### Step 7: Create Admin User

```bash
# Run this Node.js command to create admin with hashed password
node -e "
const bcrypt = require('bcrypt');
const mysql = require('mysql2/promise');

async function createAdmin() {
    const hash = await bcrypt.hash('admin123', 10);
    const conn = await mysql.createConnection({
        host: 'localhost',
        user: 'placement_user',
        password: 'placement123',
        database: 'placement_system'
    });
    await conn.execute(
        'INSERT INTO users (email, password_hash, role, is_active, created_at) VALUES (?, ?, ?, ?, NOW()) ON DUPLICATE KEY UPDATE password_hash = ?',
        ['admin@college.edu', hash, 'admin', true, hash]
    );
    console.log('Admin user created/updated successfully!');
    await conn.end();
}
createAdmin();
"
```

### Step 8: Start the Server

```bash
# Navigate to server directory and start
cd /home/sankar/DBMS-S4/server
node server.js
```

You should see:
```
Server running on port 3000
Connected to MySQL database
```

### Step 9: Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

### Quick Start (All-in-One)

If everything is already set up and you just want to start the server:

```bash
# 1. Start MariaDB
sudo systemctl start mariadb

# 2. Start the server
cd /home/sankar/DBMS-S4/server && node server.js

# 3. Open browser to http://localhost:3000
```

### Stopping the Application

```bash
# Stop the Node.js server
# Press Ctrl+C in the terminal running the server

# Stop MariaDB (optional)
sudo systemctl stop mariadb
```

### Troubleshooting Common Issues

| Issue | Solution |
|-------|----------|
| `ECONNREFUSED` | MariaDB not running. Run `sudo systemctl start mariadb` |
| `Access denied for user` | Check credentials in .env file |
| `Module not found` | Run `npm install` in project root |
| `Port 3000 in use` | Kill existing process: `sudo lsof -t -i:3000 | xargs kill -9` |
| `ER_NO_SUCH_TABLE` | Import schema: `mysql -u placement_user -pplacement123 placement_system < database/schema.sql` |

---

**Last Updated:** June 2025
