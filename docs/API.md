# API Reference

Base URL: `http://localhost:5000/api`

All protected endpoints require: `Authorization: Bearer <token>`

---

## Auth

### POST /auth/login

```json
// Request
{ "email": "employee@bolton.com", "password": "password123", "rememberMe": false }

// Response
{
  "success": true,
  "data": {
    "token": "eyJhbG...",
    "user": { "id": 1, "name": "Arjun Mehta", "role": "employee", ... },
    "expiresIn": "7d"
  }
}
```

### POST /auth/forgot-password

```json
{ "email": "employee@bolton.com" }
```

### GET /auth/profile

Returns current user profile.

---

## Applications

### GET /applications

Query params: `status`, `userId`

### GET /applications/:id

Returns application with approvals and installments.

### POST /applications

Content-Type: `multipart/form-data`

| Field           | Type    | Required |
|-----------------|---------|----------|
| festival_name   | string  | ✅       |
| advance_amount  | number  | ✅       |
| reason          | string  | ✅       |
| declaration     | "true"  | ✅       |
| document        | file    | ❌       |

### POST /applications/:id/review

Roles: `hod`, `finance`

```json
{ "action": "approved", "comments": "Approved for Diwali advance" }
```

### POST /applications/:id/process-payment

Role: `finance`

---

## Installments

### GET /installments/my

Returns all installments for current user.

### GET /applications/:id/installments

Returns installments for a specific application.

---

## Notifications

### GET /notifications

```json
{
  "success": true,
  "data": {
    "notifications": [...],
    "unreadCount": 3
  }
}
```

### PUT /notifications/:id/read
### PUT /notifications/read-all

---

## Analytics

### GET /analytics

Roles: `admin`, `finance`, `hod`

### GET /insights

Roles: `admin`, `finance`

### GET /department-report

Role: `hod`

---

## AI

### POST /ai/chat

```json
// Request
{ "query": "Am I eligible for festival advance?" }

// Response
{
  "success": true,
  "data": {
    "response": "Yes, you are eligible to apply...",
    "contextUsed": true
  }
}
```

### POST /ai/validate-document

```json
{
  "employee_id": "EMP001",
  "employee_name": "Arjun Mehta",
  "festival_name": "Diwali",
  "advance_amount": 5000,
  "reason": "Festival expenses"
}
```

### GET /ai/history

---

## Admin

### GET /config
### PUT /config

```json
{ "advance_amount": "5000", "installment_count": "10", "installment_amount": "500" }
```

### GET /auth/users
### POST /auth/users
### PUT /auth/users/:id
### GET /auth/audit-logs

---

## Health

### GET /api/health

```json
{ "success": true, "message": "Festival Advance Bolton API is running", "version": "1.0.0" }
```
