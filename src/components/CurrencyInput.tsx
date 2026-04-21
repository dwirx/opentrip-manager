import * as React from "react";
import { Input } from "@/components/ui/input";
import { formatNumberInput, parseNumberInput } from "@/lib/numberFormat";
import { cn } from "@/lib/utils";

interface CurrencyInputProps extends Omit<React.ComponentProps<typeof Input>, "value" | "onChange" | "type"> {
  value: number;
  onValueChange: (value: number) => void;
}

export const CurrencyInput = React.forwardRef<HTMLInputElement, CurrencyInputProps>(
  ({ value, onValueChange, className, ...props }, ref) => (
    <div className="relative">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-muted-foreground">
        Rp
      </span>
      <Input
        ref={ref}
        type="text"
        inputMode="numeric"
        value={formatNumberInput(value)}
        onChange={(event) => onValueChange(parseNumberInput(event.target.value))}
        className={cn("pl-9 text-right font-semibold tabular-nums", className)}
        {...props}
      />
    </div>
  ),
);

CurrencyInput.displayName = "CurrencyInput";
