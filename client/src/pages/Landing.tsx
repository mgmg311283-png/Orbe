import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Activity, TrendingUp, Users, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function Landing() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setIsLoading(true);
    try {
      await apiRequest("POST", "/api/login", { email: email.trim() });
      await queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    } catch (error: any) {
      const message = error?.message || "Error al iniciar sesión";
      toast({
        title: "Acceso denegado",
        description: message.includes("403") || message.includes("autorizado")
          ? "Este email no tiene acceso a la aplicación."
          : "Ocurrió un error. Intentá de nuevo.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center gap-2">
          <Activity className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-semibold">Sistema de Gestión Ortodóntica</h1>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-4xl font-bold">Gestión Profesional de Cuentas Corrientes</h2>
            <p className="text-xl text-muted-foreground">
              Sistema integral para el manejo de pagos, honorarios y finanzas en consultorios de ortodoncia
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="pt-6 text-center space-y-2">
                <Users className="h-10 w-10 mx-auto text-primary" />
                <h3 className="font-semibold">Gestión de Pacientes</h3>
                <p className="text-sm text-muted-foreground">
                  Control completo de tratamientos y presupuestos
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 text-center space-y-2">
                <TrendingUp className="h-10 w-10 mx-auto text-primary" />
                <h3 className="font-semibold">Prorrateo Automático</h3>
                <p className="text-sm text-muted-foreground">
                  Cálculo automático de honorarios ortodoncistas
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 text-center space-y-2">
                <Clock className="h-10 w-10 mx-auto text-primary" />
                <h3 className="font-semibold">Historial Completo</h3>
                <p className="text-sm text-muted-foreground">
                  Registro detallado de todos los movimientos
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="flex justify-center">
            <Card className="w-full max-w-sm">
              <CardHeader>
                <CardTitle>Iniciar Sesión</CardTitle>
                <CardDescription>Ingresá tu email para acceder al sistema</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="tucorreo@gmail.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      data-testid="input-email"
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isLoading}
                    data-testid="button-login"
                  >
                    {isLoading ? "Verificando..." : "Ingresar"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <footer className="border-t py-6">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          Sistema de Gestión Ortodóntica - Diseñado para profesionales
        </div>
      </footer>
    </div>
  );
}
