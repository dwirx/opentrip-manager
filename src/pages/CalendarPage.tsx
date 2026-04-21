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
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Wallet,
  TrendingUp,
  TrendingDown,
  MapPin,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { loadTrips } from "@/lib/storage";
import type { Trip, TripStatus } from "@/types/trip";
import { sumExpense, sumIncome } from "@/lib/calc";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { STATUS_LABEL } from "@/types/trip";

const statusBg: Record<TripStatus, string> = {
  booking: "bg-status-booking/15 text-status-booking border-status-booking/40",
  done: "bg-status-done/15 text-status-done border-status-done/40",
  cancel: "bg-status-cancel/15 text-status-cancel border-status-cancel/40",
};

const statusDot: Record<TripStatus, string> = {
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
      if (!map.has(t.date)) map.set(t.date, []);
      map.get(t.date)!.push(t);
    });
    return map;
  }, [trips]);

  const monthTrips = trips.filter((t) => isSameMonth(new Date(t.date), cursor));
  const totalIncome = monthTrips.reduce((s, t) => s + sumIncome(t.incomes), 0);
  const totalExpense = monthTrips.reduce((s, t) => s + sumExpense(t.expenses), 0);
  const profit = totalIncome - totalExpense;

  const selectedKey = format(selected, "yyyy-MM-dd");
  const selectedTrips = tripsByDate.get(selectedKey) ?? [];

  const weekDaysShort = ["S", "S", "R", "K", "J", "S", "M"];
  const weekDaysFull = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

  return (
    <div className="space-y-5">
      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <SummaryCard label="Trip Bulan Ini" value={monthTrips.length.toString()} icon={MapPin} tone="primary" />
        <SummaryCard label="Pemasukan" value={formatRupiah(totalIncome)} icon={TrendingUp} tone="success" />
        <SummaryCard label="Pengeluaran" value={formatRupiah(totalExpense)} icon={TrendingDown} tone="destructive" />
        <SummaryCard
          label="Profit / Sisa"
          value={formatRupiah(profit)}
          icon={Wallet}
          tone={profit >= 0 ? "success" : "destructive"}
        />
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_360px] gap-5">
        {/* Calendar */}
        <Card className="shadow-[var(--shadow-soft)] overflow-hidden">
          <CardContent className="p-3 sm:p-5">
            {/* Header */}
            <div className="flex items-center justify-between mb-4 gap-2">
              <h2 className="text-lg sm:text-xl font-bold capitalize truncate">
                {format(cursor, "MMMM yyyy", { locale: idLocale })}
              </h2>
              <div className="flex items-center gap-1 shrink-0">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setCursor(subMonths(cursor, 1))}
                  aria-label="Bulan sebelumnya"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 px-2 text-xs"
                  onClick={() => {
                    setCursor(new Date());
                    setSelected(new Date());
                  }}
                >
                  Hari Ini
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setCursor(addMonths(cursor, 1))}
                  aria-label="Bulan berikutnya"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Weekday header */}
            <div className="grid grid-cols-7 gap-1 sm:gap-1.5 mb-1.5">
              {weekDaysFull.map((d, i) => (
                <div
                  key={i}
                  className="text-center text-[10px] sm:text-xs font-semibold text-muted-foreground uppercase tracking-wide py-1"
                >
                  <span className="hidden sm:inline">{d}</span>
                  <span className="sm:hidden">{weekDaysShort[i]}</span>
                </div>
              ))}
            </div>

            {/* Day grid */}
            <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
              {days.map((day) => {
                const key = format(day, "yyyy-MM-dd");
                const dayTrips = tripsByDate.get(key) ?? [];
                const inMonth = isSameMonth(day, cursor);
                const isSelected = isSameDay(day, selected);
                const isToday = isSameDay(day, new Date());
                const primary = dayTrips[0];

                return (
                  <button
                    key={key}
                    onClick={() => setSelected(day)}
                    className={cn(
                      "group relative aspect-square sm:aspect-auto sm:min-h-[78px] rounded-lg border p-1 sm:p-1.5 text-left transition-all flex flex-col overflow-hidden",
                      inMonth ? "bg-card" : "bg-muted/40",
                      !inMonth && "text-muted-foreground/60",
                      isSelected
                        ? "border-primary ring-2 ring-primary/30 shadow-sm"
                        : "border-border hover:border-primary/60 hover:bg-accent/40",
                      isToday && !isSelected && "border-primary/70",
                    )}
                  >
                    <div className="flex items-center justify-between leading-none">
                      <span
                        className={cn(
                          "text-xs sm:text-sm font-semibold inline-flex items-center justify-center",
                          isToday &&
                            "h-5 w-5 sm:h-6 sm:w-6 rounded-full bg-primary text-primary-foreground",
                        )}
                      >
                        {format(day, "d")}
                      </span>
                      {dayTrips.length > 1 && (
                        <span className="text-[9px] sm:text-[10px] font-semibold text-muted-foreground bg-muted rounded px-1">
                          +{dayTrips.length - 1}
                        </span>
                      )}
                    </div>

                    {/* Mobile: dot only. Desktop: status pill */}
                    {primary && (
                      <>
                        {/* Mobile dots */}
                        <div className="sm:hidden mt-auto flex gap-0.5 justify-center pb-0.5">
                          {dayTrips.slice(0, 3).map((t) => (
                            <span
                              key={t.id}
                              className={cn("h-1.5 w-1.5 rounded-full", statusDot[t.status])}
                            />
                          ))}
                        </div>
                        {/* Desktop status chip */}
                        <div className="hidden sm:flex flex-col gap-1 mt-1.5">
                          <div
                            className={cn(
                              "text-[10px] font-semibold px-1.5 py-0.5 rounded border truncate leading-tight",
                              statusBg[primary.status],
                            )}
                            title={primary.name}
                          >
                            {STATUS_LABEL[primary.status]}
                          </div>
                          <div className="text-[10px] text-muted-foreground truncate leading-tight">
                            {primary.name}
                          </div>
                        </div>
                      </>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-3 mt-4 pt-3 border-t text-xs text-muted-foreground">
              <Legend color="bg-status-booking" label="Booking" />
              <Legend color="bg-status-done" label="Selesai" />
              <Legend color="bg-status-cancel" label="Batal" />
            </div>
          </CardContent>
        </Card>

        {/* Selected day panel */}
        <Card className="shadow-[var(--shadow-soft)] h-fit lg:sticky lg:top-24">
          <CardContent className="p-4 sm:p-5">
            <div className="mb-4">
              <p className="text-[11px] text-muted-foreground uppercase tracking-wide font-semibold">
                Tanggal Dipilih
              </p>
              <h3 className="font-bold text-base sm:text-lg leading-tight mt-0.5">
                {format(selected, "EEEE, d MMM yyyy", { locale: idLocale })}
              </h3>
            </div>

            <Button
              className="w-full mb-4"
              onClick={() => navigate(`/trip/baru?date=${selectedKey}`)}
            >
              <Plus className="h-4 w-4" /> Buat Trip Baru
            </Button>

            {selectedTrips.length === 0 ? (
              <div className="text-center py-6 px-2">
                <p className="text-sm text-muted-foreground">
                  Belum ada trip pada tanggal ini.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  {selectedTrips.length} Trip
                </p>
                {selectedTrips.map((t) => {
                  const tripProfit = sumIncome(t.incomes) - sumExpense(t.expenses);
                  const peserta = t.participants.reduce((s, p) => s + (p.count || 0), 0);
                  return (
                    <Link
                      key={t.id}
                      to={`/trip/${t.id}`}
                      className="block p-3 rounded-lg border hover:border-primary hover:bg-accent/40 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <p className="font-semibold text-sm leading-snug min-w-0 break-words">
                          {t.name || "(Tanpa nama)"}
                        </p>
                        <span
                          className={cn(
                            "shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full border whitespace-nowrap",
                            statusBg[t.status],
                          )}
                        >
                          {STATUS_LABEL[t.status]}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-xs text-muted-foreground">
                        <span>{peserta} peserta</span>
                        <span
                          className={cn(
                            "font-semibold",
                            tripProfit >= 0 ? "text-success" : "text-destructive",
                          )}
                        >
                          {formatRupiah(tripProfit)}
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
      <CardContent className="p-3 sm:p-4 flex items-center gap-3">
        <div className={cn("h-9 w-9 sm:h-10 sm:w-10 rounded-lg grid place-items-center shrink-0", toneClass)}>
          <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] sm:text-xs text-muted-foreground leading-tight">{label}</p>
          <p className="font-bold text-sm sm:text-base lg:text-lg truncate leading-tight mt-0.5">{value}</p>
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
