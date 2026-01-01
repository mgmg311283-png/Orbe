import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, timestamp, integer, jsonb, index, boolean, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

export const patients = pgTable("patients", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fullName: text("full_name").notNull(),
  dni: text("dni").notNull(),
  email: text("email"),
  phone: text("phone"),
  status: text("status").notNull().default("active"), // active, finished, paused
  notes: text("notes"),
});

export const insertPatientSchema = createInsertSchema(patients).omit({
  id: true,
});

export type InsertPatient = z.infer<typeof insertPatientSchema>;
export type Patient = typeof patients.$inferSelect;

export const orthodontists = pgTable("orthodontists", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fullName: text("full_name").notNull(),
  cuit: text("cuit"),
  email: text("email"),
  phone: text("phone"),
  active: integer("active").notNull().default(1), // 1 = active, 0 = inactive
});

export const insertOrthodontistSchema = createInsertSchema(orthodontists).omit({
  id: true,
});

export type InsertOrthodontist = z.infer<typeof insertOrthodontistSchema>;
export type Orthodontist = typeof orthodontists.$inferSelect;

export const cases = pgTable("cases", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  patientId: varchar("patient_id").notNull().references(() => patients.id),
  orthodontistId: varchar("orthodontist_id").notNull().references(() => orthodontists.id),
  treatmentType: text("treatment_type").notNull(),
  totalAmount: decimal("total_amount", { precision: 12, scale: 2 }).notNull(), // Monto original del tratamiento
  patientBudgetTotal: decimal("patient_budget_total", { precision: 12, scale: 2 }).notNull(),
  orthoBudgetTotal: decimal("ortho_budget_total", { precision: 12, scale: 2 }).notNull(),
  payoutMode: text("payout_mode").notNull().default("manual"), // prorated, manual
  startDate: timestamp("start_date").notNull().defaultNow(),
  endDate: timestamp("end_date"),
  status: text("status").notNull().default("open"), // open, settled, cancelled
});

export const insertCaseSchema = createInsertSchema(cases).omit({
  id: true,
  startDate: true,
});

export type InsertCase = z.infer<typeof insertCaseSchema>;
export type Case = typeof cases.$inferSelect;

export const payments = pgTable("payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  caseId: varchar("case_id").notNull().references(() => cases.id),
  date: timestamp("date").notNull().defaultNow(),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  method: text("method").notNull(), // cash, transfer, card, check
  installmentNumber: integer("installment_number"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPaymentSchema = createInsertSchema(payments).omit({
  id: true,
  createdAt: true,
}).extend({
  amount: z.union([z.string(), z.number()]).transform(val => String(val)),
  date: z.string().or(z.date()).optional(),
});

export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type Payment = typeof payments.$inferSelect;

export const orthoPayout = pgTable("ortho_payouts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  caseId: varchar("case_id").notNull().references(() => cases.id),
  date: timestamp("date").notNull().defaultNow(),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  source: text("source").notNull().default("manual"), // prorated, manual
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertOrthoPayoutSchema = createInsertSchema(orthoPayout).omit({
  id: true,
  createdAt: true,
}).extend({
  amount: z.union([z.string(), z.number()]).transform(val => String(val)),
  date: z.string().or(z.date()).optional(),
});

export type InsertOrthoPayout = z.infer<typeof insertOrthoPayoutSchema>;
export type OrthoPayout = typeof orthoPayout.$inferSelect;

export const clinicAdvances = pgTable("clinic_advances", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  caseId: varchar("case_id").notNull().references(() => cases.id),
  date: timestamp("date").notNull().defaultNow(),
  beneficiaryType: text("beneficiary_type").notNull(), // supplier, orthodontist
  beneficiaryName: text("beneficiary_name").notNull(),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertClinicAdvanceSchema = createInsertSchema(clinicAdvances).omit({
  id: true,
  date: true,
  createdAt: true,
}).extend({
  amount: z.union([z.string(), z.number()]).transform(val => String(val)),
});

export type InsertClinicAdvance = z.infer<typeof insertClinicAdvanceSchema>;
export type ClinicAdvance = typeof clinicAdvances.$inferSelect;

// Authorized emails for access control
export const authorizedEmails = pgTable("authorized_emails", {
  email: varchar("email").primaryKey(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAuthorizedEmailSchema = createInsertSchema(authorizedEmails).omit({
  createdAt: true,
});

export type InsertAuthorizedEmail = z.infer<typeof insertAuthorizedEmailSchema>;
export type AuthorizedEmail = typeof authorizedEmails.$inferSelect;

// ============================================================================
// ACCOUNTING MODULE (acct_*) - New isolated tables for Contabilidad del Consultorio
// ============================================================================

// Accounting Professionals - tracks professionals for settlements
export const acctProfessionals = pgTable("acct_professionals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  active: boolean("active").notNull().default(true),
  defaultSplitPercent: decimal("default_split_percent", { precision: 5, scale: 2 }).notNull().default("50.00"),
  billingMode: text("billing_mode").notNull().default("PERCENT"), // PERCENT, FIXED, MIXED
  fixedAmountArs: decimal("fixed_amount_ars", { precision: 12, scale: 2 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertAcctProfessionalSchema = createInsertSchema(acctProfessionals).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  defaultSplitPercent: z.union([z.string(), z.number()]).transform(val => String(val)).optional(),
  fixedAmountArs: z.union([z.string(), z.number()]).transform(val => String(val)).optional().nullable(),
});

export type InsertAcctProfessional = z.infer<typeof insertAcctProfessionalSchema>;
export type AcctProfessional = typeof acctProfessionals.$inferSelect;

// Accounting Income - all income sources
export const acctIncome = pgTable("acct_income", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: date("date").notNull(),
  sourceType: text("source_type").notNull(), // PACIENTE, ALQUILER, COMISION, OTRO
  patientName: text("patient_name"),
  professionalId: varchar("professional_id").references(() => acctProfessionals.id),
  counterparty: text("counterparty"), // e.g. renter name
  concept: text("concept").notNull(),
  amountArs: decimal("amount_ars", { precision: 12, scale: 2 }).notNull(),
  currencyOriginal: text("currency_original").notNull().default("ARS"), // ARS, USD
  amountOriginal: decimal("amount_original", { precision: 12, scale: 2 }),
  fxOfficial: decimal("fx_official", { precision: 12, scale: 2 }),
  fxBlue: decimal("fx_blue", { precision: 12, scale: 2 }),
  notes: text("notes"),
  tags: text("tags"), // comma-separated for compatibility
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertAcctIncomeSchema = createInsertSchema(acctIncome).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  date: z.string(),
  amountArs: z.union([z.string(), z.number()]).transform(val => String(val)),
  amountOriginal: z.union([z.string(), z.number()]).transform(val => String(val)).optional().nullable(),
  fxOfficial: z.union([z.string(), z.number()]).transform(val => String(val)).optional().nullable(),
  fxBlue: z.union([z.string(), z.number()]).transform(val => String(val)).optional().nullable(),
});

export type InsertAcctIncome = z.infer<typeof insertAcctIncomeSchema>;
export type AcctIncome = typeof acctIncome.$inferSelect;

// Accounting Expenses - all expense categories
export const acctExpense = pgTable("acct_expense", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: date("date").notNull(),
  expenseCategory: text("expense_category").notNull(), // EXPENSAS, SUELDOS, LABORATORIO, MATERIALES, SERVICIOS, MANTENIMIENTO, OTROS
  vendor: text("vendor"),
  staffPerson: text("staff_person"),
  staffSubtype: text("staff_subtype"), // sueldo, extra, aguinaldo, bono etc.
  concept: text("concept").notNull(),
  amountArs: decimal("amount_ars", { precision: 12, scale: 2 }).notNull(),
  currencyOriginal: text("currency_original").notNull().default("ARS"), // ARS, USD
  amountOriginal: decimal("amount_original", { precision: 12, scale: 2 }),
  fxOfficial: decimal("fx_official", { precision: 12, scale: 2 }),
  fxBlue: decimal("fx_blue", { precision: 12, scale: 2 }),
  notes: text("notes"),
  tags: text("tags"), // comma-separated for compatibility
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertAcctExpenseSchema = createInsertSchema(acctExpense).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  date: z.string(),
  amountArs: z.union([z.string(), z.number()]).transform(val => String(val)),
  amountOriginal: z.union([z.string(), z.number()]).transform(val => String(val)).optional().nullable(),
  fxOfficial: z.union([z.string(), z.number()]).transform(val => String(val)).optional().nullable(),
  fxBlue: z.union([z.string(), z.number()]).transform(val => String(val)).optional().nullable(),
});

export type InsertAcctExpense = z.infer<typeof insertAcctExpenseSchema>;
export type AcctExpense = typeof acctExpense.$inferSelect;

// Accounting Cases - professional cases for settlements
export const acctCases = pgTable("acct_cases", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: date("date").notNull(),
  professionalId: varchar("professional_id").notNull().references(() => acctProfessionals.id),
  patientName: text("patient_name"),
  collectedAmountArs: decimal("collected_amount_ars", { precision: 12, scale: 2 }).notNull(),
  splitPercentOverride: decimal("split_percent_override", { precision: 5, scale: 2 }),
  labCostArs: decimal("lab_cost_ars", { precision: 12, scale: 2 }).notNull().default("0"),
  materialsCostArs: decimal("materials_cost_ars", { precision: 12, scale: 2 }).notNull().default("0"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertAcctCaseSchema = createInsertSchema(acctCases).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  date: z.string(),
  collectedAmountArs: z.union([z.string(), z.number()]).transform(val => String(val)),
  splitPercentOverride: z.union([z.string(), z.number()]).transform(val => String(val)).optional().nullable(),
  labCostArs: z.union([z.string(), z.number()]).transform(val => String(val)).optional(),
  materialsCostArs: z.union([z.string(), z.number()]).transform(val => String(val)).optional(),
});

export type InsertAcctCase = z.infer<typeof insertAcctCaseSchema>;
export type AcctCase = typeof acctCases.$inferSelect;

// Accounting Settlements - monthly summaries per professional
export const acctSettlements = pgTable("acct_settlements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  professionalId: varchar("professional_id").notNull().references(() => acctProfessionals.id),
  periodYear: integer("period_year").notNull(),
  periodMonth: integer("period_month").notNull(),
  status: text("status").notNull().default("PENDING"), // PENDING, PAID
  grossCollectedArs: decimal("gross_collected_ars", { precision: 12, scale: 2 }).notNull(),
  professionalShareArs: decimal("professional_share_ars", { precision: 12, scale: 2 }).notNull(),
  labCostArs: decimal("lab_cost_ars", { precision: 12, scale: 2 }).notNull(),
  materialsCostArs: decimal("materials_cost_ars", { precision: 12, scale: 2 }).notNull(),
  netToPayArs: decimal("net_to_pay_ars", { precision: 12, scale: 2 }).notNull(),
  clinicRetainedArs: decimal("clinic_retained_ars", { precision: 12, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertAcctSettlementSchema = createInsertSchema(acctSettlements).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertAcctSettlement = z.infer<typeof insertAcctSettlementSchema>;
export type AcctSettlement = typeof acctSettlements.$inferSelect;

// Accounting Settlement Lines - detail rows for each settlement
export const acctSettlementLines = pgTable("acct_settlement_lines", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  settlementId: varchar("settlement_id").notNull().references(() => acctSettlements.id),
  caseId: varchar("case_id").references(() => acctCases.id),
  date: date("date").notNull(),
  patientName: text("patient_name"),
  collectedAmountArs: decimal("collected_amount_ars", { precision: 12, scale: 2 }).notNull(),
  splitPercent: decimal("split_percent", { precision: 5, scale: 2 }).notNull(),
  professionalShareArs: decimal("professional_share_ars", { precision: 12, scale: 2 }).notNull(),
  labCostArs: decimal("lab_cost_ars", { precision: 12, scale: 2 }).notNull(),
  materialsCostArs: decimal("materials_cost_ars", { precision: 12, scale: 2 }).notNull(),
  netLineArs: decimal("net_line_ars", { precision: 12, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertAcctSettlementLineSchema = createInsertSchema(acctSettlementLines).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertAcctSettlementLine = z.infer<typeof insertAcctSettlementLineSchema>;
export type AcctSettlementLine = typeof acctSettlementLines.$inferSelect;

// Accounting Import Logs - tracks excel/csv imports
export const acctImportLogs = pgTable("acct_import_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  importType: text("import_type").notNull(), // INCOME, EXPENSE
  fileName: text("file_name").notNull(),
  importedRows: integer("imported_rows").notNull().default(0),
  skippedRows: integer("skipped_rows").notNull().default(0),
  errorRows: integer("error_rows").notNull().default(0),
  details: text("details"), // JSON string with error details
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAcctImportLogSchema = createInsertSchema(acctImportLogs).omit({
  id: true,
  createdAt: true,
});

export type InsertAcctImportLog = z.infer<typeof insertAcctImportLogSchema>;
export type AcctImportLog = typeof acctImportLogs.$inferSelect;
