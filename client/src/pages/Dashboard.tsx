import { StatCard } from "@/components/StatCard";
import { PatientTable } from "@/components/PatientTable";
import { DollarSign, TrendingUp, CreditCard, Wallet } from "lucide-react";
import { useLocation } from "wouter";

export default function Dashboard() {
  const [, setLocation] = useLocation();

  //todo: remove mock functionality
  const mockPatients = [
    {
      id: "1",
      fullName: "Juan Pérez",
      dni: "35.123.456",
      treatment: "Alineadores",
      patientBalance: 45000,
      orthodontistBalance: 25000,
      status: "active" as const
    },
    {
      id: "2",
      fullName: "María González",
      dni: "38.987.654",
      treatment: "Brackets",
      patientBalance: 0,
      orthodontistBalance: 0,
      status: "finished" as const
    },
    {
      id: "3",
      fullName: "Carlos Rodríguez",
      dni: "42.456.789",
      treatment: "Invisalign",
      patientBalance: 80000,
      orthodontistBalance: 50000,
      status: "active" as const
    },
    {
      id: "4",
      fullName: "Ana Martínez",
      dni: "40.234.567",
      treatment: "Brackets Cerámicos",
      patientBalance: 30000,
      orthodontistBalance: 18000,
      status: "active" as const
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold mb-2">Dashboard</h1>
        <p className="text-muted-foreground">Vista general de cuentas corrientes de ortodoncia</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Cobrado Total"
          value="155,000"
          currency="$"
          icon={DollarSign}
          variant="success"
          testId="stat-cobrado-total"
        />
        <StatCard
          title="Pagado a Ortodoncista"
          value="93,000"
          currency="$"
          icon={CreditCard}
          variant="default"
          testId="stat-pagado-ortodoncista"
        />
        <StatCard
          title="Adelantos"
          value="25,000"
          currency="$"
          icon={Wallet}
          variant="warning"
          testId="stat-adelantos"
        />
        <StatCard
          title="Margen Bruto"
          value="62,000"
          currency="$"
          icon={TrendingUp}
          variant="success"
          testId="stat-margen-bruto"
        />
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4">Casos Activos</h2>
        <PatientTable
          patients={mockPatients}
          onViewCase={(id) => setLocation(`/casos/${id}`)}
        />
      </div>
    </div>
  );
}
