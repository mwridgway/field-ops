# Field Operations Tracker - Architecture Guide

## Overview

A QR-based workforce tracking application for field operations teams. Managers create customers with unique QR codes. Field workers scan those QR codes on-site to log activities (deliveries, sales visits, technical calls). Managers view reports and manage employees/devices from a dashboard.

**Target users:**
- **Field workers** — scan QR codes, log activities, view personal history
- **Managers** — manage customers, employees, devices; view reports
- **Admins** — full system access

**Key workflows:** QR scan → activity selection → GPS capture → photo (optional) → record saved

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| UI | React 19, shadcn/ui, Tailwind CSS 4 |
| Auth | NextAuth v5 (beta), JWT strategy, credentials provider |
| Database | PostgreSQL (Supabase), Prisma 5 ORM |
| Validation | Zod |
| QR Codes | html5-qrcode (scanning), qrcode (generation) |
| Hosting | Vercel (serverless) |

## Project Structure

```
src/
├── app/
│   ├── (auth)/           # Login page
│   │   └── login/
│   ├── (dashboard)/      # Manager/Admin UI (desktop-first)
│   │   ├── layout.tsx    # Sidebar + header layout
│   │   ├── dashboard/    # Overview with stats
│   │   ├── customers/    # CRUD + QR code generation
│   │   ├── employees/    # Employee management
│   │   ├── devices/      # Device approval workflow
│   │   └── reports/      # Activity reports
│   ├── (mobile)/         # Field worker UI (mobile-first)
│   │   ├── layout.tsx    # Bottom nav layout
│   │   ├── scan/         # QR code scanner
│   │   ├── activity/     # Activity type selection + submit
│   │   ├── history/      # Personal scan history
│   │   └── profile/      # User profile
│   ├── api/              # REST API routes
│   │   ├── auth/[...nextauth]/
│   │   ├── customers/
│   │   ├── employees/
│   │   ├── devices/
│   │   ├── scans/
│   │   ├── reports/
│   │   └── upload/
│   ├── layout.tsx        # Root layout (ThemeProvider, Toaster)
│   └── page.tsx          # Root redirect
├── components/
│   ├── ui/               # shadcn/ui primitives
│   ├── dashboard/        # Header, Sidebar
│   └── mobile/           # BottomNav, QrScanner, LogoutButton
├── lib/
│   ├── auth.ts           # NextAuth configuration
│   ├── auth-helpers.ts   # Role checks, audit logging, device registration
│   ├── prisma.ts         # Prisma client singleton
│   ├── constants.ts      # Enums (Role, ActivityType, DeviceStatus)
│   ├── validations.ts    # Zod schemas for all inputs
│   ├── qr.ts             # QR code generation utilities
│   └── utils.ts          # cn() helper for Tailwind
├── types/
│   ├── index.ts          # Shared TypeScript types
│   └── next-auth.d.ts    # NextAuth session type augmentation
└── proxy.ts               # Route protection (auth + role checks, Next.js 16 "proxy" convention)
```

## Authentication & Authorization

### Flow
1. User enters phone number + PIN on `/login`
2. NextAuth credentials provider verifies against bcrypt-hashed PIN in DB
3. JWT token issued with `id`, `role`, `phoneNumber`
4. Middleware checks JWT on every non-public route

### Role Hierarchy
```
ADMIN (level 3) > MANAGER (level 2) > FIELD_WORKER (level 1)
```

- `hasRole(userRole, requiredRole)` checks if user's level >= required level
- Dashboard routes require MANAGER+
- Mobile routes require any authenticated user
- API endpoints enforce per-route role checks

### Proxy (`src/proxy.ts`)
- Next.js 16 uses the `proxy` convention (replaces `middleware`)
- Redirects unauthenticated users to `/login`
- Redirects FIELD_WORKER away from dashboard routes to `/scan`
- Skips auth for `/login`, `/api/auth/*`, static files

## Database

### Schema Overview (Prisma)
- **Employee** — core user model, has devices and scans
- **Device** — tracks registered devices per employee (PENDING → APPROVED → REVOKED)
- **Customer** — businesses with unique QR codes
- **Scan** — activity records linking employee ↔ customer with GPS, photos, timestamps
- **AuditLog** — tracks admin/manager actions

### Key Relations
- Employee 1:N Device, Employee 1:N Scan
- Customer 1:N Scan
- Scan 1:1 Scan (self-referential "ScanPair" for sales visit check-in/check-out)

### Indexes
Optimized for: phone lookup, QR code lookup, scan history by employee+timestamp, filtering by activity type

## API Design

All API routes follow this pattern:
1. **Auth check** — verify session exists
2. **Role check** — verify user has required role via `hasRole()`
3. **Input validation** — parse request body/params with Zod schema
4. **Database operation** — Prisma query
5. **Response** — JSON with consistent error format `{ error: string, details?: object }`

### Pagination
List endpoints use `limit`/`offset` query params and return:
```json
{ "items": [...], "total": 123, "limit": 50, "offset": 0 }
```

## Mobile vs Dashboard

| Aspect | Dashboard `(dashboard)/` | Mobile `(mobile)/` |
|--------|--------------------------|---------------------|
| Layout | Sidebar + Header | Bottom navigation |
| Target | Managers/Admins on desktop | Field workers on phones |
| Key pages | Dashboard, Customers, Employees, Devices, Reports | Scan, Activity, History, Profile |
| Auth | MANAGER+ role required | Any authenticated user |

## Key Workflows

### QR Scan Flow
1. Field worker opens `/scan` → camera activates
2. Scans customer QR code → extracts customer ID
3. Verifies customer via `GET /api/customers?qrCode=...`
4. Redirects to `/activity?c={qrCode}&name={name}`
5. Field worker selects activity type, optionally adds notes/photo
6. `POST /api/scans` creates record with GPS coordinates

### Sales Visit Pairing
- `SALES_VISIT_IN` creates an unmatched scan
- `SALES_VISIT_OUT` auto-pairs with most recent unmatched check-in (same employee + customer)
- Duration calculated from paired timestamps

### Device Approval
1. New login from unknown device creates PENDING device record
2. Manager/Admin views pending devices on `/devices`
3. Approves or revokes → updates device status
4. Revoked devices can't authenticate

## Deployment

### Vercel + Supabase
- **Vercel**: Hosts Next.js app (serverless functions for API routes)
- **Supabase**: Provides PostgreSQL database

### Environment Variables
| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | Supabase PostgreSQL connection string |
| `NEXTAUTH_SECRET` | JWT signing secret |
| `NEXTAUTH_URL` | App URL (set automatically on Vercel) |

### Build
```bash
prisma generate && next build   # generates Prisma client, then builds Next.js
```

### Migrations
```bash
npx prisma migrate deploy       # apply migrations in production
npx prisma db push              # quick sync for development
```

## Security

- **Input validation**: All API inputs validated with Zod schemas before processing
- **Role-based access**: Every API route checks user role via `hasRole()`
- **Parameterized queries**: Prisma ORM prevents SQL injection; raw queries use `Prisma.sql` tagged templates
- **CSRF protection**: Handled by NextAuth
- **Middleware**: Route-level protection for all non-public paths
- **Device whitelisting**: Only approved devices can access the system
- **Audit logging**: Admin/manager actions recorded in AuditLog table
- **TODO**: Rate limiting for API routes
