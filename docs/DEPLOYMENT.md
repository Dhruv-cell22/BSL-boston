# Deployment Guide

## Environment Variables

### Backend (.env)

| Variable                | Default              | Description                    |
|-------------------------|----------------------|--------------------------------|
| PORT                    | 5000                 | API server port                |
| NODE_ENV                | development          | Environment                    |
| JWT_SECRET              | (required in prod)   | JWT signing secret             |
| JWT_EXPIRES_IN          | 7d                   | Token expiry                   |
| JWT_REMEMBER_EXPIRES_IN | 30d                  | Remember-me expiry             |
| DATABASE_PATH           | ./data/...db         | SQLite path                    |
| CORS_ORIGIN             | http://localhost:5173| Allowed frontend origin        |
| OPENAI_API_KEY          | (optional)           | OpenAI API key                 |
| AI_MOCK_MODE            | true                 | Use rule-based AI when true    |

### Frontend

No env vars required for demo. Vite proxy handles API routing in development.

For production builds, configure nginx to proxy `/api` to backend.

---

## Local Development

```bash
# Terminal 1 — Backend
cd backend && npm run seed && npm run dev

# Terminal 2 — Frontend
cd frontend && npm run dev
```

---

## Production Build

```bash
# Backend
cd backend && npm ci --only=production

# Frontend
cd frontend && npm ci && npm run build
# Output: frontend/dist/
```

---

## Docker

```bash
# Set production JWT secret
export JWT_SECRET=$(openssl rand -hex 32)

# Build and run
docker compose up --build -d

# Seed database (first run)
docker compose exec backend node src/utils/seed.js
```

Access: http://localhost

---

## CI/CD Suggestions

### GitHub Actions Pipeline

```yaml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: cd backend && npm ci && npm run seed
      - run: cd frontend && npm ci && npm run build
```

### Recommended Production Stack

| Layer      | Service                    |
|------------|----------------------------|
| Frontend   | Vercel / CloudFront + S3   |
| Backend    | AWS ECS / Railway / Render |
| Database   | AWS RDS PostgreSQL         |
| Files      | S3                         |
| Secrets    | AWS Secrets Manager        |
| Monitoring | Datadog / Sentry           |

---

## Security Checklist

- [ ] Change JWT_SECRET to 256-bit random value
- [ ] Set NODE_ENV=production
- [ ] Enable HTTPS (TLS termination at load balancer)
- [ ] Restrict CORS_ORIGIN to production domain
- [ ] Migrate SQLite → PostgreSQL
- [ ] Set up automated backups
- [ ] Configure log aggregation
- [ ] Enable rate limiting at reverse proxy level
- [ ] Rotate secrets quarterly

---

## Health Monitoring

```bash
curl http://localhost:5000/api/health
```

Expected: `{ "success": true, "message": "Festival Advance Bolton API is running" }`
