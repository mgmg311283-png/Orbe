import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowDownLeft, ArrowUpRight, DollarSign } from "lucide-react";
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
}

export function TransactionTimeline({ transactions }: TransactionTimelineProps) {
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
                    <div className="text-right flex-shrink-0">
                      <p className={cn("text-lg font-semibold tabular-nums font-mono", config.color)}>
                        {transaction.currency} {transaction.amount.toLocaleString()}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(transaction.date).toLocaleDateString('es-AR')}
                      </p>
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
