# Festival Advance Bolton

A production-ready, AI-enabled Festival Advance Management System built with Node.js, Express, React, and SQLite.

![Stack](https://img.shields.io/badge/React-19-61DAFB) ![Stack](https://img.shields.io/badge/Express-4-000000) ![Stack](https://img.shields.io/badge/Tailwind-4-38B2AC) ![Stack](https://img.shields.io/badge/AI-Ready-7C3AED)

## Features

- **JWT Authentication** with role-based access control (Employee, HOD, Finance, Admin)
- **Multi-stage approval workflow** with animated timeline
- **Automatic recovery schedule** generation (10 × ₹500 installments)
- **AI Assistant** — context-aware answers about eligibility, status, and recovery
- **AI Document Validator** — checks for missing fields, invalid data, duplicate risks
- **AI Insights** — auto-generated analytics for finance dashboard
- **Real-time notifications** with bell icon and unread counts
- **Analytics dashboard** with Recharts visualizations
- **Premium UI** — glassmorphism, Framer Motion animations, gradient backgrounds

## Quick Start

### Prerequisites

- Node.js 20+
- npm 10+

### 1. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run seed    # Seed demo data
npm run dev     # Starts on http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev     # Starts on http://localhost:5173
```

### 3. Login

Open http://localhost:5173 and sign in with any demo account:

| Role     | Email                  | Password    |
|----------|------------------------|-------------|
| Employee | employee@bolton.com    | password123 |
| HOD      | hod@bolton.com         | password123 |
| Finance  | finance@bolton.com     | password123 |
| Admin    | admin@bolton.com       | password123 |

## Project Structure

```
BSL/
├── backend/
│   ├── src/
│   │   ├── config/         # Database & schema
│   │   ├── controllers/    # Route handlers
│   │   ├── middleware/     # Auth, validation, audit
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic & AI
│   │   └── utils/          # Seed script
│   └── uploads/            # Document uploads
├── frontend/
│   └── src/
│       ├── components/     # UI, layout, workflow
│       ├── pages/          # Route pages
│       ├── context/        # Auth context
│       └── services/       # API client
├── docs/                   # Architecture & API docs
├── docker-compose.yml
└── Dockerfile
```

## Policy Defaults

| Setting            | Value   |
|--------------------|---------|
| Advance Amount     | ₹5,000  |
| Installments       | 10      |
| Monthly Recovery   | ₹500    |

Admin can modify these from **Settings → Policy Configuration**.

## AI Integration

The system ships with **rule-based AI** that uses live application data. To enable OpenAI:

```env
OPENAI_API_KEY=sk-your-key
AI_MOCK_MODE=false
```

All AI calls route through the backend — no API keys on the frontend.

## Docker Deployment

```bash
export JWT_SECRET=your-production-secret
docker compose up --build
```

Access at http://localhost

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [API Reference](docs/API.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
- [Database Schema](docs/DATABASE.md)

## Security

- JWT authentication with configurable expiry
- Role-based access control on all endpoints
- Helmet security headers
- Rate limiting (100 req/15 min)
- Input validation via express-validator
- Audit logging for admin actions
- File upload restrictions (PDF/JPG/PNG, 5MB max)

## License

MIT
