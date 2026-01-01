import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import type { AcctCase, AcctProfessional } from "@shared/schema";
import { format } from "date-fns";

interface CaseFormData {
  date: string;
  professionalId: string;
  patientName?: string;
  collectedAmountArs: string;
  splitPercentOverride?: string;
  labCostArs?: string;
  materialsCostArs?: string;
  notes?: string;
}

export default function AccountingCases() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCase, setEditingCase] = useState<AcctCase | null>(null);

  const form = useForm<CaseFormData>({
    defaultValues: {
      date: format(new Date(), "yyyy-MM-dd"),
      professionalId: "",
      collectedAmountArs: "",
      labCostArs: "0",
      materialsCostArs: "0",
    },
  });

  const { data: cases, isLoading } = useQuery<AcctCase[]>({
    queryKey: ["/accounting/api/cases"],
  });

  const { data: professionals } = useQuery<AcctProfessional[]>({
    queryKey: ["/accounting/api/professionals"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: CaseFormData) => {
      return apiRequest("POST", "/accounting/api/cases", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/accounting/api/cases"] });
      setIsDialogOpen(false);
      form.reset();
      toast({ title: "Caso creado exitosamente" });
    },
    onError: () => {
      toast({ title: "Error al crear caso", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<CaseFormData> }) => {
      return apiRequest("PUT", `/accounting/api/cases/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/accounting/api/cases"] });
      setIsDialogOpen(false);
      setEditingCase(null);
      form.reset();
      toast({ title: "Caso actualizado exitosamente" });
    },
    onError: () => {
      toast({ title: "Error al actualizar caso", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/accounting/api/cases/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/accounting/api/cases"] });
      toast({ title: "Caso eliminado exitosamente" });
    },
    onError: () => {
      toast({ title: "Error al eliminar caso", variant: "destructive" });
    },
  });

  const handleOpenDialog = (caseData?: AcctCase) => {
    if (caseData) {
      setEditingCase(caseData);
      form.reset({
        date: caseData.date,
        professionalId: caseData.professionalId,
        patientName: caseData.patientName || "",
        collectedAmountArs: caseData.collectedAmountArs,
        splitPercentOverride: caseData.splitPercentOverride || "",
        labCostArs: caseData.labCostArs,
        materialsCostArs: caseData.materialsCostArs,
        notes: caseData.notes || "",
      });
    } else {
      setEditingCase(null);
      form.reset({
        date: format(new Date(), "yyyy-MM-dd"),
        professionalId: "",
        collectedAmountArs: "",
        labCostArs: "0",
        materialsCostArs: "0",
      });
    }
    setIsDialogOpen(true);
  };

  const onSubmit = (data: CaseFormData) => {
    if (editingCase) {
      updateMutation.mutate({ id: editingCase.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const formatCurrency = (value: string) => {
    return new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: "ARS",
      minimumFractionDigits: 0,
    }).format(parseFloat(value));
  };

  const getProfessionalName = (id: string) => {
    return professionals?.find(p => p.id === id)?.name || "Desconocido";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold" data-testid="text-page-title">
          Casos (Cobros por Profesional)
        </h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()} data-testid="button-add-case">
              <Plus className="h-4 w-4 mr-2" />
              Nuevo Caso
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {editingCase ? "Editar Caso" : "Nuevo Caso"}
              </DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="date"
                    rules={{ required: "La fecha es requerida" }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Fecha</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} data-testid="input-date" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="professionalId"
                    rules={{ required: "El profesional es requerido" }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Profesional</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-professional">
                              <SelectValue placeholder="Seleccionar" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {professionals?.map((p) => (
                              <SelectItem key={p.id} value={p.id}>
                                {p.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="patientName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Paciente</FormLabel>
                      <FormControl>
                        <Input {...field} data-testid="input-patient" />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="collectedAmountArs"
                    rules={{ required: "El monto cobrado es requerido" }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Monto Cobrado (ARS)</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" {...field} data-testid="input-amount" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="splitPercentOverride"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>% Override (opcional)</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" placeholder="Usar default" {...field} data-testid="input-split" />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="labCostArs"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Costo Laboratorio</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" {...field} data-testid="input-lab" />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="materialsCostArs"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Costo Materiales</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" {...field} data-testid="input-materials" />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notas</FormLabel>
                      <FormControl>
                        <Input {...field} data-testid="input-notes" />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <DialogFooter>
                  <Button
                    type="submit"
                    disabled={createMutation.isPending || updateMutation.isPending}
                    data-testid="button-submit"
                  >
                    {editingCase ? "Actualizar" : "Crear"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4 space-y-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Profesional</TableHead>
                  <TableHead>Paciente</TableHead>
                  <TableHead className="text-right">Cobrado</TableHead>
                  <TableHead className="text-right">Lab</TableHead>
                  <TableHead className="text-right">Mat.</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cases?.map((caseData) => (
                  <TableRow key={caseData.id} data-testid={`row-case-${caseData.id}`}>
                    <TableCell>{caseData.date}</TableCell>
                    <TableCell className="font-medium">{getProfessionalName(caseData.professionalId)}</TableCell>
                    <TableCell>{caseData.patientName || "-"}</TableCell>
                    <TableCell className="text-right font-semibold text-green-600">
                      {formatCurrency(caseData.collectedAmountArs)}
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground">
                      {formatCurrency(caseData.labCostArs)}
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground">
                      {formatCurrency(caseData.materialsCostArs)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenDialog(caseData)}
                          data-testid={`button-edit-${caseData.id}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteMutation.mutate(caseData.id)}
                          disabled={deleteMutation.isPending}
                          data-testid={`button-delete-${caseData.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {(!cases || cases.length === 0) && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No hay casos registrados
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
