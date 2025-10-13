import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar, DollarSign, TrendingUp, FileText, Download } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import * as XLSX from "xlsx";

export default function Reports() {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const { data: cases = [] } = useQuery<any[]>({
    queryKey: ["/api/cases"],
  });

  const { data: payments = [] } = useQuery<any[]>({
    queryKey: ["/api/payments"],
  });

  const { data: payouts = [] } = useQuery<any[]>({
    queryKey: ["/api/ortho-payouts"],
  });

  const { data: advances = [] } = useQuery<any[]>({
    queryKey: ["/api/clinic-advances"],
  });

  // Filter payments by date
  const filterByDate = (items: any[]) => {
    if (!startDate && !endDate) return items;
    
    return items.filter((item) => {
      const itemDate = new Date(item.createdAt);
      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate + "T23:59:59.999Z") : null; // Include entire end day

      if (start && itemDate < start) return false;
      if (end && itemDate > end) return false;
      return true;
    });
  };

  const filteredPayments = filterByDate(payments);
  const filteredPayouts = filterByDate(payouts);
  const filteredAdvances = filterByDate(advances);

  // Calculate totals (all in USD now)
  const totalCollected = filteredPayments.reduce((acc: number, p: any) => {
    return acc + parseFloat(p.amount);
  }, 0);

  const totalPaidToOrtho = filteredPayouts.reduce((acc: number, p: any) => {
    return acc + parseFloat(p.amount);
  }, 0);

  const totalAdvances = filteredAdvances.reduce((acc: number, p: any) => {
    return acc + parseFloat(p.amount);
  }, 0);

  const margin = totalCollected - totalPaidToOrtho - totalAdvances;

  const formatCurrency = (amount: number) => {
    return "U$S " + Math.round(amount).toLocaleString("es-AR");
  };

  const handleReset = () => {
    setStartDate("");
    setEndDate("");
  };

  const handleExportToExcel = () => {
    const wb = XLSX.utils.book_new();

    // Resumen sheet
    const summaryData = [
      ["Resumen Financiero"],
      [""],
      ["Total Cobrado", totalCollected],
      ["Pagado a Ortodoncistas", totalPaidToOrtho],
      ["Adelantos Clínica", totalAdvances],
      ["Margen Disponible", margin],
    ];
    const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, summarySheet, "Resumen");

    // Pagos sheet
    const paymentsData = [
      ["Fecha", "Caso", "Monto", "Método"],
      ...filteredPayments.map((p: any) => [
        format(new Date(p.createdAt), "dd/MM/yyyy", { locale: es }),
        p.caseId,
        parseFloat(p.amount),
        p.method || "-",
      ]),
    ];
    const paymentsSheet = XLSX.utils.aoa_to_sheet(paymentsData);
    XLSX.utils.book_append_sheet(wb, paymentsSheet, "Cobros");

    // Payouts sheet
    const payoutsData = [
      ["Fecha", "Caso", "Monto", "Tipo"],
      ...filteredPayouts.map((p: any) => [
        format(new Date(p.createdAt), "dd/MM/yyyy", { locale: es }),
        p.caseId,
        parseFloat(p.amount),
        p.source || "-",
      ]),
    ];
    const payoutsSheet = XLSX.utils.aoa_to_sheet(payoutsData);
    XLSX.utils.book_append_sheet(wb, payoutsSheet, "Pagos Ortodoncistas");

    // Adelantos sheet
    const advancesData = [
      ["Fecha", "Beneficiario", "Monto", "Propósito"],
      ...filteredAdvances.map((a: any) => [
        format(new Date(a.createdAt), "dd/MM/yyyy", { locale: es }),
        a.beneficiary || "-",
        parseFloat(a.amount),
        a.purpose || "-",
      ]),
    ];
    const advancesSheet = XLSX.utils.aoa_to_sheet(advancesData);
    XLSX.utils.book_append_sheet(wb, advancesSheet, "Adelantos");

    const fileName = `reporte_${startDate || "inicio"}_${endDate || "fin"}.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">Reportes</h1>
          <p className="text-muted-foreground">
            Visualiza y analiza el desempeño financiero de tu clínica
          </p>
        </div>
        <Button onClick={handleExportToExcel} data-testid="button-export-excel">
          <Download className="h-4 w-4 mr-2" />
          Exportar a Excel
        </Button>
      </div>

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Filtros
          </CardTitle>
          <CardDescription>
            Filtra los reportes por rango de fechas
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[200px]">
              <Label htmlFor="start-date">Fecha Inicio</Label>
              <Input
                id="start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                data-testid="input-start-date"
              />
            </div>
            <div className="flex-1 min-w-[200px]">
              <Label htmlFor="end-date">Fecha Fin</Label>
              <Input
                id="end-date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                data-testid="input-end-date"
              />
            </div>
            <Button 
              variant="outline" 
              onClick={handleReset}
              data-testid="button-reset-filters"
            >
              Limpiar Filtros
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Resumen Financiero */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Cobrado
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-collected">
              {formatCurrency(totalCollected)}
            </div>
            <p className="text-xs text-muted-foreground">
              {filteredPayments.length} pago{filteredPayments.length !== 1 ? "s" : ""}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Pagado a Ortodoncistas
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-paid-ortho">
              {formatCurrency(totalPaidToOrtho)}
            </div>
            <p className="text-xs text-muted-foreground">
              {filteredPayouts.length} pago{filteredPayouts.length !== 1 ? "s" : ""}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Adelantos Clínica
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-advances">
              {formatCurrency(totalAdvances)}
            </div>
            <p className="text-xs text-muted-foreground">
              {filteredAdvances.length} adelanto{filteredAdvances.length !== 1 ? "s" : ""}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Margen Disponible
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-margin">
              {formatCurrency(margin)}
            </div>
            <p className="text-xs text-muted-foreground">
              Cobrado - Pagado - Adelantos
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabla de Pagos */}
      <Card>
        <CardHeader>
          <CardTitle>Detalle de Cobros</CardTitle>
          <CardDescription>
            Listado de todos los cobros a pacientes en el período seleccionado
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">Fecha</th>
                  <th className="text-left p-2">Caso</th>
                  <th className="text-left p-2">Monto</th>
                  <th className="text-left p-2">Método</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center p-4 text-muted-foreground">
                      No hay pagos en el período seleccionado
                    </td>
                  </tr>
                ) : (
                  filteredPayments.map((payment: any) => (
                    <tr key={payment.id} className="border-b" data-testid={`row-payment-${payment.id}`}>
                      <td className="p-2">
                        {format(new Date(payment.createdAt), "dd/MM/yyyy", { locale: es })}
                      </td>
                      <td className="p-2">{payment.caseId.slice(0, 8)}...</td>
                      <td className="p-2 font-mono">
                        U$S {parseFloat(payment.amount).toLocaleString("es-AR")}
                      </td>
                      <td className="p-2 capitalize">{payment.method || "-"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Tabla de Pagos a Ortodoncistas */}
      <Card>
        <CardHeader>
          <CardTitle>Detalle de Pagos a Ortodoncistas</CardTitle>
          <CardDescription>
            Listado de todos los pagos realizados a ortodoncistas
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">Fecha</th>
                  <th className="text-left p-2">Caso</th>
                  <th className="text-left p-2">Monto</th>
                  <th className="text-left p-2">Tipo</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayouts.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center p-4 text-muted-foreground">
                      No hay pagos en el período seleccionado
                    </td>
                  </tr>
                ) : (
                  filteredPayouts.map((payout: any) => (
                    <tr key={payout.id} className="border-b" data-testid={`row-payout-${payout.id}`}>
                      <td className="p-2">
                        {format(new Date(payout.createdAt), "dd/MM/yyyy", { locale: es })}
                      </td>
                      <td className="p-2">{payout.caseId.slice(0, 8)}...</td>
                      <td className="p-2 font-mono">
                        U$S {parseFloat(payout.amount).toLocaleString("es-AR")}
                      </td>
                      <td className="p-2 capitalize">{payout.source || "-"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
