import { useState } from "react";
import { CaseDetailHeader } from "@/components/CaseDetailHeader";
import { StatCard } from "@/components/StatCard";
import { TransactionTimeline } from "@/components/TransactionTimeline";
import { PaymentDialog } from "@/components/PaymentDialog";
import { Button } from "@/components/ui/button";
import { ArrowLeft, DollarSign, TrendingUp, Wallet } from "lucide-react";
import { useLocation } from "wouter";

export default function CaseDetail() {
  const [, setLocation] = useLocation();
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);

  //todo: remove mock functionality
  const mockTransactions = [
    {
      id: "1",
      date: "2025-01-15",
      type: "payment" as const,
      amount: 15000,
      currency: "$",
      description: "Pago en efectivo",
      installmentNumber: 1
    },
    {
      id: "2",
      date: "2025-01-10",
      type: "payout" as const,
      amount: 8000,
      currency: "$",
      description: "Pago a Dra. Florencia (prorrateo)"
    },
    {
      id: "3",
      date: "2025-01-05",
      type: "advance" as const,
      amount: 25000,
      currency: "$",
      description: "Adelanto alineadores"
    }
  ];

  const handlePaymentSubmit = (data: any) => {
    console.log('Cobro registrado:', data);
    //todo: remove mock functionality - add real API call here
  };

  return (
    <div className="space-y-6">
      <Button
        variant="ghost"
        onClick={() => setLocation("/")}
        data-testid="button-back"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Volver al Dashboard
      </Button>

      <CaseDetailHeader
        patientName="Juan Pérez"
        orthodontist="Dra. Florencia Gómez"
        treatmentType="Alineadores Invisalign"
        startDate="2025-01-01"
        status="open"
        payoutMode="prorated"
      />

      <div>
        <h2 className="text-xl font-semibold mb-4">Saldos</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard
            title="Saldo Paciente"
            value="125,000"
            currency="$"
            icon={DollarSign}
            variant="warning"
            testId="stat-saldo-paciente"
          />
          <StatCard
            title="Saldo a Ortodoncista"
            value="67,000"
            currency="$"
            icon={TrendingUp}
            variant="warning"
            testId="stat-saldo-ortodoncista"
          />
          <StatCard
            title="Disponible Clínica"
            value="15,000"
            currency="$"
            icon={Wallet}
            variant="success"
            testId="stat-disponible-clinica"
          />
        </div>
      </div>

      <div className="flex gap-3">
        <Button onClick={() => setPaymentDialogOpen(true)} data-testid="button-register-payment">
          Registrar Cobro
        </Button>
        <Button variant="outline" data-testid="button-pay-orthodontist">
          Pagar Ortodoncista
        </Button>
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4">Historial de Movimientos</h2>
        <TransactionTimeline transactions={mockTransactions} />
      </div>

      <PaymentDialog
        open={paymentDialogOpen}
        onOpenChange={setPaymentDialogOpen}
        onSubmit={handlePaymentSubmit}
        mode="prorrateo"
        suggestedAmount={15000}
      />
    </div>
  );
}
