import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Stethoscope } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

interface Orthodontist {
  id: string;
  fullName: string;
  cuit?: string;
  email?: string;
  phone?: string;
  active: number;
}

export default function Orthodontists() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    cuit: "",
    email: "",
    phone: "",
    active: 1,
  });
  const { toast } = useToast();

  const { data: orthodontists, isLoading } = useQuery<Orthodontist[]>({
    queryKey: ['/api/orthodontists'],
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      return apiRequest('POST', '/api/orthodontists', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/orthodontists'] });
      setDialogOpen(false);
      setFormData({ fullName: "", cuit: "", email: "", phone: "", active: 1 });
      toast({
        title: "Ortodoncista creado",
        description: "El ortodoncista ha sido registrado exitosamente",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo crear el ortodoncista",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold mb-2">Ortodoncistas</h1>
          <p className="text-muted-foreground">Gestión de profesionales ortodoncistas</p>
        </div>
        <Button onClick={() => setDialogOpen(true)} data-testid="button-new-orthodontist">
          <Plus className="h-4 w-4 mr-2" />
          Nuevo Ortodoncista
        </Button>
      </div>

      {isLoading ? (
        <div className="text-muted-foreground">Cargando ortodoncistas...</div>
      ) : orthodontists && orthodontists.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Stethoscope className="h-5 w-5" />
              Lista de Ortodoncistas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nombre Completo</TableHead>
                    <TableHead>CUIT</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Teléfono</TableHead>
                    <TableHead>Estado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orthodontists.map((orthodontist) => (
                    <TableRow key={orthodontist.id}>
                      <TableCell className="font-medium">{orthodontist.fullName}</TableCell>
                      <TableCell>{orthodontist.cuit || "-"}</TableCell>
                      <TableCell className="text-muted-foreground">{orthodontist.email || "-"}</TableCell>
                      <TableCell className="text-muted-foreground">{orthodontist.phone || "-"}</TableCell>
                      <TableCell>
                        <Badge variant={orthodontist.active ? "default" : "secondary"}>
                          {orthodontist.active ? "Activo" : "Inactivo"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No hay ortodoncistas registrados aún</p>
          </CardContent>
        </Card>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Nuevo Ortodoncista</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="fullName">Nombre Completo *</Label>
              <Input
                id="fullName"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                data-testid="input-fullname"
                required
              />
            </div>
            <div>
              <Label htmlFor="cuit">CUIT</Label>
              <Input
                id="cuit"
                value={formData.cuit}
                onChange={(e) => setFormData({ ...formData, cuit: e.target.value })}
                data-testid="input-cuit"
              />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                data-testid="input-email"
              />
            </div>
            <div>
              <Label htmlFor="phone">Teléfono</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                data-testid="input-phone"
              />
            </div>
            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={createMutation.isPending} data-testid="button-submit">
                Crear Ortodoncista
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
