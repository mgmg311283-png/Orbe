import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowDownLeft, ArrowUpRight, DollarSign, Pencil, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface Transaction {
  id: string;
  date: string;
  type: "payment" | "payout" | "advance";
  amount: number;
  currency: string;
  description: string;
  installmentNumber?: number;
}

interface TransactionTimelineProps {
  transactions: Transaction[];
  onEditPayment?: (id: string) => void;
  onDeletePayment?: (id: string) => void;
  onDeletePayout?: (id: string) => void;
  onDeleteAdvance?: (id: string) => void;
}

export function TransactionTimeline({ transactions, onEditPayment, onDeletePayment, onDeletePayout, onDeleteAdvance }: TransactionTimelineProps) {
  const typeConfig = {
    payment: {
      label: "Cobro Paciente",
      icon: ArrowDownLeft,
      color: "text-chart-2",
      bgColor: "bg-chart-2/10"
    },
    payout: {
      label: "Pago Ortodoncista",
      icon: ArrowUpRight,
      color: "text-chart-3",
      bgColor: "bg-chart-3/10"
    },
    advance: {
      label: "Adelanto",
      icon: DollarSign,
      color: "text-chart-1",
      bgColor: "bg-chart-1/10"
    }
  };

  return (
    <div className="space-y-4">
      {transactions.map((transaction, index) => {
        const config = typeConfig[transaction.type];
        const Icon = config.icon;

        return (
          <Card key={transaction.id} data-testid={`transaction-${transaction.id}`}>
            <CardContent className="p-4">
              <div className="flex items-start gap-4">
                <div className={cn("w-10 h-10 rounded-md flex items-center justify-center flex-shrink-0", config.bgColor)}>
                  <Icon className={cn("h-5 w-5", config.color)} />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4 mb-1">
                    <div>
                      <Badge variant="outline" className="mb-2">
                        {config.label}
                      </Badge>
                      <p className="text-sm text-muted-foreground">
                        {transaction.description}
                        {transaction.installmentNumber && ` - Cuota ${transaction.installmentNumber}`}
                      </p>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="text-right flex-shrink-0">
                        <p className={cn("text-lg font-semibold tabular-nums font-mono", config.color)}>
                          {transaction.currency} {transaction.amount.toLocaleString()}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(transaction.date).toLocaleDateString('es-AR')}
                        </p>
                      </div>
                      
                      {transaction.type === "payment" && (onEditPayment || onDeletePayment) && (
                        <div className="flex gap-1">
                          {onEditPayment && (
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => onEditPayment(transaction.id)}
                              data-testid={`button-edit-payment-${transaction.id}`}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                          )}
                          {onDeletePayment && (
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => onDeletePayment(transaction.id)}
                              data-testid={`button-delete-payment-${transaction.id}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      )}
                      
                      {transaction.type === "payout" && onDeletePayout && (
                        <div className="flex gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => onDeletePayout(transaction.id)}
                            data-testid={`button-delete-payout-${transaction.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                      
                      {transaction.type === "advance" && onDeleteAdvance && (
                        <div className="flex gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => onDeleteAdvance(transaction.id)}
                            data-testid={`button-delete-advance-${transaction.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
