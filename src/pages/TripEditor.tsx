import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Plus, Trash2, Save, FileDown, Trash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { deleteTrip, getTrip, upsertTrip } from "@/lib/storage";
import {
  EXPENSE_CATEGORIES,
  STATUS_LABEL,
  type ExpenseCategory,
  type Trip,
  type TripStatus,
} from "@/types/trip";
import { formatRupiah, uid } from "@/lib/format";
import {
  expenseLineTotal,
  expensesByCategory,
  sumExpense,
  sumIncome,
} from "@/lib/calc";
import { exportTripPdf } from "@/lib/exportPdf";
import { cn } from "@/lib/utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const blankTrip = (date: string): Trip => ({
  id: uid(),
  name: "",
  date,
  status: "booking",
  participants: [],
  incomes: [],
  expenses: [],
  plannedExpense: null,
  notes: "",
  createdAt: new Date().toISOString(),
});

export default function TripEditor() {
  const { id } = useParams<{ id: string }>();
  const [search] = useSearchParams();
  const navigate = useNavigate();
  const isNew = !id || id === "baru";

  const [trip, setTrip] = useState<Trip>(() => {
    if (!isNew) {
      const existing = getTrip(id!);
      if (existing) return existing;
    }
    const dateParam = search.get("date") ?? new Date().toISOString().slice(0, 10);
    return blankTrip(dateParam);
  });

  useEffect(() => {
    if (!isNew) {
      const e = getTrip(id!);
      if (!e) {
        toast.error("Trip tidak ditemukan");
        navigate("/");
      }
    }
  }, [id, isNew, navigate]);

  const totalIncome = sumIncome(trip.incomes);
  const totalExpense = sumExpense(trip.expenses);
  const balance = totalIncome - totalExpense;
  const afterPlan = balance - (trip.plannedExpense?.amount || 0);

  const catBreakdown = useMemo(() => {
    const map = expensesByCategory(trip.expenses);
    const arr = EXPENSE_CATEGORIES.map((c) => ({
      label: c.label,
      value: map.get(c.value) || 0,
    })).filter((x) => x.value > 0);
    return arr;
  }, [trip.expenses]);

  const update = <K extends keyof Trip>(k: K, v: Trip[K]) =>
    setTrip((t) => ({ ...t, [k]: v }));

  const handleSave = () => {
    if (!trip.name.trim()) {
      toast.error("Nama trip wajib diisi");
      return;
    }
    upsertTrip(trip);
    toast.success("Trip tersimpan");
    if (isNew) navigate(`/trip/${trip.id}`, { replace: true });
  };

  const handleDelete = () => {
    deleteTrip(trip.id);
    toast.success("Trip dihapus");
    navigate("/");
  };

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" /> Kembali
        </Button>
        <div className="flex gap-2">
          {!isNew && (
            <>
              <Button variant="outline" onClick={() => exportTripPdf(trip)}>
                <FileDown className="h-4 w-4" /> Export PDF
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" className="text-destructive hover:text-destructive">
                    <Trash className="h-4 w-4" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Hapus trip ini?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Tindakan ini tidak bisa dibatalkan. Semua data pencatatan trip akan hilang.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Batal</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} className="bg-destructive">
                      Hapus
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          )}
          <Button onClick={handleSave}>
            <Save className="h-4 w-4" /> Simpan
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Detail Trip</CardTitle>
        </CardHeader>
        <CardContent className="grid md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <Label htmlFor="name">Nama Trip</Label>
            <Input
              id="name"
              value={trip.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="cth: Open Trip Bukit Premium"
            />
          </div>
          <div>
            <Label htmlFor="date">Tanggal</Label>
            <Input
              id="date"
              type="date"
              value={trip.date}
              onChange={(e) => update("date", e.target.value)}
            />
          </div>
          <div>
            <Label>Status</Label>
            <Select value={trip.status} onValueChange={(v) => update("status", v as TripStatus)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(["booking", "done", "cancel"] as TripStatus[]).map((s) => (
                  <SelectItem key={s} value={s}>
                    {STATUS_LABEL[s]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="finance">
        <TabsList className="grid grid-cols-3 w-full md:w-auto">
          <TabsTrigger value="finance">Keuangan</TabsTrigger>
          <TabsTrigger value="participants">Peserta</TabsTrigger>
          <TabsTrigger value="summary">Ringkasan</TabsTrigger>
        </TabsList>

        <TabsContent value="finance" className="space-y-5">
          {/* Pemasukan */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>Pemasukan / Modal</CardTitle>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  update("incomes", [
                    ...trip.incomes,
                    { id: uid(), description: "", amount: 0 },
                  ])
                }
              >
                <Plus className="h-4 w-4" /> Tambah
              </Button>
            </CardHeader>
            <CardContent className="space-y-2">
              {trip.incomes.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Belum ada pemasukan. Klik "Tambah" untuk modal awal, DP, dll.
                </p>
              )}
              {trip.incomes.map((inc) => (
                <div key={inc.id} className="grid grid-cols-12 gap-2 items-center">
                  <Input
                    className="col-span-7"
                    placeholder="Keterangan (cth: Modal Awal, DP Masuk)"
                    value={inc.description}
                    onChange={(e) =>
                      update(
                        "incomes",
                        trip.incomes.map((i) =>
                          i.id === inc.id ? { ...i, description: e.target.value } : i,
                        ),
                      )
                    }
                  />
                  <Input
                    className="col-span-4"
                    type="number"
                    inputMode="numeric"
                    placeholder="0"
                    value={inc.amount || ""}
                    onChange={(e) =>
                      update(
                        "incomes",
                        trip.incomes.map((i) =>
                          i.id === inc.id ? { ...i, amount: Number(e.target.value) || 0 } : i,
                        ),
                      )
                    }
                  />
                  <Button
                    size="icon"
                    variant="ghost"
                    className="col-span-1 text-destructive"
                    onClick={() =>
                      update(
                        "incomes",
                        trip.incomes.filter((i) => i.id !== inc.id),
                      )
                    }
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <div className="flex justify-between pt-3 border-t font-bold">
                <span>Total Dana Tersedia</span>
                <span className="text-success">{formatRupiah(totalIncome)}</span>
              </div>
            </CardContent>
          </Card>

          {/* Pengeluaran */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>Pengeluaran</CardTitle>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  update("expenses", [
                    ...trip.expenses,
                    { id: uid(), name: "", category: "konsumsi", qty: 1, unitPrice: 0 },
                  ])
                }
              >
                <Plus className="h-4 w-4" /> Tambah
              </Button>
            </CardHeader>
            <CardContent className="space-y-2">
              {trip.expenses.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Belum ada pengeluaran.
                </p>
              )}
              {trip.expenses.map((e, idx) => (
                <div key={e.id} className="rounded-lg border p-3 space-y-2 bg-muted/20">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-muted-foreground">#{idx + 1}</span>
                    <span className="text-sm font-bold">{formatRupiah(expenseLineTotal(e))}</span>
                  </div>
                  <div className="grid grid-cols-12 gap-2">
                    <Input
                      className="col-span-12 md:col-span-6"
                      placeholder="Nama item (cth: Air Mineral)"
                      value={e.name}
                      onChange={(ev) =>
                        update(
                          "expenses",
                          trip.expenses.map((x) =>
                            x.id === e.id ? { ...x, name: ev.target.value } : x,
                          ),
                        )
                      }
                    />
                    <div className="col-span-12 md:col-span-6">
                      <Select
                        value={e.category}
                        onValueChange={(v) =>
                          update(
                            "expenses",
                            trip.expenses.map((x) =>
                              x.id === e.id ? { ...x, category: v as ExpenseCategory } : x,
                            ),
                          )
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {EXPENSE_CATEGORIES.map((c) => (
                            <SelectItem key={c.value} value={c.value}>
                              {c.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-5 md:col-span-3">
                      <Label className="text-xs">Qty</Label>
                      <Input
                        type="number"
                        inputMode="numeric"
                        value={e.qty || ""}
                        onChange={(ev) =>
                          update(
                            "expenses",
                            trip.expenses.map((x) =>
                              x.id === e.id ? { ...x, qty: Number(ev.target.value) || 0 } : x,
                            ),
                          )
                        }
                      />
                    </div>
                    <div className="col-span-6 md:col-span-8">
                      <Label className="text-xs">Harga Satuan</Label>
                      <Input
                        type="number"
                        inputMode="numeric"
                        value={e.unitPrice || ""}
                        onChange={(ev) =>
                          update(
                            "expenses",
                            trip.expenses.map((x) =>
                              x.id === e.id ? { ...x, unitPrice: Number(ev.target.value) || 0 } : x,
                            ),
                          )
                        }
                      />
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="col-span-1 text-destructive self-end"
                      onClick={() =>
                        update(
                          "expenses",
                          trip.expenses.filter((x) => x.id !== e.id),
                        )
                      }
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
              <div className="flex justify-between pt-3 border-t font-bold">
                <span>Total Pengeluaran</span>
                <span className="text-destructive">{formatRupiah(totalExpense)}</span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="participants">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>Daftar Peserta</CardTitle>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  update("participants", [
                    ...trip.participants,
                    { id: uid(), name: "", count: 1 },
                  ])
                }
              >
                <Plus className="h-4 w-4" /> Tambah
              </Button>
            </CardHeader>
            <CardContent className="space-y-2">
              {trip.participants.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Belum ada peserta tercatat.
                </p>
              )}
              {trip.participants.map((p) => (
                <div key={p.id} className="grid grid-cols-12 gap-2 items-center">
                  <Input
                    className="col-span-8"
                    placeholder="Nama peserta / grup"
                    value={p.name}
                    onChange={(e) =>
                      update(
                        "participants",
                        trip.participants.map((x) =>
                          x.id === p.id ? { ...x, name: e.target.value } : x,
                        ),
                      )
                    }
                  />
                  <Input
                    className="col-span-3"
                    type="number"
                    inputMode="numeric"
                    placeholder="Jumlah"
                    value={p.count || ""}
                    onChange={(e) =>
                      update(
                        "participants",
                        trip.participants.map((x) =>
                          x.id === p.id ? { ...x, count: Number(e.target.value) || 0 } : x,
                        ),
                      )
                    }
                  />
                  <Button
                    size="icon"
                    variant="ghost"
                    className="col-span-1 text-destructive"
                    onClick={() =>
                      update(
                        "participants",
                        trip.participants.filter((x) => x.id !== p.id),
                      )
                    }
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              {trip.participants.length > 0 && (
                <div className="flex justify-between pt-3 border-t font-bold">
                  <span>Total Peserta</span>
                  <span>{trip.participants.reduce((s, p) => s + (p.count || 0), 0)} orang</span>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="summary" className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Ringkasan Keuangan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Row label="Total Pemasukan" value={formatRupiah(totalIncome)} />
              <Row label="Total Pengeluaran" value={`- ${formatRupiah(totalExpense)}`} tone="destructive" />
              <div className="border-t pt-2">
                <Row
                  label="Sisa Saldo"
                  value={formatRupiah(balance)}
                  tone={balance >= 0 ? "success" : "destructive"}
                  bold
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Rencana Pengeluaran (Opsional)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-12 gap-2">
                <Input
                  className="col-span-7"
                  placeholder="cth: DP Sewa Mobil"
                  value={trip.plannedExpense?.description ?? ""}
                  onChange={(e) =>
                    update("plannedExpense", {
                      description: e.target.value,
                      amount: trip.plannedExpense?.amount ?? 0,
                    })
                  }
                />
                <Input
                  className="col-span-5"
                  type="number"
                  inputMode="numeric"
                  placeholder="Jumlah"
                  value={trip.plannedExpense?.amount || ""}
                  onChange={(e) =>
                    update("plannedExpense", {
                      description: trip.plannedExpense?.description ?? "",
                      amount: Number(e.target.value) || 0,
                    })
                  }
                />
              </div>
              {trip.plannedExpense && trip.plannedExpense.amount > 0 && (
                <Row
                  label="Estimasi Sisa Setelah Rencana"
                  value={formatRupiah(afterPlan)}
                  tone={afterPlan >= 0 ? "success" : "destructive"}
                  bold
                />
              )}
            </CardContent>
          </Card>

          {catBreakdown.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Breakdown per Kategori</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {catBreakdown.map((c) => {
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
                        <div
                          className="h-full bg-primary"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Catatan Tambahan</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                rows={4}
                placeholder="Catatan, keterangan tambahan..."
                value={trip.notes ?? ""}
                onChange={(e) => update("notes", e.target.value)}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Row({
  label,
  value,
  tone,
  bold,
}: {
  label: string;
  value: string;
  tone?: "success" | "destructive";
  bold?: boolean;
}) {
  return (
    <div className={cn("flex justify-between items-center py-1", bold && "font-bold text-base")}>
      <span>{label}</span>
      <span
        className={cn(
          tone === "success" && "text-success",
          tone === "destructive" && "text-destructive",
        )}
      >
        {value}
      </span>
    </div>
  );
}
