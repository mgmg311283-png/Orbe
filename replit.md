# Orthodontic Patient Management System

## Overview

This web application streamlines orthodontic patient financial management for dental practices, replacing manual Excel tracking with a structured database solution. It exclusively operates in USD and provides automated financial calculations, comprehensive tracking, and reporting for patient budgets, payments, orthodontist payouts, and clinic advances. The system supports prorated or manual orthodontist payout modes and displays all monetary values with a "U$S" prefix. The business vision is to provide a robust, secure, and user-friendly platform that enhances financial transparency and efficiency in orthodontic practice management.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

The frontend is built with React 18 and TypeScript, using Vite for development and bundling. Wouter handles client-side routing, and TanStack Query manages server state and API data fetching. The UI is designed with Shadcn/ui and Radix UI primitives, styled using Tailwind CSS with a custom clinical aesthetic color palette (teal primary) and dark mode support. Authentication state is managed via Replit Auth sessions, with local React state for UI interactions. Key UI patterns include a dashboard with financial KPIs, data tables with filtering/sorting, modal dialogs for CRUD operations, and a transaction timeline view.

### Backend Architecture

The backend uses Express.js with TypeScript, featuring custom middleware for logging and error handling. It exposes RESTful API endpoints under `/api`, all protected by authentication. Authentication is handled via Replit Auth (OpenID Connect) and Passport, with session storage in PostgreSQL. Business logic includes a storage layer abstraction for database operations, case management with prorated or manual payout calculations, and balance tracking for patients, orthodontists, and the clinic. The system is designed to operate exclusively in USD, with all multi-currency support removed.

### Data Storage

PostgreSQL is the primary database, connected via Neon's serverless driver and managed with Drizzle ORM for type-safe operations. The schema includes tables for `users`, `sessions`, `patients`, `orthodontists`, `cases`, `payments`, `orthoPayout`, and `clinicAdvances`. Data patterns include UUID primary keys, timestamp tracking, soft deletion via status fields, foreign key relationships, and Zod validation schemas derived from Drizzle.

### UI/UX Decisions

The application follows a "New York" style variant from Shadcn, featuring a custom color palette with a teal primary color (HSL 193 75% 45%) to evoke a clinical/medical aesthetic. It includes comprehensive reporting with financial KPIs, export functionality to Excel, and consistent "U$S" currency display across all pages. Access control is implemented via an `authorized_emails` table, ensuring only specific users can access the application.

## External Dependencies

### Third-Party Services

-   **Replit Auth**: OpenID Connect provider for user authentication and profile data (email, name, avatar).
-   **Neon Database**: Serverless PostgreSQL hosting, connected via `DATABASE_URL` environment variable.

### Key NPM Packages

-   `@neondatabase/serverless`: PostgreSQL client for Neon.
-   `drizzle-orm`, `drizzle-zod`: TypeScript ORM and schema validation.
-   `openid-client`, `passport`, `express-session`, `connect-pg-simple`: Authentication and session management.
-   `@tanstack/react-query`: Data fetching and caching.
-   `@radix-ui/*`: Accessible UI component primitives.
-   `tailwindcss`: Utility-first CSS framework.
-   `wouter`: Lightweight client-side routing.
-   `zod`: TypeScript-first schema validation.
-   `xlsx`: Library for generating Excel files.

### Font Resources

-   **Google Fonts**: Inter (UI font), JetBrains Mono (monospace).

## Recent Changes

### November 10, 2025 (Session 7)

**Editable Dates for Payments:**
- Modified payment and payout schemas to accept optional date field (string or Date)
- Added date input fields to PaymentDialog and OrthoPayoutDialog components
- Date inputs default to today's date in YYYY-MM-DD format
- Backend routes convert date strings to Date objects before database persistence
- Users can now record payments and payouts with custom dates (e.g., for backdating transactions)
- End-to-end testing confirmed functionality works correctly

**Orthodontist Payment Tracking Enhancement:**
- Modified StatCard component to accept optional subtitle prop
- Updated "Saldo a Ortodoncista" card in case detail to show payment progress
- Displays subtitle: "Pagado: U$S X / Total: U$S Y"
- Helps users quickly see payment progress without mental calculations