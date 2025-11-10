import { useState } from "react";
import { CaseDetailHeader } from "@/components/CaseDetailHeader";
import { StatCard } from "@/components/StatCard";
import { TransactionTimeline } from "@/components/TransactionTimeline";
import { PaymentDialog } from "@/components/PaymentDialog";
import { OrthoPayoutDialog } from "@/components/OrthoPayoutDialog";
import { Button } from "@/components/ui/button";
import { ArrowLeft, DollarSign, TrendingUp, Wallet, Receipt } from "lucide-react";
import { useLocation, useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface CaseDetail {
  id: string;
  patientId: string;
  orthodontistId: string;
  treatmentType: string;
  totalAmount: string;
  payoutMode: "prorated" | "manual";
  status: "open" | "settled" | "cancelled";
  startDate: string;
  endDate?: string;
  patient: {
    fullName: string;
  };
  orthodontist: {
    fullName: string;
  };
  payments: Array<{
    id: string;
    date: string;
    amount: string;
    method: string;
    installmentNumber?: number;
    notes?: string;
  }>;
  payouts: Array<{
    id: string;
    date: string;
    amount: string;
    source: string;
    notes?: string;
  }>;
  advances: Array<{
    id: string;
    date: string;
    amount: string;
    beneficiaryName: string;
    notes?: string;
  }>;
  balances: {
    patientBalance: number;
    orthodontistBalance: number;
    clinicAvailable: number;
    totalCollected: number;
    totalPaidToOrtho: number;
    totalAdvances: number;
  };
  patientBudgetTotal: string;
  orthoBudgetTotal: string;
}

export default function CaseDetail() {
  const [, setLocation] = useLocation();
  const { id } = useParams();
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [orthoPayoutDialogOpen, setOrthoPayoutDialogOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<string | null>(null);
  const { toast } = useToast();

  const { data: caseData, isLoading } = useQuery<CaseDetail>({
    queryKey: ['/api/cases', id],
  });

  const paymentMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", `/api/payments`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cases', id] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/cases'] });
      setPaymentDialogOpen(false);
      toast({
        title: "Cobro registrado",
        description: "El pago del paciente ha sido registrado exitosamente",
      });
    },
    onError: (error: any) => {
      const errorMessage = error?.message || "No se pudo registrar el cobro";
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (paymentId: string) => {
      return apiRequest("DELETE", `/api/payments/${paymentId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cases', id] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/cases'] });
      toast({
        title: "Cobro eliminado",
        description: "El pago ha sido eliminado exitosamente",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo eliminar el cobro",
        variant: "destructive",
      });
    },
  });

  const orthoPayoutMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", `/api/ortho-payouts`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cases', id] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/cases'] });
      setOrthoPayoutDialogOpen(false);
      toast({
        title: "Pago registrado",
        description: "El pago al ortodoncista ha sido registrado exitosamente",
      });
    },
    onError: (error: any) => {
      const errorMessage = error?.message || "No se pudo registrar el pago";
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const handlePaymentSubmit = (data: any) => {
    if (!id) return;
    paymentMutation.mutate({
      caseId: id,
      ...data,
    });
  };

  const handleOrthoPayoutSubmit = (data: any) => {
    if (!id) return;
    orthoPayoutMutation.mutate({
      caseId: id,
      ...data,
    });
  };

  const deletePayoutMutation = useMutation({
    mutationFn: async (payoutId: string) => {
      return apiRequest("DELETE", `/api/ortho-payouts/${payoutId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cases', id] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/cases'] });
      toast({
        title: "Pago eliminado",
        description: "El pago al ortodoncista ha sido eliminado exitosamente",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo eliminar el pago",
        variant: "destructive",
      });
    },
  });

  const deleteAdvanceMutation = useMutation({
    mutationFn: async (advanceId: string) => {
      return apiRequest("DELETE", `/api/clinic-advances/${advanceId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cases', id] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/cases'] });
      toast({
        title: "Adelanto eliminado",
        description: "El adelanto ha sido eliminado exitosamente",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo eliminar el adelanto",
        variant: "destructive",
      });
    },
  });

  const deleteCaseMutation = useMutation({
    mutationFn: async (caseId: string) => {
      return apiRequest("DELETE", `/api/cases/${caseId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cases'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/cases'] });
      toast({
        title: "Caso eliminado",
        description: "El caso y todas sus transacciones han sido eliminados exitosamente",
      });
      setLocation("/");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo eliminar el caso",
        variant: "destructive",
      });
    },
  });

  const handleDeletePayment = (paymentId: string) => {
    if (confirm("¿Estás seguro de que deseas eliminar este cobro?")) {
      deleteMutation.mutate(paymentId);
    }
  };

  const handleDeletePayout = (payoutId: string) => {
    if (confirm("¿Estás seguro de que deseas eliminar este pago al ortodoncista?")) {
      deletePayoutMutation.mutate(payoutId);
    }
  };

  const handleDeleteAdvance = (advanceId: string) => {
    if (confirm("¿Estás seguro de que deseas eliminar este adelanto?")) {
      deleteAdvanceMutation.mutate(advanceId);
    }
  };

  const handleDeleteCase = () => {
    if (id) {
      deleteCaseMutation.mutate(id);
    }
  };

  const handleEditPayment = (paymentId: string) => {
    setEditingPayment(paymentId);
    setPaymentDialogOpen(true);
  };

  if (isLoading) {
    return <div className="text-muted-foreground">Cargando caso...</div>;
  }

  if (!caseData) {
    return <div className="text-muted-foreground">Caso no encontrado</div>;
  }

  const formatCurrency = (amount: number) => {
    return Math.round(amount).toLocaleString();
  };

  // Calculate total collected from patient (for display in card)
  const totalCollected = caseData.payments.reduce((sum, payment) => {
    return sum + parseFloat(payment.amount);
  }, 0);

  // Transform data for timeline
  const transactions = [
    ...caseData.payments.map(p => ({
      id: p.id,
      date: p.date,
      type: "payment" as const,
      amount: parseFloat(p.amount),
      currency: "U$S",
      description: `Pago vía ${p.method}`,
      installmentNumber: p.installmentNumber,
    })),
    ...caseData.payouts.map(p => ({
      id: p.id,
      date: p.date,
      type: "payout" as const,
      amount: parseFloat(p.amount),
      currency: "U$S",
      description: `Pago a ortodoncista${p.source === "prorated" ? " (prorrateo)" : ""}`,
    })),
    ...caseData.advances.map(a => ({
      id: a.id,
      date: a.date,
      type: "advance" as const,
      amount: parseFloat(a.amount),
      currency: "U$S",
      description: `Adelanto a ${a.beneficiaryName}`,
    })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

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
        patientName={caseData.patient.fullName}
        orthodontist={caseData.orthodontist.fullName}
        treatmentType={caseData.treatmentType}
        totalAmount={caseData.totalAmount}
        startDate={caseData.startDate}
        endDate={caseData.endDate}
        status={caseData.status}
        payoutMode={caseData.payoutMode}
        onDelete={handleDeleteCase}
      />

      <div>
        <h2 className="text-xl font-semibold mb-4">Saldos</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Cobrado"
            value={formatCurrency(totalCollected)}
            currency="U$S"
            icon={Receipt}
            variant="default"
            testId="stat-total-cobrado"
          />
          <StatCard
            title="Saldo Paciente"
            value={formatCurrency(caseData.balances.patientBalance)}
            currency="U$S"
            icon={DollarSign}
            variant={caseData.balances.patientBalance > 0 ? "warning" : "success"}
            testId="stat-saldo-paciente"
          />
          <StatCard
            title="Saldo a Ortodoncista"
            value={formatCurrency(caseData.balances.orthodontistBalance)}
            currency="U$S"
            icon={TrendingUp}
            variant={caseData.balances.orthodontistBalance > 0 ? "warning" : "success"}
            testId="stat-saldo-ortodoncista"
            subtitle={`Pagado: U$S ${formatCurrency(caseData.balances.totalPaidToOrtho)} / Total: U$S ${formatCurrency(parseFloat(caseData.orthoBudgetTotal))}`}
          />
          <StatCard
            title="Disponible Clínica"
            value={formatCurrency(caseData.balances.clinicAvailable)}
            currency="U$S"
            icon={Wallet}
            variant={caseData.balances.clinicAvailable > 0 ? "success" : "default"}
            testId="stat-disponible-clinica"
          />
        </div>
      </div>

      <div className="flex gap-3">
        <Button 
          onClick={() => setPaymentDialogOpen(true)} 
          data-testid="button-register-payment"
          disabled={paymentMutation.isPending}
        >
          Registrar Cobro
        </Button>
        <Button 
          variant="outline" 
          onClick={() => setOrthoPayoutDialogOpen(true)}
          data-testid="button-pay-orthodontist"
          disabled={orthoPayoutMutation.isPending}
        >
          Pagar Ortodoncista
        </Button>
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4">Historial de Movimientos</h2>
        {transactions.length > 0 ? (
          <TransactionTimeline 
            transactions={transactions} 
            onEditPayment={handleEditPayment}
            onDeletePayment={handleDeletePayment}
            onDeletePayout={handleDeletePayout}
            onDeleteAdvance={handleDeleteAdvance}
          />
        ) : (
          <div className="text-center py-8 border rounded-md">
            <p className="text-muted-foreground">No hay movimientos registrados</p>
          </div>
        )}
      </div>

      <PaymentDialog
        open={paymentDialogOpen}
        onOpenChange={setPaymentDialogOpen}
        onSubmit={handlePaymentSubmit}
        mode={caseData.payoutMode === "prorated" ? "prorrateo" : "manual"}
        isPending={paymentMutation.isPending}
      />

      <OrthoPayoutDialog
        open={orthoPayoutDialogOpen}
        onOpenChange={setOrthoPayoutDialogOpen}
        onSubmit={handleOrthoPayoutSubmit}
        suggestedAmount={caseData.payoutMode === "prorated" ? caseData.balances.orthodontistBalance : null}
        isPending={orthoPayoutMutation.isPending}
      />
    </div>
  );
}
