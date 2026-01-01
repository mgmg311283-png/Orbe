import type { Express, Request, Response } from "express";
import { accountingStorage } from "./accountingStorage";
import { isAuthenticatedAndAuthorized } from "./replitAuth";
import { 
  insertAcctProfessionalSchema,
  insertAcctIncomeSchema,
  insertAcctExpenseSchema,
  insertAcctCaseSchema,
  insertAcctSettlementSchema,
  insertAcctImportLogSchema,
} from "@shared/schema";
import { z } from "zod";
import * as XLSX from "xlsx";

const ACCOUNTING_MODULE_ENABLED = process.env.ACCOUNTING_MODULE !== "false";

export function registerAccountingRoutes(app: Express) {
  if (!ACCOUNTING_MODULE_ENABLED) {
    console.log("Accounting module is disabled");
    return;
  }

  // Feature flag endpoint
  app.get("/accounting/api/enabled", (req, res) => {
    res.json({ enabled: ACCOUNTING_MODULE_ENABLED });
  });

  // ========== PROFESSIONALS ==========
  app.get("/accounting/api/professionals", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const professionals = await accountingStorage.getAcctProfessionals();
      res.json(professionals);
    } catch (error) {
      console.error("Error fetching professionals:", error);
      res.status(500).json({ error: "Failed to fetch professionals" });
    }
  });

  app.get("/accounting/api/professionals/:id", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const professional = await accountingStorage.getAcctProfessional(req.params.id);
      if (!professional) {
        return res.status(404).json({ error: "Professional not found" });
      }
      res.json(professional);
    } catch (error) {
      console.error("Error fetching professional:", error);
      res.status(500).json({ error: "Failed to fetch professional" });
    }
  });

  app.post("/accounting/api/professionals", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const data = insertAcctProfessionalSchema.parse(req.body);
      const professional = await accountingStorage.createAcctProfessional(data);
      res.status(201).json(professional);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error creating professional:", error);
      res.status(500).json({ error: "Failed to create professional" });
    }
  });

  app.put("/accounting/api/professionals/:id", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const data = insertAcctProfessionalSchema.partial().parse(req.body);
      const professional = await accountingStorage.updateAcctProfessional(req.params.id, data);
      if (!professional) {
        return res.status(404).json({ error: "Professional not found" });
      }
      res.json(professional);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error updating professional:", error);
      res.status(500).json({ error: "Failed to update professional" });
    }
  });

  app.delete("/accounting/api/professionals/:id", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      await accountingStorage.deleteAcctProfessional(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting professional:", error);
      res.status(500).json({ error: "Failed to delete professional" });
    }
  });

  // ========== INCOME ==========
  app.get("/accounting/api/income", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const filters = {
        startDate: req.query.startDate as string | undefined,
        endDate: req.query.endDate as string | undefined,
        sourceType: req.query.sourceType as string | undefined,
        professionalId: req.query.professionalId as string | undefined,
      };
      const income = await accountingStorage.getAcctIncome(filters);
      res.json(income);
    } catch (error) {
      console.error("Error fetching income:", error);
      res.status(500).json({ error: "Failed to fetch income" });
    }
  });

  app.get("/accounting/api/income/:id", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const income = await accountingStorage.getAcctIncomeById(req.params.id);
      if (!income) {
        return res.status(404).json({ error: "Income not found" });
      }
      res.json(income);
    } catch (error) {
      console.error("Error fetching income:", error);
      res.status(500).json({ error: "Failed to fetch income" });
    }
  });

  app.post("/accounting/api/income", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const data = insertAcctIncomeSchema.parse(req.body);
      const income = await accountingStorage.createAcctIncome(data);
      res.status(201).json(income);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error creating income:", error);
      res.status(500).json({ error: "Failed to create income" });
    }
  });

  app.put("/accounting/api/income/:id", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const data = insertAcctIncomeSchema.partial().parse(req.body);
      const income = await accountingStorage.updateAcctIncome(req.params.id, data);
      if (!income) {
        return res.status(404).json({ error: "Income not found" });
      }
      res.json(income);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error updating income:", error);
      res.status(500).json({ error: "Failed to update income" });
    }
  });

  app.delete("/accounting/api/income/:id", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      await accountingStorage.deleteAcctIncome(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting income:", error);
      res.status(500).json({ error: "Failed to delete income" });
    }
  });

  // ========== EXPENSES ==========
  app.get("/accounting/api/expenses", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const filters = {
        startDate: req.query.startDate as string | undefined,
        endDate: req.query.endDate as string | undefined,
        category: req.query.category as string | undefined,
      };
      const expenses = await accountingStorage.getAcctExpenses(filters);
      res.json(expenses);
    } catch (error) {
      console.error("Error fetching expenses:", error);
      res.status(500).json({ error: "Failed to fetch expenses" });
    }
  });

  app.get("/accounting/api/expenses/:id", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const expense = await accountingStorage.getAcctExpenseById(req.params.id);
      if (!expense) {
        return res.status(404).json({ error: "Expense not found" });
      }
      res.json(expense);
    } catch (error) {
      console.error("Error fetching expense:", error);
      res.status(500).json({ error: "Failed to fetch expense" });
    }
  });

  app.post("/accounting/api/expenses", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const data = insertAcctExpenseSchema.parse(req.body);
      const expense = await accountingStorage.createAcctExpense(data);
      res.status(201).json(expense);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error creating expense:", error);
      res.status(500).json({ error: "Failed to create expense" });
    }
  });

  app.put("/accounting/api/expenses/:id", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const data = insertAcctExpenseSchema.partial().parse(req.body);
      const expense = await accountingStorage.updateAcctExpense(req.params.id, data);
      if (!expense) {
        return res.status(404).json({ error: "Expense not found" });
      }
      res.json(expense);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error updating expense:", error);
      res.status(500).json({ error: "Failed to update expense" });
    }
  });

  app.delete("/accounting/api/expenses/:id", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      await accountingStorage.deleteAcctExpense(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting expense:", error);
      res.status(500).json({ error: "Failed to delete expense" });
    }
  });

  // ========== CASES ==========
  app.get("/accounting/api/cases", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const filters = {
        startDate: req.query.startDate as string | undefined,
        endDate: req.query.endDate as string | undefined,
        professionalId: req.query.professionalId as string | undefined,
      };
      const cases = await accountingStorage.getAcctCases(filters);
      res.json(cases);
    } catch (error) {
      console.error("Error fetching cases:", error);
      res.status(500).json({ error: "Failed to fetch cases" });
    }
  });

  app.get("/accounting/api/cases/:id", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const caseData = await accountingStorage.getAcctCaseById(req.params.id);
      if (!caseData) {
        return res.status(404).json({ error: "Case not found" });
      }
      res.json(caseData);
    } catch (error) {
      console.error("Error fetching case:", error);
      res.status(500).json({ error: "Failed to fetch case" });
    }
  });

  app.post("/accounting/api/cases", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const data = insertAcctCaseSchema.parse(req.body);
      const caseData = await accountingStorage.createAcctCase(data);
      res.status(201).json(caseData);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error creating case:", error);
      res.status(500).json({ error: "Failed to create case" });
    }
  });

  app.put("/accounting/api/cases/:id", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const data = insertAcctCaseSchema.partial().parse(req.body);
      const caseData = await accountingStorage.updateAcctCase(req.params.id, data);
      if (!caseData) {
        return res.status(404).json({ error: "Case not found" });
      }
      res.json(caseData);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error updating case:", error);
      res.status(500).json({ error: "Failed to update case" });
    }
  });

  app.delete("/accounting/api/cases/:id", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      await accountingStorage.deleteAcctCase(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting case:", error);
      res.status(500).json({ error: "Failed to delete case" });
    }
  });

  // ========== SETTLEMENTS ==========
  app.get("/accounting/api/settlements", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const filters = {
        year: req.query.year ? parseInt(req.query.year as string) : undefined,
        month: req.query.month ? parseInt(req.query.month as string) : undefined,
        professionalId: req.query.professionalId as string | undefined,
      };
      const settlements = await accountingStorage.getAcctSettlements(filters);
      res.json(settlements);
    } catch (error) {
      console.error("Error fetching settlements:", error);
      res.status(500).json({ error: "Failed to fetch settlements" });
    }
  });

  app.get("/accounting/api/settlements/:id", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const settlement = await accountingStorage.getAcctSettlementById(req.params.id);
      if (!settlement) {
        return res.status(404).json({ error: "Settlement not found" });
      }
      const lines = await accountingStorage.getAcctSettlementLines(req.params.id);
      res.json({ ...settlement, lines });
    } catch (error) {
      console.error("Error fetching settlement:", error);
      res.status(500).json({ error: "Failed to fetch settlement" });
    }
  });

  app.post("/accounting/api/settlements/generate", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const year = parseInt(req.query.year as string);
      const month = parseInt(req.query.month as string);

      if (!year || !month || month < 1 || month > 12) {
        return res.status(400).json({ error: "Invalid year or month" });
      }

      const professionals = await accountingStorage.getAcctProfessionals();
      const generatedSettlements = [];

      for (const professional of professionals) {
        if (!professional.active) continue;

        // Check if settlement already exists
        const existing = await accountingStorage.getSettlementByProfessionalAndPeriod(
          professional.id, year, month
        );

        if (existing) {
          if (existing.status === "PAID") {
            continue; // Skip paid settlements
          }
          // Delete existing PENDING settlement and recreate
          await accountingStorage.deleteAcctSettlement(existing.id);
        }

        // Get cases for this professional and period
        const cases = await accountingStorage.getCasesByProfessionalAndPeriod(
          professional.id, year, month
        );

        if (cases.length === 0) continue;

        // Calculate settlement
        let grossCollected = 0;
        let professionalShare = 0;
        let totalLabCost = 0;
        let totalMaterialsCost = 0;
        const lineData: any[] = [];

        for (const caseData of cases) {
          const collected = parseFloat(caseData.collectedAmountArs);
          const splitPercent = caseData.splitPercentOverride 
            ? parseFloat(caseData.splitPercentOverride) 
            : parseFloat(professional.defaultSplitPercent);
          const labCost = parseFloat(caseData.labCostArs);
          const materialsCost = parseFloat(caseData.materialsCostArs);
          
          const profShare = collected * (splitPercent / 100);
          const netLine = profShare - labCost - materialsCost;

          grossCollected += collected;
          professionalShare += profShare;
          totalLabCost += labCost;
          totalMaterialsCost += materialsCost;

          lineData.push({
            caseId: caseData.id,
            date: caseData.date,
            patientName: caseData.patientName,
            collectedAmountArs: String(collected),
            splitPercent: String(splitPercent),
            professionalShareArs: String(profShare),
            labCostArs: String(labCost),
            materialsCostArs: String(materialsCost),
            netLineArs: String(netLine),
          });
        }

        const netToPay = professionalShare - totalLabCost - totalMaterialsCost;
        const clinicRetained = grossCollected - professionalShare;

        // Create settlement
        const settlement = await accountingStorage.createAcctSettlement({
          professionalId: professional.id,
          periodYear: year,
          periodMonth: month,
          status: "PENDING",
          grossCollectedArs: String(grossCollected),
          professionalShareArs: String(professionalShare),
          labCostArs: String(totalLabCost),
          materialsCostArs: String(totalMaterialsCost),
          netToPayArs: String(netToPay),
          clinicRetainedArs: String(clinicRetained),
        });

        // Create settlement lines
        const lines = await accountingStorage.bulkCreateAcctSettlementLines(
          lineData.map(line => ({ ...line, settlementId: settlement.id }))
        );

        generatedSettlements.push({ ...settlement, lines });
      }

      res.json({ 
        message: `Generated ${generatedSettlements.length} settlements`,
        settlements: generatedSettlements 
      });
    } catch (error) {
      console.error("Error generating settlements:", error);
      res.status(500).json({ error: "Failed to generate settlements" });
    }
  });

  app.put("/accounting/api/settlements/:id/status", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const { status } = req.body;
      if (!["PENDING", "PAID"].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }
      const settlement = await accountingStorage.updateAcctSettlement(req.params.id, { status });
      if (!settlement) {
        return res.status(404).json({ error: "Settlement not found" });
      }
      res.json(settlement);
    } catch (error) {
      console.error("Error updating settlement status:", error);
      res.status(500).json({ error: "Failed to update settlement status" });
    }
  });

  app.get("/accounting/api/settlements/:id/export", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const settlement = await accountingStorage.getAcctSettlementById(req.params.id);
      if (!settlement) {
        return res.status(404).json({ error: "Settlement not found" });
      }

      const lines = await accountingStorage.getAcctSettlementLines(req.params.id);
      const professional = await accountingStorage.getAcctProfessional(settlement.professionalId);

      // Create workbook
      const wb = XLSX.utils.book_new();
      
      // Summary sheet
      const summaryData = [
        ["Liquidación - " + (professional?.name || "Profesional")],
        ["Período", `${settlement.periodMonth}/${settlement.periodYear}`],
        ["Estado", settlement.status],
        [""],
        ["Cobrado Bruto", settlement.grossCollectedArs],
        ["Participación Profesional", settlement.professionalShareArs],
        ["Costos Laboratorio", settlement.labCostArs],
        ["Costos Materiales", settlement.materialsCostArs],
        ["Neto a Pagar", settlement.netToPayArs],
        ["Retenido Clínica", settlement.clinicRetainedArs],
      ];
      const summaryWs = XLSX.utils.aoa_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(wb, summaryWs, "Resumen");

      // Detail sheet
      const detailHeaders = ["Fecha", "Paciente", "Cobrado", "% Split", "Participación", "Lab", "Materiales", "Neto"];
      const detailData = [detailHeaders];
      for (const line of lines) {
        detailData.push([
          line.date,
          line.patientName || "",
          line.collectedAmountArs,
          line.splitPercent,
          line.professionalShareArs,
          line.labCostArs,
          line.materialsCostArs,
          line.netLineArs,
        ]);
      }
      const detailWs = XLSX.utils.aoa_to_sheet(detailData);
      XLSX.utils.book_append_sheet(wb, detailWs, "Detalle");

      // Generate buffer
      const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
      
      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", `attachment; filename=liquidacion_${professional?.name || 'profesional'}_${settlement.periodMonth}_${settlement.periodYear}.xlsx`);
      res.send(buffer);
    } catch (error) {
      console.error("Error exporting settlement:", error);
      res.status(500).json({ error: "Failed to export settlement" });
    }
  });

  // ========== DASHBOARD STATS ==========
  app.get("/accounting/api/dashboard", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const startDate = req.query.startDate as string || new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0];
      const endDate = req.query.endDate as string || new Date().toISOString().split('T')[0];

      const income = await accountingStorage.getAcctIncome({ startDate, endDate });
      const expenses = await accountingStorage.getAcctExpenses({ startDate, endDate });

      const totalIncome = income.reduce((sum, i) => sum + parseFloat(i.amountArs), 0);
      const totalExpense = expenses.reduce((sum, e) => sum + parseFloat(e.amountArs), 0);
      const net = totalIncome - totalExpense;
      const netMargin = totalIncome > 0 ? (net / totalIncome) * 100 : 0;

      // Income by source type
      const incomeBySource: Record<string, number> = {};
      for (const i of income) {
        incomeBySource[i.sourceType] = (incomeBySource[i.sourceType] || 0) + parseFloat(i.amountArs);
      }

      // Expense by category
      const expenseByCategory: Record<string, number> = {};
      for (const e of expenses) {
        expenseByCategory[e.expenseCategory] = (expenseByCategory[e.expenseCategory] || 0) + parseFloat(e.amountArs);
      }

      res.json({
        totalIncome,
        totalExpense,
        net,
        netMargin,
        incomeBySource,
        expenseByCategory,
      });
    } catch (error) {
      console.error("Error fetching dashboard:", error);
      res.status(500).json({ error: "Failed to fetch dashboard data" });
    }
  });

  // ========== IMPORT ==========
  app.post("/accounting/api/import/income", ...isAuthenticatedAndAuthorized, async (req: any, res) => {
    try {
      const { rows, fileName } = req.body;
      
      if (!rows || !Array.isArray(rows)) {
        return res.status(400).json({ error: "Invalid import data" });
      }

      let importedRows = 0;
      let skippedRows = 0;
      let errorRows = 0;
      const errors: string[] = [];

      for (let i = 0; i < rows.length; i++) {
        try {
          const row = rows[i];
          const incomeData = insertAcctIncomeSchema.parse({
            date: row.date,
            sourceType: row.sourceType || "OTRO",
            patientName: row.patientName || null,
            professionalId: row.professionalId || null,
            counterparty: row.counterparty || null,
            concept: row.concept || "Importado",
            amountArs: row.amountArs,
            currencyOriginal: row.currencyOriginal || "ARS",
            amountOriginal: row.amountOriginal || null,
            fxOfficial: row.fxOfficial || null,
            fxBlue: row.fxBlue || null,
            notes: row.notes || null,
            tags: row.tags || null,
          });
          
          await accountingStorage.createAcctIncome(incomeData);
          importedRows++;
        } catch (error: any) {
          errorRows++;
          errors.push(`Fila ${i + 1}: ${error.message}`);
        }
      }

      // Log the import
      await accountingStorage.createAcctImportLog({
        importType: "INCOME",
        fileName: fileName || "import.xlsx",
        importedRows,
        skippedRows,
        errorRows,
        details: JSON.stringify(errors),
      });

      res.json({ importedRows, skippedRows, errorRows, errors });
    } catch (error) {
      console.error("Error importing income:", error);
      res.status(500).json({ error: "Failed to import income" });
    }
  });

  app.post("/accounting/api/import/expenses", ...isAuthenticatedAndAuthorized, async (req: any, res) => {
    try {
      const { rows, fileName } = req.body;
      
      if (!rows || !Array.isArray(rows)) {
        return res.status(400).json({ error: "Invalid import data" });
      }

      let importedRows = 0;
      let skippedRows = 0;
      let errorRows = 0;
      const errors: string[] = [];

      for (let i = 0; i < rows.length; i++) {
        try {
          const row = rows[i];
          const expenseData = insertAcctExpenseSchema.parse({
            date: row.date,
            expenseCategory: row.expenseCategory || "OTROS",
            vendor: row.vendor || null,
            staffPerson: row.staffPerson || null,
            staffSubtype: row.staffSubtype || null,
            concept: row.concept || "Importado",
            amountArs: row.amountArs,
            currencyOriginal: row.currencyOriginal || "ARS",
            amountOriginal: row.amountOriginal || null,
            fxOfficial: row.fxOfficial || null,
            fxBlue: row.fxBlue || null,
            notes: row.notes || null,
            tags: row.tags || null,
          });
          
          await accountingStorage.createAcctExpense(expenseData);
          importedRows++;
        } catch (error: any) {
          errorRows++;
          errors.push(`Fila ${i + 1}: ${error.message}`);
        }
      }

      // Log the import
      await accountingStorage.createAcctImportLog({
        importType: "EXPENSE",
        fileName: fileName || "import.xlsx",
        importedRows,
        skippedRows,
        errorRows,
        details: JSON.stringify(errors),
      });

      res.json({ importedRows, skippedRows, errorRows, errors });
    } catch (error) {
      console.error("Error importing expenses:", error);
      res.status(500).json({ error: "Failed to import expenses" });
    }
  });

  app.get("/accounting/api/import-logs", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const logs = await accountingStorage.getAcctImportLogs();
      res.json(logs);
    } catch (error) {
      console.error("Error fetching import logs:", error);
      res.status(500).json({ error: "Failed to fetch import logs" });
    }
  });

  console.log("Accounting routes registered");
}
