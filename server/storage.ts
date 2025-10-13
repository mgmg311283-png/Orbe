import { db } from "./db";
import { 
  type User, 
  type UpsertUser,
  type Patient,
  type InsertPatient,
  type Orthodontist,
  type InsertOrthodontist,
  type Case,
  type InsertCase,
  type Payment,
  type InsertPayment,
  type OrthoPayout,
  type InsertOrthoPayout,
  type ClinicAdvance,
  type InsertClinicAdvance,
  type AuthorizedEmail,
  type InsertAuthorizedEmail,
  users,
  patients,
  orthodontists,
  cases,
  payments,
  orthoPayout,
  clinicAdvances,
  authorizedEmails,
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Users (Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Patients
  getPatients(): Promise<Patient[]>;
  getPatient(id: string): Promise<Patient | undefined>;
  createPatient(patient: InsertPatient): Promise<Patient>;
  updatePatient(id: string, patient: Partial<InsertPatient>): Promise<Patient | undefined>;
  deletePatient(id: string): Promise<void>;

  // Orthodontists
  getOrthodontists(): Promise<Orthodontist[]>;
  getOrthodontist(id: string): Promise<Orthodontist | undefined>;
  createOrthodontist(orthodontist: InsertOrthodontist): Promise<Orthodontist>;
  updateOrthodontist(id: string, orthodontist: Partial<InsertOrthodontist>): Promise<Orthodontist | undefined>;

  // Cases
  getCases(): Promise<Case[]>;
  getCase(id: string): Promise<Case | undefined>;
  getCasesByPatient(patientId: string): Promise<Case[]>;
  createCase(caseData: InsertCase): Promise<Case>;
  updateCase(id: string, caseData: Partial<InsertCase>): Promise<Case | undefined>;
  deleteCase(id: string): Promise<void>;

  // Payments
  getPayments(): Promise<Payment[]>;
  getPaymentsByCase(caseId: string): Promise<Payment[]>;
  getPayment(id: string): Promise<Payment | undefined>;
  createPayment(payment: InsertPayment): Promise<Payment>;
  updatePayment(id: string, payment: Partial<InsertPayment>): Promise<Payment | undefined>;
  deletePayment(id: string): Promise<void>;

  // Ortho Payouts
  getOrthoPayouts(): Promise<OrthoPayout[]>;
  getOrthoPayoutsByCase(caseId: string): Promise<OrthoPayout[]>;
  createOrthoPayout(payout: InsertOrthoPayout): Promise<OrthoPayout>;
  deleteOrthoPayout(id: string): Promise<void>;

  // Clinic Advances
  getClinicAdvances(): Promise<ClinicAdvance[]>;
  getClinicAdvancesByCase(caseId: string): Promise<ClinicAdvance[]>;
  createClinicAdvance(advance: InsertClinicAdvance): Promise<ClinicAdvance>;
  deleteClinicAdvance(id: string): Promise<void>;

  // Authorized Emails
  getAuthorizedEmails(): Promise<AuthorizedEmail[]>;
  isEmailAuthorized(email: string): Promise<boolean>;
  addAuthorizedEmail(email: InsertAuthorizedEmail): Promise<AuthorizedEmail>;
  deleteAuthorizedEmail(email: string): Promise<void>;
}

export class DbStorage implements IStorage {
  // Users (Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const result = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.email,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return result[0];
  }

  // Patients
  async getPatients(): Promise<Patient[]> {
    return await db.select().from(patients).orderBy(desc(patients.fullName));
  }

  async getPatient(id: string): Promise<Patient | undefined> {
    const result = await db.select().from(patients).where(eq(patients.id, id)).limit(1);
    return result[0];
  }

  async createPatient(patient: InsertPatient): Promise<Patient> {
    const result = await db.insert(patients).values(patient).returning();
    return result[0];
  }

  async updatePatient(id: string, patient: Partial<InsertPatient>): Promise<Patient | undefined> {
    const result = await db.update(patients).set(patient).where(eq(patients.id, id)).returning();
    return result[0];
  }

  // Orthodontists
  async getOrthodontists(): Promise<Orthodontist[]> {
    return await db.select().from(orthodontists).orderBy(desc(orthodontists.fullName));
  }

  async getOrthodontist(id: string): Promise<Orthodontist | undefined> {
    const result = await db.select().from(orthodontists).where(eq(orthodontists.id, id)).limit(1);
    return result[0];
  }

  async createOrthodontist(orthodontist: InsertOrthodontist): Promise<Orthodontist> {
    const result = await db.insert(orthodontists).values(orthodontist).returning();
    return result[0];
  }

  async updateOrthodontist(id: string, orthodontist: Partial<InsertOrthodontist>): Promise<Orthodontist | undefined> {
    const result = await db.update(orthodontists).set(orthodontist).where(eq(orthodontists.id, id)).returning();
    return result[0];
  }

  // Cases
  async getCases(): Promise<Case[]> {
    return await db.select().from(cases).orderBy(desc(cases.startDate));
  }

  async getCase(id: string): Promise<Case | undefined> {
    const result = await db.select().from(cases).where(eq(cases.id, id)).limit(1);
    return result[0];
  }

  async getCasesByPatient(patientId: string): Promise<Case[]> {
    return await db.select().from(cases).where(eq(cases.patientId, patientId));
  }

  async createCase(caseData: InsertCase): Promise<Case> {
    const result = await db.insert(cases).values(caseData).returning();
    return result[0];
  }

  async updateCase(id: string, caseData: Partial<InsertCase>): Promise<Case | undefined> {
    const result = await db.update(cases).set(caseData).where(eq(cases.id, id)).returning();
    return result[0];
  }

  // Payments
  async getPayments(): Promise<Payment[]> {
    return await db.select().from(payments).orderBy(desc(payments.createdAt));
  }

  async getPaymentsByCase(caseId: string): Promise<Payment[]> {
    return await db.select().from(payments).where(eq(payments.caseId, caseId)).orderBy(desc(payments.date));
  }

  async getPayment(id: string): Promise<Payment | undefined> {
    const result = await db.select().from(payments).where(eq(payments.id, id)).limit(1);
    return result[0];
  }

  async createPayment(payment: InsertPayment): Promise<Payment> {
    const result = await db.insert(payments).values(payment).returning();
    return result[0];
  }

  async updatePayment(id: string, payment: Partial<InsertPayment>): Promise<Payment | undefined> {
    const result = await db.update(payments).set(payment).where(eq(payments.id, id)).returning();
    return result[0];
  }

  async deletePayment(id: string): Promise<void> {
    await db.delete(payments).where(eq(payments.id, id));
  }

  // Ortho Payouts
  async getOrthoPayouts(): Promise<OrthoPayout[]> {
    return await db.select().from(orthoPayout).orderBy(desc(orthoPayout.createdAt));
  }

  async getOrthoPayoutsByCase(caseId: string): Promise<OrthoPayout[]> {
    return await db.select().from(orthoPayout).where(eq(orthoPayout.caseId, caseId)).orderBy(desc(orthoPayout.date));
  }

  async createOrthoPayout(payout: InsertOrthoPayout): Promise<OrthoPayout> {
    const result = await db.insert(orthoPayout).values(payout).returning();
    return result[0];
  }

  async deleteOrthoPayout(id: string): Promise<void> {
    await db.delete(orthoPayout).where(eq(orthoPayout.id, id));
  }

  // Clinic Advances
  async getClinicAdvances(): Promise<ClinicAdvance[]> {
    return await db.select().from(clinicAdvances).orderBy(desc(clinicAdvances.createdAt));
  }

  async getClinicAdvancesByCase(caseId: string): Promise<ClinicAdvance[]> {
    return await db.select().from(clinicAdvances).where(eq(clinicAdvances.caseId, caseId)).orderBy(desc(clinicAdvances.date));
  }

  async createClinicAdvance(advance: InsertClinicAdvance): Promise<ClinicAdvance> {
    const result = await db.insert(clinicAdvances).values(advance).returning();
    return result[0];
  }

  async deleteClinicAdvance(id: string): Promise<void> {
    await db.delete(clinicAdvances).where(eq(clinicAdvances.id, id));
  }

  // Delete Case (and all related transactions)
  async deleteCase(id: string): Promise<void> {
    // Delete all related transactions first
    await db.delete(payments).where(eq(payments.caseId, id));
    await db.delete(orthoPayout).where(eq(orthoPayout.caseId, id));
    await db.delete(clinicAdvances).where(eq(clinicAdvances.caseId, id));
    // Then delete the case
    await db.delete(cases).where(eq(cases.id, id));
  }

  // Delete Patient (and all related cases and transactions)
  async deletePatient(id: string): Promise<void> {
    // Get all cases for this patient
    const patientCases = await this.getCasesByPatient(id);
    // Delete each case (which will delete all related transactions)
    for (const caseData of patientCases) {
      await this.deleteCase(caseData.id);
    }
    // Then delete the patient
    await db.delete(patients).where(eq(patients.id, id));
  }

  // Authorized Emails
  async getAuthorizedEmails(): Promise<AuthorizedEmail[]> {
    return await db.select().from(authorizedEmails).orderBy(desc(authorizedEmails.createdAt));
  }

  async isEmailAuthorized(email: string): Promise<boolean> {
    const result = await db.select().from(authorizedEmails).where(eq(authorizedEmails.email, email)).limit(1);
    return result.length > 0;
  }

  async addAuthorizedEmail(emailData: InsertAuthorizedEmail): Promise<AuthorizedEmail> {
    const result = await db.insert(authorizedEmails).values(emailData).returning();
    return result[0];
  }

  async deleteAuthorizedEmail(email: string): Promise<void> {
    await db.delete(authorizedEmails).where(eq(authorizedEmails.email, email));
  }
}

export const storage = new DbStorage();
