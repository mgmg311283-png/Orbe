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
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [date, setDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });

  // Update amount when suggested amount changes
  useEffect(() => {
    if (suggestedAmount !== undefined && suggestedAmount !== null) {
      setAmount(suggestedAmount.toFixed(2));
    }
  }, [suggestedAmount]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    onSubmit({ 
      amount: amount, 
      source: suggestedAmount ? "prorated" : "manual",
      notes: notes || undefined,
      date
    });

    // Reset form
    setAmount("");
    setNotes("");
    setDate(new Date().toISOString().split('T')[0]);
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
              <Label htmlFor="payout-date">Fecha</Label>
              <Input
                id="payout-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                data-testid="input-payout-date"
                required
              />
            </div>

            <div>
              <Label htmlFor="payout-amount">Monto (USD)</Label>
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
