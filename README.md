# 🎓 Student Placement Management System  
## Project Structure & Development Plan

---

## 📌 Project Overview

This project is a full-stack web application that manages the college placement process.  

It consists of:

- A relational database (MySQL)
- A backend server (Node.js / Express)
- A frontend website (HTML, CSS, Bootstrap)
- Role-based authentication system

The website interacts with the database to manage students, companies, jobs, applications, and offers.

---

# 🏗 Project Architecture

Frontend (Client Side)  
↓  
Backend Server (API Layer)  
↓  
MySQL Database  

---

## 🧱 Technology Stack

- **Frontend:** HTML, CSS, Bootstrap
- **Backend:** Node.js + Express
- **Database:** MySQL
- **Authentication:** Session-based login (can upgrade to JWT later)

---

# 📂 Project Folder Structure

```
placement-system/
│
├── server/
│   ├── config/
│   │   └── db.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── studentRoutes.js
│   │   ├── companyRoutes.js
│   │   └── adminRoutes.js
│   ├── controllers/
│   ├── middleware/
│   └── server.js
│
├── public/
│   ├── css/
│   ├── js/
│   └── images/
│
├── views/
│   ├── login.html
│   ├── register.html
│   ├── student-dashboard.html
│   ├── company-dashboard.html
│   └── admin-dashboard.html
│
├── database/
│   └── schema.sql
│
└── README.md
```

---

# 🚀 Development Build Order

We will build this project in the following order:

---

## Phase 1 – Requirement Analysis ✅
- Define users
- Define features
- Define system scope

---

## Phase 2 – Database Design
- Create ER Diagram
- Design tables
- Define Primary & Foreign Keys
- Normalize to 3NF

---

## Phase 3 – Database Implementation
- Write `CREATE TABLE` queries
- Add constraints
- Add indexes
- Insert sample data

---

## Phase 4 – Backend Setup
1. Initialize Node.js project
2. Install dependencies:
   - express
   - mysql2
   - bcrypt
   - express-session
3. Connect backend to MySQL
4. Test database connection

---

## Phase 5 – Authentication System
- User registration
- Password hashing
- Login system
- Role-based access control
- Session management

---

## Phase 6 – Core Features Development

### Student Side
- Profile management
- View jobs
- Apply for jobs
- Track status

### Company Side
- Post jobs
- View applicants
- Shortlist candidates

### Admin Side
- Approve companies
- View statistics
- Generate reports

---

## Phase 7 – Advanced Features
- Eligibility auto-check
- Application status triggers
- Audit log table
- Reporting queries
- Index optimization

---

## Phase 8 – Testing & Optimization
- Test CRUD operations
- Test role restrictions
- Handle errors
- Improve query performance

---

# 🔐 Security Considerations

- Password hashing using bcrypt
- Input validation
- SQL injection prevention
- Role-based authorization
- Secure session handling

---

# 📊 Future Enhancements

- Resume upload feature
- Email notifications
- Dashboard analytics charts
- JWT authentication
- Deployment on cloud

---

# 🎯 Final Outcome

After completing all phases, the system will:

- Manage student placements efficiently
- Enforce eligibility rules automatically
- Provide secure login and role control
- Generate placement statistics
- Maintain clean and optimized database structure