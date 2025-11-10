import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { User, Stethoscope, Calendar, Trash2, DollarSign } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface CaseDetailHeaderProps {
  patientName: string;
  orthodontist: string;
  treatmentType: string;
  totalAmount: string;
  startDate: string;
  endDate?: string;
  status: "open" | "settled" | "cancelled";
  payoutMode: "prorated" | "manual";
  onDelete?: () => void;
}

export function CaseDetailHeader({ 
  patientName, 
  orthodontist, 
  treatmentType,
  totalAmount,
  startDate, 
  endDate,
  status,
  payoutMode,
  onDelete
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
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold mb-2">{patientName}</h2>
                <div className="flex flex-wrap gap-2">
                  <Badge variant={statusVariants[status]}>{statusLabels[status]}</Badge>
                  <Badge variant="outline">{payoutModeLabels[payoutMode]}</Badge>
                </div>
              </div>
              {onDelete && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm" data-testid="button-delete-case">
                      <Trash2 className="h-4 w-4 mr-2" />
                      Eliminar Caso
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent data-testid="dialog-confirm-delete-case">
                    <AlertDialogHeader>
                      <AlertDialogTitle>¿Eliminar caso?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Esta acción eliminará permanentemente el caso y todas sus transacciones asociadas (pagos, pagos a ortodoncista y adelantos). Esta acción no se puede deshacer.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel data-testid="button-cancel-delete">Cancelar</AlertDialogCancel>
                      <AlertDialogAction onClick={onDelete} data-testid="button-confirm-delete">
                        Eliminar
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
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
                <DollarSign className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-muted-foreground">Monto Original</p>
                  <p className="font-medium font-mono">
                    U$S {Math.round(parseFloat(totalAmount)).toLocaleString("es-AR")}
                  </p>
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
