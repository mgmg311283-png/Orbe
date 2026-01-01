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
import { Plus, Pencil, Trash2, Filter } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import type { AcctExpense } from "@shared/schema";
import { format } from "date-fns";

const expenseCategories = [
  { value: "EXPENSAS", label: "Expensas" },
  { value: "SUELDOS", label: "Sueldos" },
  { value: "LABORATORIO", label: "Laboratorio" },
  { value: "MATERIALES", label: "Materiales" },
  { value: "SERVICIOS", label: "Servicios" },
  { value: "MANTENIMIENTO", label: "Mantenimiento" },
  { value: "OTROS", label: "Otros" },
];

interface ExpenseFormData {
  date: string;
  expenseCategory: string;
  vendor?: string;
  staffPerson?: string;
  staffSubtype?: string;
  concept: string;
  amountArs: string;
  currencyOriginal: string;
  amountOriginal?: string;
  fxOfficial?: string;
  fxBlue?: string;
  notes?: string;
}

export default function AccountingExpenses() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<AcctExpense | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>("");

  const form = useForm<ExpenseFormData>({
    defaultValues: {
      date: format(new Date(), "yyyy-MM-dd"),
      expenseCategory: "OTROS",
      concept: "",
      amountArs: "",
      currencyOriginal: "ARS",
    },
  });

  const expenseQueryUrl = filterCategory
    ? `/accounting/api/expenses?category=${filterCategory}`
    : "/accounting/api/expenses";
  const { data: expenses, isLoading } = useQuery<AcctExpense[]>({
    queryKey: [expenseQueryUrl],
  });

  const createMutation = useMutation({
    mutationFn: async (data: ExpenseFormData) => {
      return apiRequest("POST", "/accounting/api/expenses", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ predicate: (query) => String(query.queryKey[0]).startsWith("/accounting/api/expenses") });
      setIsDialogOpen(false);
      form.reset();
      toast({ title: "Gasto creado exitosamente" });
    },
    onError: () => {
      toast({ title: "Error al crear gasto", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<ExpenseFormData> }) => {
      return apiRequest("PUT", `/accounting/api/expenses/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ predicate: (query) => String(query.queryKey[0]).startsWith("/accounting/api/expenses") });
      setIsDialogOpen(false);
      setEditingExpense(null);
      form.reset();
      toast({ title: "Gasto actualizado exitosamente" });
    },
    onError: () => {
      toast({ title: "Error al actualizar gasto", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/accounting/api/expenses/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ predicate: (query) => String(query.queryKey[0]).startsWith("/accounting/api/expenses") });
      toast({ title: "Gasto eliminado exitosamente" });
    },
    onError: () => {
      toast({ title: "Error al eliminar gasto", variant: "destructive" });
    },
  });

  const handleOpenDialog = (expense?: AcctExpense) => {
    if (expense) {
      setEditingExpense(expense);
      form.reset({
        date: expense.date,
        expenseCategory: expense.expenseCategory,
        vendor: expense.vendor || "",
        staffPerson: expense.staffPerson || "",
        staffSubtype: expense.staffSubtype || "",
        concept: expense.concept,
        amountArs: expense.amountArs,
        currencyOriginal: expense.currencyOriginal,
        amountOriginal: expense.amountOriginal || "",
        fxOfficial: expense.fxOfficial || "",
        fxBlue: expense.fxBlue || "",
        notes: expense.notes || "",
      });
    } else {
      setEditingExpense(null);
      form.reset({
        date: format(new Date(), "yyyy-MM-dd"),
        expenseCategory: "OTROS",
        concept: "",
        amountArs: "",
        currencyOriginal: "ARS",
      });
    }
    setIsDialogOpen(true);
  };

  const onSubmit = (data: ExpenseFormData) => {
    if (editingExpense) {
      updateMutation.mutate({ id: editingExpense.id, data });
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

  const getCategoryLabel = (value: string) => {
    return expenseCategories.find(c => c.value === value)?.label || value;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h1 className="text-2xl font-bold" data-testid="text-page-title">
          Gastos
        </h1>
        <div className="flex items-center gap-2">
          <Select value={filterCategory || "all"} onValueChange={(val) => setFilterCategory(val === "all" ? "" : val)}>
            <SelectTrigger className="w-40" data-testid="select-filter-category">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Todos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              {expenseCategories.map((cat) => (
                <SelectItem key={cat.value} value={cat.value}>
                  {cat.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenDialog()} data-testid="button-add-expense">
                <Plus className="h-4 w-4 mr-2" />
                Nuevo Gasto
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>
                  {editingExpense ? "Editar Gasto" : "Nuevo Gasto"}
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
                      name="expenseCategory"
                      rules={{ required: "La categoría es requerida" }}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Categoría</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-category">
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {expenseCategories.map((cat) => (
                                <SelectItem key={cat.value} value={cat.value}>
                                  {cat.label}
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
                      name="vendor"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Proveedor</FormLabel>
                          <FormControl>
                            <Input {...field} data-testid="input-vendor" />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="staffPerson"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Empleado (si aplica)</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-staff" />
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
                      {editingExpense ? "Actualizar" : "Crear"}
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
                  <TableHead>Categoría</TableHead>
                  <TableHead>Concepto</TableHead>
                  <TableHead>Proveedor</TableHead>
                  <TableHead className="text-right">Monto</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {expenses?.map((expense) => (
                  <TableRow key={expense.id} data-testid={`row-expense-${expense.id}`}>
                    <TableCell>{expense.date}</TableCell>
                    <TableCell>
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                        {getCategoryLabel(expense.expenseCategory)}
                      </span>
                    </TableCell>
                    <TableCell className="font-medium">{expense.concept}</TableCell>
                    <TableCell>{expense.vendor || expense.staffPerson || "-"}</TableCell>
                    <TableCell className="text-right font-semibold text-red-600">
                      {formatCurrency(expense.amountArs)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenDialog(expense)}
                          data-testid={`button-edit-${expense.id}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteMutation.mutate(expense.id)}
                          disabled={deleteMutation.isPending}
                          data-testid={`button-delete-${expense.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {(!expenses || expenses.length === 0) && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No hay gastos registrados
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
