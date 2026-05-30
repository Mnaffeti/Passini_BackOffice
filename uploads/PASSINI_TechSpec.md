# PASSINI — Technical Specification

### Ticketing Platform · TSD-v1.2 · May 2026

> **Status:** Ready for implementation
> **Stack:** NestJS · Vite 5 + React 18 · PostgreSQL 17 · Redis 7 · Flutter 3
> **Audience:** Backend, Frontend, Mobile & DevOps engineers

## Table of Contents

1. [System Overview](#1-system-overview)
2. [Development Environment Setup](#2-development-environment-setup)
3. [Database Schema (Prisma)](#3-database-schema-prisma)
4. [API Specifications](#4-api-specifications)
5. [NestJS Module Implementation](#5-nestjs-module-implementation)
6. [Frontend Specifications (Vite + React 18)](#6-frontend-specifications-vite--react-18)
7. [Agent Mobile App (Flutter)](#7-agent-mobile-app-flutter)
8. [Security Implementation](#8-security-implementation)
9. [CI/CD & Deployment](#9-cicd--deployment)
10. [Code Standards & Conventions](#10-code-standards--conventions)
11. [Observability & Monitoring](#11-observability--monitoring)
12. [Cloudflare Waiting Room](#12-cloudflare-waiting-room)

---

## 1. System Overview

### 1.1 Architecture Decisions (from Blueprint)


| ID    | Decision                                | Rationale                                                 |
| ----- | --------------------------------------- | --------------------------------------------------------- |
| AD-01 | **Modular monolith** for V1             | Fast delivery; microservices split possible at >200 req/s |
| AD-03 | **PostgreSQL** as primary store         | ACID transactions critical for tickets & payments         |
| AD-04 | **Redis** (cache + rate-limit + BullMQ) | One tool covers cache, seat locks, and async jobs         |
| AD-05 | **Stateless API** (JWT RS256)           | Horizontal scaling behind load balancer                   |
| AD-06 | **QR = signed JWT + DB validation**     | Signature blocks forgery; DB lookup blocks reuse          |
| AD-09 | **TypeScript everywhere** (API + Web)   | Type safety, shared DTOs, fewer runtime bugs              |
| AD-10 | **Hosted in Tunisia / EU**              | Compliance with Law 2004-63 (data residency)              |

### 1.2 System Components


| Component         | Technology               | URL / Port                   | Role                                     |
| ----------------- | ------------------------ | ---------------------------- | ---------------------------------------- |
| API Backend       | NestJS 10 + TypeScript 5 | `api.passini.tn` / `:3000`   | REST API, business logic                 |
| Customer Web      | Vite 5 + React 18 SPA    | `passini.tn` / `:3001`       | Buyer-facing SPA (client-side rendering) |
| Admin Back-Office | Vite + React 18          | `admin.passini.tn` / `:3002` | Event management & reports               |
| Agent Mobile      | Flutter 3.x              | APK / iOS                    | QR scanner, entry control                |
| Database          | PostgreSQL 17            | `postgres:5432`              | Primary ACID data store                  |
| Cache / Queue     | Redis 7                  | `redis:6379`                 | Sessions, seat locks, BullMQ             |
| Object Storage    | MinIO / AWS S3           | `cdn.passini.tn`             | Ticket PDFs, event images                |
| Reverse Proxy     | Traefik v3               | `80` / `443`                 | Auto-TLS, routing                        |
| CDN / WAF         | Cloudflare               | DNS                          | DDoS protection, cache, Waiting Room     |

### 1.3 Non-Functional Targets


| Target                      | Value                                    |
| --------------------------- | ---------------------------------------- |
| Peak concurrent users       | 5,000                                    |
| QR validation latency (P95) | < 500ms                                  |
| Page load time (LCP)        | < 2s                                     |
| Availability SLA            | ≥ 99.5%                                 |
| Ticket duplication          | **Zero** (Redis lock + ACID transaction) |

---

## 2. Development Environment Setup

### 2.1 Prerequisites


| Tool           | Min Version | Install                                       |
| -------------- | ----------- | --------------------------------------------- |
| Node.js        | 20 LTS      | `nvm install 20`                              |
| pnpm           | 9.x         | `npm install -g pnpm`                         |
| Docker Desktop | 24+         | https://docker.com                            |
| Git            | 2.40+       | `brew install git` / `apt install git`        |
| Flutter SDK    | 3.19+       | https://flutter.dev/docs/get-started/install  |
| VS Code        | Latest      | Extensions: ESLint, Prettier, Prisma, GitLens |

### 2.2 Initial Setup

```bash
# 1. Clone the monorepo
git clone git@github.com:passini/passini.git && cd passini

# 2. Install all dependencies (pnpm workspaces)
pnpm install

# 3. Copy environment files
cp apps/api/.env.example     apps/api/.env
cp apps/web/.env.example     apps/web/.env.local
cp apps/admin/.env.example   apps/admin/.env

# 4. Start infrastructure services (PostgreSQL + Redis + MinIO)
docker compose -f infra/compose/docker-compose.dev.yml up -d

# 5. Run Prisma migrations + seed
pnpm --filter api prisma migrate dev
pnpm --filter api prisma db seed

# 6. Start all apps in dev mode
pnpm dev
```

### 2.3 Environment Variables — API (`apps/api/.env`)

```env
# ── Database ──────────────────────────────────────────────────────────────────
DATABASE_URL=postgresql://passini:passini@localhost:5432/passini_dev
DATABASE_REPLICA_URL=postgresql://passini:passini@localhost:5433/passini_dev

# ── Redis ─────────────────────────────────────────────────────────────────────
REDIS_URL=redis://:redis_password@localhost:6379

# ── JWT (RS256 — asymmetric key pair) ─────────────────────────────────────────
JWT_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----\n...\n-----END RSA PRIVATE KEY-----"
JWT_PUBLIC_KEY="-----BEGIN PUBLIC KEY-----\n...\n-----END PUBLIC KEY-----"
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d
QR_HMAC_SECRET=your_hmac_secret_minimum_32_chars

# ── Object Storage ────────────────────────────────────────────────────────────
S3_ENDPOINT=http://localhost:9000
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin
S3_BUCKET_TICKETS=passini-tickets
S3_BUCKET_ASSETS=passini-assets

# ── Payment Gateways ──────────────────────────────────────────────────────────
# Dev/Staging: Flouci
FLOUCI_APP_TOKEN=your_flouci_token
FLOUCI_APP_SECRET=your_flouci_secret
# Production: Clictopay (fill after Flouci integration is validated)
CLICTOPAY_MERCHANT_ID=your_merchant_id
CLICTOPAY_API_URL=https://ipay.clictopay.com/payment/rest
CLICTOPAY_USERNAME=your_username
CLICTOPAY_PASSWORD=your_password

# ── Email (transactional only — no SMS in V1) ──────────────────────────────
SENDGRID_API_KEY=SG.xxxxxxxxxxxx

# ── App Config ────────────────────────────────────────────────────────────────
NODE_ENV=development
PORT=3000
API_BASE_URL=http://localhost:3000
FRONTEND_URL=http://localhost:3001
ADMIN_URL=http://localhost:3002
CORS_ORIGINS=http://localhost:3001,http://localhost:3002
```

### 2.4 Monorepo Structure

```
passini/
├── apps/
│   ├── api/                      # NestJS backend
│   │   ├── src/
│   │   │   ├── modules/          # Feature modules (auth, events, orders…)
│   │   │   ├── common/           # Guards, decorators, filters, interceptors
│   │   │   ├── config/           # Env validation schema (Joi)
│   │   │   ├── database/         # Prisma service wrapper
│   │   │   ├── main.ts           # Bootstrap (Helmet, CORS, Swagger, Pipes)
│   │   │   └── worker.ts         # BullMQ workers entry point
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   ├── migrations/
│   │   │   └── seed.ts
│   │   └── test/
│   ├── web/                      # Vite 5 + React 18 SPA
│   │   ├── src/
│   │   │   ├── main.tsx          # Entry — mounts <App> inside <AppProvider>
│   │   │   ├── App.tsx           # Root — view-state router, global effects
│   │   │   ├── styles/           # globals.css — design tokens + reset
│   │   │   ├── types/            # Shared TypeScript interfaces
│   │   │   ├── data/             # Seed events, CITIES list, helpers
│   │   │   ├── utils/            # formatPrice, formatDate, generateOrderId
│   │   │   ├── hooks/            # useReveal (IntersectionObserver)
│   │   │   ├── store/            # AppContext, appReducer, actions
│   │   │   ├── components/       # ui/ primitives + layout/ (Header, Footer)
│   │   │   └── features/         # home, events, cart, checkout, confirmation, auth, account
│   │   ├── index.html
│   │   └── vite.config.ts
│   ├── admin/                    # Vite + React SPA
│   │   └── src/
│   │       ├── pages/
│   │       ├── components/
│   │       └── api/
│   └── mobile-agent/             # Flutter app
│       ├── lib/
│       │   ├── features/         # auth, scanner, stats
│       │   ├── core/             # api client, theme, errors
│       │   └── main.dart
│       └── pubspec.yaml
├── packages/
│   ├── shared-types/             # TypeScript DTOs shared between API + web
│   ├── ui/                       # Shared React components
│   └── eslint-config/            # Shared lint rules
├── infra/
│   ├── compose/                  # docker-compose.dev/staging/prod.yml
│   ├── docker/                   # Dockerfiles per app
│   ├── k8s/                      # Kubernetes manifests
│   └── traefik/                  # Traefik config
├── docs/
│   ├── architecture/             # ADRs, diagrams
│   ├── runbooks/                 # DR, on-call procedures
│   └── api/                      # OpenAPI YAML specs
├── .github/workflows/
├── turbo.json
├── pnpm-workspace.yaml
└── package.json
```

---

## 3. Database Schema (Prisma)

### 3.1 Full Schema — `prisma/schema.prisma`

```prisma
generator client {
  provider        = "prisma-client-js"
  previewFeatures = ["fullTextSearch"]
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ── Enums ─────────────────────────────────────────────────────────────────────

enum Role             { CUSTOMER AGENT ADMIN }
enum Category         { SPORT CULTURE }
enum EventStatus      { DRAFT PUBLISHED CANCELLED COMPLETED }
enum OrderStatus      { PENDING PAID FAILED REFUNDED CANCELLED }
enum TicketStatus     { ISSUED USED CANCELLED REFUNDED }
enum PaymentStatus    { INITIATED SUCCESS FAILED REFUNDED }
enum ValidationResult { VALID ALREADY_USED INVALID WRONG_EVENT }

// ── User ──────────────────────────────────────────────────────────────────────

model User {
  id                  String       @id @default(uuid())
  email               String       @unique
  phone               String?      @unique
  passwordHash        String
  firstName           String
  lastName            String
  avatarUrl           String?
  role                Role         @default(CUSTOMER)
  isActive            Boolean      @default(true)
  emailVerified       Boolean      @default(false)
  refreshTokenJti     String?
  passwordResetToken  String?
  passwordResetExp    DateTime?
  createdAt           DateTime     @default(now())
  updatedAt           DateTime     @updatedAt

  orders              Order[]
  validations         Validation[]
  auditLogs           AuditLog[]

  @@index([email])
  @@index([role])
  @@index([phone])
}

// ── Event ─────────────────────────────────────────────────────────────────────

model Event {
  id              String       @id @default(uuid())
  slug            String       @unique
  title           String
  description     String       @db.Text
  category        Category
  subCategory     String?
  venueName       String
  venueAddress    String
  city            String
  startsAt        DateTime
  endsAt          DateTime
  saleStartsAt    DateTime
  saleEndsAt      DateTime
  coverImageUrl   String?
  status          EventStatus  @default(DRAFT)
  createdAt       DateTime     @default(now())
  updatedAt       DateTime     @updatedAt

  ticketTypes     TicketType[]
  orders          Order[]
  validations     Validation[]

  @@index([category, startsAt])
  @@index([status])
  @@index([slug])
}

// ── TicketType ────────────────────────────────────────────────────────────────

model TicketType {
  id            String   @id @default(uuid())
  eventId       String
  name          String   // "VIP", "Standard", "Tribune Nord"
  description   String?
  priceTnd      Decimal  @db.Decimal(10, 3)
  totalSeats    Int
  soldSeats     Int      @default(0)
  maxPerOrder   Int      @default(4)
  sortOrder     Int      @default(0)

  event         Event    @relation(fields: [eventId], references: [id], onDelete: Cascade)
  tickets       Ticket[]

  @@index([eventId])
}

// ── Order ─────────────────────────────────────────────────────────────────────

model Order {
  id              String      @id @default(uuid())
  userId          String
  eventId         String
  totalTnd        Decimal     @db.Decimal(10, 3)
  feeTnd          Decimal     @db.Decimal(10, 3) @default(0)
  discountTnd     Decimal     @db.Decimal(10, 3) @default(0)
  status          OrderStatus @default(PENDING)
  expiresAt       DateTime?   // 10-minute hold window
  promoCode       String?
  idempotencyKey  String?     @unique
  createdAt       DateTime    @default(now())
  updatedAt       DateTime    @updatedAt

  user            User        @relation(fields: [userId], references: [id])
  event           Event       @relation(fields: [eventId], references: [id])
  tickets         Ticket[]
  payment         Payment?

  @@index([userId, status])
  @@index([eventId, status])
  @@index([expiresAt])         // for the cleanup CRON job
}

// ── Ticket ────────────────────────────────────────────────────────────────────

model Ticket {
  id              String       @id @default(uuid())
  orderId         String
  ticketTypeId    String
  qrToken         String       @unique  // HMAC-SHA256 signed JWT
  holderName      String?
  seatLabel       String?
  status          TicketStatus @default(ISSUED)
  issuedAt        DateTime     @default(now())
  usedAt          DateTime?
  validatedById   String?
  pdfUrl          String?      // signed S3 URL

  order           Order        @relation(fields: [orderId], references: [id])
  ticketType      TicketType   @relation(fields: [ticketTypeId], references: [id])

  @@index([qrToken])           // critical — used on every scan
  @@index([status])
  @@index([orderId])
}

// ── Payment ───────────────────────────────────────────────────────────────────

model Payment {
  id            String        @id @default(uuid())
  orderId       String        @unique
  provider      String        // 'flouci' (dev/staging) | 'clictopay' (production)
  providerRef   String        @unique  // gateway transaction ID
  amountTnd     Decimal       @db.Decimal(10, 3)
  status        PaymentStatus
  rawPayload    Json          // full gateway response (audit trail)
  refundedAt    DateTime?
  refundRef     String?
  createdAt     DateTime      @default(now())
  updatedAt     DateTime      @updatedAt

  order         Order         @relation(fields: [orderId], references: [id])

  @@index([providerRef])
}

// ── Validation ────────────────────────────────────────────────────────────────

model Validation {
  id          String           @id @default(uuid())
  ticketId    String
  eventId     String
  agentId     String
  result      ValidationResult
  scannedAt   DateTime         @default(now())

  agent       User             @relation(fields: [agentId], references: [id])
  event       Event            @relation(fields: [eventId], references: [id])

  @@index([eventId, scannedAt])  // for real-time entry stats
  @@index([ticketId])
}

// ── AuditLog ──────────────────────────────────────────────────────────────────

model AuditLog {
  id          String   @id @default(uuid())
  actorId     String
  action      String   // e.g. "event.publish", "order.refund", "user.role_change"
  entityType  String   // "Event" | "Order" | "User" | ...
  entityId    String
  diff        Json?    // before/after snapshot
  ip          String?
  userAgent   String?
  createdAt   DateTime @default(now())

  actor       User     @relation(fields: [actorId], references: [id])

  @@index([entityType, entityId])
  @@index([actorId])
  @@index([createdAt])
}

// ── PromoCode ─────────────────────────────────────────────────────────────────

model PromoCode {
  id              String    @id @default(uuid())
  code            String    @unique
  discountPercent Int
  maxUses         Int?
  usedCount       Int       @default(0)
  eventId         String?   // null = global promo
  validFrom       DateTime?
  validUntil      DateTime?
  isActive        Boolean   @default(true)
  createdAt       DateTime  @default(now())
}
```

### 3.2 Essential Prisma Commands


| Command                                 | Description                      | When to use                       |
| --------------------------------------- | -------------------------------- | --------------------------------- |
| `pnpm prisma migrate dev --name <name>` | Create and apply a migration     | After every`schema.prisma` change |
| `pnpm prisma migrate deploy`            | Apply migrations to prod/staging | In CI/CD pipeline on deploy       |
| `pnpm prisma db seed`                   | Run`prisma/seed.ts`              | Insert initial data               |
| `pnpm prisma studio`                    | Open visual DB browser           | Debug and data exploration        |
| `pnpm prisma generate`                  | Regenerate Prisma client         | After any schema change           |
| `pnpm prisma migrate reset`             | Rebuild DB from scratch          | **Dev only — DESTRUCTIVE**       |

### 3.3 Redis Key Patterns & TTL


| Key Pattern                     | Value                   | TTL             | Purpose                           |
| ------------------------------- | ----------------------- | --------------- | --------------------------------- |
| `event:{id}:stock:{typeId}`     | `int` (available seats) | Until event end | Real-time availability counter    |
| `seat:hold:{typeId}:{orderId}`  | quantity                | 10 min          | Seat locked during checkout       |
| `validation:count:{eventId}`    | `int` (entries)         | Until event end | Live gate entry counter (INCR)    |
| `ratelimit:login:{ip}`          | `int` (attempts)        | 15 min          | Max 5 attempts before block       |
| `ratelimit:scan:{agentId}`      | `1`                     | 1 sec           | 1 scan per 500ms per agent        |
| `refresh_token:{jti}`           | `userId`                | 7 days          | Refresh token allowlist           |
| `payment:idempotency:{provRef}` | `orderId`               | 24 h            | Prevent double webhook processing |

---

## 4. API Specifications

### 4.1 General Conventions


| Convention     | Value                                                                        |
| -------------- | ---------------------------------------------------------------------------- |
| Base URL       | `https://api.passini.tn/v1`                                                  |
| Format         | JSON (`Content-Type: application/json`)                                      |
| Authentication | `Authorization: Bearer {accessToken}`                                        |
| Idempotency    | `Idempotency-Key` header required on `POST /orders` and `POST /payments`     |
| Pagination     | `?page=1&limit=20` → `{ data[], meta: { total, page, limit, totalPages } }` |
| Error format   | RFC 7807 Problem Details                                                     |
| Versioning     | `/v1` in URL — breaking changes get `/v2`                                   |
| Swagger UI     | `https://api.passini.tn/v1/docs` (IP-protected in production)                |

**RFC 7807 Error response:**

```json
{
  "type":     "https://api.passini.tn/errors/insufficient-stock",
  "title":    "Not enough tickets available",
  "status":   409,
  "detail":   "Only 2 VIP seats left, you requested 4",
  "instance": "/v1/orders"
}
```

---

### 4.2 Auth Module — `/v1/auth`

#### `POST /v1/auth/register`

Register a new CUSTOMER account.

**Request body:**

```json
{
  "firstName": "string (min:2, max:50)",
  "lastName":  "string (min:2, max:50)",
  "email":     "string (valid email)",
  "phone":     "string? (E.164 format: +21698123456)",
  "password":  "string (min:10, 1 uppercase, 1 digit, 1 special char)"
}
```

**Response `201`:**

```json
{
  "user":    { "id", "firstName", "lastName", "email", "role": "CUSTOMER", "emailVerified": false },
  "message": "Verification email sent"
}
```

**Errors:** `409` email already exists · `422` validation failed

---

#### `POST /v1/auth/login`

Authenticate and receive tokens.

**Request body:** `{ "email": string, "password": string }`

**Response `200`:**

```json
{
  "accessToken":  "JWT RS256 — 15min expiry",
  "refreshToken": "opaque token — 7d expiry",
  "user": { "id", "firstName", "lastName", "email", "role" }
}
```

**Errors:** `401` invalid credentials · `403` account inactive

---

#### Other Auth Endpoints


| Method | Path                       | Auth | Description                              |
| ------ | -------------------------- | ---- | ---------------------------------------- |
| `POST` | `/v1/auth/refresh`         | —   | Renew access token via refresh token     |
| `POST` | `/v1/auth/logout`          | JWT  | Revoke refresh token (remove from Redis) |
| `POST` | `/v1/auth/forgot-password` | —   | Send password reset email                |
| `POST` | `/v1/auth/reset-password`  | —   | Reset password with email token          |
| `POST` | `/v1/auth/verify-email`    | —   | Verify email with token                  |

---

### 4.3 Events Module — `/v1/events`

#### `GET /v1/events` — List published events

```
Query: ?category=SPORT&city=Tunis&from=2026-06-01&to=2026-12-31&search=olympique&page=1&limit=20
```

**Response `200`:**

```json
{
  "data": [{
    "id", "slug", "title", "category", "subCategory",
    "venueName", "city", "startsAt", "saleEndsAt",
    "coverImageUrl", "status",
    "ticketTypes": [{ "id", "name", "priceTnd", "totalSeats", "availableSeats" }]
  }],
  "meta": { "total": 45, "page": 1, "limit": 20, "totalPages": 3 }
}
```

#### `GET /v1/events/:slug` — Event detail

Returns full event info including **live stock from Redis**.

**Response `200`:**

```json
{
  "id", "slug", "title", "description", "category", "subCategory",
  "venueName", "venueAddress", "city", "startsAt", "endsAt",
  "saleStartsAt", "saleEndsAt", "coverImageUrl", "status",
  "ticketTypes": [{
    "id", "name", "description", "priceTnd",
    "totalSeats", "availableSeats", "maxPerOrder"
  }]
}
```

**Errors:** `404` not found · `403` event not published

#### Admin Event Endpoints (require `ADMIN` role)


| Method   | Path                                        | Description                             |
| -------- | ------------------------------------------- | --------------------------------------- |
| Method   | Path                                        | Description                             |
| -------- | ------                                      | -------------                           |
| `POST`   | `/v1/admin/events`                          | Create event                            |
| `PATCH`  | `/v1/admin/events/:id`                      | Update event                            |
| `PATCH`  | `/v1/admin/events/:id/status`               | Publish / cancel (`DRAFT → PUBLISHED`) |
| `POST`   | `/v1/admin/events/:id/ticket-types`         | Add ticket category                     |
| `PATCH`  | `/v1/admin/events/:id/ticket-types/:typeId` | Update ticket category                  |

---

### 4.4 Orders Module — `/v1/orders`

#### `POST /v1/orders` — Create order and lock seats

> **Header required:** `Idempotency-Key: <uuid>`
> **Auth required:** `CUSTOMER`

**Request body:**

```json
{
  "eventId":   "uuid",
  "items":     [{ "ticketTypeId": "uuid", "quantity": 2 }],
  "promoCode": "SUMMER20"
}
```

**Server logic:**

1. Validate stock via atomic `DECRBY` on Redis key `event:{id}:stock:{typeId}`
2. `BEGIN TRANSACTION`
3. `UPDATE TicketType SET soldSeats += qty WHERE availableSeats >= qty`
4. `INSERT Order { status: PENDING, expiresAt: now() + 10min }`
5. `COMMIT`
6. `SET seat:hold:{typeId}:{orderId} = qty EX 600`

**Response `201`:**

```json
{
  "orderId":     "uuid",
  "totalTnd":    "45.000",
  "feeTnd":      "1.350",
  "discountTnd": "0.000",
  "expiresAt":   "2026-05-28T10:40:00.000Z",
  "items": [{ "ticketTypeId", "name", "quantity", "unitPriceTnd", "subtotalTnd" }]
}
```

**Errors:** `409` insufficient stock · `409` max tickets per user exceeded · `410` sale not open


| Method   | Path             | Auth        | Description                                     |
| -------- | ---------------- | ----------- | ----------------------------------------------- |
| `GET`    | `/v1/orders/:id` | JWT (owner) | Order detail — used for payment status polling |
| `DELETE` | `/v1/orders/:id` | JWT (owner) | Cancel PENDING order — releases seats          |
| `GET`    | `/v1/me/orders`  | JWT         | Authenticated user's order history              |

---

### 4.5 Payments Module — `/v1/payments`

#### `POST /v1/payments/initiate` — Initiate payment

**Request body:** `{ "orderId": "uuid", "provider": "flouci" | "clictopay" }`

> **Dev/Staging:** use `flouci` · **Production:** use `clictopay`

**Response `200`:**

```json
{ "paymentId": "uuid", "redirectUrl": "https://pay.flouci.com/...", "expiresAt": "..." }
```

**Errors:** `404` order not found · `410` order expired · `409` order already paid

#### `POST /v1/payments/webhook/:provider` — Gateway callback

> **Security:** HMAC signature verified before any processing

**Server logic:**

```
1. Verify HMAC signature of payload              → 401 if invalid
2. Check idempotency key in Redis                → 200 OK silently if already processed
3. If SUCCESS:  Order → PAID, generate Tickets, enqueue email confirmation job
4. If FAILED:   Order → FAILED, release seats (Redis INCR + DB soldSeats rollback)
5. Always respond 200 OK (prevent gateway retries on our own errors)
```


| Method | Path                      | Auth    | Description                           |
| ------ | ------------------------- | ------- | ------------------------------------- |
| `POST` | `/v1/payments/:id/refund` | `ADMIN` | Trigger refund via gateway            |
| `GET`  | `/v1/payments/:id`        | `ADMIN` | Payment detail + raw provider payload |

---

### 4.6 Tickets Module — `/v1/tickets`

#### `GET /v1/me/tickets` — Customer's tickets

**Response `200`:**

```json
{
  "data": [{
    "id", "status", "issuedAt", "usedAt",
    "qrUrl":   "/v1/tickets/{id}/qr.png",
    "pdfUrl":  "https://cdn.passini.tn/tickets/... (signed URL, 1h expiry)",
    "event":   { "title", "startsAt", "venueName", "city" },
    "ticketType": { "name", "seatLabel" }
  }]
}
```

#### `GET /v1/tickets/:id/qr.png`

Returns the QR code as a PNG image.

- **Auth:** ticket owner only
- **Response:** `image/png` — QR encodes the HMAC-signed JWT
- **Cache:** `Cache-Control: private, max-age=300`

---

### 4.7 Validation Module — `/v1/agent`

#### `POST /v1/agent/validate` — Scan and validate a ticket

> **Auth required:** `AGENT` role

**Request body:** `{ "qrToken": "string", "eventId": "uuid" }`

**Server logic (atomic — `SELECT FOR UPDATE`):**

```
1. Verify JWT signature of qrToken       → result: INVALID
2. Decode payload → extract tid + eid
3. Check eid matches eventId             → result: WRONG_EVENT
4. SELECT ticket FOR UPDATE WHERE id = tid
5. If ticket.status = 'USED'             → result: ALREADY_USED
6. UPDATE ticket SET status='USED', usedAt=now(), validatedById=agentId
7. INCR Redis validation:count:{eventId}
8. INSERT Validation row for full audit trail
```

**Response `200`:**

```json
{
  "result": "VALID" | "ALREADY_USED" | "INVALID" | "WRONG_EVENT",
  "ticket": { "holderName", "ticketType": { "name" }, "event": { "title" } }
}
```

#### `GET /v1/agent/events/:id/stats`

Real-time entry stats for an event.

```json
{ "eventId", "totalTickets", "validatedCount", "remainingCount", "lastScanAt" }
```

---

### 4.8 Reports Module — `/v1/admin/reports`


| Method  | Path                                           | Role             | Description                             |
| ------- | ---------------------------------------------- | ---------------- | --------------------------------------- |
| `GET`   | `/v1/admin/reports/sales?eventId=`             | `ADMIN`          | Sales report (revenue, tickets by type) |
| `GET`   | `/v1/admin/reports/attendance?eventId=`        | `ADMIN`, `AGENT` | Real-time attendance dashboard          |
| `GET`   | `/v1/admin/reports/export?eventId=&format=csv` | `ADMIN`          | Streamed CSV/Excel export               |
| `GET`   | `/v1/admin/users`                              | `ADMIN`          | Paginated user list with filters        |
| `PATCH` | `/v1/admin/users/:id/status`                   | `ADMIN`          | Activate / deactivate user              |

---

## 5. NestJS Module Implementation

### 5.1 Module File Structure

```
src/modules/events/
├── events.module.ts          # @Module({ imports, controllers, providers })
├── events.controller.ts      # @Controller('events') — routes + Swagger decorators
├── events.service.ts         # Business logic
├── events.repository.ts      # Prisma data access layer (optional separation)
├── dto/
│   ├── create-event.dto.ts   # class-validator decorators
│   ├── update-event.dto.ts   # PartialType(CreateEventDto)
│   └── event-response.dto.ts # @Expose() for serialization
└── tests/
    ├── events.service.spec.ts
    └── events.controller.spec.ts
```

### 5.2 Guards and Decorators

```typescript
// src/common/guards/jwt-auth.guard.ts
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}

// src/common/guards/roles.guard.ts
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.get<Role[]>('roles', context.getHandler());
    if (!roles) return true; // public endpoint
    const user = context.switchToHttp().getRequest().user;
    return roles.includes(user.role);
  }
}

// src/common/decorators/roles.decorator.ts
export const Roles = (...roles: Role[]) => SetMetadata('roles', roles);

// src/common/decorators/current-user.decorator.ts
export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) =>
    ctx.switchToHttp().getRequest().user,
);

// Usage on a controller endpoint:
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Post('admin/events')
async createEvent(
  @Body() dto: CreateEventDto,
  @CurrentUser() user: User,
) { ... }
```

### 5.3 Global Exception Filter (RFC 7807)

```typescript
// src/common/filters/global-exception.filter.ts
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx    = host.switchToHttp();
    const res    = ctx.getResponse<Response>();
    const req    = ctx.getRequest<Request>();
    const status = exception instanceof HttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    if (status >= 500) this.logger.error(exception);

    res.status(status).json({
      type:     `https://api.passini.tn/errors/${this.toSlug(exception)}`,
      title:    exception['message'] ?? 'Internal Server Error',
      status,
      detail:   exception['response']?.message ?? exception['message'],
      instance: req.url,
    });
  }
}
```

### 5.4 BullMQ Async Job Queues


| Queue           | Job Name              | Trigger           | Worker Action                         |
| --------------- | --------------------- | ----------------- | ------------------------------------- |
| `notifications` | `email.ticket`        | Payment confirmed | Generate PDF, send via SendGrid       |
| `notifications` | `email.confirmation`  | Order created     | Send order summary email              |
| `notifications` | `email.refund`        | Refund triggered  | Send refund confirmation              |
| `tickets`       | `ticket.generate-pdf` | Payment confirmed | Render PDF + upload to S3             |
| `cleanup`       | `order.expire`        | CRON every 2 min  | Expire PENDING orders + release seats |

```typescript
// Enqueue from PaymentsService after successful payment
await this.notificationsQueue.add(
  'email.ticket',
  { orderId: order.id, userId: order.userId, tickets: issuedTickets },
  { attempts: 3, backoff: { type: 'exponential', delay: 2000 } },
);

// Worker in worker.ts
@Processor('notifications')
export class NotificationsWorker {
  @Process('email.ticket')
  async handleEmailTicket(job: Job<EmailTicketPayload>) {
    const { orderId, userId, tickets } = job.data;
    const user = await this.usersService.findById(userId);
    const pdfs = await Promise.all(
      tickets.map(t => this.ticketsService.getSignedPdfUrl(t.id)),
    );
    await this.emailService.sendTicketsEmail(user.email, { tickets, pdfs });
  }
}
```

### 5.5 Seat Lock Flow (Order Creation)

```typescript
// orders.service.ts — atomic seat reservation
async createOrder(userId: string, dto: CreateOrderDto): Promise<Order> {
  // 1. Atomically decrement Redis stock
  for (const item of dto.items) {
    const key = `event:${dto.eventId}:stock:${item.ticketTypeId}`;
    const remaining = await this.redis.decrby(key, item.quantity);
    if (remaining < 0) {
      await this.redis.incrby(key, item.quantity); // rollback Redis
      throw new ConflictException('Insufficient stock');
    }
  }

  // 2. Persist in DB with row-level lock
  return this.prisma.$transaction(async (tx) => {
    for (const item of dto.items) {
      const type = await tx.ticketType.findUnique({
        where: { id: item.ticketTypeId },
        select: { soldSeats: true, totalSeats: true },
      });
      if (type.totalSeats - type.soldSeats < item.quantity) {
        throw new ConflictException('Insufficient stock');
      }
      await tx.ticketType.update({
        where: { id: item.ticketTypeId },
        data: { soldSeats: { increment: item.quantity } },
      });
    }
    return tx.order.create({ data: { userId, ...dto, expiresAt: addMinutes(new Date(), 10) } });
  });
}
```

---

## 6. Frontend Specifications (Vite + React 18)

### 6.1 Tech Stack


| Layer      | Choice                                | Notes                                             |
| ---------- | ------------------------------------- | ------------------------------------------------- |
| Build tool | **Vite 5** + `@vitejs/plugin-react`   | Fast HMR, native ESM, optimized production builds |
| Language   | **TypeScript 5** (strict mode)        | All types defined in`src/types/index.ts`          |
| UI         | **React 18** — no component library  | All components are custom-built                   |
| State      | **React Context + useReducer**        | Single`AppState`, no external state library       |
| Styling    | **Plain CSS** — global design tokens | CSS custom properties in`globals.css`             |
| Routing    | **Custom view-state machine**         | No router library —`dispatch({ type: 'ROUTE' })` |

### 6.2 Project Structure

```
src/
├── main.tsx              # Entry — mounts <App> inside <AppProvider>
├── App.tsx               # Root — switches on state.view.name
│
├── styles/
│   └── globals.css       # Design tokens (CSS vars), reset, utility classes
│
├── types/
│   └── index.ts          # All shared TypeScript interfaces and enums
│
├── data/
│   └── events.ts         # Seed events, CITIES list, eventById() helper
│
├── utils/
│   └── formatting.ts     # formatPrice, formatDate, generateOrderId, generateSeatNum
│
├── hooks/
│   └── useReveal.ts      # IntersectionObserver hook for scroll-reveal animations
│
├── store/
│   ├── AppContext.tsx     # AppProvider + useAppContext hook
│   ├── appReducer.ts     # AppState shape, pure reducer, initialState
│   ├── actions.ts        # AppAction discriminated union (all action types)
│   └── index.ts          # Re-exports
│
├── components/
│   ├── ui/               # Stateless, reusable primitives
│   │   ├── Icon/         # SVG icon system — 30+ named icons (IconName union type)
│   │   ├── EventCard/    # Card used in grids across Home and Listing
│   │   ├── EventPoster/  # Gradient poster tile with emoji fallback
│   │   ├── StarRating/   # Read-only star display
│   │   ├── HeartButton/  # Save/unsave toggle (dispatches TOGGLE_SAVED)
│   │   ├── QrCode/       # Pure-CSS QR placeholder
│   │   ├── Stepper/      # Quantity +/− control
│   │   ├── Reveal/       # Scroll-reveal wrapper (uses useReveal hook)
│   │   ├── Field/        # Labelled form input with error state
│   │   └── index.ts      # Re-exports all primitives
│   │
│   └── layout/
│       ├── Header/       # Sticky nav — SearchPill, UserMenu, cart badge
│       └── Footer/       # Site footer
│
└── features/             # Self-contained feature modules
    ├── home/             # Hero, HeroTicker, CategoryStrip, WhyStrip
    ├── events/           # ListingPage, EventDetailPage, SeatMap (SVG)
    ├── cart/             # CartDrawer — slide-in, subtotal + fees
    ├── checkout/         # 3-step flow: Info → Payment → Review
    ├── confirmation/     # Success hero, e-ticket stubs, QR modal
    ├── auth/             # AuthModal — login/signup with validation
    ├── account/          # 6-tab dashboard: tickets, payments, saved, profile, settings
    └── tweaks/           # Developer panel (see §6.7 — hidden in production)
```

### 6.3 View-State Routing

There is **no router library**. Navigation is managed through a `view` object in the global reducer. `App.tsx` switches on `state.view.name` to render the correct feature page.

```typescript
// src/types/index.ts
type ViewName = 'home' | 'listing' | 'detail' | 'checkout' | 'confirmation' | 'account';

interface View {
  name:   ViewName;
  event?: Event;   // populated when navigating to 'detail'
  order?: Order;   // populated when navigating to 'confirmation'
  tab?:   string;  // populated when navigating to a specific account tab
}
```

```typescript
// App.tsx — view renderer
switch (state.view.name) {
  case 'home':         return <HomePage />;
  case 'listing':      return <ListingPage />;
  case 'detail':       return <EventDetailPage event={state.view.event!} />;
  case 'checkout':     return <CheckoutPage />;
  case 'confirmation': return <ConfirmationPage order={state.view.order!} />;
  case 'account':      return <AccountPage tab={state.view.tab} />;
}
```

```typescript
// How to navigate — anywhere in the app:
const { dispatch } = useAppContext();

// Go to home
dispatch({ type: 'ROUTE', payload: { name: 'home' } });

// Go to event detail
dispatch({ type: 'ROUTE', payload: { name: 'detail', event } });

// Go to account on a specific tab
dispatch({ type: 'ROUTE', payload: { name: 'account', tab: 'tickets' } });
```

### 6.4 Global State — AppState

All application state lives in a single `AppState` managed by `useReducer`. Access it anywhere with `useAppContext()`.

```typescript
// src/store/appReducer.ts
interface AppState {
  view:           View;
  activeTab:      'all' | 'sports' | 'festivals';
  cart:           CartItem[];
  orders:         Order[];
  saved:          Set<string>;          // Set of event IDs
  user:           User | null;
  authModal:      AuthMode | null;      // null = closed | 'login' | 'signup'
  paymentHistory: Payment[];
  cartOpen:       boolean;
  scrolled:       boolean;              // true once user has scrolled > 60px
}
```

**Action types reference (`src/store/actions.ts`):**


| Action type        | Payload                          | Effect                     |
| ------------------ | -------------------------------- | -------------------------- |
| `ROUTE`            | `{ name, event?, order?, tab? }` | Change current view        |
| `ADD_TO_CART`      | `CartItem`                       | Add item, open cart drawer |
| `REMOVE_FROM_CART` | `{ id: string }`                 | Remove item from cart      |
| `UPDATE_QUANTITY`  | `{ id, quantity }`               | Update item quantity       |
| `CLEAR_CART`       | —                               | Empty the cart             |
| `SET_CART_OPEN`    | `boolean`                        | Open / close cart drawer   |
| `TOGGLE_SAVED`     | `{ eventId: string }`            | Toggle event in saved set  |
| `SET_USER`         | `User | null`                    | Login / logout             |
| `SET_AUTH_MODAL`   | `AuthMode | null`                | Open / close auth modal    |
| `SET_ACTIVE_TAB`   | `'all' | 'sports' | 'festivals'` | Filter category tab        |
| `ADD_ORDER`        | `Order`                          | Append confirmed order     |
| `SET_SCROLLED`     | `boolean`                        | Track header scroll state  |

### 6.5 Design Tokens (`src/styles/globals.css`)

All CSS custom properties are declared at `:root` and used across every component via `var()`. **Never hardcode colours or spacing values.**

```css
:root {
  /* Brand */
  --primary:           #1D4ED8;
  --primary-active:    #1E40AF;
  --primary-disabled:  #93C5FD;

  /* Category (overridden at runtime by Tweaks panel) */
  --sports:            #16A34A;
  --sports-soft:       #DCFCE7;
  --festivals:         #D97706;
  --festivals-soft:    #FEF3C7;

  /* Surface */
  --canvas:            #FFFFFF;
  --surface-soft:      #F8FAFC;
  --surface-strong:    #E2E8F0;
  --surface-ink:       #1E293B;

  /* Text */
  --ink:               #0F172A;
  --body:              #334155;
  --muted:             #64748B;
  --muted-soft:        #94A3B8;

  /* Semantic */
  --error:             #DC2626;
  --success:           #16A34A;
  --warning:           #D97706;

  /* Radius */
  --r-sm:   4px;   --r-md:   8px;
  --r-lg:   12px;  --r-xl:   16px;
  --r-full: 9999px;

  /* Spacing */
  --s-xxs: 4px;   --s-xs:  8px;  --s-sm:  12px;
  --s-md:  16px;  --s-lg:  24px; --s-xl:  32px;
  --s-2xl: 48px;  --s-section: 80px;

  /* Shadows */
  --shadow-card: 0 1px 3px rgba(0,0,0,.08), 0 1px 2px rgba(0,0,0,.06);
  --shadow-pop:  0 10px 25px rgba(0,0,0,.12);

  /* Fonts */
  --font-display: 'Inter', sans-serif;
  --font-ui:      'Inter', sans-serif;
  --font-mono:    'JetBrains Mono', monospace;
}
```

### 6.6 API Client (`src/lib/api-client.ts`)

```typescript
import axios from 'axios';
import { getAccessToken, refreshTokens, clearSession } from './auth';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,   // Vite env var (not NEXT_PUBLIC_)
  timeout: 10_000,
});

// Attach Bearer token to every request
apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();   // retrieved from memory (module-level var)
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-refresh on 401
apiClient.interceptors.response.use(
  (res) => res,
  async (err) => {
    if (err.response?.status === 401 && !err.config._retry) {
      err.config._retry = true;
      try {
        await refreshTokens();
        return apiClient(err.config);
      } catch {
        clearSession();
        dispatch({ type: 'SET_USER', payload: null });   // clear UI state
      }
    }
    return Promise.reject(err);
  },
);

export default apiClient;
```

**Vite environment variables** (`apps/web/.env`):

```env
VITE_API_URL=http://localhost:3000/v1
VITE_ENVIRONMENT=development
```

> All Vite env vars must be prefixed `VITE_` to be exposed to the client bundle.

### 6.7 Auth Token Storage


| Token              | Storage                                    | Rationale                                             |
| ------------------ | ------------------------------------------ | ----------------------------------------------------- |
| Access token (JWT) | Module-level JS variable (memory)          | Not persisted — XSS cannot exfiltrate                |
| Refresh token      | `httpOnly; Secure; SameSite=Strict` cookie | JS-inaccessible — CSRF protected by SameSite         |
| Mobile (Flutter)   | `flutter_secure_storage`                   | Keychain (iOS) / EncryptedSharedPreferences (Android) |

### 6.8 Developer Tweaks Panel

The Tweaks panel (`src/features/tweaks/`) is a **floating developer tool** built into the app for local development and design review. It is **excluded from production builds** via an env guard.

**Activation:**

```javascript
// In browser console or from a parent frame:
window.postMessage({ type: '__activate_edit_mode' }, '*')
```

**Capabilities:**


| Feature              | Description                                                                                                        |
| -------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Palette switcher     | Live-swap`--sports` / `--festivals` CSS vars from predefined palette maps (`src/features/tweaks/data/palettes.ts`) |
| One-click navigation | Jump to any`ViewName` and any sub-state (e.g. account tab, specific event detail) without clicking through the UI  |
| State inspector      | Read-only display of current`AppState` snapshot                                                                    |

**Production guard** in `App.tsx`:

```tsx
{import.meta.env.DEV && <TweaksPanel />}
```

This ensures the panel is **tree-shaken out** of the production bundle entirely — zero footprint in prod.

---

## 7. Agent Mobile App (Flutter)

### 7.1 Project Structure

```
lib/
├── main.dart
├── core/
│   ├── api/             # Dio HTTP client + interceptors
│   ├── auth/            # Secure token storage (flutter_secure_storage)
│   ├── errors/          # Failure classes (NetworkFailure, AuthFailure…)
│   └── theme/           # Colors, typography, MaterialTheme
├── features/
│   ├── auth/
│   │   ├── data/        # AuthRepository (Dio)
│   │   ├── domain/      # LoginUseCase
│   │   └── presentation/  # LoginScreen + Riverpod providers
│   ├── scanner/
│   │   ├── data/        # ValidationRepository
│   │   ├── domain/      # ValidateTicketUseCase
│   │   └── presentation/
│   │       ├── scanner_screen.dart   # MobileScanner widget
│   │       └── result_screen.dart    # VALID / ALREADY_USED / INVALID result
│   └── stats/
│       └── presentation/  # EventStatsScreen — live entry counts
└── shared/
    ├── widgets/           # Reusable components (StatusBadge, TicketCard…)
    └── providers/         # Global Riverpod providers
```

### 7.2 QR Scan Flow

```dart
// scanner_screen.dart
MobileScanner(
  onDetect: (capture) async {
    final qrToken = capture.barcodes.first.rawValue!;

    // Throttle: block if last scan was < 500ms ago
    if (!_canScan()) return;
    _lastScanTime = DateTime.now();

    final result = await ref
      .read(validateTicketProvider.notifier)
      .validate(qrToken: qrToken, eventId: widget.eventId);

    // Haptic + audio feedback
    switch (result) {
      case ValidationResult.valid:
        HapticFeedback.lightImpact();
        _playSound('success');
      default:
        HapticFeedback.heavyImpact();
        _playSound('error');
    }

    // Navigate to result screen for 2.5s then auto-return
    context.pushReplacement(ResultScreen(result: result));
  },
)
```

### 7.3 Offline Mode

The agent app supports offline validation for scenarios with no connectivity:

1. **Pre-load:** Before the event, call `GET /agent/events/:id/tickets` to sync ticket data into local **Drift (SQLite)** database
2. **Offline validate:** If network is unavailable, validate the JWT signature locally using the embedded public key, then check against the local SQLite DB
3. **Sync queue:** Offline validations are queued locally and synced to the server via `POST /agent/validate/sync` when connectivity is restored
4. **Conflict resolution:** Server-side wins — if a ticket was already used online, the offline validation is logged as `CONFLICT`

> ⚠️ **Important:** Sync the local DB at least 30 minutes before the event starts. Do not rely on offline mode as a primary path.

---

## 8. Security Implementation

### 8.1 QR Token Generation

```typescript
// tickets.service.ts
async generateQrToken(ticketId: string, eventId: string): Promise<string> {
  const payload = {
    tid: ticketId,   // opaque UUID — no PII
    eid: eventId,
    iss: 'passini.tn',
    iat: Math.floor(Date.now() / 1000),
    // No 'exp' — ticket validity is controlled by DB status, not token expiry
  };

  return this.jwtService.sign(payload, {
    secret:    this.config.get('QR_HMAC_SECRET'),
    algorithm: 'HS256',
  });
}

async generateQrPng(qrToken: string): Promise<Buffer> {
  return QRCode.toBuffer(qrToken, {
    errorCorrectionLevel: 'M',
    margin: 2,
    width:  400,
    color: { dark: '#0F2A56', light: '#FFFFFF' },
  });
}
```

### 8.2 Security Checklist


| Item                                                   | Priority | Module / File                                |
| ------------------------------------------------------ | -------- | -------------------------------------------- |
| HTTPS + HSTS preload (Traefik ACME Let's Encrypt)      | Critical | `infra/traefik/traefik.yml`                  |
| Helmet.js (CSP, X-Frame-Options, HSTS)                 | Critical | `main.ts` — `app.use(helmet())`             |
| CORS allowlist (frontend + admin URLs only)            | Critical | `main.ts` — `app.enableCors({ origin })`    |
| Redis-based rate limiting (per IP + per user)          | Critical | `common/middleware/rate-limit.middleware.ts` |
| Argon2id for password hashing                          | Critical | `auth/auth.service.ts`                       |
| Input validation via class-validator on all DTOs       | Critical | All`modules/*/dto/*.ts`                      |
| Parameterized queries via Prisma (zero raw SQL)        | Critical | All Prisma queries                           |
| JWT RS256 asymmetric key pair (15min access token)     | High     | `auth/strategies/jwt.strategy.ts`            |
| Payment webhook HMAC signature verification            | Critical | `payments/payments.service.ts`               |
| RolesGuard on all admin / agent endpoints              | Critical | `common/guards/roles.guard.ts`               |
| Audit log for all admin actions                        | High     | `common/interceptors/audit.interceptor.ts`   |
| Secrets via env vars + Doppler in production           | Critical | `config/env.validation.ts` (Joi schema)      |
| `npm audit` + Snyk scanning in CI                      | High     | `.github/workflows/ci.yml`                   |
| SBOM generation per release (Syft)                     | High     | `.github/workflows/release.yml`              |
| Penetration test before launch                         | Critical | External security audit                      |
| GDPR / Law 2004-63 — data export + deletion endpoints | High     | `users/users.controller.ts`                  |

---

## 9. CI/CD & Deployment

### 9.1 GitHub Actions Pipeline

```yaml
# .github/workflows/ci.yml
name: CI
on:
  push:
    branches: ['**']
  pull_request:
    branches: [develop, main]

jobs:
  lint-and-typecheck:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v3
      - run: pnpm install --frozen-lockfile
      - run: pnpm lint
      - run: pnpm type-check

  test:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:17-alpine
        env:
          POSTGRES_DB:       passini_test
          POSTGRES_USER:     test
          POSTGRES_PASSWORD: test
      redis:
        image: redis:7-alpine
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v3
      - run: pnpm install --frozen-lockfile
      - run: pnpm --filter api prisma migrate deploy
        env:
          DATABASE_URL: postgresql://test:test@localhost:5432/passini_test
      - run: pnpm test:ci

  build-and-push:
    if: github.ref == 'refs/heads/develop' || github.ref == 'refs/heads/main'
    needs: [lint-and-typecheck, test]
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: docker/setup-buildx-action@v3
      - uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      - name: Build and push images
        run: |
          TAG=${{ github.sha }}
          docker buildx build --platform linux/amd64 \
            -t ghcr.io/passini/api:$TAG \
            -f infra/docker/Dockerfile.api --push .
          docker buildx build --platform linux/amd64 \
            -t ghcr.io/passini/web:$TAG \
            -f infra/docker/Dockerfile.web --push .

  deploy-staging:
    if: github.ref == 'refs/heads/develop'
    needs: build-and-push
    runs-on: ubuntu-latest
    steps:
      - name: SSH deploy to staging
        run: |
          ssh ops@staging.passini.tn \
            'cd /srv/passini && TAG=${{ github.sha }} \
             docker stack deploy -c docker-compose.prod.yml passini'

  deploy-production:
    if: github.ref == 'refs/heads/main'
    needs: build-and-push
    runs-on: ubuntu-latest
    environment: production   # requires manual approval
    steps:
      - name: Blue-green deploy to production
        run: |
          ssh ops@passini.tn \
            'cd /srv/passini && TAG=${{ github.sha }} \
             ./scripts/blue-green-deploy.sh'
      - name: Run smoke tests
        run: pnpm --filter api test:smoke
```

### 9.2 Environment Promotion Flow

```
feature/branch  →  develop  →  main
     ↓                ↓           ↓
   lint/test      staging      production
                  (auto)     (manual gate)
```

### 9.3 Conventional Commits


| Type       | Usage                   | Example                                          |
| ---------- | ----------------------- | ------------------------------------------------ |
| `feat`     | New feature             | `feat(orders): add promo code support`           |
| `fix`      | Bug fix                 | `fix(auth): refresh token not cleared on logout` |
| `perf`     | Performance improvement | `perf(events): add Redis cache for listings`     |
| `refactor` | Code refactor           | `refactor(payments): extract gateway factory`    |
| `test`     | Tests                   | `test(tickets): add QR generation unit tests`    |
| `docs`     | Documentation           | `docs(api): update webhook endpoint description` |
| `chore`    | Maintenance             | `chore: upgrade prisma to 5.14`                  |
| `ci`       | CI/CD changes           | `ci: add staging smoke test step`                |

---

## 10. Code Standards & Conventions

### 10.1 Naming Conventions


| Context               | Convention                  | Example                                    |
| --------------------- | --------------------------- | ------------------------------------------ |
| NestJS files          | kebab-case                  | `events.service.ts`, `create-event.dto.ts` |
| TypeScript classes    | PascalCase                  | `EventsService`, `CreateEventDto`          |
| Variables & functions | camelCase                   | `ticketTypeId`, `createOrder()`            |
| Global constants      | SCREAMING_SNAKE_CASE        | `MAX_TICKETS_PER_ORDER = 4`                |
| Prisma models         | PascalCase                  | `TicketType`, `AuditLog`                   |
| Prisma fields         | camelCase                   | `totalSeats`, `soldSeats`                  |
| API endpoints         | kebab-case                  | `/ticket-types`, `/forgot-password`        |
| React components      | PascalCase                  | `EventCard.tsx`, `TicketList.tsx`          |
| Flutter widgets       | PascalCase                  | `ScannerScreen.dart`, `ResultWidget.dart`  |
| Git branches          | `feat/[ticket]-description` | `feat/PASS-42-add-promo-codes`             |

### 10.2 DTO Template

```typescript
// dto/create-order.dto.ts
import {
  IsUUID, IsArray, ValidateNested, IsInt, Min, Max, IsOptional, IsString,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class OrderItemDto {
  @ApiProperty({ description: 'Ticket type UUID', example: 'uuid-v4' })
  @IsUUID()
  ticketTypeId: string;

  @ApiProperty({ description: 'Quantity to purchase (1–4)', minimum: 1, maximum: 4 })
  @IsInt()
  @Min(1)
  @Max(4)
  quantity: number;
}

export class CreateOrderDto {
  @ApiProperty({ example: 'uuid-v4' })
  @IsUUID()
  eventId: string;

  @ApiProperty({ type: [OrderItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];

  @ApiPropertyOptional({ example: 'SUMMER20' })
  @IsOptional()
  @IsString()
  promoCode?: string;
}
```

### 10.3 Testing Strategy


| Type              | Tool                       | Target                                 | Coverage Goal        |
| ----------------- | -------------------------- | -------------------------------------- | -------------------- |
| Unit tests        | Jest                       | Services, use cases, utils             | ≥ 80%               |
| Integration tests | Jest + Supertest + test DB | Controllers, full endpoint flow        | ≥ 60%               |
| E2E tests         | Playwright (web)           | Full purchase journey, login, checkout | Critical paths       |
| Load tests        | k6 or Artillery            | `POST /orders`, `POST /agent/validate` | 5,000 req/s for 2min |
| Security tests    | OWASP ZAP (CI)             | Full API surface                       | OWASP Top 10         |

### 10.4 Pull Request Checklist

Before marking a PR ready for review:

- [ ]  All existing tests pass (`pnpm test`)
- [ ]  New code has unit tests (≥ 80% coverage on changed files)
- [ ]  TypeScript compiles with zero errors (`pnpm type-check`)
- [ ]  Lint passes (`pnpm lint`)
- [ ]  Swagger decorators added to new endpoints
- [ ]  Migration file included for schema changes
- [ ]  No secrets or credentials in code
- [ ]  Conventional commit message used
- [ ]  Self-reviewed the diff

---

## 11. Observability & Monitoring

### 11.1 Structured Logs (Pino)

Every log entry **must** contain these fields:

```json
{
  "timestamp":  "2026-05-28T10:30:00.000Z",
  "level":      "info | warn | error",
  "service":    "api | worker | web",
  "requestId":  "uuid-per-request",
  "traceId":    "opentelemetry-trace-id",
  "userId":     "uuid-if-authenticated",
  "message":    "Order created successfully"
}
```

**Fields forbidden in logs (sensitive data):**

- `passwordHash`, `qrToken` (full value), `rawPayload` (payment), `accessToken`, `refreshToken`

### 11.2 Prometheus Metrics


| Metric                                      | Type      | Alert Threshold                  |
| ------------------------------------------- | --------- | -------------------------------- |
| `http_request_duration_seconds`             | histogram | P95 > 2s for 5 min               |
| `http_requests_total{status=~"5.."}`        | counter   | Error rate > 1% over 5 min       |
| `tickets_validated_total{result="INVALID"}` | counter   | > 10 INVALID scans/min per event |
| `payments_total{status="FAILED"}`           | counter   | Failure rate > 5% over 15 min    |
| `db_pool_active / db_pool_idle`             | gauge     | Active pool > 90% capacity       |
| `queue_jobs_waiting{queue="notifications"}` | gauge     | Backlog > 1,000 jobs             |
| `order_lock_timeout_total`                  | counter   | Any occurrence = critical bug    |

### 11.3 Grafana Dashboards

1. **System Overview** — req/s, error rate, latency P50/P95/P99
2. **Business** — tickets sold today, revenue, conversion rate
3. **Event-Day Live** — entries/min per event, agent scan activity, anomalies
4. **Infrastructure** — CPU, RAM, disk, DB connections, BullMQ queue depths

### 11.4 Alerting Rules (Prometheus Alertmanager → Slack + email)

```yaml
# Critical — page immediately
- alert: APIDown
  expr: up{job="api"} == 0
  for: 2m

- alert: DatabaseUnreachable
  expr: pg_up == 0
  for: 1m

- alert: HighErrorRate
  expr: rate(http_requests_total{status=~"5.."}[5m]) / rate(http_requests_total[5m]) > 0.01
  for: 5m

# Warning — notify during business hours
- alert: SlowAPI
  expr: histogram_quantile(0.95, http_request_duration_seconds_bucket) > 2
  for: 5m

- alert: PaymentWebhookFailures
  expr: increase(payments_total{status="FAILED"}[15m]) > 5
  for: 1m
```

---

## Quick Reference


| If you need to…       | Use…                                                             |
| ---------------------- | ----------------------------------------------------------------- |
| Add a new API endpoint | NestJS controller + service + DTO with class-validator decorators |
| Add a DB field         | Edit`schema.prisma` → `npx prisma migrate dev --name <name>`     |
| Run a background job   | BullMQ producer in service + processor in`worker.ts`              |
| Cache something        | Redis via`@nestjs/cache-manager` or direct `ioredis`              |
| Send an email          | Enqueue`email.*` job; worker calls SendGrid                       |
| Add a payment provider | Implement`PaymentGateway` interface, register in factory          |
| Add a role permission  | Update`Role` enum + `RolesGuard` matrix                           |
| Track a new metric     | `prom-client` counter/histogram + Grafana panel                   |
| Roll back a release    | Revert Docker tag in compose file →`docker stack deploy`         |
| Debug a failed job     | Check BullMQ dashboard at`/admin/queues` (Bull Board)             |

---

*PASSINI Technical Specification — TSD-v1.2 · May 2026*
*For questions, contact the technical architect.*

---

## 12. Cloudflare Waiting Room

Cloudflare Waiting Room is the **primary mechanism** to protect PASSINI from traffic surges during ticket sale openings. When thousands of users arrive simultaneously (e.g. a popular football match goes on sale), the Waiting Room queues excess visitors and lets them in at a controlled rate — preventing your API, database, and payment gateway from being overwhelmed.

### 12.1 How It Works

```
User arrives at passini.tn/events/:slug
         │
         ▼
Cloudflare edge evaluates:
  - Is a Waiting Room active for this path?
  - Is current active session count < totalActiveUsers?
         │
   ┌─────┴──────┐
   YES           NO (queue full)
   │             │
   ▼             ▼
User accesses   User sees Waiting Room page
the site        (estimated wait time shown)
                 │
                 ▼
         When slot opens → auto-redirect
         to original URL (no action needed)
```

### 12.2 Cloudflare Dashboard Configuration

Navigate to: **Cloudflare Dashboard → passini.tn → Traffic → Waiting Room → Create**


| Field                       | Value                | Notes                                           |
| --------------------------- | -------------------- | ----------------------------------------------- |
| **Name**                    | `passini-sale-queue` | Identifier for this waiting room                |
| **Hostname**                | `passini.tn`         | Your customer-facing domain                     |
| **Path**                    | `/events/*`          | Covers all event detail pages                   |
| **Total active users**      | `3000`               | Max concurrent users in the site at once        |
| **New users per minute**    | `200`                | Rate at which queued users are admitted         |
| **Session duration**        | `10` minutes         | How long a session slot is held                 |
| **Disable session renewal** | OFF                  | Users keep their slot while active              |
| **Queue method**            | `fifo`               | First in, first out — fairest for ticket sales |
| **JSON response**           | OFF                  | Use Waiting Room HTML template                  |
| **Cookie suffix**           | `passini`            | Avoids collisions with other apps               |

### 12.3 Custom Waiting Room HTML Template

Create a branded waiting room page via **Waiting Room → Edit → Customize waiting room**:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PASSINI — You're in the queue</title>
  <meta http-equiv="refresh" content="30" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: Arial, sans-serif;
      background: #0F2A56;
      color: #ffffff;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .card {
      background: #1D4ED8;
      border-radius: 16px;
      padding: 48px 40px;
      max-width: 480px;
      width: 90%;
      text-align: center;
    }
    .logo   { font-size: 2.5rem; font-weight: 900; margin-bottom: 8px; }
    .sub    { color: #93C5FD; font-size: 1rem; margin-bottom: 32px; }
    .pos    { font-size: 3rem; font-weight: 700; color: #F59E0B; }
    .label  { font-size: 0.9rem; color: #93C5FD; margin-top: 4px; }
    .wait   { margin-top: 24px; font-size: 1.1rem; }
    .wait span { color: #F59E0B; font-weight: 700; }
    .note   { margin-top: 32px; font-size: 0.8rem; color: #93C5FD; }
    .spinner {
      margin: 24px auto 0;
      width: 36px; height: 36px;
      border: 4px solid #93C5FD;
      border-top-color: #F59E0B;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
  </style>
</head>
<body>
  <div class="card">
    <div class="logo">PASSINI 🎟</div>
    <div class="sub">Online Ticketing Platform</div>

    <div class="pos">{{waitingRoomPosition}}</div>
    <div class="label">your position in the queue</div>

    <div class="wait">
      Estimated wait: <span>{{waitTimeFormatted}}</span>
    </div>

    <div class="spinner"></div>

    <div class="note">
      🔒 Your spot is reserved. Do not close this tab.<br/>
      This page refreshes automatically every 30 seconds.
    </div>
  </div>
</body>
</html>
```

**Available template variables** (injected by Cloudflare):


| Variable                  | Description                                      |
| ------------------------- | ------------------------------------------------ |
| `{{waitingRoomPosition}}` | User's current position in queue                 |
| `{{waitTimeFormatted}}`   | Human-readable estimated wait (e.g. "3 minutes") |
| `{{waitTime}}`            | Wait time in seconds                             |
| `{{queueIsFull}}`         | Boolean — true if queue is at max capacity      |

### 12.4 Waiting Room Activation Strategy

Do **not** leave the Waiting Room active at all times — it adds latency for normal traffic. Activate it manually or via Cloudflare API before planned sale openings.

#### Manual activation (Cloudflare Dashboard)

1. Go to **Traffic → Waiting Room**
2. Toggle the Waiting Room to **Enabled** ~15 minutes before sale opens
3. Disable it once traffic normalizes (usually 20–30 min after sale start)

#### Automated activation via Cloudflare API

Use this script in your ops runbook or as a scheduled GitHub Actions job:

```bash
#!/bin/bash
# scripts/waiting-room-enable.sh
# Usage: ./waiting-room-enable.sh enable|disable

ZONE_ID="your_cloudflare_zone_id"
WAITING_ROOM_ID="your_waiting_room_id"
CF_TOKEN="your_cloudflare_api_token"
ACTION=$1  # "enable" or "disable"

SUSPENDED=$([ "$ACTION" = "disable" ] && echo "true" || echo "false")

curl -s -X PATCH   "https://api.cloudflare.com/client/v4/zones/${ZONE_ID}/waiting_rooms/${WAITING_ROOM_ID}"   -H "Authorization: Bearer ${CF_TOKEN}"   -H "Content-Type: application/json"   -d "{"suspended": ${SUSPENDED}}" | jq '.success'
```

```yaml
# .github/workflows/waiting-room.yml
name: Waiting Room Control
on:
  workflow_dispatch:
    inputs:
      action:
        description: 'enable or disable'
        required: true
        default: 'enable'

jobs:
  toggle:
    runs-on: ubuntu-latest
    steps:
      - name: Toggle Waiting Room
        run: |
          SUSPENDED=$([[ "${{ inputs.action }}" == "disable" ]] && echo "true" || echo "false")
          curl -s -X PATCH \
            "https://api.cloudflare.com/client/v4/zones/${{ secrets.CF_ZONE_ID }}/waiting_rooms/${{ secrets.CF_WAITING_ROOM_ID }}" \
            -H "Authorization: Bearer ${{ secrets.CF_API_TOKEN }}" \
            -H "Content-Type: application/json" \
            -d "{\"suspended\": $SUSPENDED}"
```

### 12.5 Waiting Room + Backend Integration

The Waiting Room operates entirely at the **Cloudflare edge** — your NestJS API does not need to do anything specific. However, coordinate these points:

#### Seat hold timing alignment

```
Waiting Room session duration  = 10 min
Order expiry (Redis/DB)        = 10 min   ← must match
```

If a user gets through the queue but takes longer than 10 min to pay, their order expires and seats are released. Keep these values in sync.

#### Event-day pre-warm checklist

```bash
# T-60min: scale up API replicas
docker service scale passini_api=5

# T-30min: pre-warm Redis event stock counters
pnpm --filter api run seed:event-stock --eventId=<uuid>

# T-15min: enable Waiting Room
./scripts/waiting-room-enable.sh enable

# T-0: sale opens — monitor Grafana "Event-Day Live" dashboard

# T+30min: assess traffic, disable Waiting Room if queue is empty
./scripts/waiting-room-enable.sh disable

# T+60min: scale API back down
docker service scale passini_api=3
```

### 12.6 Thresholds Tuning Guide

Adjust `totalActiveUsers` and `newUsersPerMinute` based on your infrastructure:


| Deployment Stage                | Total Active Users | New Users / Min | Rationale                                   |
| ------------------------------- | ------------------ | --------------- | ------------------------------------------- |
| V1 (single VPS, 3 API nodes)    | `1500`             | `100`           | Conservative — protects DB connection pool |
| Growth (3 nodes + read replica) | `3000`             | `200`           | Matches Blueprint recommendation            |
| Scale (K8s autoscaling)         | `6000+`            | `400`           | Raise after load testing confirms           |

> ⚠️ **Always run a load test** (`k6` or Artillery) targeting your actual deployment before a major sale to calibrate these numbers. The defaults above are starting points, not guarantees.

### 12.7 Monitoring the Waiting Room

Cloudflare provides real-time metrics in the Dashboard under **Traffic → Waiting Room → Analytics**:


| Metric                  | What to watch                                         |
| ----------------------- | ----------------------------------------------------- |
| Queue depth             | Should drain within 20–30 min of sale open           |
| Session admission rate  | Matches`newUsersPerMinute` setting                    |
| Users currently in site | Should stay below`totalActiveUsers`                   |
| Estimated wait time     | Alert if sustained > 15 min (increase admission rate) |

Add a Cloudflare **notification** (Dashboard → Notifications → Waiting Room) to alert your team when queue depth exceeds 500 users.
