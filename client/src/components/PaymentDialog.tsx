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
  const [amount, setAmount] = useState(suggestedAmount?.toString() || "");
  const [method, setMethod] = useState("");
  const [date, setDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!method) {
      return;
    }
    
    onSubmit({ 
      amount: parseFloat(amount), 
      method,
      date 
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
              <Label htmlFor="date">Fecha</Label>
              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                data-testid="input-payment-date"
                required
              />
            </div>

            <div>
              <Label htmlFor="amount">Monto (USD)</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                data-testid="input-amount"
                required
              />
            </div>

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
