import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Calculator, Download, Eye, CheckCircle } from "lucide-react";
import { useState } from "react";
import type { AcctSettlement, AcctSettlementLine, AcctProfessional } from "@shared/schema";

const months = [
  { value: "1", label: "Enero" },
  { value: "2", label: "Febrero" },
  { value: "3", label: "Marzo" },
  { value: "4", label: "Abril" },
  { value: "5", label: "Mayo" },
  { value: "6", label: "Junio" },
  { value: "7", label: "Julio" },
  { value: "8", label: "Agosto" },
  { value: "9", label: "Septiembre" },
  { value: "10", label: "Octubre" },
  { value: "11", label: "Noviembre" },
  { value: "12", label: "Diciembre" },
];

interface SettlementWithLines extends AcctSettlement {
  lines: AcctSettlementLine[];
}

export default function AccountingSettlements() {
  const { toast } = useToast();
  const currentDate = new Date();
  const [selectedYear, setSelectedYear] = useState(String(currentDate.getFullYear()));
  const [selectedMonth, setSelectedMonth] = useState(String(currentDate.getMonth() + 1));
  const [viewingSettlement, setViewingSettlement] = useState<SettlementWithLines | null>(null);

  const years = Array.from({ length: 5 }, (_, i) => String(currentDate.getFullYear() - i));

  const settlementQueryUrl = `/accounting/api/settlements?year=${selectedYear}&month=${selectedMonth}`;
  const { data: settlements, isLoading } = useQuery<AcctSettlement[]>({
    queryKey: [settlementQueryUrl],
  });

  const { data: professionals } = useQuery<AcctProfessional[]>({
    queryKey: ["/accounting/api/professionals"],
  });

  const generateMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", `/accounting/api/settlements/generate?year=${selectedYear}&month=${selectedMonth}`);
      return res.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ predicate: (query) => String(query.queryKey[0]).startsWith("/accounting/api/settlements") });
      toast({ title: `Se generaron ${data.settlements?.length || 0} liquidaciones` });
    },
    onError: () => {
      toast({ title: "Error al generar liquidaciones", variant: "destructive" });
    },
  });

  const markPaidMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("PUT", `/accounting/api/settlements/${id}/status`, { status: "PAID" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ predicate: (query) => String(query.queryKey[0]).startsWith("/accounting/api/settlements") });
      toast({ title: "Liquidación marcada como pagada" });
    },
    onError: () => {
      toast({ title: "Error al actualizar estado", variant: "destructive" });
    },
  });

  const handleViewDetails = async (settlementId: string) => {
    try {
      const response = await fetch(`/accounting/api/settlements/${settlementId}`, {
        credentials: "include",
      });
      if (response.ok) {
        const data = await response.json();
        setViewingSettlement(data);
      }
    } catch (error) {
      toast({ title: "Error al cargar detalles", variant: "destructive" });
    }
  };

  const handleExport = (settlementId: string) => {
    window.open(`/accounting/api/settlements/${settlementId}/export`, "_blank");
  };

  const formatCurrency = (value: string) => {
    return new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: "ARS",
      minimumFractionDigits: 0,
    }).format(parseFloat(value));
  };

  const getProfessionalName = (id: string) => {
    return professionals?.find(p => p.id === id)?.name || "Desconocido";
  };

  const getMonthLabel = (month: number) => {
    return months.find(m => m.value === String(month))?.label || month;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h1 className="text-2xl font-bold" data-testid="text-page-title">
          Liquidaciones
        </h1>
        <div className="flex items-center gap-2">
          <Select value={selectedMonth} onValueChange={setSelectedMonth}>
            <SelectTrigger className="w-32" data-testid="select-month">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {months.map((month) => (
                <SelectItem key={month.value} value={month.value}>
                  {month.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={selectedYear} onValueChange={setSelectedYear}>
            <SelectTrigger className="w-24" data-testid="select-year">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {years.map((year) => (
                <SelectItem key={year} value={year}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            onClick={() => generateMutation.mutate()}
            disabled={generateMutation.isPending}
            data-testid="button-generate"
          >
            <Calculator className="h-4 w-4 mr-2" />
            Generar Liquidaciones
          </Button>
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
                  <TableHead>Profesional</TableHead>
                  <TableHead>Período</TableHead>
                  <TableHead className="text-right">Bruto</TableHead>
                  <TableHead className="text-right">Participación</TableHead>
                  <TableHead className="text-right">Costos</TableHead>
                  <TableHead className="text-right">Neto a Pagar</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {settlements?.map((settlement) => (
                  <TableRow key={settlement.id} data-testid={`row-settlement-${settlement.id}`}>
                    <TableCell className="font-medium">
                      {getProfessionalName(settlement.professionalId)}
                    </TableCell>
                    <TableCell>
                      {getMonthLabel(settlement.periodMonth)} {settlement.periodYear}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(settlement.grossCollectedArs)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(settlement.professionalShareArs)}
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground">
                      {formatCurrency(String(parseFloat(settlement.labCostArs) + parseFloat(settlement.materialsCostArs)))}
                    </TableCell>
                    <TableCell className="text-right font-semibold text-green-600">
                      {formatCurrency(settlement.netToPayArs)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={settlement.status === "PAID" ? "default" : "secondary"}>
                        {settlement.status === "PAID" ? "Pagado" : "Pendiente"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleViewDetails(settlement.id)}
                          data-testid={`button-view-${settlement.id}`}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleExport(settlement.id)}
                          data-testid={`button-export-${settlement.id}`}
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                        {settlement.status === "PENDING" && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => markPaidMutation.mutate(settlement.id)}
                            disabled={markPaidMutation.isPending}
                            data-testid={`button-paid-${settlement.id}`}
                          >
                            <CheckCircle className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {(!settlements || settlements.length === 0) && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      No hay liquidaciones para este período. Usa "Generar Liquidaciones" para crearlas.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!viewingSettlement} onOpenChange={(open) => !open && setViewingSettlement(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>
              Detalle de Liquidación - {viewingSettlement && getProfessionalName(viewingSettlement.professionalId)}
            </DialogTitle>
          </DialogHeader>
          {viewingSettlement && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Bruto Cobrado</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xl font-bold">{formatCurrency(viewingSettlement.grossCollectedArs)}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Participación Profesional</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xl font-bold">{formatCurrency(viewingSettlement.professionalShareArs)}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Neto a Pagar</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xl font-bold text-green-600">{formatCurrency(viewingSettlement.netToPayArs)}</p>
                  </CardContent>
                </Card>
              </div>

              <div className="max-h-80 overflow-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Fecha</TableHead>
                      <TableHead>Paciente</TableHead>
                      <TableHead className="text-right">Cobrado</TableHead>
                      <TableHead className="text-right">% Split</TableHead>
                      <TableHead className="text-right">Participación</TableHead>
                      <TableHead className="text-right">Neto</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {viewingSettlement.lines?.map((line) => (
                      <TableRow key={line.id}>
                        <TableCell>{line.date}</TableCell>
                        <TableCell>{line.patientName || "-"}</TableCell>
                        <TableCell className="text-right">{formatCurrency(line.collectedAmountArs)}</TableCell>
                        <TableCell className="text-right">{line.splitPercent}%</TableCell>
                        <TableCell className="text-right">{formatCurrency(line.professionalShareArs)}</TableCell>
                        <TableCell className="text-right font-semibold">{formatCurrency(line.netLineArs)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
