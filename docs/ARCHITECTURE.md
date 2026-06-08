# Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     React Frontend (Vite)                    │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐  │
│  │ Dashboard│ │ Apply    │ │ Approvals│ │ AI Assistant │  │
│  └──────────┘ └──────────┘ └──────────┘ └──────────────┘  │
│         Tailwind CSS · Framer Motion · Recharts             │
└─────────────────────────┬───────────────────────────────────┘
                          │ REST API (JWT)
┌─────────────────────────▼───────────────────────────────────┐
│                   Express.js Backend                         │
│  ┌─────────┐ ┌──────────────┐ ┌──────────┐ ┌────────────┐  │
│  │ Auth    │ │ Applications │ │ Analytics│ │ AI Service │  │
│  │ RBAC    │ │ Workflow     │ │ Insights │ │ Validator  │  │
│  └─────────┘ └──────────────┘ └──────────┘ └────────────┘  │
│         Helmet · Rate Limit · Validation · Audit             │
└─────────────────────────┬───────────────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────────────┐
│              SQLite (demo) / PostgreSQL (prod)               │
└─────────────────────────────────────────────────────────────┘
```

## Workflow State Machine

```
Submitted → HOD Review → Finance Review → Payment Processed
                                              ↓
                                    Recovery Started → Closed
              ↘ HOD Rejected (terminal)
```

## Role Permissions

| Feature              | Employee | HOD | Finance | Admin |
|----------------------|----------|-----|---------|-------|
| Apply                | ✅       | ❌  | ❌      | ❌    |
| Approve/Reject       | ❌       | ✅  | ❌      | ❌    |
| Process Payment      | ❌       | ❌  | ✅      | ❌    |
| View Analytics       | ❌       | ❌  | ✅      | ✅    |
| Manage Users         | ❌       | ❌  | ❌      | ✅    |
| Configure Policy     | ❌       | ❌  | ❌      | ✅    |
| AI Assistant         | ✅       | ❌  | ✅      | ❌    |

## AI Agent Design

### 1. AI Assistant (Employee/Finance)

- **Input**: Natural language query
- **Context**: User profile, active application, installments, config
- **Processing**: Rule-based engine with optional OpenAI fallback
- **Output**: Contextual answer stored in `ai_interactions`

### 2. AI Document Validator

- **Trigger**: Employee uploads document during application
- **Checks**: Required fields, employee ID match, duplicate request, amount limits
- **Output**: Validation score (0-100), issues[], warnings[]

### 3. AI Insights (Finance/Admin)

- **Trigger**: Analytics page load
- **Rules**: Department trends, pending SLA breaches, recovery completion
- **Output**: Prioritized insight cards with severity levels

## Frontend Architecture

```
src/
├── components/
│   ├── layout/     # Shell, sidebar, notifications
│   ├── ui/         # GlassCard, Button, KPICard
│   ├── workflow/   # Timeline component
│   └── ai/         # (extensible for future agents)
├── pages/          # Route-level views
├── context/        # AuthProvider
├── services/       # Axios API layer
├── hooks/          # useAnimatedCounter
└── utils/          # Constants, formatters
```

## Backend Architecture

Layered architecture with clear separation:

1. **Routes** — HTTP endpoint definitions + validation rules
2. **Controllers** — Request/response handling
3. **Services** — Business logic, workflow, AI
4. **Config** — Database connection, schema initialization

## Scalability Path

| Component    | Demo          | Production           |
|-------------|---------------|----------------------|
| Database    | SQLite        | PostgreSQL           |
| File Storage| Local disk    | S3 / Azure Blob      |
| AI          | Rule-based    | OpenAI / Azure OpenAI|
| Auth        | JWT           | JWT + refresh tokens |
| Deploy      | Docker        | K8s / AWS ECS        |
