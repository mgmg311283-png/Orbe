import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  currency?: string;
  variant?: "default" | "success" | "warning" | "error";
  testId?: string;
  subtitle?: string;
}

export function StatCard({ title, value, icon: Icon, currency, variant = "default", testId, subtitle }: StatCardProps) {
  const variantStyles = {
    default: "text-foreground",
    success: "text-chart-2",
    warning: "text-chart-3",
    error: "text-destructive"
  };

  return (
    <Card data-testid={testId}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1">
            <p className="text-sm text-muted-foreground mb-2">{title}</p>
            <div className={cn("text-2xl font-semibold tabular-nums", variantStyles[variant])}>
              {currency && <span className="text-lg mr-1">{currency}</span>}
              {value}
            </div>
            {subtitle && (
              <p className="text-xs text-muted-foreground mt-2">{subtitle}</p>
            )}
          </div>
          <div className="flex-shrink-0">
            <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center">
              <Icon className="h-6 w-6 text-primary" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
