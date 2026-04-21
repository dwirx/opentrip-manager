import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { format, isSameMonth } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { CalendarDays, TrendingDown, TrendingUp, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { loadTrips } from "@/lib/storage";
import type { Trip } from "@/types/trip";
import { expensesByCategory, sumExpense, sumIncome } from "@/lib/calc";
import { formatRupiah } from "@/lib/format";
import { EXPENSE_CATEGORIES } from "@/types/trip";
import { StatusBadge } from "@/components/StatusBadge";
import { cn } from "@/lib/utils";
import { EmptyState, MetricTile, PageHeader } from "@/components/presentation";

export default function MonthlySummary() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [month, setMonth] = useState(format(new Date(), "yyyy-MM"));

  useEffect(() => setTrips(loadTrips()), []);

  const monthDate = useMemo(() => new Date(month + "-01"), [month]);

  const monthTrips = trips.filter((t) => isSameMonth(new Date(t.date), monthDate));
  const totalIncome = monthTrips.reduce((s, t) => s + sumIncome(t.incomes), 0);
  const totalExpense = monthTrips.reduce((s, t) => s + sumExpense(t.expenses), 0);
  const profit = totalIncome - totalExpense;
  const totalParticipants = monthTrips.reduce(
    (s, t) => s + t.participants.reduce((a, p) => a + (p.count || 0), 0),
    0,
  );

  const catTotals = useMemo(() => {
    const all = monthTrips.flatMap((t) => t.expenses);
    const map = expensesByCategory(all);
    return EXPENSE_CATEGORIES.map((c) => ({
      label: c.label,
      value: map.get(c.value) || 0,
    })).filter((x) => x.value > 0);
  }, [monthTrips]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        eyebrow="Ringkasan bulanan"
        title={format(monthDate, "MMMM yyyy", { locale: idLocale })}
        description="Bandingkan volume trip, peserta, pemasukan, pengeluaran, dan sisa dana untuk bulan terpilih."
        actions={
          <div className="space-y-2">
            <Label htmlFor="month" className="sr-only">Pilih Bulan</Label>
            <Input
              id="month"
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="w-full sm:w-[190px]"
            />
          </div>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile label="Jumlah Trip" value={monthTrips.length.toString()} icon={CalendarDays} tone="primary" />
        <MetricTile label="Total Peserta" value={`${totalParticipants} orang`} icon={Users} tone="primary" />
        <MetricTile label="Pemasukan" value={formatRupiah(totalIncome)} icon={TrendingUp} tone="success" />
        <MetricTile label="Pengeluaran" value={formatRupiah(totalExpense)} icon={TrendingDown} tone="destructive" />
      </div>

      <Card className="rounded-xl border-primary/20 bg-primary/5 shadow-[var(--shadow-soft)]">
        <CardContent className="p-5">
          <p className="text-sm font-medium text-muted-foreground">Profit / Sisa Bulan Ini</p>
          <p className={cn("mt-2 text-3xl font-semibold tracking-tight tabular-nums", profit >= 0 ? "text-success" : "text-destructive")}>
            {formatRupiah(profit)}
          </p>
        </CardContent>
      </Card>

      <Card className="rounded-xl shadow-[var(--shadow-soft)]">
        <CardHeader>
          <CardTitle className="text-xl">Daftar Trip</CardTitle>
        </CardHeader>
        <CardContent>
          {monthTrips.length === 0 ? (
            <EmptyState
              title="Tidak ada trip pada bulan ini"
              description="Pilih bulan lain atau buat trip baru dari kalender."
            />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tanggal</TableHead>
                    <TableHead>Nama Trip</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Peserta</TableHead>
                    <TableHead className="text-right">Profit</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {monthTrips
                    .sort((a, b) => a.date.localeCompare(b.date))
                    .map((t) => {
                      const p = sumIncome(t.incomes) - sumExpense(t.expenses);
                      const peserta = t.participants.reduce((s, x) => s + (x.count || 0), 0);
                      return (
                        <TableRow key={t.id}>
                          <TableCell className="whitespace-nowrap">
                            {format(new Date(t.date), "d MMM", { locale: idLocale })}
                          </TableCell>
                          <TableCell>
                            <Link to={`/trip/${t.id}`} className="font-medium hover:text-primary hover:underline">
                              {t.name || "(Tanpa nama)"}
                            </Link>
                          </TableCell>
                          <TableCell>
                            <StatusBadge status={t.status} />
                          </TableCell>
                          <TableCell className="text-right">{peserta}</TableCell>
                          <TableCell
                            className={cn(
                              "text-right font-semibold tabular-nums",
                              p >= 0 ? "text-success" : "text-destructive",
                            )}
                          >
                            {formatRupiah(p)}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {catTotals.length > 0 && (
        <Card className="rounded-xl shadow-[var(--shadow-soft)]">
          <CardHeader>
            <CardTitle className="text-xl">Pengeluaran per Kategori</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {catTotals.map((c) => {
              const pct = totalExpense > 0 ? (c.value / totalExpense) * 100 : 0;
              return (
                <div key={c.label}>
                  <div className="mb-1 flex justify-between gap-4 text-sm">
                    <span>{c.label}</span>
                    <span className="font-medium tabular-nums">
                      {formatRupiah(c.value)}{" "}
                      <span className="text-muted-foreground">({pct.toFixed(0)}%)</span>
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
