# Database Schema

## ER Diagram

```
departments ──< users
users ──< applications ──< approvals
                 │
                 ├──< installments
users ──< notifications
users ──< ai_interactions
users ──< audit_logs
```

## Tables

### departments

| Column     | Type    | Notes        |
|------------|---------|--------------|
| id         | INTEGER | PK           |
| code       | TEXT    | UNIQUE       |
| name       | TEXT    |              |
| created_at | TEXT    | ISO datetime |

### users

| Column        | Type    | Notes                              |
|---------------|---------|------------------------------------|
| id            | INTEGER | PK                                 |
| employee_id   | TEXT    | UNIQUE                             |
| email         | TEXT    | UNIQUE                             |
| password_hash | TEXT    | bcrypt                             |
| name          | TEXT    |                                    |
| role          | TEXT    | employee/hod/finance/admin         |
| department_id | INTEGER | FK → departments                   |
| is_active     | INTEGER | 1=active                           |

### config

| Column | Type | Notes                                    |
|--------|------|------------------------------------------|
| key    | TEXT | PK (advance_amount, installment_count…)  |
| value  | TEXT |                                          |

### applications

| Column              | Type    | Notes                    |
|---------------------|---------|--------------------------|
| id                  | INTEGER | PK                       |
| user_id             | INTEGER | FK → users               |
| employee_id         | TEXT    |                          |
| employee_name       | TEXT    |                          |
| department_code     | TEXT    |                          |
| department_name     | TEXT    |                          |
| festival_name       | TEXT    |                          |
| advance_amount      | REAL    |                          |
| reason              | TEXT    |                          |
| declaration         | INTEGER | 0/1                      |
| status              | TEXT    | Workflow state           |
| document_path       | TEXT    | Upload path              |
| document_validation | TEXT    | JSON validation result   |

### approvals

| Column         | Type    | Notes                    |
|----------------|---------|--------------------------|
| id             | INTEGER | PK                       |
| application_id | INTEGER | FK → applications        |
| reviewer_id    | INTEGER | FK → users               |
| stage          | TEXT    | Status at time of review |
| action         | TEXT    | approved/rejected/processed |
| comments       | TEXT    |                          |

### installments

| Column             | Type    | Notes              |
|--------------------|---------|--------------------|
| id                 | INTEGER | PK                 |
| application_id     | INTEGER | FK → applications  |
| installment_number | INTEGER | 1-10               |
| amount             | REAL    | ₹500               |
| due_date           | TEXT    | ISO date           |
| status             | TEXT    | pending/paid/overdue |
| paid_at            | TEXT    |                    |

### notifications

| Column   | Type    | Notes              |
|----------|---------|--------------------|
| id       | INTEGER | PK                 |
| user_id  | INTEGER | FK → users         |
| title    | TEXT    |                    |
| message  | TEXT    |                    |
| type     | TEXT    | Event type         |
| is_read  | INTEGER | 0/1                |
| metadata | TEXT    | JSON               |

### audit_logs

| Column      | Type    | Notes              |
|-------------|---------|--------------------|
| id          | INTEGER | PK                 |
| user_id     | INTEGER | FK → users         |
| action      | TEXT    |                    |
| entity_type | TEXT    |                    |
| entity_id   | INTEGER |                    |
| details     | TEXT    | JSON               |
| ip_address  | TEXT    |                    |

### ai_interactions

| Column           | Type    | Notes                        |
|------------------|---------|------------------------------|
| id               | INTEGER | PK                           |
| user_id          | INTEGER | FK → users                   |
| query            | TEXT    | User input                   |
| response         | TEXT    | AI response                  |
| context          | TEXT    | JSON context snapshot        |
| interaction_type | TEXT    | assistant/document_validation |

## PostgreSQL Migration

Replace `better-sqlite3` with `pg` pool. Key changes:

- `INTEGER PRIMARY KEY AUTOINCREMENT` → `SERIAL PRIMARY KEY`
- `datetime('now')` → `NOW()`
- `strftime` → `TO_CHAR(created_at, 'YYYY-MM')`
