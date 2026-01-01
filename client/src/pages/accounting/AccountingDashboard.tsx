import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { DollarSign, TrendingUp, TrendingDown, Percent } from "lucide-react";
import { useState } from "react";
import { format, startOfMonth, endOfMonth, startOfYear } from "date-fns";

interface DashboardData {
  totalIncome: number;
  totalExpense: number;
  net: number;
  netMargin: number;
  incomeBySource: Record<string, number>;
  expenseByCategory: Record<string, number>;
}

const sourceTypeLabels: Record<string, string> = {
  PACIENTE: "Pacientes",
  ALQUILER: "Alquileres",
  COMISION: "Comisiones",
  OTRO: "Otros",
};

const expenseCategoryLabels: Record<string, string> = {
  EXPENSAS: "Expensas",
  SUELDOS: "Sueldos",
  LABORATORIO: "Laboratorio",
  MATERIALES: "Materiales",
  SERVICIOS: "Servicios",
  MANTENIMIENTO: "Mantenimiento",
  OTROS: "Otros",
};

export default function AccountingDashboard() {
  const currentDate = new Date();
  const [period, setPeriod] = useState("month");
  
  const getDateRange = () => {
    if (period === "month") {
      return {
        startDate: format(startOfMonth(currentDate), "yyyy-MM-dd"),
        endDate: format(endOfMonth(currentDate), "yyyy-MM-dd"),
      };
    } else if (period === "year") {
      return {
        startDate: format(startOfYear(currentDate), "yyyy-MM-dd"),
        endDate: format(currentDate, "yyyy-MM-dd"),
      };
    }
    return {
      startDate: format(startOfYear(currentDate), "yyyy-MM-dd"),
      endDate: format(currentDate, "yyyy-MM-dd"),
    };
  };

  const { startDate, endDate } = getDateRange();

  const queryUrl = `/accounting/api/dashboard?startDate=${startDate}&endDate=${endDate}`;
  const { data, isLoading } = useQuery<DashboardData>({
    queryKey: [queryUrl],
  });

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: "ARS",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const getPercentage = (value: number, total: number) => {
    if (total === 0) return "0%";
    return ((value / total) * 100).toFixed(1) + "%";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold" data-testid="text-page-title">
          Panel Contable
        </h1>
        <Select value={period} onValueChange={setPeriod}>
          <SelectTrigger className="w-40" data-testid="select-period">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="month">Este Mes</SelectItem>
            <SelectItem value="year">Este Año</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ingresos Totales</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-7 w-32" />
            ) : (
              <div className="text-2xl font-bold text-green-600" data-testid="text-total-income">
                {formatCurrency(data?.totalIncome || 0)}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gastos Totales</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-7 w-32" />
            ) : (
              <div className="text-2xl font-bold text-red-600" data-testid="text-total-expense">
                {formatCurrency(data?.totalExpense || 0)}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Resultado Neto</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-7 w-32" />
            ) : (
              <div 
                className={`text-2xl font-bold ${(data?.net || 0) >= 0 ? "text-green-600" : "text-red-600"}`}
                data-testid="text-net"
              >
                {formatCurrency(data?.net || 0)}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Margen Neto</CardTitle>
            <Percent className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-7 w-32" />
            ) : (
              <div 
                className={`text-2xl font-bold ${(data?.netMargin || 0) >= 0 ? "text-green-600" : "text-red-600"}`}
                data-testid="text-margin"
              >
                {(data?.netMargin || 0).toFixed(1)}%
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Ingresos por Fuente</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-8 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {Object.entries(data?.incomeBySource || {}).map(([source, amount]) => (
                  <div key={source} className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-green-500" />
                      <span className="font-medium">{sourceTypeLabels[source] || source}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-muted-foreground">
                        {getPercentage(amount, data?.totalIncome || 0)}
                      </span>
                      <span className="font-semibold">{formatCurrency(amount)}</span>
                    </div>
                  </div>
                ))}
                {Object.keys(data?.incomeBySource || {}).length === 0 && (
                  <p className="text-muted-foreground text-center py-4">No hay ingresos registrados</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Gastos por Categoría</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-8 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {Object.entries(data?.expenseByCategory || {}).map(([category, amount]) => (
                  <div key={category} className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-red-500" />
                      <span className="font-medium">{expenseCategoryLabels[category] || category}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-muted-foreground">
                        {getPercentage(amount, data?.totalExpense || 0)}
                      </span>
                      <span className="font-semibold">{formatCurrency(amount)}</span>
                    </div>
                  </div>
                ))}
                {Object.keys(data?.expenseByCategory || {}).length === 0 && (
                  <p className="text-muted-foreground text-center py-4">No hay gastos registrados</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
