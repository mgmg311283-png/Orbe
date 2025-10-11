import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";

interface OrthoPayoutDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: any) => void;
  suggestedAmount?: number | null;
  isPending?: boolean;
}

export function OrthoPayoutDialog({ 
  open, 
  onOpenChange, 
  onSubmit, 
  suggestedAmount,
  isPending 
}: OrthoPayoutDialogProps) {
  const [currency, setCurrency] = useState<"ARS" | "USD">("ARS");
  const [amount, setAmount] = useState("");
  const [fxRate, setFxRate] = useState("1200");
  const [notes, setNotes] = useState("");

  // Update amount when suggested amount changes
  useEffect(() => {
    if (suggestedAmount !== undefined && suggestedAmount !== null) {
      setAmount(suggestedAmount.toFixed(2));
    }
  }, [suggestedAmount]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    onSubmit({ 
      currency, 
      amount: amount, 
      fxRate: currency === "USD" ? fxRate : "1",
      source: suggestedAmount ? "prorated" : "manual",
      notes: notes || undefined
    });

    // Reset form
    setAmount("");
    setNotes("");
    setCurrency("ARS");
    setFxRate("1200");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg" data-testid="dialog-ortho-payout">
        <DialogHeader>
          <DialogTitle>Pagar a Ortodoncista</DialogTitle>
          <DialogDescription>
            {suggestedAmount 
              ? `Monto sugerido (prorrateo): $${suggestedAmount.toLocaleString()}`
              : "Ingrese los detalles del pago al ortodoncista"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div>
              <Label>Moneda</Label>
              <RadioGroup value={currency} onValueChange={(v) => setCurrency(v as "ARS" | "USD")} className="flex gap-4 mt-2">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="ARS" id="payout-ars" data-testid="radio-payout-ars" />
                  <Label htmlFor="payout-ars" className="font-normal cursor-pointer">ARS ($)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="USD" id="payout-usd" data-testid="radio-payout-usd" />
                  <Label htmlFor="payout-usd" className="font-normal cursor-pointer">USD (U$S)</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label htmlFor="payout-amount">Monto</Label>
              <Input
                id="payout-amount"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                data-testid="input-payout-amount"
                required
              />
            </div>

            {currency === "USD" && (
              <div>
                <Label htmlFor="payout-fxRate">Tipo de Cambio</Label>
                <Input
                  id="payout-fxRate"
                  type="number"
                  step="0.01"
                  placeholder="1200"
                  value={fxRate}
                  onChange={(e) => setFxRate(e.target.value)}
                  data-testid="input-payout-fx-rate"
                  required
                />
              </div>
            )}

            <div>
              <Label htmlFor="payout-notes">Notas (opcional)</Label>
              <Textarea
                id="payout-notes"
                placeholder="Observaciones del pago..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                data-testid="textarea-payout-notes"
                rows={3}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)} 
              data-testid="button-payout-cancel"
              disabled={isPending}
            >
              Cancelar
            </Button>
            <Button type="submit" data-testid="button-submit-payout" disabled={isPending}>
              {isPending ? "Guardando..." : "Registrar Pago"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
