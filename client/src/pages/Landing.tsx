import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Activity, TrendingUp, Users, Clock } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-semibold">Sistema de Gestión Ortodóntica</h1>
          </div>
          <Button asChild data-testid="button-login">
            <a href="/api/login">Iniciar Sesión</a>
          </Button>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <h2 className="text-4xl font-bold">Gestión Profesional de Cuentas Corrientes</h2>
            <p className="text-xl text-muted-foreground">
              Sistema integral para el manejo de pagos, honorarios y finanzas en consultorios de ortodoncia
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-8">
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

          <div className="pt-8">
            <Button size="lg" asChild data-testid="button-get-started">
              <a href="/api/login">Comenzar</a>
            </Button>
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
