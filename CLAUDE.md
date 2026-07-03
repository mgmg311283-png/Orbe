# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an **Orthodontic Patient Management System** — a full-stack financial management application for dental practices. It replaces manual Excel tracking with a structured database system for managing patient budgets, payments, orthodontist payouts, and clinic advances.

**Key constraint:** The system operates exclusively in USD with "U$S" currency prefix notation.

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite + Wouter (routing) + TanStack Query (data fetching)
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL (Neon serverless) + Drizzle ORM + Zod validation
- **UI**: Shadcn/ui + Radix UI primitives + Tailwind CSS
- **Authentication**: Replit Auth (OpenID Connect) + Passport + session storage in PostgreSQL

## Directory Structure

```
workspace/
├── client/src/
│   ├── pages/              # Route components (Dashboard, Patients, Cases, Orthodontists, Reports, Settings, accounting/* for detailed views)
│   ├── components/         # Reusable components (dialogs, tables, cards, navigation)
│   ├── components/ui/      # Shadcn/ui primitives (generated, don't edit unless necessary)
│   ├── hooks/              # useAuth, use-mobile
│   ├── lib/                # Utilities (queryClient, authUtils, utils)
│   ├── App.tsx             # Main router setup (Wouter-based)
│   └── main.tsx            # Entry point
├── server/
│   ├── index.ts            # Express app setup, middleware, Vite integration
│   ├── routes.ts           # Main API routes (/api/*)
│   ├── accountingRoutes.ts # Detailed accounting routes
│   ├── storage.ts          # Database abstraction layer
│   ├── accountingStorage.ts # Accounting-specific database operations
│   ├── db.ts               # Drizzle ORM connection
│   ├── replitAuth.ts       # Replit Auth OpenID setup
│   └── vite.ts             # Vite dev/prod server setup
├── shared/                 # Shared types/schemas (if any)
└── Root configs            # tsconfig.json, vite.config.ts, tailwind.config.ts, drizzle.config.ts
```

## Common Development Commands

### Start Development Server
```bash
npm run dev
```
Runs the Express server in development mode (watch mode via `tsx`). Vite handles client bundling with HMR. Access the app at `http://localhost:5000`.

### Type Check
```bash
npm run check
```
Runs TypeScript compiler without emitting files. Always run before committing.

### Build for Production
```bash
npm run build
```
Vites the client code and bundles the server with esbuild. Output in `dist/`.

### Start Production Build
```bash
npm run start
```
Runs the compiled production server.

### Database Migrations
```bash
npm run db:push
```
Pushes Drizzle schema changes to PostgreSQL. Used when modifying `server/db.ts` schema.

## Architecture Highlights

### Backend Data Flow

1. **API Routes** (`server/routes.ts` and `server/accountingRoutes.ts`)
   - All routes are under `/api/*` and protected by authentication
   - Passport middleware handles session verification

2. **Storage Layer Abstraction** (`server/storage.ts`, `server/accountingStorage.ts`)
   - Database operations are isolated from routes
   - Methods interact with Drizzle ORM and validate with Zod schemas
   - Specific tables: `users`, `sessions`, `patients`, `orthodontists`, `cases`, `payments`, `orthoPayout`, `clinicAdvances`

3. **Database** (`server/db.ts`)
   - Drizzle ORM connected to Neon PostgreSQL via serverless driver
   - Uses UUID primary keys and timestamp tracking
   - Soft deletion via status fields
   - Foreign key relationships enforced

### Frontend Data Flow

1. **Router** (`client/src/App.tsx`)
   - Uses Wouter for client-side routing
   - Protected routes check authentication via `useAuth()` hook

2. **Pages** (`client/src/pages/*`)
   - Mount TanStack Query hooks to fetch data from `/api/*`
   - Manage UI state locally (modals, filters, etc.)
   - Key pages: Dashboard, Patients, Cases, CaseDetail, Orthodontists, Reports, Settings, Accounting subsections

3. **Components** (`client/src/components/*`)
   - Reusable UI components (StatCard, PatientTable, PaymentDialog, OrthoPayoutDialog, TransactionTimeline, etc.)
   - Dialog components lift form state to parent pages
   - Uses Shadcn/ui primitives + Tailwind CSS

4. **Authentication** (`client/src/lib/authUtils.ts`, `client/src/hooks/useAuth.ts`)
   - Leverages Replit Auth sessions stored in PostgreSQL
   - `useAuth()` returns user info; pages redirect to `/` if unauthenticated

### Key Business Logic Patterns

- **Prorated vs. Manual Payouts**: Cases support both modes; payout calculations differ
- **Balance Tracking**: System tracks patient balance, orthodontist balance, and available clinic funds
- **Soft Deletion**: Records use status fields instead of hard deletion
- **Currency Display**: All amounts display with "U$S" prefix (USD only)

## UI/UX Patterns

- **Color Palette**: Primary teal (HSL 193 75% 45%) for clinical aesthetic; supports dark mode
- **Layout**: Sidebar navigation + main content area; max-w-7xl for dashboard, max-w-2xl for forms
- **Tables**: Use Shadcn `table` component; sortable, searchable, with row hover states
- **Modals**: Centered overlays for CRUD operations (PaymentDialog, OrthoPayoutDialog, etc.)
- **Stat Cards**: Display financial KPIs with optional subtitles (e.g., "Pagado: U$S X / Total: U$S Y")
- **Timeline**: TransactionTimeline component shows chronological transaction history

## Database Schema & Validation

- **Drizzle Schema** defined in `server/db.ts`
- **Zod Schemas** auto-generated via `drizzle-zod` for runtime validation
- **Key Tables**: 
  - `users` (email, name, avatar from Replit Auth)
  - `sessions` (Passport session storage)
  - `patients`, `orthodontists`, `cases`, `payments`, `orthoPayout`, `clinicAdvances`

## Debugging & Logging

- **Server Logging**: Express middleware logs all `/api/*` requests with method, path, status, duration, and response body (truncated at 80 chars)
- **Client**: Uses React DevTools and TanStack Query DevTools (if enabled in development)
- **Database**: Use Drizzle Studio for local inspection (if configured)

## Adding New Features

### Adding a New API Route
1. Create the route handler in `server/routes.ts` or `server/accountingRoutes.ts`
2. Add storage method in `server/storage.ts` or `server/accountingStorage.ts`
3. Validate input with Zod (auto-generated from Drizzle schema via `drizzle-zod`)
4. Log the endpoint in middleware (automatic via server/index.ts)

### Adding a New Page
1. Create component in `client/src/pages/*.tsx`
2. Add route in `client/src/App.tsx` with `<Route path="/path" component={Component} />`
3. Mount TanStack Query hooks (`useQuery`, `useMutation`) to fetch/mutate data
4. Use Shadcn components + Tailwind for UI

### Adding a Reusable Component
1. Create in `client/src/components/*.tsx`
2. Accept props and callbacks from parent
3. Use Shadcn primitives for consistent styling
4. Example: PaymentDialog accepts `{caseId, isOpen, onClose, onSubmit}`

## Design System Reference

- See `design_guidelines.md` for color palette, typography, spacing, and component patterns
- Shadcn/ui variant: "New York" style
- Font stack: Inter (UI), JetBrains Mono (financial numbers)

## Known Constraints & Environment

- **Port**: Always runs on PORT env var (default 5000); other ports are firewalled on Replit
- **Database URL**: Via `DATABASE_URL` env var (Neon connection string)
- **Replit Auth**: OpenID Connect provider; requires Replit environment
- **Email Access**: `authorized_emails` table gates access to the app (admin-managed list)
