# Entity Descriptions

## Student Placement Management System - Database Entities

---

## 1. USERS (Central Authentication Entity)

**Purpose:** Stores authentication credentials and role information for all system users.

### Attributes

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| user_id | INT | PK, AUTO_INCREMENT | Unique identifier |
| email | VARCHAR(100) | UNIQUE, NOT NULL | Login email address |
| password_hash | VARCHAR(255) | NOT NULL | Bcrypt hashed password |
| role | ENUM | NOT NULL | 'student', 'company', or 'admin' |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Registration date |
| updated_at | TIMESTAMP | ON UPDATE | Last modification date |

### Relationships
- **1:1 with STUDENTS** - Student users have a student profile
- **1:1 with COMPANIES** - Company users have a company profile
- **1:N with AUDIT_LOG** - Users generate audit entries

---

## 2. STUDENTS (Student Profile Entity)

**Purpose:** Stores detailed profile information for student users.

### Attributes

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| student_id | INT | PK, AUTO_INCREMENT | Unique identifier |
| user_id | INT | FK, UNIQUE, NOT NULL | Reference to users table |
| name | VARCHAR(100) | NOT NULL | Full name |
| roll_number | VARCHAR(20) | UNIQUE, NOT NULL | College roll number |
| email | VARCHAR(100) | NOT NULL | Contact email |
| phone | VARCHAR(15) | | Contact phone |
| department | VARCHAR(50) | | Academic department |
| cgpa | DECIMAL(3,2) | | Cumulative GPA (0.00-9.99) |
| graduation_year | INT | | Expected graduation year |
| resume_url | VARCHAR(255) | | Link to resume |
| created_at | TIMESTAMP | | Profile creation date |

### Relationships
- **N:1 with USERS** - Belongs to one user
- **1:N with APPLICATIONS** - Can submit many job applications

### Business Rules
- CGPA must be between 0.00 and 10.00
- Roll number must be unique across all students
- User must have role='student'

---

## 3. COMPANIES (Company Profile Entity)

**Purpose:** Stores profile information for recruiting companies.

### Attributes

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| company_id | INT | PK, AUTO_INCREMENT | Unique identifier |
| user_id | INT | FK, UNIQUE, NOT NULL | Reference to users table |
| name | VARCHAR(100) | NOT NULL | Company name |
| email | VARCHAR(100) | NOT NULL | Contact email |
| description | TEXT | | Company description |
| website | VARCHAR(255) | | Company website URL |
| is_approved | BOOLEAN | DEFAULT FALSE | Admin approval status |
| created_at | TIMESTAMP | | Registration date |

### Relationships
- **N:1 with USERS** - Belongs to one user
- **1:N with JOBS** - Can post many job listings

### Business Rules
- Companies must be approved (is_approved=TRUE) before posting jobs
- User must have role='company'

---

## 4. JOBS (Job Posting Entity)

**Purpose:** Stores job/placement opportunities posted by companies.

### Attributes

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| job_id | INT | PK, AUTO_INCREMENT | Unique identifier |
| company_id | INT | FK, NOT NULL | Reference to company |
| title | VARCHAR(100) | NOT NULL | Job title |
| description | TEXT | | Job description |
| location | VARCHAR(100) | | Work location |
| salary_package | DECIMAL(10,2) | | Annual salary in INR |
| min_cgpa | DECIMAL(3,2) | DEFAULT 0.00 | Minimum CGPA required |
| eligible_departments | VARCHAR(255) | | Comma-separated list |
| deadline | DATE | | Application deadline |
| is_active | BOOLEAN | DEFAULT TRUE | Job visibility status |
| created_at | TIMESTAMP | | Posting date |

### Relationships
- **N:1 with COMPANIES** - Belongs to one company
- **1:N with APPLICATIONS** - Can receive many applications

### Business Rules
- Only approved companies can create jobs
- Students can only see active jobs within deadline
- Eligibility based on CGPA and department

---

## 5. APPLICATIONS (Job Application Entity)

**Purpose:** Stores student applications for job positions.

### Attributes

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| application_id | INT | PK, AUTO_INCREMENT | Unique identifier |
| student_id | INT | FK, NOT NULL | Reference to student |
| job_id | INT | FK, NOT NULL | Reference to job |
| status | ENUM | DEFAULT 'pending' | Application status |
| applied_at | TIMESTAMP | | Application date |
| updated_at | TIMESTAMP | | Last status change |

### Status Values
- `pending` - Initial state, awaiting review
- `shortlisted` - Selected for interview
- `rejected` - Not selected
- `selected` - Final selection for offer

### Relationships
- **N:1 with STUDENTS** - Belongs to one student
- **N:1 with JOBS** - For one job position
- **1:1 with OFFERS** - May result in one offer

### Business Rules
- Unique constraint on (student_id, job_id) - one application per job
- Student must meet CGPA and department eligibility
- Job must be active and within deadline

---

## 6. OFFERS (Placement Offer Entity)

**Purpose:** Stores final placement offers extended to selected candidates.

### Attributes

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| offer_id | INT | PK, AUTO_INCREMENT | Unique identifier |
| application_id | INT | FK, UNIQUE, NOT NULL | Reference to application |
| offered_salary | DECIMAL(10,2) | | Final offered package |
| offer_date | DATE | | Date offer was made |
| status | ENUM | DEFAULT 'pending' | Offer acceptance status |
| created_at | TIMESTAMP | | Record creation date |

### Status Values
- `pending` - Awaiting student response
- `accepted` - Student accepted offer
- `declined` - Student declined offer

### Relationships
- **1:1 with APPLICATIONS** - One offer per selected application

### Business Rules
- Only created when application status = 'selected'
- offered_salary may differ from job's salary_package

---

## 7. AUDIT_LOG (System Audit Entity)

**Purpose:** Tracks important system events for security and debugging.

### Attributes

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| log_id | INT | PK, AUTO_INCREMENT | Unique identifier |
| user_id | INT | FK (nullable) | User who performed action |
| action | VARCHAR(100) | NOT NULL | Action type/name |
| table_name | VARCHAR(50) | | Affected table |
| record_id | INT | | Affected record ID |
| details | TEXT | | Additional information |
| created_at | TIMESTAMP | | Event timestamp |

### Relationships
- **N:1 with USERS** - May reference a user (nullable for system events)

### Common Actions Logged
- `APPROVE_COMPANY` - Admin approved company
- `REJECT_COMPANY` - Admin rejected company
- `LOGIN` - User login event
- `APPLICATION_STATUS_CHANGE` - Application updated

---

## Entity Relationship Summary

```
USERS (1) ────────── (0..1) STUDENTS
  │
  ├──────────────── (0..1) COMPANIES ──── (0..N) JOBS
  │                                              │
  └──────────────── (0..N) AUDIT_LOG            │
                                                 │
STUDENTS (1) ──────────────────────── (0..N) APPLICATIONS
                                              │    │
                        JOBS (1) ─────────────┘    │
                                                   │
                                          (0..1) OFFERS
```
