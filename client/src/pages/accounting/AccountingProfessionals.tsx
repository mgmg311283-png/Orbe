import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import type { AcctProfessional } from "@shared/schema";

interface ProfessionalFormData {
  name: string;
  active: boolean;
  defaultSplitPercent: string;
  billingMode: string;
  fixedAmountArs?: string;
  notes?: string;
}

export default function AccountingProfessionals() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProfessional, setEditingProfessional] = useState<AcctProfessional | null>(null);

  const form = useForm<ProfessionalFormData>({
    defaultValues: {
      name: "",
      active: true,
      defaultSplitPercent: "50",
      billingMode: "PERCENT",
      notes: "",
    },
  });

  const { data: professionals, isLoading } = useQuery<AcctProfessional[]>({
    queryKey: ["/accounting/api/professionals"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: ProfessionalFormData) => {
      return apiRequest("POST", "/accounting/api/professionals", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/accounting/api/professionals"] });
      setIsDialogOpen(false);
      form.reset();
      toast({ title: "Profesional creado exitosamente" });
    },
    onError: () => {
      toast({ title: "Error al crear profesional", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<ProfessionalFormData> }) => {
      return apiRequest("PUT", `/accounting/api/professionals/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/accounting/api/professionals"] });
      setIsDialogOpen(false);
      setEditingProfessional(null);
      form.reset();
      toast({ title: "Profesional actualizado exitosamente" });
    },
    onError: () => {
      toast({ title: "Error al actualizar profesional", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/accounting/api/professionals/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/accounting/api/professionals"] });
      toast({ title: "Profesional eliminado exitosamente" });
    },
    onError: () => {
      toast({ title: "Error al eliminar profesional", variant: "destructive" });
    },
  });

  const handleOpenDialog = (professional?: AcctProfessional) => {
    if (professional) {
      setEditingProfessional(professional);
      form.reset({
        name: professional.name,
        active: professional.active,
        defaultSplitPercent: professional.defaultSplitPercent,
        billingMode: professional.billingMode,
        fixedAmountArs: professional.fixedAmountArs || "",
        notes: professional.notes || "",
      });
    } else {
      setEditingProfessional(null);
      form.reset({
        name: "",
        active: true,
        defaultSplitPercent: "50",
        billingMode: "PERCENT",
        notes: "",
      });
    }
    setIsDialogOpen(true);
  };

  const onSubmit = (data: ProfessionalFormData) => {
    if (editingProfessional) {
      updateMutation.mutate({ id: editingProfessional.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold" data-testid="text-page-title">
          Profesionales
        </h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()} data-testid="button-add-professional">
              <Plus className="h-4 w-4 mr-2" />
              Nuevo Profesional
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingProfessional ? "Editar Profesional" : "Nuevo Profesional"}
              </DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  rules={{ required: "El nombre es requerido" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre</FormLabel>
                      <FormControl>
                        <Input {...field} data-testid="input-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="defaultSplitPercent"
                  rules={{ required: "El porcentaje es requerido" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Porcentaje por Defecto (%)</FormLabel>
                      <FormControl>
                        <Input type="number" min="0" max="100" step="0.01" {...field} data-testid="input-split-percent" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="active"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between rounded-lg border p-3">
                      <FormLabel>Activo</FormLabel>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="switch-active"
                        />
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
                    {editingProfessional ? "Actualizar" : "Crear"}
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
                  <TableHead>Nombre</TableHead>
                  <TableHead>% Split</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Notas</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {professionals?.map((professional) => (
                  <TableRow key={professional.id} data-testid={`row-professional-${professional.id}`}>
                    <TableCell className="font-medium">{professional.name}</TableCell>
                    <TableCell>{professional.defaultSplitPercent}%</TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        professional.active 
                          ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                          : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200"
                      }`}>
                        {professional.active ? "Activo" : "Inactivo"}
                      </span>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{professional.notes || "-"}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenDialog(professional)}
                          data-testid={`button-edit-${professional.id}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteMutation.mutate(professional.id)}
                          disabled={deleteMutation.isPending}
                          data-testid={`button-delete-${professional.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {(!professionals || professionals.length === 0) && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                      No hay profesionales registrados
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
