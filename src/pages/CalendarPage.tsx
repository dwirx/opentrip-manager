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
  Filter,
  Plus,
  Search,
  Users,
  TrendingUp,
  TrendingDown,
  MapPin,
  CreditCard,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { loadTrips } from "@/lib/storage";
import type { Trip, TripStatus } from "@/types/trip";
import { sumExpense, sumIncome } from "@/lib/calc";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { STATUS_LABEL } from "@/types/trip";
import { EmptyState, MetricTile, PageHeader } from "@/components/presentation";
import {
  buildCalendarAgenda,
  filterCalendarTrips,
  summarizeCalendarTrips,
  type CalendarStatusFilter,
} from "@/lib/calendar";
import { summarizeParticipantInvoices } from "@/lib/invoice";

const statusBg: Record<TripStatus, string> = {
  booking: "bg-status-booking/15 text-status-booking border-status-booking/40",
  done: "bg-status-done/15 text-status-done border-status-done/40",
  cancel: "bg-status-cancel/15 text-status-cancel border-status-cancel/40",
};

const statusStamp: Record<TripStatus, string> = {
  booking: "border-status-booking/70 bg-status-booking/10 text-status-booking",
  done: "border-status-done/70 bg-status-done/10 text-status-done",
  cancel: "border-status-cancel/70 bg-status-cancel/10 text-status-cancel",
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
  const [statusFilter, setStatusFilter] = useState<CalendarStatusFilter>("all");
  const [query, setQuery] = useState("");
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

  const monthTrips = useMemo(
    () => filterCalendarTrips(trips, { month: cursor, status: statusFilter, query }),
    [cursor, query, statusFilter, trips],
  );
  const totalIncome = monthTrips.reduce((s, t) => s + sumIncome(t.incomes), 0);
  const totalExpense = monthTrips.reduce((s, t) => s + sumExpense(t.expenses), 0);
  const profit = totalIncome - totalExpense;
  const calendarSummary = useMemo(() => summarizeCalendarTrips(trips, cursor), [cursor, trips]);
  const agenda = useMemo(
    () => buildCalendarAgenda(trips, { month: cursor, status: statusFilter, query }),
    [cursor, query, statusFilter, trips],
  );

  const selectedKey = format(selected, "yyyy-MM-dd");
  const selectedTrips = tripsByDate.get(selectedKey) ?? [];

  const weekDaysShort = ["S", "S", "R", "K", "J", "S", "M"];
  const weekDaysFull = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Kalender operasional"
        title="Jadwal dan arus dana trip"
        description="Filter agenda bulanan, lihat status trip, peserta, pemasukan, pengeluaran, dan sisa dana dari satu layar kerja."
        actions={
          <Button onClick={() => navigate(`/trip/baru?date=${selectedKey}`)}>
            <Plus className="h-4 w-4" /> Trip Baru
          </Button>
        }
      />

      <Card className="rounded-xl shadow-[var(--shadow-soft)]">
        <CardContent className="grid gap-4 p-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari nama trip, peserta, atau kontak..."
              className="pl-9"
            />
          </div>
          <div className="flex max-w-full gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {[
              { value: "all" as const, label: "Semua", count: calendarSummary.total },
              { value: "booking" as const, label: "Booking", count: calendarSummary.booking },
              { value: "done" as const, label: "Selesai", count: calendarSummary.done },
              { value: "cancel" as const, label: "Batal", count: calendarSummary.cancel },
            ].map((item) => (
              <Button
                key={item.value}
                variant={statusFilter === item.value ? "default" : "outline"}
                size="sm"
                onClick={() => setStatusFilter(item.value)}
                className="shrink-0"
              >
                <Filter className="h-4 w-4" />
                {item.label}
                <span className="rounded-full bg-background/20 px-1.5 text-xs tabular-nums">
                  {item.count}
                </span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile label="Trip Bulan Ini" value={monthTrips.length.toString()} icon={MapPin} tone="primary" />
        <MetricTile label="Peserta Bulan Ini" value={`${calendarSummary.participants} orang`} icon={Users} tone="primary" />
        <MetricTile label="Pemasukan" value={formatRupiah(totalIncome)} icon={TrendingUp} tone="success" />
        <MetricTile label="Pengeluaran" value={formatRupiah(totalExpense)} icon={TrendingDown} tone="destructive" />
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_390px]">
        {/* Calendar */}
        <Card className="overflow-hidden rounded-xl shadow-[var(--shadow-soft)]">
          <CardContent className="p-3 sm:p-5">
            {/* Header */}
            <div className="mb-4 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="truncate text-lg font-semibold capitalize tracking-tight sm:text-xl">
                {format(cursor, "MMMM yyyy", { locale: idLocale })}
              </h2>
              <div className="grid w-full grid-cols-[32px_minmax(0,1fr)_32px] items-center gap-1 sm:w-auto sm:grid-cols-[32px_auto_32px]">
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
            <div className="mb-1.5 grid grid-cols-7 gap-1 sm:gap-1.5">
              {weekDaysFull.map((d, i) => (
                <div
                  key={i}
                  className="py-1 text-center text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground sm:text-xs"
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
                      "group relative flex aspect-square flex-col overflow-hidden rounded-lg border p-1 text-left transition-all duration-200 ease-out active:translate-y-px sm:aspect-auto sm:min-h-[82px] sm:p-1.5",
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
                          "inline-flex items-center justify-center text-xs font-semibold tabular-nums sm:text-sm",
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
                        <div className="hidden sm:flex flex-col gap-1 mt-auto pt-1">
                          <StatusStamp status={primary.status} />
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
            <div className="mt-4 flex flex-wrap gap-3 border-t pt-3 text-xs text-muted-foreground">
              <Legend color="bg-status-booking" label="Booking" />
              <Legend color="bg-status-done" label="Selesai" />
              <Legend color="bg-status-cancel" label="Batal" />
            </div>
          </CardContent>
        </Card>

        {/* Agenda panel */}
        <Card className="h-fit rounded-xl shadow-[var(--shadow-soft)] lg:sticky lg:top-24">
          <CardContent className="space-y-5 p-4 sm:p-5">
            <div className="mb-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
                Agenda Bulanan
              </p>
              <h3 className="mt-1 text-base font-semibold leading-tight tracking-tight sm:text-lg">
                {format(cursor, "MMMM yyyy", { locale: idLocale })}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {agenda.length} trip sesuai filter
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-lg border bg-muted/30 p-3">
                <p className="text-xs text-muted-foreground">Profit/Sisa filter</p>
                <p className={cn("mt-1 font-semibold tabular-nums", profit >= 0 ? "text-success" : "text-destructive")}>
                  {formatRupiah(profit)}
                </p>
              </div>
              <div className="rounded-lg border bg-muted/30 p-3">
                <p className="text-xs text-muted-foreground">Dipilih</p>
                <p className="mt-1 font-semibold tabular-nums">
                  {format(selected, "d MMM", { locale: idLocale })}
                </p>
              </div>
            </div>

            <Button className="w-full" onClick={() => navigate(`/trip/baru?date=${selectedKey}`)}>
              <Plus className="h-4 w-4" /> Buat Trip di Tanggal Dipilih
            </Button>

            {selectedTrips.length === 0 ? (
              <EmptyState
                title="Belum ada trip"
                description="Buat trip dari tanggal ini agar jadwal dan kasnya langsung tercatat."
                className="py-7"
              />
            ) : (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  {selectedTrips.length} Trip di tanggal dipilih
                </p>
                {selectedTrips.map((t) => {
                  const tripProfit = sumIncome(t.incomes) - sumExpense(t.expenses);
                  const peserta = t.participants.reduce((s, p) => s + (p.count || 0), 0);
                  const paymentSummary = summarizeParticipantInvoices(t);
                  return (
                    <Link
                      key={t.id}
                      to={`/trip/${t.id}`}
                      className="block rounded-lg border bg-card/80 p-3 transition-all duration-200 ease-out hover:border-primary hover:bg-accent/40 active:translate-y-px"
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
                            "font-semibold tabular-nums",
                            tripProfit >= 0 ? "text-success" : "text-destructive",
                          )}
                        >
                          {formatRupiah(tripProfit)}
                        </span>
                      </div>
                      {paymentSummary.totalBilled > 0 && (
                        <div className="mt-2 flex items-center justify-between gap-3 rounded-md border bg-muted/30 px-2.5 py-2 text-xs">
                          <span className="inline-flex items-center gap-1 text-muted-foreground">
                            <CreditCard className="h-3.5 w-3.5" />
                            Sisa tagihan
                          </span>
                          <span
                            className={cn(
                              "shrink-0 font-semibold tabular-nums",
                              paymentSummary.totalDue > 0 ? "text-destructive" : "text-success",
                            )}
                          >
                            {paymentSummary.totalDue > 0 ? formatRupiah(paymentSummary.totalDue) : "Lunas"}
                          </span>
                        </div>
                      )}
                    </Link>
                  );
                })}
              </div>
            )}

            <div className="space-y-2 border-t pt-4">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Agenda bulan ini
              </p>
              {agenda.length === 0 ? (
                <EmptyState
                  title="Agenda tidak ditemukan"
                  description="Ubah filter atau kata pencarian untuk melihat trip lain."
                  className="py-6"
                />
              ) : (
                agenda.map((item) => (
                  <Link
                    key={item.trip.id}
                    to={`/trip/${item.trip.id}`}
                    onClick={() => setSelected(new Date(item.trip.date))}
                    className="block rounded-lg border bg-card/80 p-3 transition-all duration-200 ease-out hover:border-primary hover:bg-accent/40 active:translate-y-px"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
                          {format(new Date(item.trip.date), "d MMM", { locale: idLocale })}
                        </p>
                        <p className="mt-1 truncate text-sm font-semibold">{item.trip.name || "(Tanpa nama)"}</p>
                      </div>
                      <StatusStamp status={item.trip.status} className="shrink-0" />
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" />
                        {item.participantCount} peserta
                      </span>
                      <span className={cn("text-right font-semibold tabular-nums", item.balance >= 0 ? "text-success" : "text-destructive")}>
                        {formatRupiah(item.balance)}
                      </span>
                    </div>
                    {item.billed > 0 && (
                      <div className="mt-2 grid grid-cols-2 gap-2 rounded-md border bg-muted/30 px-2.5 py-2 text-[11px]">
                        <span className="inline-flex items-center gap-1 text-muted-foreground">
                          <CreditCard className="h-3.5 w-3.5" />
                          Dibayar
                        </span>
                        <span className="text-right font-semibold text-success tabular-nums">
                          {formatRupiah(item.paymentPaid)}
                        </span>
                        <span className="text-muted-foreground">Sisa tagihan</span>
                        <span
                          className={cn(
                            "text-right font-semibold tabular-nums",
                            item.paymentDue > 0 ? "text-destructive" : "text-success",
                          )}
                        >
                          {item.paymentDue > 0 ? formatRupiah(item.paymentDue) : "Lunas"}
                        </span>
                      </div>
                    )}
                  </Link>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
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

function StatusStamp({ status, className }: { status: TripStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex w-fit -rotate-2 items-center rounded-[4px] border-2 px-1.5 py-0.5 text-[9px] font-extrabold uppercase leading-none tracking-[0.12em] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.45)]",
        statusStamp[status],
        className,
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}
