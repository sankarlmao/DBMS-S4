# Chen Notation ER Diagram - Symbol Guide

## Overview

The Chen notation (named after Peter Chen, who introduced ER diagrams in 1976) is the original and most widely taught notation for Entity-Relationship diagrams.

---

## Symbols Used

### 1. Entity (Rectangle)

```
    ╔═══════════════╗
    ║               ║
    ║    ENTITY     ║
    ║               ║
    ╚═══════════════╝
```

- Represents a **thing** or **object** in the real world
- Has an independent existence
- Examples: STUDENTS, COMPANIES, JOBS

#### Strong Entity
- Has its own primary key
- Can exist independently
- Shown with single rectangle

#### Weak Entity
- Depends on another entity for identification
- Shown with double rectangle (not present in our schema)

---

### 2. Relationship (Diamond)

```
        ◇─────────◇
       ╱           ╲
      ╱ RELATIONSHIP╲
      ╲             ╱
       ╲           ╱
        ◇─────────◇
```

- Represents an **association** between entities
- Has a verb or action name
- Examples: HAS PROFILE, POSTS, SUBMITS, RESULTS IN

---

### 3. Attribute (Oval/Ellipse)

```
    ┌───────────────┐
    │  (attribute)  │
    └───────────────┘
```

Different types of attributes:

#### Simple Attribute
```
    ┌───────────────┐
    │    (name)     │
    └───────────────┘
```
- Atomic value, cannot be divided further
- Examples: name, email, phone

#### Primary Key Attribute
```
    ┌───────────────┐
    │  (user_id)    │
    │    [PK]       │
    └───────────────┘
    
    (In traditional notation: underlined)
    ___________
    | user_id |
    -----------
```
- Uniquely identifies each entity instance
- Cannot be NULL
- Examples: user_id, student_id, job_id

#### Foreign Key Attribute
```
    ┌───────────────┐
    │  (user_id)    │
    │    [FK]       │
    └───────────────┘
```
- References a primary key in another table
- Creates relationship between tables
- Examples: STUDENTS.user_id → USERS.user_id

#### Composite Attribute
```
              ┌─────────────┐
              │   (name)    │
              └──────┬──────┘
                     │
         ┌───────────┼───────────┐
         │           │           │
    ┌────┴────┐ ┌────┴────┐ ┌────┴────┐
    │(first)  │ │(middle) │ │ (last)  │
    └─────────┘ └─────────┘ └─────────┘
```
- Can be divided into smaller parts
- Not explicitly used in our schema (names stored as single field)

#### Multi-valued Attribute
```
    ╔═══════════════╗
    ║               ║
    ║(eligible_dept)║
    ║               ║
    ╚═══════════════╝
    (Double oval in traditional notation)
```
- Can have multiple values for a single entity
- Example: eligible_departments (stores comma-separated values)

#### Derived Attribute
```
    ┌ ─ ─ ─ ─ ─ ─ ─ ┐
    │   (age)       │
    └ ─ ─ ─ ─ ─ ─ ─ ┘
    (Dashed oval in traditional notation)
```
- Calculated from other attributes
- Not stored directly
- Not explicitly present in our schema

---

### 4. Cardinality Notation

#### One-to-One (1:1)
```
    ┌─────────┐           ┌─────────┐
    │ ENTITY1 │─────1─────│ ENTITY2 │
    └─────────┘           └─────────┘
```
- Each instance of Entity1 is associated with exactly one instance of Entity2
- Example: USERS ←→ STUDENTS (one user has one student profile)

#### One-to-Many (1:N)
```
    ┌─────────┐           ┌─────────┐
    │ ENTITY1 │─────1─────│ ENTITY2 │
    └─────────┘     N     └─────────┘
```
- One instance of Entity1 can be associated with many instances of Entity2
- Example: COMPANIES (1) → JOBS (N)

#### Many-to-Many (M:N)
```
    ┌─────────┐           ┌─────────┐
    │ ENTITY1 │─────M─────│ ENTITY2 │
    └─────────┘     N     └─────────┘
```
- Many instances of Entity1 can be associated with many instances of Entity2
- Example: STUDENTS ←→ JOBS (through APPLICATIONS junction table)

---

### 5. Participation Constraints

#### Total Participation (Double Line)
```
    ┌─────────┐           ┌─────────┐
    │ ENTITY1 │═══════════│ ENTITY2 │
    └─────────┘           └─────────┘
```
- Every instance MUST participate in the relationship
- Cannot exist without the relationship

#### Partial Participation (Single Line)
```
    ┌─────────┐           ┌─────────┐
    │ ENTITY1 │───────────│ ENTITY2 │
    └─────────┘           └─────────┘
```
- Instances MAY or MAY NOT participate
- Relationship is optional

---

## Our Schema Relationships

| Relationship | Cardinality | Description |
|-------------|-------------|-------------|
| USERS - STUDENTS | 1:0..1 | A user may have zero or one student profile |
| USERS - COMPANIES | 1:0..1 | A user may have zero or one company profile |
| USERS - AUDIT_LOG | 1:0..N | A user may have many audit log entries |
| COMPANIES - JOBS | 1:0..N | A company can post many jobs |
| STUDENTS - APPLICATIONS | 1:0..N | A student can submit many applications |
| JOBS - APPLICATIONS | 1:0..N | A job can receive many applications |
| APPLICATIONS - OFFERS | 1:0..1 | An application may result in one offer |

---

## Visual Summary

```
╔══════════════════════════════════════════════════════════════════╗
║                    CHEN NOTATION LEGEND                          ║
╠══════════════════════════════════════════════════════════════════╣
║                                                                  ║
║   ┌─────────────┐                                                ║
║   │   ENTITY    │  ←── Rectangle: Entity                         ║
║   └─────────────┘                                                ║
║                                                                  ║
║       ◇─────◇                                                    ║
║      ╱       ╲                                                   ║
║     ╱  REL    ╲    ←── Diamond: Relationship                     ║
║     ╲         ╱                                                  ║
║      ╲       ╱                                                   ║
║       ◇─────◇                                                    ║
║                                                                  ║
║   ┌───────────┐                                                  ║
║   │  (attr)   │    ←── Oval: Attribute                           ║
║   └───────────┘                                                  ║
║                                                                  ║
║   ___________                                                    ║
║   | attr    |      ←── Underlined: Primary Key                   ║
║   -----------                                                    ║
║                                                                  ║
║   1 ───────── N    ←── Line with cardinality                     ║
║                                                                  ║
║   ═══════════      ←── Double line: Total participation          ║
║                                                                  ║
╚══════════════════════════════════════════════════════════════════╝
```
