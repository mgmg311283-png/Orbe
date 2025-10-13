import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";

interface Patient {
  id: string;
  fullName: string;
  dni: string;
  treatment: string;
  patientBalance: number;
  orthodontistBalance: number;
  status: "active" | "finished" | "paused";
}

interface PatientTableProps {
  patients: Patient[];
  onViewCase: (patientId: string) => void;
}

export function PatientTable({ patients, onViewCase }: PatientTableProps) {
  const statusVariants = {
    active: "default" as const,
    finished: "secondary" as const,
    paused: "outline" as const
  };

  const statusLabels = {
    active: "Activo",
    finished: "Finalizado",
    paused: "Pausado"
  };

  return (
    <div className="border rounded-md">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Paciente</TableHead>
            <TableHead>DNI</TableHead>
            <TableHead>Tratamiento</TableHead>
            <TableHead className="text-right">Saldo Paciente</TableHead>
            <TableHead className="text-right">Saldo Ortodoncista</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {patients.map((patient) => (
            <TableRow key={patient.id} data-testid={`row-patient-${patient.id}`}>
              <TableCell className="font-medium">{patient.fullName}</TableCell>
              <TableCell className="text-muted-foreground">{patient.dni}</TableCell>
              <TableCell>{patient.treatment}</TableCell>
              <TableCell className="text-right tabular-nums font-mono">
                U$S {patient.patientBalance.toLocaleString()}
              </TableCell>
              <TableCell className="text-right tabular-nums font-mono">
                U$S {patient.orthodontistBalance.toLocaleString()}
              </TableCell>
              <TableCell>
                <Badge variant={statusVariants[patient.status]} data-testid={`status-${patient.status}`}>
                  {statusLabels[patient.status]}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onViewCase(patient.id)}
                  data-testid={`button-view-${patient.id}`}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  Ver Caso
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
