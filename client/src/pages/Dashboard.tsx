import { StatCard } from "@/components/StatCard";
import { PatientTable } from "@/components/PatientTable";
import { DollarSign, TrendingUp, CreditCard, Wallet } from "lucide-react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";

interface DashboardStats {
  totalCollected: number;
  totalPaidToOrtho: number;
  totalAdvances: number;
  marginBruto: number;
}

interface DashboardCase {
  id: string;
  fullName: string;
  dni: string;
  treatment: string;
  patientBalance: number;
  orthodontistBalance: number;
  status: "active" | "finished" | "paused";
}

export default function Dashboard() {
  const [, setLocation] = useLocation();

  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ['/api/dashboard/stats'],
  });

  const { data: cases, isLoading: casesLoading } = useQuery<DashboardCase[]>({
    queryKey: ['/api/dashboard/cases'],
  });

  const formatCurrency = (amount: number) => {
    return Math.round(amount).toLocaleString();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold mb-2">Dashboard</h1>
        <p className="text-muted-foreground">Vista general de cuentas corrientes de ortodoncia</p>
      </div>

      {statsLoading ? (
        <div className="text-muted-foreground">Cargando estadísticas...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Cobrado Total"
            value={formatCurrency(stats?.totalCollected || 0)}
            currency="U$S"
            icon={DollarSign}
            variant="success"
            testId="stat-cobrado-total"
          />
          <StatCard
            title="Pagado a Ortodoncista"
            value={formatCurrency(stats?.totalPaidToOrtho || 0)}
            currency="U$S"
            icon={CreditCard}
            variant="default"
            testId="stat-pagado-ortodoncista"
          />
          <StatCard
            title="Adelantos"
            value={formatCurrency(stats?.totalAdvances || 0)}
            currency="U$S"
            icon={Wallet}
            variant="warning"
            testId="stat-adelantos"
          />
          <StatCard
            title="Margen Bruto"
            value={formatCurrency(stats?.marginBruto || 0)}
            currency="U$S"
            icon={TrendingUp}
            variant="success"
            testId="stat-margen-bruto"
          />
        </div>
      )}

      <div>
        <h2 className="text-xl font-semibold mb-4">Casos</h2>
        {casesLoading ? (
          <div className="text-muted-foreground">Cargando casos...</div>
        ) : cases && cases.length > 0 ? (
          <PatientTable
            patients={cases}
            onViewCase={(id) => setLocation(`/casos/${id}`)}
          />
        ) : (
          <div className="text-center py-12 border rounded-md">
            <p className="text-muted-foreground">No hay casos registrados aún</p>
          </div>
        )}
      </div>
    </div>
  );
}
