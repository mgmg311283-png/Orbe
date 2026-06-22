import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticatedAndAuthorized } from "./replitAuth";
import { registerAccountingRoutes } from "./accountingRoutes";
import { 
  insertPatientSchema, 
  insertOrthodontistSchema,
  insertCaseSchema,
  insertPaymentSchema,
  insertOrthoPayoutSchema,
  insertClinicAdvanceSchema,
  insertAuthorizedEmailSchema,
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication
  await setupAuth(app);

  // Register accounting module routes (isolated under /accounting/*)
  registerAccountingRoutes(app);

  // Auth routes
  app.get('/api/auth/user', ...isAuthenticatedAndAuthorized, async (req: any, res) => {
    try {
      const email = (req.session as any)?.userEmail;
      res.json({ email, firstName: null, lastName: null, profileImageUrl: null });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Patients API (protected)
  app.get("/api/patients", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const patients = await storage.getPatients();
      res.json(patients);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch patients" });
    }
  });

  app.get("/api/patients/:id", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const patient = await storage.getPatient(req.params.id);
      if (!patient) {
        return res.status(404).json({ error: "Patient not found" });
      }
      res.json(patient);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch patient" });
    }
  });

  app.post("/api/patients", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const data = insertPatientSchema.parse(req.body);
      const patient = await storage.createPatient(data);
      res.status(201).json(patient);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create patient" });
    }
  });

  app.delete("/api/patients/:id", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      await storage.deletePatient(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting patient:", error);
      res.status(500).json({ error: "Failed to delete patient" });
    }
  });

  // Orthodontists API (protected)
  app.get("/api/orthodontists", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const orthodontists = await storage.getOrthodontists();
      res.json(orthodontists);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch orthodontists" });
    }
  });

  app.get("/api/orthodontists/:id", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const orthodontist = await storage.getOrthodontist(req.params.id);
      if (!orthodontist) {
        return res.status(404).json({ error: "Orthodontist not found" });
      }
      res.json(orthodontist);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch orthodontist" });
    }
  });

  app.post("/api/orthodontists", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const data = insertOrthodontistSchema.parse(req.body);
      const orthodontist = await storage.createOrthodontist(data);
      res.status(201).json(orthodontist);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create orthodontist" });
    }
  });

  app.patch("/api/orthodontists/:id", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const { id } = req.params;
      const data = { ...req.body };
      
      // Convert boolean active to integer (0 or 1) for database
      if (typeof data.active === 'boolean') {
        data.active = data.active ? 1 : 0;
      }
      
      const orthodontist = await storage.updateOrthodontist(id, data);
      if (!orthodontist) {
        return res.status(404).json({ error: "Orthodontist not found" });
      }
      res.json(orthodontist);
    } catch (error) {
      console.error("Error updating orthodontist:", error);
      res.status(500).json({ error: "Failed to update orthodontist" });
    }
  });

  // Cases API (protected)
  app.get("/api/cases", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const cases = await storage.getCases();
      res.json(cases);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch cases" });
    }
  });

  app.get("/api/cases/:id", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const caseData = await storage.getCase(req.params.id);
      if (!caseData) {
        return res.status(404).json({ error: "Case not found" });
      }

      // Get all related data
      const [patient, orthodontist, paymentsData, payoutsData, advancesData] = await Promise.all([
        storage.getPatient(caseData.patientId),
        storage.getOrthodontist(caseData.orthodontistId),
        storage.getPaymentsByCase(caseData.id),
        storage.getOrthoPayoutsByCase(caseData.id),
        storage.getClinicAdvancesByCase(caseData.id),
      ]);

      // Calculate balances
      const patientBudget = parseFloat(caseData.patientBudgetTotal);
      const orthoBudget = parseFloat(caseData.orthoBudgetTotal);

      const totalCollected = paymentsData.reduce((sum, p) => {
        return sum + parseFloat(p.amount);
      }, 0);

      const totalPaidToOrtho = payoutsData.reduce((sum, p) => {
        return sum + parseFloat(p.amount);
      }, 0);

      const totalAdvances = advancesData.reduce((sum, a) => {
        return sum + parseFloat(a.amount);
      }, 0);

      const patientBalance = patientBudget - totalCollected;
      const orthodontistBalance = orthoBudget - totalPaidToOrtho;
      const clinicAvailable = totalCollected - totalPaidToOrtho - totalAdvances;

      res.json({
        ...caseData,
        patient,
        orthodontist,
        payments: paymentsData,
        payouts: payoutsData,
        advances: advancesData,
        balances: {
          patientBalance,
          orthodontistBalance,
          clinicAvailable,
          totalCollected,
          totalPaidToOrtho,
          totalAdvances,
        },
      });
    } catch (error) {
      console.error("Error fetching case:", error);
      res.status(500).json({ error: "Failed to fetch case" });
    }
  });

  app.post("/api/cases", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const data = insertCaseSchema.parse(req.body);
      const caseData = await storage.createCase(data);
      res.status(201).json(caseData);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create case" });
    }
  });

  app.delete("/api/cases/:id", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      await storage.deleteCase(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting case:", error);
      res.status(500).json({ error: "Failed to delete case" });
    }
  });

  // Payments API
  app.get("/api/payments", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const payments = await storage.getPayments();
      res.json(payments);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch payments" });
    }
  });

  app.post("/api/payments", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      console.log("Payment request body:", JSON.stringify(req.body, null, 2));
      const data = insertPaymentSchema.parse(req.body);
      
      // Convert date string to Date object if provided
      if (data.date && typeof data.date === 'string') {
        data.date = new Date(data.date);
      }
      
      // Get case data to validate against patient budget
      const caseData = await storage.getCase(data.caseId);
      if (!caseData) {
        return res.status(404).json({ error: "Caso no encontrado" });
      }

      // Calculate total already collected
      const existingPayments = await storage.getPaymentsByCase(data.caseId);
      const totalCollected = existingPayments.reduce((sum, p) => {
        return sum + parseFloat(p.amount);
      }, 0);

      // Calculate new payment amount
      const newPaymentAmount = parseFloat(data.amount);
      
      // Check if total would exceed patient budget
      const patientBudget = parseFloat(caseData.patientBudgetTotal);
      if (totalCollected + newPaymentAmount > patientBudget) {
        const remaining = patientBudget - totalCollected;
        return res.status(400).json({ 
          error: "El cobro excede el presupuesto del tratamiento",
          message: `Presupuesto total: $${patientBudget.toLocaleString()}. Ya cobrado: $${totalCollected.toLocaleString()}. Disponible para cobrar: $${remaining.toLocaleString()}`
        });
      }

      const payment = await storage.createPayment(data);

      // If case is in prorated mode, calculate suggested payout
      if (caseData && caseData.payoutMode === "prorated") {
        const patientBudget = parseFloat(caseData.patientBudgetTotal);
        const orthoBudget = parseFloat(caseData.orthoBudgetTotal);
        const paymentAmount = parseFloat(data.amount);
        
        const proportion = paymentAmount / patientBudget;
        const suggestedPayoutAmount = orthoBudget * proportion;

        // Get total payouts so far to check if we exceed budget
        const existingPayouts = await storage.getOrthoPayoutsByCase(data.caseId);
        const totalPaid = existingPayouts.reduce((sum, p) => {
          return sum + parseFloat(p.amount);
        }, 0);

        const remainingBudget = orthoBudget - totalPaid;
        const cappedAmount = Math.min(suggestedPayoutAmount, remainingBudget);

        return res.status(201).json({
          payment,
          suggestedPayout: cappedAmount > 0 ? {
            amount: cappedAmount,
          } : null,
        });
      }

      res.status(201).json({ payment });
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errorMessage = error.errors.map(err => `${err.path.join('.')}: ${err.message}`).join(", ");
        return res.status(400).json({ error: "Error de validación", message: errorMessage });
      }
      console.error("Error creating payment:", error);
      res.status(500).json({ error: "No se pudo crear el pago. Por favor, intenta de nuevo." });
    }
  });

  app.patch("/api/payments/:id", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const { id } = req.params;
      const data = insertPaymentSchema.partial().parse(req.body);
      
      // Get the current payment by ID
      const currentPayment = await storage.getPayment(id);
      
      if (!currentPayment) {
        return res.status(404).json({ error: "Pago no encontrado" });
      }

      // If amount is being updated, validate against budget
      if (data.amount) {
        const caseData = await storage.getCase(currentPayment.caseId);
        if (!caseData) {
          return res.status(404).json({ error: "Caso no encontrado" });
        }

        const allPayments = await storage.getPaymentsByCase(currentPayment.caseId);
        
        // Calculate total excluding the current payment being edited
        const totalOtherPayments = allPayments
          .filter(p => p.id !== id)
          .reduce((sum, p) => {
            return sum + parseFloat(p.amount);
          }, 0);

        // Add the new/updated payment amount
        const newAmount = parseFloat(String(data.amount));
        const newTotal = totalOtherPayments + newAmount;
        const patientBudget = parseFloat(caseData.patientBudgetTotal);

        if (newTotal > patientBudget) {
          const remaining = patientBudget - totalOtherPayments;
          return res.status(400).json({
            error: "El cobro actualizado excede el presupuesto del tratamiento",
            message: `Presupuesto total: $${patientBudget.toLocaleString()}. Ya cobrado (sin este pago): $${totalOtherPayments.toLocaleString()}. Disponible: $${remaining.toLocaleString()}`
          });
        }
      }

      const updatedPayment = await storage.updatePayment(id, data);
      res.json(updatedPayment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        const message = error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
        return res.status(400).json({ error: `Error de validación: ${message}` });
      }
      console.error("Error updating payment:", error);
      res.status(500).json({ error: "Failed to update payment" });
    }
  });

  app.delete("/api/payments/:id", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deletePayment(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting payment:", error);
      res.status(500).json({ error: "Failed to delete payment" });
    }
  });

  // Ortho Payouts API
  app.get("/api/ortho-payouts", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const payouts = await storage.getOrthoPayouts();
      res.json(payouts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch ortho payouts" });
    }
  });

  app.post("/api/ortho-payouts", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const data = insertOrthoPayoutSchema.parse(req.body);
      
      // Convert date string to Date object if provided
      if (data.date && typeof data.date === 'string') {
        data.date = new Date(data.date);
      }
      
      const payout = await storage.createOrthoPayout(data);
      res.status(201).json(payout);
    } catch (error) {
      if (error instanceof z.ZodError) {
        const message = error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
        return res.status(400).json({ error: `Error de validación: ${message}` });
      }
      res.status(500).json({ error: "Failed to create payout" });
    }
  });

  app.delete("/api/ortho-payouts/:id", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteOrthoPayout(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting ortho payout:", error);
      res.status(500).json({ error: "Failed to delete payout" });
    }
  });

  // Clinic Advances API
  app.get("/api/clinic-advances", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const advances = await storage.getClinicAdvances();
      res.json(advances);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch clinic advances" });
    }
  });

  app.post("/api/clinic-advances", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const data = insertClinicAdvanceSchema.parse(req.body);
      const advance = await storage.createClinicAdvance(data);
      res.status(201).json(advance);
    } catch (error) {
      if (error instanceof z.ZodError) {
        const message = error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
        return res.status(400).json({ error: `Error de validación: ${message}` });
      }
      res.status(500).json({ error: "Failed to create advance" });
    }
  });

  app.delete("/api/clinic-advances/:id", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteClinicAdvance(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting clinic advance:", error);
      res.status(500).json({ error: "Failed to delete advance" });
    }
  });

  // Dashboard stats
  app.get("/api/dashboard/stats", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const cases = await storage.getCases();
      
      let totalCollected = 0;
      let totalPaidToOrtho = 0;
      let totalAdvances = 0;

      for (const caseData of cases) {
        const [paymentsData, payoutsData, advancesData] = await Promise.all([
          storage.getPaymentsByCase(caseData.id),
          storage.getOrthoPayoutsByCase(caseData.id),
          storage.getClinicAdvancesByCase(caseData.id),
        ]);

        totalCollected += paymentsData.reduce((sum, p) => {
          return sum + parseFloat(p.amount);
        }, 0);

        totalPaidToOrtho += payoutsData.reduce((sum, p) => {
          return sum + parseFloat(p.amount);
        }, 0);

        totalAdvances += advancesData.reduce((sum, a) => {
          return sum + parseFloat(a.amount);
        }, 0);
      }

      const marginBruto = totalCollected - totalPaidToOrtho - totalAdvances;

      res.json({
        totalCollected,
        totalPaidToOrtho,
        totalAdvances,
        marginBruto,
      });
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ error: "Failed to fetch dashboard stats" });
    }
  });

  // Cases with patient info for dashboard table
  app.get("/api/dashboard/cases", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const cases = await storage.getCases();
      
      const casesWithDetails = await Promise.all(
        cases.map(async (caseData) => {
          const [patient, paymentsData, payoutsData] = await Promise.all([
            storage.getPatient(caseData.patientId),
            storage.getPaymentsByCase(caseData.id),
            storage.getOrthoPayoutsByCase(caseData.id),
          ]);

          const patientBudget = parseFloat(caseData.patientBudgetTotal);
          const orthoBudget = parseFloat(caseData.orthoBudgetTotal);

          const totalCollected = paymentsData.reduce((sum, p) => {
            return sum + parseFloat(p.amount);
          }, 0);

          const totalPaidToOrtho = payoutsData.reduce((sum, p) => {
            return sum + parseFloat(p.amount);
          }, 0);

          return {
            id: caseData.id,
            fullName: patient?.fullName || "Unknown",
            dni: patient?.dni || "",
            treatment: caseData.treatmentType,
            patientBalance: patientBudget - totalCollected,
            orthodontistBalance: orthoBudget - totalPaidToOrtho,
            status: caseData.status,
          };
        })
      );

      res.json(casesWithDetails);
    } catch (error) {
      console.error("Error fetching dashboard cases:", error);
      res.status(500).json({ error: "Failed to fetch dashboard cases" });
    }
  });

  // Authorized Emails API (protected)
  app.get("/api/authorized-emails", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const emails = await storage.getAuthorizedEmails();
      res.json(emails);
    } catch (error) {
      console.error("Error fetching authorized emails:", error);
      res.status(500).json({ error: "Failed to fetch authorized emails" });
    }
  });

  app.post("/api/authorized-emails", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const validated = insertAuthorizedEmailSchema.parse(req.body);
      
      // Check if email is already authorized
      const isAuthorized = await storage.isEmailAuthorized(validated.email);
      if (isAuthorized) {
        return res.status(400).json({ error: "Email is already authorized" });
      }

      const newEmail = await storage.addAuthorizedEmail(validated);
      res.status(201).json(newEmail);
    } catch (error: any) {
      console.error("Error adding authorized email:", error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to add authorized email" });
    }
  });

  app.delete("/api/authorized-emails/:email", ...isAuthenticatedAndAuthorized, async (req, res) => {
    try {
      const email = decodeURIComponent(req.params.email);
      
      // Check if email exists
      const isAuthorized = await storage.isEmailAuthorized(email);
      if (!isAuthorized) {
        return res.status(404).json({ error: "Email not found" });
      }

      // Prevent deleting the last authorized email
      const allEmails = await storage.getAuthorizedEmails();
      if (allEmails.length <= 1) {
        return res.status(400).json({ error: "Cannot delete the last authorized email" });
      }

      // Prevent user from deleting their own email
      const currentUserEmail = (req as any).session?.userEmail;
      if (currentUserEmail === email) {
        return res.status(400).json({ error: "Cannot delete your own email" });
      }

      await storage.deleteAuthorizedEmail(email);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting authorized email:", error);
      res.status(500).json({ error: "Failed to delete authorized email" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
