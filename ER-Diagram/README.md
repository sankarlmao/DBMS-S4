# Entity-Relationship Diagram

## Student Placement Management System

This folder contains the ER diagram documentation for the placement system database.

## Folders

| Folder | Description |
|--------|-------------|
| [OG-version-ER](OG-version-ER/) | Classic Chen notation ER diagrams (rectangles, diamonds, ovals) |

## Files

| File | Description |
|------|-------------|
| [er-diagram.md](er-diagram.md) | Mermaid ER diagram (renders on GitHub) |
| [er-description.md](er-description.md) | Detailed entity descriptions |
| [er-diagram.puml](er-diagram.puml) | PlantUML version |
| [er-diagram.txt](er-diagram.txt) | ASCII text diagram |

## Quick View

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│    USERS    │       │  STUDENTS   │       │ COMPANIES   │
│─────────────│       │─────────────│       │─────────────│
│ user_id (PK)│◄──┬──►│ student_id  │       │ company_id  │
│ email       │   │   │ user_id(FK) │       │ user_id(FK) │◄──┐
│ password    │   │   │ name        │       │ name        │   │
│ role        │   │   │ roll_number │       │ is_approved │   │
└─────────────┘   │   │ cgpa        │       └──────┬──────┘   │
                  │   └──────┬──────┘              │          │
                  │          │                     │          │
                  │          │                     ▼          │
                  │          │              ┌─────────────┐   │
                  │          │              │    JOBS     │   │
                  │          │              │─────────────│   │
                  │          │              │ job_id (PK) │   │
                  │          │              │ company_id  │───┘
                  │          │              │ title       │
                  │          │              │ salary      │
                  │          │              └──────┬──────┘
                  │          │                     │
                  │          │      ┌──────────────┘
                  │          │      │
                  │          ▼      ▼
                  │   ┌─────────────────┐
                  │   │  APPLICATIONS   │
                  │   │─────────────────│
                  │   │ application_id  │
                  │   │ student_id (FK) │
                  │   │ job_id (FK)     │
                  │   │ status          │
                  │   └────────┬────────┘
                  │            │
                  │            ▼
                  │   ┌─────────────────┐
                  │   │     OFFERS      │
                  │   │─────────────────│
                  │   │ offer_id (PK)   │
                  │   │ application_id  │
                  │   │ offered_salary  │
                  │   └─────────────────┘
                  │
                  │   ┌─────────────────┐
                  └──►│   AUDIT_LOG     │
                      │─────────────────│
                      │ log_id (PK)     │
                      │ user_id (FK)    │
                      │ action          │
                      └─────────────────┘
```

## Relationships Summary

| Relationship | Type | Description |
|-------------|------|-------------|
| Users → Students | 1:1 | One user can be one student |
| Users → Companies | 1:1 | One user can be one company |
| Users → Audit_Log | 1:N | One user can have many log entries |
| Companies → Jobs | 1:N | One company can post many jobs |
| Students → Applications | 1:N | One student can have many applications |
| Jobs → Applications | 1:N | One job can have many applications |
| Applications → Offers | 1:1 | One application can have one offer |
