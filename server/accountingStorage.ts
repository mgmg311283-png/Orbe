import { db } from "./db";
import { 
  type AcctProfessional,
  type InsertAcctProfessional,
  type AcctIncome,
  type InsertAcctIncome,
  type AcctExpense,
  type InsertAcctExpense,
  type AcctCase,
  type InsertAcctCase,
  type AcctSettlement,
  type InsertAcctSettlement,
  type AcctSettlementLine,
  type InsertAcctSettlementLine,
  type AcctImportLog,
  type InsertAcctImportLog,
  acctProfessionals,
  acctIncome,
  acctExpense,
  acctCases,
  acctSettlements,
  acctSettlementLines,
  acctImportLogs,
} from "@shared/schema";
import { eq, desc, and, gte, lte, sql } from "drizzle-orm";

export interface IAccountingStorage {
  // Professionals
  getAcctProfessionals(): Promise<AcctProfessional[]>;
  getAcctProfessional(id: string): Promise<AcctProfessional | undefined>;
  createAcctProfessional(data: InsertAcctProfessional): Promise<AcctProfessional>;
  updateAcctProfessional(id: string, data: Partial<InsertAcctProfessional>): Promise<AcctProfessional | undefined>;
  deleteAcctProfessional(id: string): Promise<void>;

  // Income
  getAcctIncome(filters?: { startDate?: string; endDate?: string; sourceType?: string; professionalId?: string }): Promise<AcctIncome[]>;
  getAcctIncomeById(id: string): Promise<AcctIncome | undefined>;
  createAcctIncome(data: InsertAcctIncome): Promise<AcctIncome>;
  updateAcctIncome(id: string, data: Partial<InsertAcctIncome>): Promise<AcctIncome | undefined>;
  deleteAcctIncome(id: string): Promise<void>;
  bulkCreateAcctIncome(data: InsertAcctIncome[]): Promise<AcctIncome[]>;

  // Expenses
  getAcctExpenses(filters?: { startDate?: string; endDate?: string; category?: string }): Promise<AcctExpense[]>;
  getAcctExpenseById(id: string): Promise<AcctExpense | undefined>;
  createAcctExpense(data: InsertAcctExpense): Promise<AcctExpense>;
  updateAcctExpense(id: string, data: Partial<InsertAcctExpense>): Promise<AcctExpense | undefined>;
  deleteAcctExpense(id: string): Promise<void>;
  bulkCreateAcctExpense(data: InsertAcctExpense[]): Promise<AcctExpense[]>;

  // Cases
  getAcctCases(filters?: { startDate?: string; endDate?: string; professionalId?: string }): Promise<AcctCase[]>;
  getAcctCaseById(id: string): Promise<AcctCase | undefined>;
  createAcctCase(data: InsertAcctCase): Promise<AcctCase>;
  updateAcctCase(id: string, data: Partial<InsertAcctCase>): Promise<AcctCase | undefined>;
  deleteAcctCase(id: string): Promise<void>;
  getCasesByProfessionalAndPeriod(professionalId: string, year: number, month: number): Promise<AcctCase[]>;

  // Settlements
  getAcctSettlements(filters?: { year?: number; month?: number; professionalId?: string }): Promise<AcctSettlement[]>;
  getAcctSettlementById(id: string): Promise<AcctSettlement | undefined>;
  createAcctSettlement(data: InsertAcctSettlement): Promise<AcctSettlement>;
  updateAcctSettlement(id: string, data: Partial<InsertAcctSettlement>): Promise<AcctSettlement | undefined>;
  deleteAcctSettlement(id: string): Promise<void>;
  getSettlementByProfessionalAndPeriod(professionalId: string, year: number, month: number): Promise<AcctSettlement | undefined>;

  // Settlement Lines
  getAcctSettlementLines(settlementId: string): Promise<AcctSettlementLine[]>;
  createAcctSettlementLine(data: InsertAcctSettlementLine): Promise<AcctSettlementLine>;
  bulkCreateAcctSettlementLines(data: InsertAcctSettlementLine[]): Promise<AcctSettlementLine[]>;
  deleteAcctSettlementLines(settlementId: string): Promise<void>;

  // Import Logs
  getAcctImportLogs(): Promise<AcctImportLog[]>;
  createAcctImportLog(data: InsertAcctImportLog): Promise<AcctImportLog>;
}

export class AccountingDbStorage implements IAccountingStorage {
  // Professionals
  async getAcctProfessionals(): Promise<AcctProfessional[]> {
    return await db.select().from(acctProfessionals).orderBy(desc(acctProfessionals.name));
  }

  async getAcctProfessional(id: string): Promise<AcctProfessional | undefined> {
    const result = await db.select().from(acctProfessionals).where(eq(acctProfessionals.id, id)).limit(1);
    return result[0];
  }

  async createAcctProfessional(data: InsertAcctProfessional): Promise<AcctProfessional> {
    const result = await db.insert(acctProfessionals).values(data).returning();
    return result[0];
  }

  async updateAcctProfessional(id: string, data: Partial<InsertAcctProfessional>): Promise<AcctProfessional | undefined> {
    const result = await db.update(acctProfessionals)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(acctProfessionals.id, id))
      .returning();
    return result[0];
  }

  async deleteAcctProfessional(id: string): Promise<void> {
    await db.delete(acctProfessionals).where(eq(acctProfessionals.id, id));
  }

  // Income
  async getAcctIncome(filters?: { startDate?: string; endDate?: string; sourceType?: string; professionalId?: string }): Promise<AcctIncome[]> {
    let query = db.select().from(acctIncome);
    const conditions = [];

    if (filters?.startDate) {
      conditions.push(gte(acctIncome.date, filters.startDate));
    }
    if (filters?.endDate) {
      conditions.push(lte(acctIncome.date, filters.endDate));
    }
    if (filters?.sourceType) {
      conditions.push(eq(acctIncome.sourceType, filters.sourceType));
    }
    if (filters?.professionalId) {
      conditions.push(eq(acctIncome.professionalId, filters.professionalId));
    }

    if (conditions.length > 0) {
      return await db.select().from(acctIncome).where(and(...conditions)).orderBy(desc(acctIncome.date));
    }
    return await db.select().from(acctIncome).orderBy(desc(acctIncome.date));
  }

  async getAcctIncomeById(id: string): Promise<AcctIncome | undefined> {
    const result = await db.select().from(acctIncome).where(eq(acctIncome.id, id)).limit(1);
    return result[0];
  }

  async createAcctIncome(data: InsertAcctIncome): Promise<AcctIncome> {
    const result = await db.insert(acctIncome).values(data).returning();
    return result[0];
  }

  async updateAcctIncome(id: string, data: Partial<InsertAcctIncome>): Promise<AcctIncome | undefined> {
    const result = await db.update(acctIncome)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(acctIncome.id, id))
      .returning();
    return result[0];
  }

  async deleteAcctIncome(id: string): Promise<void> {
    await db.delete(acctIncome).where(eq(acctIncome.id, id));
  }

  async bulkCreateAcctIncome(data: InsertAcctIncome[]): Promise<AcctIncome[]> {
    if (data.length === 0) return [];
    return await db.insert(acctIncome).values(data).returning();
  }

  // Expenses
  async getAcctExpenses(filters?: { startDate?: string; endDate?: string; category?: string }): Promise<AcctExpense[]> {
    const conditions = [];

    if (filters?.startDate) {
      conditions.push(gte(acctExpense.date, filters.startDate));
    }
    if (filters?.endDate) {
      conditions.push(lte(acctExpense.date, filters.endDate));
    }
    if (filters?.category) {
      conditions.push(eq(acctExpense.expenseCategory, filters.category));
    }

    if (conditions.length > 0) {
      return await db.select().from(acctExpense).where(and(...conditions)).orderBy(desc(acctExpense.date));
    }
    return await db.select().from(acctExpense).orderBy(desc(acctExpense.date));
  }

  async getAcctExpenseById(id: string): Promise<AcctExpense | undefined> {
    const result = await db.select().from(acctExpense).where(eq(acctExpense.id, id)).limit(1);
    return result[0];
  }

  async createAcctExpense(data: InsertAcctExpense): Promise<AcctExpense> {
    const result = await db.insert(acctExpense).values(data).returning();
    return result[0];
  }

  async updateAcctExpense(id: string, data: Partial<InsertAcctExpense>): Promise<AcctExpense | undefined> {
    const result = await db.update(acctExpense)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(acctExpense.id, id))
      .returning();
    return result[0];
  }

  async deleteAcctExpense(id: string): Promise<void> {
    await db.delete(acctExpense).where(eq(acctExpense.id, id));
  }

  async bulkCreateAcctExpense(data: InsertAcctExpense[]): Promise<AcctExpense[]> {
    if (data.length === 0) return [];
    return await db.insert(acctExpense).values(data).returning();
  }

  // Cases
  async getAcctCases(filters?: { startDate?: string; endDate?: string; professionalId?: string }): Promise<AcctCase[]> {
    const conditions = [];

    if (filters?.startDate) {
      conditions.push(gte(acctCases.date, filters.startDate));
    }
    if (filters?.endDate) {
      conditions.push(lte(acctCases.date, filters.endDate));
    }
    if (filters?.professionalId) {
      conditions.push(eq(acctCases.professionalId, filters.professionalId));
    }

    if (conditions.length > 0) {
      return await db.select().from(acctCases).where(and(...conditions)).orderBy(desc(acctCases.date));
    }
    return await db.select().from(acctCases).orderBy(desc(acctCases.date));
  }

  async getAcctCaseById(id: string): Promise<AcctCase | undefined> {
    const result = await db.select().from(acctCases).where(eq(acctCases.id, id)).limit(1);
    return result[0];
  }

  async createAcctCase(data: InsertAcctCase): Promise<AcctCase> {
    const result = await db.insert(acctCases).values(data).returning();
    return result[0];
  }

  async updateAcctCase(id: string, data: Partial<InsertAcctCase>): Promise<AcctCase | undefined> {
    const result = await db.update(acctCases)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(acctCases.id, id))
      .returning();
    return result[0];
  }

  async deleteAcctCase(id: string): Promise<void> {
    await db.delete(acctCases).where(eq(acctCases.id, id));
  }

  async getCasesByProfessionalAndPeriod(professionalId: string, year: number, month: number): Promise<AcctCase[]> {
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
    const endDate = new Date(year, month, 0).toISOString().split('T')[0]; // Last day of month
    
    return await db.select().from(acctCases)
      .where(and(
        eq(acctCases.professionalId, professionalId),
        gte(acctCases.date, startDate),
        lte(acctCases.date, endDate)
      ))
      .orderBy(acctCases.date);
  }

  // Settlements
  async getAcctSettlements(filters?: { year?: number; month?: number; professionalId?: string }): Promise<AcctSettlement[]> {
    const conditions = [];

    if (filters?.year) {
      conditions.push(eq(acctSettlements.periodYear, filters.year));
    }
    if (filters?.month) {
      conditions.push(eq(acctSettlements.periodMonth, filters.month));
    }
    if (filters?.professionalId) {
      conditions.push(eq(acctSettlements.professionalId, filters.professionalId));
    }

    if (conditions.length > 0) {
      return await db.select().from(acctSettlements).where(and(...conditions)).orderBy(desc(acctSettlements.createdAt));
    }
    return await db.select().from(acctSettlements).orderBy(desc(acctSettlements.createdAt));
  }

  async getAcctSettlementById(id: string): Promise<AcctSettlement | undefined> {
    const result = await db.select().from(acctSettlements).where(eq(acctSettlements.id, id)).limit(1);
    return result[0];
  }

  async createAcctSettlement(data: InsertAcctSettlement): Promise<AcctSettlement> {
    const result = await db.insert(acctSettlements).values(data).returning();
    return result[0];
  }

  async updateAcctSettlement(id: string, data: Partial<InsertAcctSettlement>): Promise<AcctSettlement | undefined> {
    const result = await db.update(acctSettlements)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(acctSettlements.id, id))
      .returning();
    return result[0];
  }

  async deleteAcctSettlement(id: string): Promise<void> {
    // First delete all settlement lines
    await db.delete(acctSettlementLines).where(eq(acctSettlementLines.settlementId, id));
    // Then delete the settlement
    await db.delete(acctSettlements).where(eq(acctSettlements.id, id));
  }

  async getSettlementByProfessionalAndPeriod(professionalId: string, year: number, month: number): Promise<AcctSettlement | undefined> {
    const result = await db.select().from(acctSettlements)
      .where(and(
        eq(acctSettlements.professionalId, professionalId),
        eq(acctSettlements.periodYear, year),
        eq(acctSettlements.periodMonth, month)
      ))
      .limit(1);
    return result[0];
  }

  // Settlement Lines
  async getAcctSettlementLines(settlementId: string): Promise<AcctSettlementLine[]> {
    return await db.select().from(acctSettlementLines)
      .where(eq(acctSettlementLines.settlementId, settlementId))
      .orderBy(acctSettlementLines.date);
  }

  async createAcctSettlementLine(data: InsertAcctSettlementLine): Promise<AcctSettlementLine> {
    const result = await db.insert(acctSettlementLines).values(data).returning();
    return result[0];
  }

  async bulkCreateAcctSettlementLines(data: InsertAcctSettlementLine[]): Promise<AcctSettlementLine[]> {
    if (data.length === 0) return [];
    return await db.insert(acctSettlementLines).values(data).returning();
  }

  async deleteAcctSettlementLines(settlementId: string): Promise<void> {
    await db.delete(acctSettlementLines).where(eq(acctSettlementLines.settlementId, settlementId));
  }

  // Import Logs
  async getAcctImportLogs(): Promise<AcctImportLog[]> {
    return await db.select().from(acctImportLogs).orderBy(desc(acctImportLogs.createdAt));
  }

  async createAcctImportLog(data: InsertAcctImportLog): Promise<AcctImportLog> {
    const result = await db.insert(acctImportLogs).values(data).returning();
    return result[0];
  }
}

export const accountingStorage = new AccountingDbStorage();
