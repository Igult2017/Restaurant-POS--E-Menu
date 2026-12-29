# Dala — Restaurant Management POS System

A full-stack Restaurant Management, Online Ordering, Table Reservation, WhatsApp CRM, and POS-grade Sales Analytics System built for concurrency and large-scale use (1000+ concurrent users).

## Architecture

| Layer | Technology |
|-------|-----------|
| Backend API | Node.js (TypeScript) + NestJS |
| Frontend | React + TypeScript + Tailwind CSS (Vite) |
| Database | PostgreSQL (Prisma ORM) |
| Queue / Jobs | Redis + BullMQ |
| Real-Time | Socket.io |
| Payments | Pesapal API 3.0 |
| WhatsApp | Meta WhatsApp Business Cloud API |
| Deployment | Docker + VPS + Nginx + SSL |

## Folder Structure

```
Dala/
├── client/              # React frontend (Vite + Tailwind)
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── pages/       # Page components (customer + admin)
│   │   ├── hooks/       # Custom React hooks
│   │   ├── services/    # API service layer (Axios)
│   │   ├── store/       # Zustand state management
│   │   ├── types/       # TypeScript type definitions
│   │   ├── utils/       # Utility functions
│   │   └── lib/         # Third-party library configs
│   ├── index.html
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── package.json
├── server/              # NestJS backend
│   ├── src/
│   │   ├── modules/     # Feature modules (auth, menu, orders, payments, reservations, analytics, kds, whatsapp, inventory)
│   │   ├── common/      # Guards, decorators, pipes, filters, interceptors
│   │   ├── config/      # Configuration modules
│   │   └── prisma/      # Prisma service
│   ├── prisma/
│   │   └── schema.prisma
│   ├── main.ts
│   ├── app.module.ts
│   └── package.json
├── docker-compose.yml
└── README.md
```

## Concurrency & Scale

- **PostgreSQL row-level locking** (`SELECT FOR UPDATE`) on reservations and shift closes to prevent double-booking
- **Transactional order creation** — all order items and adjustments created in a single DB transaction
- **Redis + BullMQ** for async WhatsApp broadcasts, webhook retries, and reminders (never blocking HTTP requests)
- **Socket.io** for instant KDS order push and live menu availability sync
- **Rate limiting** on `/api/auth/login`, `/api/orders`, `/api/reservations`
- **Server-side validation** — all prices, totals, and discounts validated server-side (never trust client)

## Security

- HTTP-only secure cookies + JWT authentication
- RBAC: ADMIN, MANAGER, CASHIER, KITCHEN
- Pesapal IPN verification — orders only marked PAID after server-side confirmation
- All secrets in environment variables

## Getting Started

### Prerequisites
- Node.js 20+
- Docker & Docker Compose
- PostgreSQL 16+
- Redis 7+

### Development

```bash
# Backend
cd server
cp .env.example .env  # configure your values
npm install
npm run prisma:generate
npm run prisma:migrate
npm run start:dev

# Frontend
cd client
npm install
npm run dev
```

### Production (Docker)

```bash
docker-compose up -d
```

## Environment Variables

### Server (.env)
- `DATABASE_URL` — PostgreSQL connection string
- `REDIS_HOST`, `REDIS_PORT` — Redis connection
- `JWT_SECRET` — JWT signing secret
- `PESAPAL_CONSUMER_KEY`, `PESAPAL_CONSUMER_SECRET` — Pesapal API credentials
- `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` — Meta WhatsApp API
- `CORS_ORIGIN` — Allowed CORS origin

### Client (.env)
- `VITE_API_URL` — Backend API base URL

## Phased Delivery

| Phase | Weeks | Deliverables |
|-------|-------|-------------|
| 1 | 1–2 | Foundation, Menu, Auth, RBAC |
| 2 | 3–4 | Orders, Pesapal Payments, POS |
| 3 | 5–6 | Reservations, KDS, WhatsApp CRM |
| 4 | 7–8 | Analytics, Shifts, Z-Reports |
| 5 | 9 | Hardening, Go-live |

## License

Proprietary — Dala Stop Over
