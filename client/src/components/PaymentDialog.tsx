import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface PaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: any) => void;
  mode: "prorrateo" | "manual";
  suggestedAmount?: number;
  isPending?: boolean;
}

export function PaymentDialog({ open, onOpenChange, onSubmit, mode, suggestedAmount, isPending }: PaymentDialogProps) {
  const [currency, setCurrency] = useState<"ARS" | "USD">("ARS");
  const [amount, setAmount] = useState(suggestedAmount?.toString() || "");
  const [fxRate, setFxRate] = useState("1200");
  const [method, setMethod] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validar que el método de pago esté seleccionado
    if (!method) {
      return;
    }
    
    onSubmit({ 
      currency, 
      amount: parseFloat(amount), 
      fxRate: currency === "USD" ? parseFloat(fxRate) : 1,
      method 
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg" data-testid="dialog-payment">
        <DialogHeader>
          <DialogTitle>Registrar Cobro del Paciente</DialogTitle>
          <DialogDescription>
            {mode === "prorrateo" && suggestedAmount 
              ? `Monto sugerido para prorrateo: $${suggestedAmount.toLocaleString()}`
              : "Ingrese los detalles del cobro"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div>
              <Label>Moneda</Label>
              <RadioGroup value={currency} onValueChange={(v) => setCurrency(v as "ARS" | "USD")} className="flex gap-4 mt-2">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="ARS" id="ars" data-testid="radio-ars" />
                  <Label htmlFor="ars" className="font-normal cursor-pointer">ARS ($)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="USD" id="usd" data-testid="radio-usd" />
                  <Label htmlFor="usd" className="font-normal cursor-pointer">USD (U$S)</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label htmlFor="amount">Monto</Label>
              <Input
                id="amount"
                type="number"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                data-testid="input-amount"
                required
              />
            </div>

            {currency === "USD" && (
              <div>
                <Label htmlFor="fxRate">Tipo de Cambio</Label>
                <Input
                  id="fxRate"
                  type="number"
                  placeholder="1200"
                  value={fxRate}
                  onChange={(e) => setFxRate(e.target.value)}
                  data-testid="input-fx-rate"
                  required
                />
              </div>
            )}

            <div>
              <Label htmlFor="method">Método de Pago</Label>
              <Select value={method} onValueChange={setMethod} required>
                <SelectTrigger id="method" data-testid="select-payment-method">
                  <SelectValue placeholder="Seleccionar método" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">Efectivo</SelectItem>
                  <SelectItem value="transfer">Transferencia</SelectItem>
                  <SelectItem value="card">Tarjeta</SelectItem>
                  <SelectItem value="check">Cheque</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} data-testid="button-cancel" disabled={isPending}>
              Cancelar
            </Button>
            <Button type="submit" data-testid="button-submit-payment" disabled={isPending}>
              {isPending ? "Guardando..." : "Registrar Cobro"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
