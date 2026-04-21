import type * as React from "react";
import { cn } from "@/lib/utils";

type Tone = "primary" | "success" | "destructive" | "muted";

const metricTone: Record<Tone, string> = {
  primary: "bg-primary/10 text-primary border-primary/15",
  success: "bg-success/10 text-success border-success/15",
  destructive: "bg-destructive/10 text-destructive border-destructive/15",
  muted: "bg-muted text-muted-foreground border-border",
};

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 md:flex-row md:items-end md:justify-between",
        className,
      )}
    >
      <div className="min-w-0 space-y-2">
        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            {eyebrow}
          </p>
        )}
        <h1 className="text-2xl font-semibold leading-tight tracking-tight text-foreground md:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground md:text-base">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function MetricTile({
  label,
  value,
  icon: Icon,
  tone = "primary",
  className,
}: {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  tone?: Tone;
  className?: string;
}) {
  return (
    <div
      aria-label={label}
      className={cn(
        "rounded-xl border bg-card/90 p-4 shadow-[var(--shadow-soft)] transition-transform duration-200 ease-out active:translate-y-px",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium leading-none text-muted-foreground">{label}</p>
          <p className="mt-3 truncate text-lg font-semibold leading-none tabular-nums tracking-tight text-foreground md:text-xl">
            {value}
          </p>
        </div>
        <div className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-lg border", metricTone[tone])}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-dashed bg-muted/30 px-4 py-8 text-center",
        className,
      )}
    >
      <p className="text-sm font-semibold text-foreground">{title}</p>
      <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-muted-foreground">{description}</p>
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}
