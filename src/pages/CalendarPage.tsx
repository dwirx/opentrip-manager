import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  addMonths,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Plus, Wallet, TrendingUp, TrendingDown, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { loadTrips } from "@/lib/storage";
import type { Trip, TripStatus } from "@/types/trip";
import { sumExpense, sumIncome } from "@/lib/calc";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { StatusBadge } from "@/components/StatusBadge";

const dotColor: Record<TripStatus, string> = {
  booking: "bg-status-booking",
  done: "bg-status-done",
  cancel: "bg-status-cancel",
};

export default function CalendarPage() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [cursor, setCursor] = useState(new Date());
  const [selected, setSelected] = useState<Date>(new Date());
  const navigate = useNavigate();

  useEffect(() => {
    setTrips(loadTrips());
  }, []);

  const monthStart = startOfMonth(cursor);
  const monthEnd = endOfMonth(cursor);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const days: Date[] = [];
  for (let d = gridStart; d <= gridEnd; d = new Date(d.getTime() + 86400000)) {
    days.push(new Date(d));
  }

  const tripsByDate = useMemo(() => {
    const map = new Map<string, Trip[]>();
    trips.forEach((t) => {
      const k = t.date;
      if (!map.has(k)) map.set(k, []);
      map.get(k)!.push(t);
    });
    return map;
  }, [trips]);

  const monthTrips = trips.filter((t) => {
    const d = new Date(t.date);
    return isSameMonth(d, cursor);
  });

  const totalIncome = monthTrips.reduce((s, t) => s + sumIncome(t.incomes), 0);
  const totalExpense = monthTrips.reduce((s, t) => s + sumExpense(t.expenses), 0);
  const profit = totalIncome - totalExpense;

  const selectedKey = format(selected, "yyyy-MM-dd");
  const selectedTrips = tripsByDate.get(selectedKey) ?? [];

  const weekDays = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <SummaryCard label="Trip Bulan Ini" value={monthTrips.length.toString()} icon={MapPin} tone="primary" />
        <SummaryCard label="Total Pemasukan" value={formatRupiah(totalIncome)} icon={TrendingUp} tone="success" />
        <SummaryCard label="Total Pengeluaran" value={formatRupiah(totalExpense)} icon={TrendingDown} tone="destructive" />
        <SummaryCard
          label="Profit / Sisa"
          value={formatRupiah(profit)}
          icon={Wallet}
          tone={profit >= 0 ? "success" : "destructive"}
        />
      </div>

      <div className="grid lg:grid-cols-[1fr_360px] gap-6">
        {/* Calendar */}
        <Card className="shadow-[var(--shadow-soft)]">
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">
                {format(cursor, "MMMM yyyy", { locale: idLocale })}
              </h2>
              <div className="flex items-center gap-1">
                <Button variant="outline" size="icon" onClick={() => setCursor(subMonths(cursor, 1))}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="sm" onClick={() => { setCursor(new Date()); setSelected(new Date()); }}>
                  Hari Ini
                </Button>
                <Button variant="outline" size="icon" onClick={() => setCursor(addMonths(cursor, 1))}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 mb-2">
              {weekDays.map((d) => (
                <div key={d} className="text-center text-xs font-semibold text-muted-foreground py-2">
                  {d}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {days.map((day) => {
                const key = format(day, "yyyy-MM-dd");
                const dayTrips = tripsByDate.get(key) ?? [];
                const inMonth = isSameMonth(day, cursor);
                const isSelected = isSameDay(day, selected);
                const isToday = isSameDay(day, new Date());
                return (
                  <button
                    key={key}
                    onClick={() => setSelected(day)}
                    className={cn(
                      "aspect-square min-h-[60px] rounded-lg border p-1.5 text-left transition-all flex flex-col",
                      inMonth ? "bg-card" : "bg-muted/30 text-muted-foreground",
                      isSelected ? "border-primary ring-2 ring-primary/30" : "border-border hover:border-primary/50",
                      isToday && !isSelected && "border-primary/60",
                    )}
                  >
                    <span className={cn("text-sm font-medium", isToday && "text-primary font-bold")}>
                      {format(day, "d")}
                    </span>
                    {dayTrips.length > 0 && (
                      <div className="mt-auto flex flex-wrap gap-0.5">
                        {dayTrips.slice(0, 4).map((t) => (
                          <span key={t.id} className={cn("h-1.5 w-1.5 rounded-full", dotColor[t.status])} />
                        ))}
                        {dayTrips.length > 4 && (
                          <span className="text-[10px] text-muted-foreground">+{dayTrips.length - 4}</span>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t text-xs text-muted-foreground">
              <Legend color="bg-status-booking" label="Booking" />
              <Legend color="bg-status-done" label="Selesai" />
              <Legend color="bg-status-cancel" label="Batal" />
            </div>
          </CardContent>
        </Card>

        {/* Selected day panel */}
        <Card className="shadow-[var(--shadow-soft)] h-fit">
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Tanggal Dipilih</p>
                <h3 className="font-bold text-lg">{format(selected, "EEEE, d MMM yyyy", { locale: idLocale })}</h3>
              </div>
            </div>

            <Button
              className="w-full mb-4"
              onClick={() => navigate(`/trip/baru?date=${selectedKey}`)}
            >
              <Plus className="h-4 w-4" /> Buat Trip Baru
            </Button>

            {selectedTrips.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">
                Belum ada trip pada tanggal ini.
              </p>
            ) : (
              <div className="space-y-2">
                {selectedTrips.map((t) => {
                  const profit = sumIncome(t.incomes) - sumExpense(t.expenses);
                  return (
                    <Link
                      key={t.id}
                      to={`/trip/${t.id}`}
                      className="block p-3 rounded-lg border hover:border-primary hover:bg-accent/50 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <p className="font-semibold text-sm leading-tight">{t.name}</p>
                        <StatusBadge status={t.status} />
                      </div>
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>{t.participants.reduce((s, p) => s + p.count, 0)} peserta</span>
                        <span className={cn("font-semibold", profit >= 0 ? "text-success" : "text-destructive")}>
                          {formatRupiah(profit)}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: "primary" | "success" | "destructive";
}) {
  const toneClass = {
    primary: "bg-primary/10 text-primary",
    success: "bg-success/10 text-success",
    destructive: "bg-destructive/10 text-destructive",
  }[tone];
  return (
    <Card className="shadow-[var(--shadow-soft)]">
      <CardContent className="p-4 flex items-center gap-3">
        <div className={cn("h-10 w-10 rounded-lg grid place-items-center", toneClass)}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="font-bold text-base md:text-lg truncate">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={cn("h-2 w-2 rounded-full", color)} />
      {label}
    </span>
  );
}
