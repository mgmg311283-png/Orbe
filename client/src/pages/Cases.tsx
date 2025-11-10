import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, FolderOpen } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";

interface Case {
  id: string;
  patientId: string;
  orthodontistId: string;
  treatmentType: string;
  totalAmount: string;
  payoutMode: string;
  status: string;
}

interface Patient {
  id: string;
  fullName: string;
}

interface Orthodontist {
  id: string;
  fullName: string;
}

export default function Cases() {
  const [, setLocation] = useLocation();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    patientId: "",
    orthodontistId: "",
    treatmentType: "",
    totalAmount: "",
    patientBudgetTotal: "",
    orthoBudgetTotal: "",
    payoutMode: "manual",
    status: "open",
  });
  const { toast } = useToast();

  const { data: cases, isLoading } = useQuery<Case[]>({
    queryKey: ['/api/cases'],
  });

  const { data: patients } = useQuery<Patient[]>({
    queryKey: ['/api/patients'],
  });

  const { data: orthodontists } = useQuery<Orthodontist[]>({
    queryKey: ['/api/orthodontists'],
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest('POST', '/api/cases', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cases'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/cases'] });
      setDialogOpen(false);
      setFormData({
        patientId: "",
        orthodontistId: "",
        treatmentType: "",
        totalAmount: "",
        patientBudgetTotal: "",
        orthoBudgetTotal: "",
        payoutMode: "manual",
        status: "open",
      });
      toast({
        title: "Caso creado",
        description: "El caso ha sido registrado exitosamente",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo crear el caso",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  const statusLabels: Record<string, string> = {
    open: "Abierto",
    settled: "Liquidado",
    cancelled: "Cancelado",
  };

  const payoutModeLabels: Record<string, string> = {
    prorated: "Prorrateo",
    manual: "Manual",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold mb-2">Casos</h1>
          <p className="text-muted-foreground">Gestión de casos de tratamiento</p>
        </div>
        <Button onClick={() => setDialogOpen(true)} data-testid="button-new-case">
          <Plus className="h-4 w-4 mr-2" />
          Nuevo Caso
        </Button>
      </div>

      {isLoading ? (
        <div className="text-muted-foreground">Cargando casos...</div>
      ) : cases && cases.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FolderOpen className="h-5 w-5" />
              Lista de Casos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Paciente</TableHead>
                    <TableHead>Tratamiento</TableHead>
                    <TableHead>Monto</TableHead>
                    <TableHead>Modo de Pago</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cases.map((caseItem) => {
                    const patient = patients?.find(p => p.id === caseItem.patientId);
                    return (
                      <TableRow key={caseItem.id}>
                        <TableCell className="font-medium" data-testid={`text-patient-${caseItem.id}`}>
                          {patient?.fullName || "Sin nombre"}
                        </TableCell>
                        <TableCell>{caseItem.treatmentType}</TableCell>
                        <TableCell className="font-mono">
                          U$S {Math.round(parseFloat(caseItem.totalAmount)).toLocaleString("es-AR")}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {payoutModeLabels[caseItem.payoutMode] || caseItem.payoutMode}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={caseItem.status === "open" ? "default" : "secondary"}>
                            {statusLabels[caseItem.status] || caseItem.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setLocation(`/casos/${caseItem.id}`)}
                            data-testid={`button-view-${caseItem.id}`}
                          >
                            Ver Detalle
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No hay casos registrados aún</p>
          </CardContent>
        </Card>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Nuevo Caso de Tratamiento</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="patientId">Paciente *</Label>
                <Select value={formData.patientId} onValueChange={(value) => setFormData({ ...formData, patientId: value })} required>
                  <SelectTrigger id="patientId" data-testid="select-patient">
                    <SelectValue placeholder="Seleccionar paciente" />
                  </SelectTrigger>
                  <SelectContent>
                    {patients?.map((patient) => (
                      <SelectItem key={patient.id} value={patient.id}>
                        {patient.fullName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="orthodontistId">Ortodoncista *</Label>
                <Select value={formData.orthodontistId} onValueChange={(value) => setFormData({ ...formData, orthodontistId: value })} required>
                  <SelectTrigger id="orthodontistId" data-testid="select-orthodontist">
                    <SelectValue placeholder="Seleccionar ortodoncista" />
                  </SelectTrigger>
                  <SelectContent>
                    {orthodontists?.map((ortho) => (
                      <SelectItem key={ortho.id} value={ortho.id}>
                        {ortho.fullName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="treatmentType">Tipo de Tratamiento *</Label>
              <Input
                id="treatmentType"
                value={formData.treatmentType}
                onChange={(e) => setFormData({ ...formData, treatmentType: e.target.value })}
                placeholder="Ej: Alineadores Invisalign, Brackets"
                data-testid="input-treatment-type"
                required
              />
            </div>

            <div>
              <Label htmlFor="totalAmount">Monto Total Original (USD) *</Label>
              <Input
                id="totalAmount"
                type="number"
                step="0.01"
                value={formData.totalAmount}
                onChange={(e) => setFormData({ ...formData, totalAmount: e.target.value })}
                placeholder="Ej: 5000"
                data-testid="input-total-amount"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="patientBudgetTotal">Presupuesto Paciente (USD) *</Label>
                <Input
                  id="patientBudgetTotal"
                  type="number"
                  step="0.01"
                  value={formData.patientBudgetTotal}
                  onChange={(e) => setFormData({ ...formData, patientBudgetTotal: e.target.value })}
                  data-testid="input-patient-budget-total"
                  required
                />
              </div>
              <div>
                <Label htmlFor="orthoBudgetTotal">Honorarios Ortodoncista (USD) *</Label>
                <Input
                  id="orthoBudgetTotal"
                  type="number"
                  step="0.01"
                  value={formData.orthoBudgetTotal}
                  onChange={(e) => setFormData({ ...formData, orthoBudgetTotal: e.target.value })}
                  data-testid="input-ortho-budget-total"
                  required
                />
              </div>
            </div>

            <div>
              <Label>Modo de Pago a Ortodoncista</Label>
              <RadioGroup value={formData.payoutMode} onValueChange={(value) => setFormData({ ...formData, payoutMode: value })} className="flex gap-4 mt-2">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="manual" id="manual" data-testid="radio-manual" />
                  <Label htmlFor="manual" className="font-normal cursor-pointer">Manual</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="prorated" id="prorated" data-testid="radio-prorated" />
                  <Label htmlFor="prorated" className="font-normal cursor-pointer">Prorrateo Automático</Label>
                </div>
              </RadioGroup>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={createMutation.isPending} data-testid="button-submit">
                Crear Caso
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
