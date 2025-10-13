import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Settings as SettingsIcon, Building, User, UserCheck, Mail, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function Settings() {
  const { toast } = useToast();
  const [newEmail, setNewEmail] = useState("");
  const [emailToDelete, setEmailToDelete] = useState<string | null>(null);

  const { data: user } = useQuery<any>({
    queryKey: ["/api/auth/user"],
  });

  const { data: orthodontists = [] } = useQuery<any[]>({
    queryKey: ["/api/orthodontists"],
  });

  const { data: authorizedEmails = [] } = useQuery<any[]>({
    queryKey: ["/api/authorized-emails"],
  });

  const activeOrthos = orthodontists.filter((o: any) => o.active);
  const inactiveOrthos = orthodontists.filter((o: any) => !o.active);

  const addEmailMutation = useMutation({
    mutationFn: async (email: string) => {
      return apiRequest("POST", "/api/authorized-emails", { email });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/authorized-emails"] });
      setNewEmail("");
      toast({
        title: "Email autorizado agregado",
        description: "El email ha sido agregado correctamente",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo agregar el email",
        variant: "destructive",
      });
    },
  });

  const deleteEmailMutation = useMutation({
    mutationFn: async (email: string) => {
      return apiRequest("DELETE", `/api/authorized-emails/${encodeURIComponent(email)}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/authorized-emails"] });
      setEmailToDelete(null);
      toast({
        title: "Email autorizado eliminado",
        description: "El email ha sido eliminado correctamente",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo eliminar el email",
        variant: "destructive",
      });
    },
  });

  const handleAddEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (newEmail.trim()) {
      addEmailMutation.mutate(newEmail.trim());
    }
  };

  const handleDeleteEmail = () => {
    if (emailToDelete) {
      deleteEmailMutation.mutate(emailToDelete);
    }
  };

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

      {/* Usuarios Autorizados */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserCheck className="h-5 w-5" />
            Usuarios Autorizados
          </CardTitle>
          <CardDescription>
            Gestiona los emails que pueden acceder a la aplicación
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Formulario para agregar email */}
          <form onSubmit={handleAddEmail} className="flex gap-2">
            <div className="flex-1">
              <Label htmlFor="new-email" className="sr-only">
                Nuevo email autorizado
              </Label>
              <Input
                id="new-email"
                type="email"
                placeholder="email@ejemplo.com"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                disabled={addEmailMutation.isPending}
                data-testid="input-new-email"
              />
            </div>
            <Button
              type="submit"
              disabled={addEmailMutation.isPending || !newEmail.trim()}
              data-testid="button-add-email"
            >
              <Mail className="h-4 w-4 mr-2" />
              Agregar
            </Button>
          </form>

          {/* Lista de emails autorizados */}
          <div className="space-y-2">
            <h3 className="font-medium">Emails Autorizados ({authorizedEmails.length})</h3>
            {authorizedEmails.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No hay emails autorizados
              </p>
            ) : (
              <div className="space-y-2">
                {authorizedEmails.map((item: any) => {
                  const isCurrentUser = item.email === user?.email;
                  return (
                    <div
                      key={item.email}
                      className="flex items-center justify-between p-3 border rounded-lg"
                      data-testid={`authorized-email-${item.email}`}
                    >
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{item.email}</span>
                        {isCurrentUser && (
                          <Badge variant="secondary" className="text-xs">
                            Tú
                          </Badge>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setEmailToDelete(item.email)}
                        disabled={deleteEmailMutation.isPending}
                        data-testid={`button-delete-email-${item.email}`}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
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

      {/* Diálogo de confirmación para eliminar email */}
      <AlertDialog open={!!emailToDelete} onOpenChange={() => setEmailToDelete(null)}>
        <AlertDialogContent data-testid="dialog-delete-email-confirm">
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar email autorizado?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción eliminará el acceso de <strong>{emailToDelete}</strong> a la aplicación.
              No podrán iniciar sesión después de cerrar su sesión actual.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete-email">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteEmail}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete-email"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
