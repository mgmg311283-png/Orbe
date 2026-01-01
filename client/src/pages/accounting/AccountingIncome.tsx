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
import { Plus, Pencil, Trash2, Upload, Filter } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import type { AcctIncome, AcctProfessional } from "@shared/schema";
import { format } from "date-fns";

const sourceTypes = [
  { value: "PACIENTE", label: "Paciente" },
  { value: "ALQUILER", label: "Alquiler" },
  { value: "COMISION", label: "Comisión" },
  { value: "OTRO", label: "Otro" },
];

interface IncomeFormData {
  date: string;
  sourceType: string;
  patientName?: string;
  professionalId?: string;
  counterparty?: string;
  concept: string;
  amountArs: string;
  currencyOriginal: string;
  amountOriginal?: string;
  fxOfficial?: string;
  fxBlue?: string;
  notes?: string;
}

export default function AccountingIncome() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingIncome, setEditingIncome] = useState<AcctIncome | null>(null);
  const [filterSourceType, setFilterSourceType] = useState<string>("");

  const form = useForm<IncomeFormData>({
    defaultValues: {
      date: format(new Date(), "yyyy-MM-dd"),
      sourceType: "PACIENTE",
      concept: "",
      amountArs: "",
      currencyOriginal: "ARS",
    },
  });

  const incomeQueryUrl = filterSourceType 
    ? `/accounting/api/income?sourceType=${filterSourceType}` 
    : "/accounting/api/income";
  const { data: incomes, isLoading } = useQuery<AcctIncome[]>({
    queryKey: [incomeQueryUrl],
  });

  const { data: professionals } = useQuery<AcctProfessional[]>({
    queryKey: ["/accounting/api/professionals"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: IncomeFormData) => {
      return apiRequest("POST", "/accounting/api/income", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ predicate: (query) => String(query.queryKey[0]).startsWith("/accounting/api/income") });
      setIsDialogOpen(false);
      form.reset();
      toast({ title: "Ingreso creado exitosamente" });
    },
    onError: () => {
      toast({ title: "Error al crear ingreso", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<IncomeFormData> }) => {
      return apiRequest("PUT", `/accounting/api/income/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ predicate: (query) => String(query.queryKey[0]).startsWith("/accounting/api/income") });
      setIsDialogOpen(false);
      setEditingIncome(null);
      form.reset();
      toast({ title: "Ingreso actualizado exitosamente" });
    },
    onError: () => {
      toast({ title: "Error al actualizar ingreso", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/accounting/api/income/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ predicate: (query) => String(query.queryKey[0]).startsWith("/accounting/api/income") });
      toast({ title: "Ingreso eliminado exitosamente" });
    },
    onError: () => {
      toast({ title: "Error al eliminar ingreso", variant: "destructive" });
    },
  });

  const handleOpenDialog = (income?: AcctIncome) => {
    if (income) {
      setEditingIncome(income);
      form.reset({
        date: income.date,
        sourceType: income.sourceType,
        patientName: income.patientName || "",
        professionalId: income.professionalId || "",
        counterparty: income.counterparty || "",
        concept: income.concept,
        amountArs: income.amountArs,
        currencyOriginal: income.currencyOriginal,
        amountOriginal: income.amountOriginal || "",
        fxOfficial: income.fxOfficial || "",
        fxBlue: income.fxBlue || "",
        notes: income.notes || "",
      });
    } else {
      setEditingIncome(null);
      form.reset({
        date: format(new Date(), "yyyy-MM-dd"),
        sourceType: "PACIENTE",
        concept: "",
        amountArs: "",
        currencyOriginal: "ARS",
      });
    }
    setIsDialogOpen(true);
  };

  const onSubmit = (data: IncomeFormData) => {
    if (editingIncome) {
      updateMutation.mutate({ id: editingIncome.id, data });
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

  const getSourceLabel = (value: string) => {
    return sourceTypes.find(s => s.value === value)?.label || value;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h1 className="text-2xl font-bold" data-testid="text-page-title">
          Ingresos
        </h1>
        <div className="flex items-center gap-2">
          <Select value={filterSourceType || "all"} onValueChange={(val) => setFilterSourceType(val === "all" ? "" : val)}>
            <SelectTrigger className="w-40" data-testid="select-filter-source">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Todos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              {sourceTypes.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenDialog()} data-testid="button-add-income">
                <Plus className="h-4 w-4 mr-2" />
                Nuevo Ingreso
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>
                  {editingIncome ? "Editar Ingreso" : "Nuevo Ingreso"}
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
                      name="sourceType"
                      rules={{ required: "El tipo es requerido" }}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tipo</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-source-type">
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {sourceTypes.map((type) => (
                                <SelectItem key={type.value} value={type.value}>
                                  {type.label}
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
                    name="concept"
                    rules={{ required: "El concepto es requerido" }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Concepto</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-concept" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="amountArs"
                      rules={{ required: "El monto es requerido" }}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Monto (ARS)</FormLabel>
                          <FormControl>
                            <Input type="number" step="0.01" {...field} data-testid="input-amount" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="professionalId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Profesional</FormLabel>
                          <Select onValueChange={(val) => field.onChange(val === "none" ? "" : val)} value={field.value || "none"}>
                            <FormControl>
                              <SelectTrigger data-testid="select-professional">
                                <SelectValue placeholder="Ninguno" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="none">Ninguno</SelectItem>
                              {professionals?.map((p) => (
                                <SelectItem key={p.id} value={p.id}>
                                  {p.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="patientName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Paciente / Contraparte</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-patient-name" />
                        </FormControl>
                      </FormItem>
                    )}
                  />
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
                      {editingIncome ? "Actualizar" : "Crear"}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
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
                  <TableHead>Tipo</TableHead>
                  <TableHead>Concepto</TableHead>
                  <TableHead>Paciente</TableHead>
                  <TableHead className="text-right">Monto</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {incomes?.map((income) => (
                  <TableRow key={income.id} data-testid={`row-income-${income.id}`}>
                    <TableCell>{income.date}</TableCell>
                    <TableCell>
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                        {getSourceLabel(income.sourceType)}
                      </span>
                    </TableCell>
                    <TableCell className="font-medium">{income.concept}</TableCell>
                    <TableCell>{income.patientName || income.counterparty || "-"}</TableCell>
                    <TableCell className="text-right font-semibold text-green-600">
                      {formatCurrency(income.amountArs)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenDialog(income)}
                          data-testid={`button-edit-${income.id}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteMutation.mutate(income.id)}
                          disabled={deleteMutation.isPending}
                          data-testid={`button-delete-${income.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {(!incomes || incomes.length === 0) && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No hay ingresos registrados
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
