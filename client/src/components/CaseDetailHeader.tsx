import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, Stethoscope, Calendar } from "lucide-react";

interface CaseDetailHeaderProps {
  patientName: string;
  orthodontist: string;
  treatmentType: string;
  startDate: string;
  endDate?: string;
  status: "open" | "settled" | "cancelled";
  payoutMode: "prorated" | "manual";
}

export function CaseDetailHeader({ 
  patientName, 
  orthodontist, 
  treatmentType, 
  startDate, 
  endDate,
  status,
  payoutMode 
}: CaseDetailHeaderProps) {
  const statusLabels = {
    open: "Abierto",
    settled: "Liquidado",
    cancelled: "Cancelado"
  };

  const statusVariants = {
    open: "default" as const,
    settled: "secondary" as const,
    cancelled: "outline" as const
  };

  const payoutModeLabels = {
    prorated: "Prorrateo Automático",
    manual: "Pago Manual"
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="space-y-4 flex-1">
            <div>
              <h2 className="text-2xl font-semibold mb-2">{patientName}</h2>
              <div className="flex flex-wrap gap-2">
                <Badge variant={statusVariants[status]}>{statusLabels[status]}</Badge>
                <Badge variant="outline">{payoutModeLabels[payoutMode]}</Badge>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Stethoscope className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-muted-foreground">Ortodoncista</p>
                  <p className="font-medium">{orthodontist}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-muted-foreground">Tratamiento</p>
                  <p className="font-medium">{treatmentType}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-muted-foreground">Período</p>
                  <p className="font-medium">
                    {new Date(startDate).toLocaleDateString('es-AR')}
                    {endDate && ` - ${new Date(endDate).toLocaleDateString('es-AR')}`}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
