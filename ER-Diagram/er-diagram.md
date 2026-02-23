# ER Diagram - Mermaid Format

```mermaid
erDiagram
    USERS {
        int user_id PK
        varchar email UK
        varchar password_hash
        enum role
        timestamp created_at
        timestamp updated_at
    }
    
    STUDENTS {
        int student_id PK
        int user_id FK,UK
        varchar name
        varchar roll_number UK
        varchar email
        varchar phone
        varchar department
        decimal cgpa
        int graduation_year
        varchar resume_url
        timestamp created_at
    }
    
    COMPANIES {
        int company_id PK
        int user_id FK,UK
        varchar name
        varchar email
        text description
        varchar website
        boolean is_approved
        timestamp created_at
    }
    
    JOBS {
        int job_id PK
        int company_id FK
        varchar title
        text description
        varchar location
        decimal salary_package
        decimal min_cgpa
        varchar eligible_departments
        date deadline
        boolean is_active
        timestamp created_at
    }
    
    APPLICATIONS {
        int application_id PK
        int student_id FK
        int job_id FK
        enum status
        timestamp applied_at
        timestamp updated_at
    }
    
    OFFERS {
        int offer_id PK
        int application_id FK,UK
        decimal offered_salary
        date offer_date
        enum status
        timestamp created_at
    }
    
    AUDIT_LOG {
        int log_id PK
        int user_id FK
        varchar action
        varchar table_name
        int record_id
        text details
        timestamp created_at
    }

    USERS ||--o| STUDENTS : "has profile"
    USERS ||--o| COMPANIES : "has profile"
    USERS ||--o{ AUDIT_LOG : "generates"
    COMPANIES ||--o{ JOBS : "posts"
    STUDENTS ||--o{ APPLICATIONS : "submits"
    JOBS ||--o{ APPLICATIONS : "receives"
    APPLICATIONS ||--o| OFFERS : "results in"
```

## Cardinality Notation

| Symbol | Meaning |
|--------|---------|
| `\|\|` | Exactly one |
| `o\|` | Zero or one |
| `o{` | Zero or many |
| `\|{` | One or many |

## Relationship Details

### USERS ↔ STUDENTS (1:0..1)
- A user with role 'student' has exactly one student profile
- A student profile belongs to exactly one user

### USERS ↔ COMPANIES (1:0..1)
- A user with role 'company' has exactly one company profile
- A company profile belongs to exactly one user

### COMPANIES → JOBS (1:N)
- A company can post zero or many jobs
- A job belongs to exactly one company

### STUDENTS → APPLICATIONS (1:N)
- A student can submit zero or many applications
- An application belongs to exactly one student

### JOBS → APPLICATIONS (1:N)
- A job can receive zero or many applications
- An application is for exactly one job

### APPLICATIONS → OFFERS (1:0..1)
- An application can result in zero or one offer
- An offer is linked to exactly one application

### USERS → AUDIT_LOG (1:N)
- A user can generate zero or many audit log entries
- An audit log entry may reference one user (nullable)
