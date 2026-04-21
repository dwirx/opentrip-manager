import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Plus, Trash2, Save, FileDown, Trash, ReceiptText, Users, CreditCard, Wallet, Copy, RefreshCw } from "lucide-react";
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
import { exportAllParticipantInvoicesPdf, exportParticipantInvoicePdf, exportTripPdf } from "@/lib/exportPdf";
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
import { EmptyState, MetricTile, PageHeader } from "@/components/presentation";
import { buildParticipantInvoice, summarizeParticipantInvoices } from "@/lib/invoice";
import { CurrencyInput } from "@/components/CurrencyInput";
import { duplicateTripAsTemplate, syncParticipantPaymentIncome } from "@/lib/tripWorkflow";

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
  const totalParticipants = trip.participants.reduce((s, p) => s + (Number(p.count) || 0), 0);
  const suggestedPricePerPerson =
    totalParticipants > 0
      ? Math.ceil(((totalExpense + (trip.plannedExpense?.amount || 0)) / totalParticipants) / 1000) * 1000
      : 0;

  const catBreakdown = useMemo(() => {
    const map = expensesByCategory(trip.expenses);
    const arr = EXPENSE_CATEGORIES.map((c) => ({
      label: c.label,
      value: map.get(c.value) || 0,
    })).filter((x) => x.value > 0);
    return arr;
  }, [trip.expenses]);

  const invoiceSummary = useMemo(() => summarizeParticipantInvoices(trip), [trip]);
  const participantInvoices = useMemo(
    () => trip.participants.map((participant) => buildParticipantInvoice(trip, participant)),
    [trip],
  );
  const exportableInvoiceCount = participantInvoices.filter((invoice) => invoice.subtotal > 0).length;

  const update = <K extends keyof Trip>(k: K, v: Trip[K]) =>
    setTrip((t) => ({ ...t, [k]: v }));

  const updateParticipant = (participantId: string, patch: Partial<Trip["participants"][number]>) =>
    update(
      "participants",
      trip.participants.map((participant) =>
        participant.id === participantId ? { ...participant, ...patch } : participant,
      ),
    );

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

  const applySuggestedPrice = () => {
    if (suggestedPricePerPerson <= 0) {
      toast.error("Isi pengeluaran atau peserta dulu untuk membuat estimasi");
      return;
    }
    update(
      "participants",
      trip.participants.map((participant) => ({
        ...participant,
        pricePerPerson: participant.pricePerPerson || suggestedPricePerPerson,
      })),
    );
    toast.success("Estimasi harga/peserta diterapkan");
  };

  const handleExportInvoice = (participantId: string) => {
    exportParticipantInvoicePdf(trip, participantId);
    toast.success("Invoice peserta dibuat");
  };

  const handleExportAllInvoices = () => {
    const exported = exportAllParticipantInvoicesPdf(trip);
    if (exported === 0) {
      toast.error("Isi nama peserta dan harga paket dulu");
      return;
    }
    toast.success(`${exported} invoice peserta dibuat`);
  };

  const handleDuplicateTemplate = () => {
    const duplicated = duplicateTripAsTemplate(trip, new Date().toISOString().slice(0, 10));
    upsertTrip(duplicated);
    toast.success("Template trip baru dibuat");
    navigate(`/trip/${duplicated.id}`);
  };

  const handleSyncParticipantPayments = () => {
    setTrip((current) => syncParticipantPaymentIncome(current));
    toast.success("Pembayaran peserta disinkronkan ke pemasukan");
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        eyebrow={isNew ? "Trip baru" : "Editor trip"}
        title={trip.name.trim() || "Susun keuangan trip"}
        description="Kelola data trip dari peserta sampai invoice, pembayaran, pengeluaran, dan rencana biaya tanpa pindah layar."
        actions={
          <>
            <Button variant="ghost" onClick={() => navigate(-1)}>
              <ArrowLeft className="h-4 w-4" /> Kembali
            </Button>
          {!isNew && (
            <>
              <Button variant="outline" onClick={handleDuplicateTemplate}>
                <Copy className="h-4 w-4" /> Duplikat
              </Button>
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
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile label="Peserta" value={`${totalParticipants} orang`} icon={Users} tone="primary" />
        <MetricTile label="Dana Masuk" value={formatRupiah(totalIncome)} icon={CreditCard} tone="success" />
        <MetricTile label="Pengeluaran" value={formatRupiah(totalExpense)} icon={ReceiptText} tone="destructive" />
        <MetricTile
          label="Sisa Saldo"
          value={formatRupiah(balance)}
          icon={Wallet}
          tone={balance >= 0 ? "success" : "destructive"}
        />
      </div>

      <Card className="rounded-xl shadow-[var(--shadow-soft)]">
        <CardHeader>
          <CardTitle className="text-xl">Detail Trip</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="name">Nama Trip</Label>
            <Input
              id="name"
              value={trip.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="cth: Open Trip Bukit Premium"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="date">Tanggal</Label>
            <Input
              id="date"
              type="date"
              value={trip.date}
              onChange={(e) => update("date", e.target.value)}
            />
          </div>
          <div className="space-y-2">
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
        <TabsList className="grid h-auto w-full grid-cols-3 rounded-xl bg-muted/70 p-1 md:w-auto">
          <TabsTrigger value="finance">Keuangan</TabsTrigger>
          <TabsTrigger value="participants">Peserta</TabsTrigger>
          <TabsTrigger value="summary">Ringkasan</TabsTrigger>
        </TabsList>

        <TabsContent value="finance" className="space-y-5">
          {/* Pemasukan */}
          <Card className="rounded-xl shadow-[var(--shadow-soft)]">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-xl">Pemasukan / Modal</CardTitle>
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
            <CardContent className="space-y-3">
              {trip.incomes.length === 0 && (
                <EmptyState
                  title="Belum ada pemasukan"
                  description="Tambahkan modal awal, DP masuk, atau sumber dana lain."
                  className="py-6"
                />
              )}
              {trip.incomes.map((inc) => (
                <div
                  key={inc.id}
                  className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_180px_40px] sm:items-center"
                >
                  <Input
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
                  <CurrencyInput
                    placeholder="0"
                    value={inc.amount}
                    onValueChange={(value) =>
                      update(
                        "incomes",
                        trip.incomes.map((i) =>
                          i.id === inc.id ? { ...i, amount: value } : i,
                        ),
                      )
                    }
                  />
                  <Button
                    size="icon"
                    variant="ghost"
                    className="text-destructive sm:h-10 sm:w-10"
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
              <div className="flex justify-between border-t pt-3 font-semibold">
                <span>Total Dana Tersedia</span>
                <span className="text-success tabular-nums">{formatRupiah(totalIncome)}</span>
              </div>
            </CardContent>
          </Card>

          {/* Pengeluaran */}
          <Card className="rounded-xl shadow-[var(--shadow-soft)]">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-xl">Pengeluaran</CardTitle>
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
            <CardContent className="space-y-3">
              {trip.expenses.length === 0 && (
                <EmptyState
                  title="Belum ada pengeluaran"
                  description="Catat konsumsi, transport, tiket, atau biaya operasional lain."
                  className="py-6"
                />
              )}
              {trip.expenses.map((e, idx) => (
                <div key={e.id} className="space-y-3 rounded-xl border bg-muted/20 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-muted-foreground">#{idx + 1}</span>
                    <span className="text-sm font-semibold tabular-nums">{formatRupiah(expenseLineTotal(e))}</span>
                  </div>
                  <div className="grid gap-2 md:grid-cols-12">
                    <Input
                      className="md:col-span-6"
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
                    <div className="md:col-span-6">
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
                    <div className="space-y-2 md:col-span-3">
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
                    <div className="space-y-2 md:col-span-8">
                      <Label className="text-xs">Harga Satuan</Label>
                      <CurrencyInput
                        value={e.unitPrice}
                        onValueChange={(value) =>
                          update(
                            "expenses",
                            trip.expenses.map((x) =>
                              x.id === e.id ? { ...x, unitPrice: value } : x,
                            ),
                          )
                        }
                      />
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-destructive md:col-span-1 md:self-end"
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
              <div className="flex justify-between border-t pt-3 font-semibold">
                <span>Total Pengeluaran</span>
                <span className="text-destructive tabular-nums">{formatRupiah(totalExpense)}</span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="participants" className="space-y-5">
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
            <Card className="rounded-xl shadow-[var(--shadow-soft)]">
              <CardHeader className="flex flex-col gap-3 space-y-0 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle className="text-xl">Peserta & Invoice</CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Kelola rombongan, harga paket, pembayaran, dan invoice per peserta.
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    update("participants", [
                      ...trip.participants,
                      { id: uid(), name: "", contact: "", count: 1, pricePerPerson: 0, paidAmount: 0, invoiceNotes: "" },
                    ])
                  }
                >
                  <Plus className="h-4 w-4" /> Tambah
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {trip.participants.length === 0 && (
                  <EmptyState
                    title="Belum ada peserta"
                    description="Tambahkan peserta atau grup, lalu isi harga paket untuk membuat invoice."
                    className="py-7"
                  />
                )}
                {trip.participants.map((p) => {
                  const invoice = buildParticipantInvoice(trip, p);
                  return (
                    <div key={p.id} className="rounded-xl border bg-card/80 p-4">
                      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                            {invoice.invoiceNumber}
                          </p>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {invoice.status === "paid"
                              ? "Lunas"
                              : invoice.status === "partial"
                                ? "Dibayar sebagian"
                                : "Belum dibayar"}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleExportInvoice(p.id)}
                            disabled={!p.name.trim() || invoice.subtotal <= 0}
                          >
                            <ReceiptText className="h-4 w-4" /> Invoice
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="text-destructive"
                            onClick={() =>
                              update(
                                "participants",
                                trip.participants.filter((x) => x.id !== p.id),
                              )
                            }
                            aria-label="Hapus peserta"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>

                      <div className="grid gap-3 md:grid-cols-2">
                        <div className="space-y-2">
                          <Label>Nama peserta / grup</Label>
                          <Input
                            placeholder="cth: Rombongan Jakarta"
                            value={p.name}
                            onChange={(e) => updateParticipant(p.id, { name: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Kontak</Label>
                          <Input
                            placeholder="No. HP / WhatsApp"
                            value={p.contact ?? ""}
                            onChange={(e) => updateParticipant(p.id, { contact: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Jumlah orang</Label>
                          <Input
                            type="number"
                            inputMode="numeric"
                            placeholder="1"
                            value={p.count || ""}
                            onChange={(e) => updateParticipant(p.id, { count: Number(e.target.value) || 0 })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Harga per orang</Label>
                          <CurrencyInput
                            placeholder="0"
                            value={p.pricePerPerson || 0}
                            onValueChange={(value) => updateParticipant(p.id, { pricePerPerson: value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Sudah dibayar</Label>
                          <CurrencyInput
                            placeholder="0"
                            value={p.paidAmount || 0}
                            onValueChange={(value) => updateParticipant(p.id, { paidAmount: value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Sisa tagihan</Label>
                          <div className="flex h-10 items-center rounded-md border bg-muted/30 px-3 text-sm font-semibold tabular-nums">
                            {formatRupiah(invoice.balanceDue)}
                          </div>
                        </div>
                        <div className="space-y-2 md:col-span-2">
                          <Label>Catatan invoice</Label>
                          <Textarea
                            rows={2}
                            placeholder="cth: Pelunasan maksimal H-3 sebelum keberangkatan"
                            value={p.invoiceNotes ?? ""}
                            onChange={(e) => updateParticipant(p.id, { invoiceNotes: e.target.value })}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            <div className="space-y-3 lg:sticky lg:top-24 lg:self-start">
              <MetricTile label="Total Peserta" value={`${invoiceSummary.totalParticipants} orang`} icon={Users} tone="primary" />
              <MetricTile label="Total Tagihan" value={formatRupiah(invoiceSummary.totalBilled)} icon={ReceiptText} tone="primary" />
              <MetricTile label="Sudah Dibayar" value={formatRupiah(invoiceSummary.totalPaid)} icon={CreditCard} tone="success" />
              <Card className="rounded-xl border-primary/20 bg-primary/5 shadow-[var(--shadow-soft)]">
                <CardHeader>
                  <CardTitle className="text-lg">Studio Invoice</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Gunakan estimasi biaya per peserta, lalu export invoice dari masing-masing kartu peserta.
                  </p>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="rounded-lg border bg-card/80 p-3">
                    <p className="text-xs text-muted-foreground">Estimasi harga/peserta</p>
                    <p className="mt-1 text-xl font-semibold tabular-nums">
                      {formatRupiah(suggestedPricePerPerson)}
                    </p>
                  </div>
                  <Button variant="outline" className="w-full" onClick={applySuggestedPrice}>
                    Pakai Estimasi
                  </Button>
                  <Button variant="outline" className="w-full" onClick={handleSyncParticipantPayments}>
                    <RefreshCw className="h-4 w-4" /> Sinkron Pembayaran
                  </Button>
                  <Button
                    className="w-full"
                    onClick={handleExportAllInvoices}
                    disabled={exportableInvoiceCount === 0}
                  >
                    <FileDown className="h-4 w-4" /> Export Semua Invoice
                  </Button>
                  <div className="rounded-lg border bg-card/80 p-3">
                    <p className="text-xs text-muted-foreground">Sisa tagihan semua peserta</p>
                    <p className="mt-1 text-xl font-semibold text-destructive tabular-nums">
                      {formatRupiah(invoiceSummary.totalDue)}
                    </p>
                  </div>
                  {participantInvoices.length > 0 && (
                    <div className="space-y-2 border-t pt-3">
                      {participantInvoices.map((invoice) => (
                        <div key={invoice.invoiceNumber} className="flex items-center justify-between gap-3 text-sm">
                          <span className="min-w-0 truncate">{invoice.participantName}</span>
                          <span className={cn("shrink-0 font-semibold tabular-nums", invoice.balanceDue > 0 ? "text-destructive" : "text-success")}>
                            {formatRupiah(invoice.balanceDue)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="summary" className="space-y-5">
          <Card className="rounded-xl shadow-[var(--shadow-soft)]">
            <CardHeader>
              <CardTitle className="text-xl">Ringkasan Keuangan</CardTitle>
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

          <Card className="rounded-xl shadow-[var(--shadow-soft)]">
            <CardHeader>
              <CardTitle className="text-xl">Rencana Pengeluaran (Opsional)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_180px]">
                <Input
                  placeholder="cth: DP Sewa Mobil"
                  value={trip.plannedExpense?.description ?? ""}
                  onChange={(e) =>
                    update("plannedExpense", {
                      description: e.target.value,
                      amount: trip.plannedExpense?.amount ?? 0,
                    })
                  }
                />
                <CurrencyInput
                  placeholder="Jumlah"
                  value={trip.plannedExpense?.amount || 0}
                  onValueChange={(value) =>
                    update("plannedExpense", {
                      description: trip.plannedExpense?.description ?? "",
                      amount: value,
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
            <Card className="rounded-xl shadow-[var(--shadow-soft)]">
              <CardHeader>
                <CardTitle className="text-xl">Breakdown per Kategori</CardTitle>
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

          <Card className="rounded-xl shadow-[var(--shadow-soft)]">
            <CardHeader>
              <CardTitle className="text-xl">Catatan Tambahan</CardTitle>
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
    <div className={cn("flex items-center justify-between gap-4 py-1", bold && "text-base font-bold")}>
      <span>{label}</span>
      <span
        className={cn(
          "text-right tabular-nums",
          tone === "success" && "text-success",
          tone === "destructive" && "text-destructive",
        )}
      >
        {value}
      </span>
    </div>
  );
}
