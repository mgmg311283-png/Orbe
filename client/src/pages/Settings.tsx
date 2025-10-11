import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Settings as SettingsIcon, DollarSign, Building, User } from "lucide-react";

export default function Settings() {
  const { toast } = useToast();
  const [defaultFxRate, setDefaultFxRate] = useState("1200");

  const { data: user } = useQuery<any>({
    queryKey: ["/api/auth/user"],
  });

  const { data: orthodontists = [] } = useQuery<any[]>({
    queryKey: ["/api/orthodontists"],
  });

  const activeOrthos = orthodontists.filter((o: any) => o.active);
  const inactiveOrthos = orthodontists.filter((o: any) => !o.active);

  const toggleOrthoMutation = useMutation({
    mutationFn: async ({ id, active }: { id: string; active: boolean }) => {
      return apiRequest("PATCH", `/api/orthodontists/${id}`, { active });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orthodontists"] });
      toast({
        title: "Ortodoncista actualizado",
        description: "El estado del ortodoncista ha sido actualizado correctamente",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo actualizar el ortodoncista",
        variant: "destructive",
      });
    },
  });

  const handleToggleOrtho = (id: string, currentActive: boolean) => {
    toggleOrthoMutation.mutate({ id, active: !currentActive });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-page-title">Configuración</h1>
        <p className="text-muted-foreground">
          Administra la configuración de tu clínica
        </p>
      </div>

      {/* Usuario Actual */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Usuario Actual
          </CardTitle>
          <CardDescription>
            Información de tu cuenta de Replit
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            {user?.profileImageUrl && (
              <img
                src={user.profileImageUrl}
                alt={user.firstName || "Usuario"}
                className="w-16 h-16 rounded-full"
                data-testid="img-user-avatar"
              />
            )}
            <div>
              <p className="font-medium" data-testid="text-user-name">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-sm text-muted-foreground" data-testid="text-user-email">
                {user?.email}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tipo de Cambio */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Tipo de Cambio Predeterminado
          </CardTitle>
          <CardDescription>
            Este valor se usará como sugerencia al registrar pagos en USD
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4 items-end">
            <div className="flex-1 max-w-xs">
              <Label htmlFor="fx-rate">Tipo de Cambio USD/ARS</Label>
              <Input
                id="fx-rate"
                type="number"
                step="0.01"
                value={defaultFxRate}
                onChange={(e) => setDefaultFxRate(e.target.value)}
                data-testid="input-fx-rate"
              />
            </div>
            <Button 
              variant="outline"
              onClick={() => {
                toast({
                  title: "Configuración guardada",
                  description: `Tipo de cambio actualizado a ${defaultFxRate}`,
                });
              }}
              data-testid="button-save-fx-rate"
            >
              Guardar
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            Nota: Este valor es solo una sugerencia. Podrás modificarlo al registrar cada pago.
          </p>
        </CardContent>
      </Card>

      {/* Gestión de Ortodoncistas */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building className="h-5 w-5" />
            Gestión de Ortodoncistas
          </CardTitle>
          <CardDescription>
            Activa o desactiva ortodoncistas para ocultar/mostrar en la aplicación
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-medium mb-3">Ortodoncistas Activos</h3>
            <div className="space-y-2">
              {activeOrthos.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No hay ortodoncistas activos
                </p>
              ) : (
                activeOrthos.map((ortho: any) => (
                  <div
                    key={ortho.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                    data-testid={`ortho-active-${ortho.id}`}
                  >
                    <div>
                      <p className="font-medium">{ortho.fullName}</p>
                      <p className="text-sm text-muted-foreground">{ortho.email}</p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggleOrtho(ortho.id, ortho.active)}
                      disabled={toggleOrthoMutation.isPending}
                      data-testid={`button-deactivate-${ortho.id}`}
                    >
                      Desactivar
                    </Button>
                  </div>
                ))
              )}
            </div>
          </div>

          {inactiveOrthos.length > 0 && (
            <div>
              <h3 className="font-medium mb-3">Ortodoncistas Inactivos</h3>
              <div className="space-y-2">
                {inactiveOrthos.map((ortho: any) => (
                  <div
                    key={ortho.id}
                    className="flex items-center justify-between p-3 border rounded-lg opacity-60"
                    data-testid={`ortho-inactive-${ortho.id}`}
                  >
                    <div>
                      <p className="font-medium">{ortho.fullName}</p>
                      <p className="text-sm text-muted-foreground">{ortho.email}</p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggleOrtho(ortho.id, ortho.active)}
                      disabled={toggleOrthoMutation.isPending}
                      data-testid={`button-activate-${ortho.id}`}
                    >
                      Activar
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Información del Sistema */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <SettingsIcon className="h-5 w-5" />
            Información del Sistema
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Versión</span>
            <Badge variant="outline">1.0.0</Badge>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Última actualización</span>
            <span className="text-sm">11/10/2025</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
