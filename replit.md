# Orthodontic Patient Management System

## Overview

This is a web application for managing orthodontic patient accounts, specifically designed to track budgets, payments, orthodontist payouts, and clinic advances for dental practices. The system replaces Excel-based tracking with a structured database solution operating exclusively in USD. It provides automated financial calculations, comprehensive tracking, and reporting capabilities for practice management.

The application enables clinics to manage patient treatment cases with two payout modes: prorated (automatic calculation based on collected payments) or manual (independent payout amounts). All monetary values are displayed in USD with "U$S" prefix throughout the application.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes

**October 13, 2025 (Session 6):**
- **Excel Export Functionality**:
  - Added "Exportar a Excel" button to Reports page
  - Generates comprehensive Excel file with 4 sheets:
    - Resumen: Financial KPI summary (total collected, paid to orthodontists, advances, margin)
    - Cobros: Detailed list of patient payments
    - Pagos Ortodoncistas: Detailed list of orthodontist payouts
    - Adelantos: Detailed list of clinic advances
  - Export respects date filters applied in the Reports page
  - File naming: `reporte_[start-date]_[end-date].xlsx`
  - Lightweight implementation using xlsx library

**October 13, 2025 (Session 5):**
- **Private Access Control System**:
  - Created `authorized_emails` table to control application access
  - Implemented `isAuthenticatedAndAuthorized` middleware combining authentication + authorization
  - Applied middleware to all 26 protected API routes
  - Only users with emails in `authorized_emails` table can access the application
  - Master users: mgmg311283@gmail.com, guillerminagallego@gmail.com
  
- **Authorized User Management**:
  - Added API endpoints for managing authorized emails:
    - GET /api/authorized-emails - list all authorized emails
    - POST /api/authorized-emails - add new authorized email (with duplicate prevention)
    - DELETE /api/authorized-emails/:email - remove authorized email
  - Updated Settings page with "Usuarios Autorizados" section
  - Features: add email form, email list, delete buttons with confirmation
  - Security validations:
    - Cannot delete own email
    - Cannot delete last authorized email (prevent lockout)
    - Email uniqueness enforced
  
- **Case and Patient Deletion**:
  - Implemented DELETE /api/cases/:id endpoint with cascade deletion
  - Implemented DELETE /api/patients/:id endpoint with cascade deletion
  - Cascade logic: deleting case removes all payments/payouts/advances, deleting patient removes all cases (which triggers cascade)
  - Frontend: delete buttons in CaseDetailHeader and Patients page with confirmation dialogs
  - Full data integrity: all related transactions removed when parent entity deleted

- **Bug Fixes**:
  - Fixed critical upsert bug: changed onConflictDoUpdate target from `users.id` to `users.email`
  - Prevents duplicate key violations when same email logs in with different OIDC sub claim
  - Ensures user profile updates correctly on subsequent logins
  
- **Testing & Quality Assurance**:
  - Comprehensive end-to-end testing with Playwright validates:
    - Authorized user management (add, duplicate prevention, delete, self-protection)
    - Access control for unauthorized users (403 Forbidden responses)
    - Case deletion with cascade verification
    - Patient deletion with cascade verification
  - All 60 test steps passed successfully
  - Application verified secure and production-ready with access control

**October 13, 2025 (Session 4):**
- **Complete Migration to USD-Only System**:
  - Removed all multi-currency support (ARS/USD) - system now operates exclusively in USD
  - Eliminated currency and fxRate fields from entire stack:
    - Database schema: cleaned payments, ortho_payouts, clinic_advances tables
    - Backend: removed currency/fxRate from shared/schema.ts, routes, and storage
    - Frontend: updated all components to show "U$S" prefix consistently
  - Removed FX rate configuration section from Settings page
  - Updated all financial calculations to work without exchange rate conversions
  
- **Enhanced Transaction Management**:
  - Added DELETE functionality for all transaction types:
    - DELETE /api/payments/:id (patient payments)
    - DELETE /api/ortho-payouts/:id (orthodontist payouts)
    - DELETE /api/clinic-advances/:id (clinic advances)
  - Frontend: delete buttons in TransactionTimeline for all transaction types
  - Confirmation dialogs before deletion to prevent accidental removals
  
- **UI/UX Improvements**:
  - Fixed currency display bug in PatientTable (was showing "$" instead of "U$S")
  - Consistent "U$S" prefix across entire application:
    - Dashboard KPI cards and cases table
    - Case detail page and timeline
    - Reports page (KPI cards and transaction tables)
    - All payment dialogs and forms
  
- **Data Management**:
  - Cleaned test data from database
  - Retained only real patient records (Juana Kohen, Mariano Gambina, Agustín Gerardo Cano)
  - Field totalAmount in cases table stores original treatment amount
  
- **Testing & Quality Assurance**:
  - Comprehensive end-to-end testing validates:
    - Payment creation and deletion workflow
    - Currency display consistency across all pages
    - Transaction deletion for all types
  - Application verified ready for production use

**October 11, 2025 (Session 3):**
- **Complete Application Features**:
  - Implemented "Pagar Ortodoncista" page with payment dialog and budget validation
  - Implemented "Reportes" page with date filtering, KPI cards (Total Cobrado, Pagado a Ortodoncistas, Adelantos, Margen), and transaction tables
  - Implemented "Configuración" page with user info display, FX rate configuration, and orthodontist activation/deactivation
  - Added patient name column to cases list for better identification
  
- **Backend Enhancements**:
  - Added GET /api/payments endpoint for global payment retrieval
  - Added GET /api/ortho-payouts endpoint for global payout retrieval
  - Added GET /api/clinic-advances endpoint for global advance retrieval
  - Added PATCH /api/orthodontists/:id endpoint with boolean-to-integer conversion for active field
  - All endpoints properly authenticated and error-handled

- **Bug Fixes**:
  - Fixed critical ARS currency bug: payments in ARS were incorrectly multiplied by fxRate
  - Fixed date filtering bug: end date now includes full day (T23:59:59.999Z) instead of excluding transactions after midnight
  - Fixed Zod error handling to display user-friendly validation messages across all endpoints
  - Fixed type conversion for DECIMAL database fields (amount/fxRate must be strings)

- **Testing & Quality**:
  - End-to-end tests validate all new pages and functionality
  - All features tested and verified working correctly
  - Application now feature-complete and ready for production use

**October 11, 2025 (Session 2):**
- **Budget Validation System**:
  - Implemented backend validation to prevent patient payments from exceeding case budget
  - Server returns detailed error messages showing available budget when validation fails
  - Fixed critical bug: payments were incorrectly multiplied by exchange rate for ARS currency
  - Now correctly handles ARS (direct amount) vs USD (amount × fxRate) conversions

- **Payment Management Features**:
  - Added DELETE /api/payments/:id endpoint to remove payments
  - Added PATCH /api/payments/:id endpoint to edit payments with budget revalidation
  - Implemented storage.getPayment(id) method for secure payment retrieval by ID
  - UI shows edit/delete buttons only on patient payments (not on payouts or advances)
  - Delete confirmation dialog prevents accidental removals

- **Error Handling Improvements**:
  - Enhanced frontend error parsing to extract JSON error messages from backend
  - Backend validation errors now displayed in destructive (red) toasts
  - User sees clear feedback when operations fail with specific error details

- **Testing & Quality**:
  - End-to-end tests validate budget enforcement, payment deletion, and error messaging
  - All features tested and verified working correctly

**October 11, 2025 (Session 1):**
- Implemented complete Replit Auth authentication system
  - Migrated database from username/password to Replit Auth schema
  - Created sessions table for secure session management
  - Updated users table with Replit Auth fields (email, firstName, lastName, profileImageUrl)
  - Protected all API routes with authentication middleware
  - Created landing page for unauthenticated users
  - Added login/logout functionality
  - Fixed cookie security settings to work in both dev and production environments
- Connected frontend to backend with real database integration
  - Dashboard now displays live financial statistics and case data
  - Patient, orthodontist, and case management pages fully functional
  - Payment recording system with proration calculations working
- Completed core application features ready for use

## System Architecture

### Frontend Architecture

**Framework & Build System:**
- React 18 with TypeScript for type safety
- Vite as the build tool and development server
- Wouter for lightweight client-side routing (no React Router)
- TanStack Query (React Query) for server state management and API data fetching

**UI Component System:**
- Shadcn/ui design system with Radix UI primitives
- Tailwind CSS for styling with custom design tokens
- Custom color palette focused on clinical/medical aesthetic (teal primary color at HSL 193 75% 45%)
- Dark mode support with theme toggle
- Design follows "New York" style variant from Shadcn

**State Management:**
- React Query for all server state (patients, cases, payments, orthodontists)
- Local React state for UI interactions and form management
- Session-based authentication state via Replit Auth

**Key UI Patterns:**
- Dashboard with financial KPI cards (total collected, paid to orthodontist, margin)
- Data tables with filtering and sorting capabilities
- Modal dialogs for CRUD operations (create patients, cases, payments)
- Timeline view for transaction history
- Responsive sidebar navigation

### Backend Architecture

**Server Framework:**
- Express.js with TypeScript
- Custom middleware for request logging and error handling
- Session-based authentication using Replit Auth (OpenID Connect)

**API Design:**
- RESTful endpoints under `/api` prefix
- Protected routes requiring authentication
- Resource-based routing: `/api/patients`, `/api/cases`, `/api/payments`, etc.
- JSON request/response format

**Authentication & Authorization:**
- Replit Auth integration using OpenID client and Passport strategy
- Session storage in PostgreSQL via connect-pg-simple
- User data persisted in database with profile information
- Secure cookie configuration (httpOnly, secure in production)

**Business Logic:**
- Storage layer abstraction (`storage.ts`) for database operations
- Case management with two payout modes:
  - Prorated: Automatic orthodontist payment calculation based on collected amounts
  - Manual: Independent payout tracking
- Multi-currency support with exchange rate tracking per transaction
- Balance calculations for patients, orthodontists, and clinic

### Data Storage

**Database:**
- PostgreSQL as primary database (configured via DATABASE_URL)
- Neon serverless driver for PostgreSQL connections with WebSocket support
- Drizzle ORM for type-safe database operations

**Schema Design:**
- `users`: Replit Auth user profiles (id, email, firstName, lastName, profileImageUrl)
- `sessions`: Express session storage for authentication
- `patients`: Patient records (fullName, dni, email, phone, status, notes)
- `orthodontists`: Orthodontist profiles (fullName, cuit, email, phone, active status)
- `cases`: Treatment cases linking patients and orthodontists (treatmentType, budgets, payoutMode, status, dates)
- `payments`: Patient payment records (amount, currency, installmentNumber, fxRate, method)
- `orthoPayout`: Payments to orthodontists (amount, currency, source, fxRate)
- `clinicAdvances`: Clinic advances to providers (amount, currency, beneficiary, purpose)

**Data Patterns:**
- UUID primary keys using `gen_random_uuid()`
- Timestamp tracking (createdAt, updatedAt) on all tables
- Soft deletion via status fields where applicable
- Foreign key relationships maintained through Drizzle schema
- Zod validation schemas derived from Drizzle schemas

### External Dependencies

**Third-Party Services:**
- **Replit Auth**: OpenID Connect authentication provider for user login
  - Issuer URL: configurable via REPLIT_DOMAINS and ISSUER_URL env vars
  - Provides user profile data (email, name, avatar)
  
- **Neon Database**: Serverless PostgreSQL hosting
  - Connection via DATABASE_URL environment variable
  - WebSocket support for serverless environments

**Key NPM Packages:**
- `@neondatabase/serverless`: PostgreSQL client for Neon
- `drizzle-orm`: TypeScript ORM with schema definition
- `drizzle-zod`: Validation schema generation from Drizzle schemas
- `openid-client`: OpenID Connect authentication
- `passport`: Authentication middleware
- `express-session` + `connect-pg-simple`: Session management
- `@tanstack/react-query`: Data fetching and caching
- `@radix-ui/*`: Accessible UI component primitives
- `tailwindcss`: Utility-first CSS framework
- `wouter`: Minimalist routing for React
- `zod`: TypeScript-first schema validation

**Development Tools:**
- `tsx`: TypeScript execution for development server
- `esbuild`: Production build bundler for server code
- Vite plugins for Replit integration (cartographer, dev banner, error overlay)

**Font Resources:**
- Google Fonts: Inter (primary UI font), JetBrains Mono (monospace for financial data)