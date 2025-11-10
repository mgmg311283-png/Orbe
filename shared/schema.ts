import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, timestamp, integer, jsonb, index } from "drizzle-orm/pg-core";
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
