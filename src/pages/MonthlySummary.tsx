import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { format, isSameMonth } from "date-fns";
import { id as idLocale } from "date-fns/locale";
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
    <div className="space-y-5 max-w-5xl mx-auto">
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 space-y-0">
          <div>
            <CardTitle>Ringkasan Bulanan</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              {format(monthDate, "MMMM yyyy", { locale: idLocale })}
            </p>
          </div>
          <div>
            <Label htmlFor="month" className="sr-only">Pilih Bulan</Label>
            <Input
              id="month"
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="w-auto"
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Stat label="Jumlah Trip" value={monthTrips.length.toString()} />
            <Stat label="Total Peserta" value={`${totalParticipants} orang`} />
            <Stat label="Pemasukan" value={formatRupiah(totalIncome)} tone="success" />
            <Stat label="Pengeluaran" value={formatRupiah(totalExpense)} tone="destructive" />
          </div>
          <div className="mt-4 p-4 rounded-lg bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20">
            <p className="text-sm text-muted-foreground">Profit / Sisa Bulan Ini</p>
            <p className={cn("text-3xl font-bold", profit >= 0 ? "text-success" : "text-destructive")}>
              {formatRupiah(profit)}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Daftar Trip</CardTitle>
        </CardHeader>
        <CardContent>
          {monthTrips.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              Tidak ada trip pada bulan ini.
            </p>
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
                              "text-right font-semibold",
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
        <Card>
          <CardHeader>
            <CardTitle>Pengeluaran per Kategori (Bulan Ini)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {catTotals.map((c) => {
              const pct = totalExpense > 0 ? (c.value / totalExpense) * 100 : 0;
              return (
                <div key={c.label}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>{c.label}</span>
                    <span className="font-medium">
                      {formatRupiah(c.value)}{" "}
                      <span className="text-muted-foreground">({pct.toFixed(0)}%)</span>
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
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

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "success" | "destructive";
}) {
  return (
    <div className="rounded-lg border p-3 bg-card">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p
        className={cn(
          "font-bold text-lg mt-1",
          tone === "success" && "text-success",
          tone === "destructive" && "text-destructive",
        )}
      >
        {value}
      </p>
    </div>
  );
}
