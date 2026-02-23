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
