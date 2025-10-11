# Design Guidelines: Orthodontic Patient Management System

## Design Approach

**Selected Approach:** Design System with Medical/Professional Aesthetic

**Justification:** This is a utility-focused application for clinical financial management requiring precision, clarity, and trust. The interface prioritizes efficient data entry, clear financial calculations, and reliable record-keeping over visual experimentation.

**Core Principles:**
- Clinical precision and clarity
- Professional trustworthiness
- Efficient workflow optimization
- Data-first visual hierarchy

---

## Color Palette

### Light Mode (Primary)
- **Primary Brand:** 193 75% 45% (Soft dental teal - evokes clinical trust and professionalism)
- **Primary Hover:** 193 75% 38%
- **Background Base:** 0 0% 100% (Clinical white)
- **Background Secondary:** 193 25% 97% (Subtle teal tint)
- **Text Primary:** 200 15% 20% (Deep blue-gray)
- **Text Secondary:** 200 10% 45%
- **Borders:** 200 15% 85%
- **Success:** 152 65% 42% (Financial positive)
- **Warning:** 38 92% 50% (Attention)
- **Error:** 0 72% 51% (Alerts)

### Dark Mode
- **Primary Brand:** 193 75% 55%
- **Background Base:** 200 20% 12%
- **Background Secondary:** 200 18% 16%
- **Text Primary:** 200 15% 92%
- **Text Secondary:** 200 10% 70%
- **Borders:** 200 15% 25%

---

## Typography

**Font Stack:** 
- Primary: 'Inter' or 'System-UI' - clean, professional sans-serif optimized for data-heavy interfaces
- Monospace: 'JetBrains Mono' - for financial amounts, patient IDs, and codes

**Scale:**
- Headings: 2xl (30px), xl (24px), lg (20px) - semibold weight
- Body: Base (16px) - regular weight for content, medium for labels
- Small: Sm (14px) - for secondary info, table cells
- Micro: Xs (12px) - for metadata, timestamps

**Financial Numbers:** Use tabular-nums for alignment in tables and dashboards

---

## Layout System

**Spacing Primitives:** Use Tailwind units of 2, 4, 6, 8, 12, 16 for consistency
- Tight spacing: p-2, gap-2 (cards, compact tables)
- Standard: p-4, gap-4 (forms, general content)
- Generous: p-6, gap-6 (section padding)
- Large: p-8, p-12 (page margins, major sections)

**Container Strategy:**
- Dashboard: Full-width with max-w-7xl container
- Forms: max-w-2xl centered for focused input
- Tables: Full-width with horizontal scroll on mobile

---

## Component Library

### Navigation
- **Top Bar:** Fixed header with logo, user menu, notifications
- **Sidebar:** Collapsible left navigation with icons (Pacientes, Casos, Ortodoncistas, Reportes, Configuración)
- **Breadcrumbs:** For nested views (Pacientes > Juan Pérez > Caso #001)

### Data Display
- **Tables:** Striped rows, sticky headers, sortable columns, row hover states
- **Cards:** Subtle shadows (shadow-sm), rounded corners (rounded-lg)
- **Stat Widgets:** Large numbers with labels - 3-column grid for key metrics (Saldo Paciente, Saldo Ortodoncista, Disponible Clínica)
- **Timeline:** Left-aligned dates with colored indicators by transaction type

### Forms
- **Input Fields:** Clean borders, focused ring in primary color, floating labels
- **Select Dropdowns:** Searchable for orthodontists/patients
- **Currency Toggle:** ARS/USD radio group prominently placed
- **Date Pickers:** Calendar widget with clear selection

### Financial Elements
- **Amount Display:** Large, bold numbers with currency symbol, color-coded (positive: success green, negative: error red, neutral: text-primary)
- **Saldo Cards:** Bordered cards with icon, label, large amount, and trend indicator
- **Payment Timeline:** Chronological list with type icons (cobro/pago/adelanto), amounts, and running balances

### Actions
- **Primary Buttons:** Solid primary color, medium size, clear labels ("Registrar Cobro", "Pagar Ortodoncista")
- **Secondary Buttons:** Outline style with primary border
- **Danger Actions:** Red outline for delete/cancel operations

### Overlays
- **Modals:** Centered overlay with backdrop blur for forms (max-w-lg for payments, max-w-3xl for case details)
- **Toasts:** Top-right notifications with auto-dismiss, success/error color coding
- **Confirm Dialogs:** Simple yes/no overlays for destructive actions

---

## Key Views Design

### Dashboard
- **KPI Grid:** 4-column stat cards (Cobrado Total, Pagado Ortodoncista, Adelantos, Margen Bruto)
- **Recent Activity:** Table of last 10 transactions
- **Quick Actions:** Prominent buttons for common tasks

### Case Detail (Critical View)
- **Header:** Patient name, orthodontist, treatment type, dates
- **Three Saldo Widgets:** Side-by-side cards showing financial status at-a-glance
- **Transaction Timeline:** Scrollable list with filters (tipo, fecha)
- **Action Bar:** Sticky bottom bar with "Registrar Cobro" and "Pagar Ortodoncista" buttons
- **Prorrateo Suggestion:** When prorated mode, show calculated suggestion in highlighted card before confirming payment

### Patient/Case List
- **Search Bar:** Prominent at top with filters (estado, ortodoncista, tipo tratamiento)
- **Table Columns:** Paciente, DNI, Tratamiento, Saldo Paciente, Saldo Ortodoncista, Estado, Acciones
- **Status Badges:** Color-coded pills (active: success, finished: gray, paused: warning)

---

## Images

**No hero images needed** - This is a utility dashboard, not a marketing site. Visual focus should be on data clarity and functional UI.

**Optional icon usage:** Small medical/dental icons in empty states or onboarding screens only if they enhance understanding (e.g., tooth icon for treatment types).

---

## Animations

**Minimal and Functional:**
- Table row hover: Subtle background color change
- Button states: Standard opacity/scale transforms
- Toast notifications: Slide-in from top-right
- Modal entry: Fade-in backdrop with scale-up content
- **No decorative animations** - maintain clinical professionalism