# 🎓 Student Placement Management System

A full-stack web application for managing college placement processes with role-based access for students, companies, and administrators.

![Node.js](https://img.shields.io/badge/Node.js-v18+-green?logo=node.js)
![MySQL](https://img.shields.io/badge/MySQL-8.0+-blue?logo=mysql)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3-purple?logo=bootstrap)
![License](https://img.shields.io/badge/License-ISC-yellow)

---

## 📌 Features

### 👨‍🎓 Students
- Register and manage profile (CGPA, department, contact info)
- Browse eligible job opportunities
- Apply for jobs with one click
- Track application status in real-time
- View and respond to placement offers

### 🏢 Companies
- Register and await admin approval
- Post job openings with eligibility criteria
- View and filter applicants
- Shortlist, select, or reject candidates
- Manage multiple job postings

### 👨‍💼 Administrators
- Dashboard with placement statistics
- Approve or reject company registrations
- View all students, companies, and jobs
- Generate department-wise placement reports
- Monitor system through audit logs

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (Browser)                    │
│              HTML5 + CSS3 + Bootstrap 5                  │
└─────────────────────┬───────────────────────────────────┘
                      │ HTTP/REST API
┌─────────────────────▼───────────────────────────────────┐
│                  Backend Server                          │
│              Node.js + Express.js                        │
│         Session-based Authentication                     │
└─────────────────────┬───────────────────────────────────┘
                      │ MySQL Protocol
┌─────────────────────▼───────────────────────────────────┐
│                   Database                               │
│              MySQL / MariaDB                             │
└─────────────────────────────────────────────────────────┘
```

---

## 🧱 Technology Stack

| Layer | Technology |
|-------|------------|
| Frontend | HTML5, CSS3, Bootstrap 5, JavaScript |
| Backend | Node.js, Express.js |
| Database | MySQL / MariaDB |
| Authentication | bcrypt, express-session |
| API | RESTful JSON APIs |

---

## 📂 Project Structure

```
DBMS-S4/
├── database/
│   └── schema.sql          # Database schema with tables & sample data
├── server/
│   ├── config/
│   │   └── db.js           # Database connection pool
│   ├── controllers/        # Business logic (extensible)
│   ├── middleware/
│   │   └── auth.js         # Authentication middleware
│   ├── routes/
│   │   ├── authRoutes.js   # Login, register, logout
│   │   ├── studentRoutes.js
│   │   ├── companyRoutes.js
│   │   └── adminRoutes.js
│   └── server.js           # Express app entry point
├── public/
│   ├── css/
│   │   └── style.css       # Custom styles
│   ├── js/
│   │   └── main.js         # Shared utilities
│   └── images/
├── views/
│   ├── login.html
│   ├── register.html
│   ├── student-dashboard.html
│   ├── company-dashboard.html
│   └── admin-dashboard.html
├── .env                    # Environment variables (not in git)
├── .env.example            # Environment template
├── .gitignore
├── package.json
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js v18 or higher
- MySQL 8.0+ or MariaDB 10.5+
- npm or yarn

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/DBMS-S4.git
cd DBMS-S4
```

### 2. Start MySQL/MariaDB

```bash
sudo systemctl start mariadb
# or
sudo systemctl start mysql
```

### 3. Create Database & User

```bash
sudo mysql -e "
CREATE DATABASE IF NOT EXISTS placement_system;
CREATE USER IF NOT EXISTS 'placement_user'@'localhost' IDENTIFIED BY 'placement123';
GRANT ALL PRIVILEGES ON placement_system.* TO 'placement_user'@'localhost';
FLUSH PRIVILEGES;
"
```

### 4. Import Database Schema

```bash
sudo mysql < database/schema.sql
```

### 5. Configure Environment

```bash
cp .env.example .env
# Edit .env with your database credentials
```

### 6. Install Dependencies

```bash
npm install
```

### 7. Create Admin User

```bash
node -e "
require('dotenv').config();
const bcrypt = require('bcrypt');
const mysql = require('mysql2/promise');

async function createAdmin() {
    const hash = await bcrypt.hash('admin123', 10);
    const pool = mysql.createPool({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });
    await pool.execute('DELETE FROM users WHERE email = ?', ['admin@college.edu']);
    await pool.execute('INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)', 
        ['admin@college.edu', hash, 'admin']);
    console.log('Admin created: admin@college.edu / admin123');
    await pool.end();
}
createAdmin();
"
```

### 8. Start the Server

```bash
npm start
# or for development with auto-reload
npm run dev
```

### 9. Access the Application

Open http://localhost:3000 in your browser.

---

## 🔐 Default Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@college.edu | admin123 |

> ⚠️ Change these credentials in production!

---

## 📡 API Reference

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/auth/status` | Check auth status |

### Student Routes (requires student role)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/student/profile` | Get profile |
| PUT | `/api/student/profile` | Update profile |
| GET | `/api/student/jobs` | View eligible jobs |
| POST | `/api/student/apply/:jobId` | Apply for job |
| GET | `/api/student/applications` | My applications |
| GET | `/api/student/offers` | My offers |

### Company Routes (requires company role)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/company/profile` | Get profile |
| PUT | `/api/company/profile` | Update profile |
| POST | `/api/company/jobs` | Post new job |
| GET | `/api/company/jobs` | View my jobs |
| PUT | `/api/company/jobs/:id` | Update job |
| GET | `/api/company/jobs/:id/applicants` | View applicants |
| PUT | `/api/company/applications/:id/status` | Update status |

### Admin Routes (requires admin role)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/stats` | Dashboard stats |
| GET | `/api/admin/students` | All students |
| GET | `/api/admin/companies` | All companies |
| PUT | `/api/admin/companies/:id/approve` | Approve company |
| GET | `/api/admin/jobs` | All jobs |
| GET | `/api/admin/reports/placements` | Placement report |
| GET | `/api/admin/reports/department-stats` | Dept statistics |

---

## 🗄️ Database Schema

### Tables

| Table | Description |
|-------|-------------|
| `users` | Authentication credentials and roles |
| `students` | Student profiles and academic info |
| `companies` | Company profiles and approval status |
| `jobs` | Job postings with eligibility criteria |
| `applications` | Student job applications |
| `offers` | Final placement offers |
| `audit_log` | System activity tracking |

### ER Diagram

```
users ──────┬────── students
            │
            ├────── companies ────── jobs ────── applications ────── offers
            │
            └────── audit_log
```

---

## 🔒 Security Features

- ✅ Password hashing with bcrypt (10 rounds)
- ✅ Session-based authentication
- ✅ Role-based access control
- ✅ SQL injection prevention via parameterized queries
- ✅ Input validation on all endpoints
- ✅ Secure session cookies

---

## 📋 Environment Variables

```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_USER=placement_user
DB_PASSWORD=placement123
DB_NAME=placement_system

SESSION_SECRET=your-secret-key-here
```

---

## 🛠️ Development

### Run in Development Mode

```bash
npm run dev
```

### Database Commands

```bash
# Connect to database
mysql -u placement_user -pplacement123 placement_system

# View all users
mysql -u placement_user -pplacement123 placement_system -e "SELECT * FROM users;"

# Reset database
sudo mysql < database/schema.sql
```

---

## 📸 Screenshots

| Login Page | Student Dashboard |
|------------|-------------------|
| Role-based login | View jobs & apply |

| Company Dashboard | Admin Panel |
|-------------------|-------------|
| Post jobs & manage applicants | Statistics & approvals |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the ISC License.

---

## 👨‍💻 Author

**DBMS S4 Project**

---

## 🙏 Acknowledgments

- Bootstrap for the UI framework
- Express.js community
- MySQL/MariaDB team