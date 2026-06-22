import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import CaseDetail from "@/pages/CaseDetail";
import Patients from "@/pages/Patients";
import Orthodontists from "@/pages/Orthodontists";
import Cases from "@/pages/Cases";
import Reports from "@/pages/Reports";
import Settings from "@/pages/Settings";
import Landing from "@/pages/Landing";
import { useAuth } from "@/hooks/useAuth";
import {
  AccountingDashboard,
  AccountingProfessionals,
  AccountingIncome,
  AccountingExpenses,
  AccountingCases,
  AccountingSettlements,
} from "@/pages/accounting";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Route path="/" component={Dashboard} />
          <Route path="/pacientes" component={Patients} />
          <Route path="/ortodoncistas" component={Orthodontists} />
          <Route path="/casos" component={Cases} />
          <Route path="/casos/:id" component={CaseDetail} />
          <Route path="/reportes" component={Reports} />
          <Route path="/configuracion" component={Settings} />
          <Route path="/contabilidad" component={AccountingDashboard} />
          <Route path="/contabilidad/profesionales" component={AccountingProfessionals} />
          <Route path="/contabilidad/ingresos" component={AccountingIncome} />
          <Route path="/contabilidad/gastos" component={AccountingExpenses} />
          <Route path="/contabilidad/casos" component={AccountingCases} />
          <Route path="/contabilidad/liquidaciones" component={AccountingSettlements} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppContent style={style as React.CSSProperties} />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

function AppContent({ style }: { style: React.CSSProperties }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading || !isAuthenticated) {
    return <Router />;
  }

  return (
    <SidebarProvider style={style}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1">
          <header className="flex items-center justify-between p-4 border-b sticky top-0 bg-background z-10">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                data-testid="button-logout"
                onClick={async () => {
                  await fetch("/api/logout", { method: "POST" });
                  queryClient.clear();
                  window.location.href = "/";
                }}
              >
                Cerrar Sesión
              </Button>
              <ThemeToggle />
            </div>
          </header>
          <main className="flex-1 overflow-auto p-6">
            <Router />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
