import jsPDF from "jspdf";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import type { Trip } from "@/types/trip";
import { EXPENSE_CATEGORIES, STATUS_LABEL } from "@/types/trip";
import { expenseLineTotal, sumExpense, sumIncome } from "./calc";
import { formatRupiah } from "./format";

const catLabel = (c: string) =>
  EXPENSE_CATEGORIES.find((x) => x.value === c)?.label ?? c;

export function exportTripPdf(trip: Trip) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 48;
  let y = margin;

  const ensureSpace = (need: number) => {
    if (y + need > pageH - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const line = (text: string, opts: { size?: number; bold?: boolean; gap?: number; color?: [number, number, number] } = {}) => {
    const { size = 11, bold = false, gap = 4, color = [30, 30, 30] } = opts;
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(text, pageW - margin * 2);
    ensureSpace(lines.length * (size + gap));
    doc.text(lines, margin, y);
    y += lines.length * (size + gap);
  };

  const hr = () => {
    ensureSpace(12);
    doc.setDrawColor(180);
    doc.setLineWidth(0.5);
    doc.line(margin, y, pageW - margin, y);
    y += 12;
  };

  const kv = (k: string, v: string, bold = false) => {
    ensureSpace(16);
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(11);
    doc.setTextColor(30, 30, 30);
    doc.text(k, margin, y);
    doc.text(v, pageW - margin, y, { align: "right" });
    y += 16;
  };

  // Header
  line("LAPORAN KEUANGAN OPEN TRIP", { size: 16, bold: true, gap: 6 });
  line(trip.name.toUpperCase(), { size: 14, bold: true, gap: 8 });
  line(`Tanggal: ${format(new Date(trip.date), "d MMMM yyyy", { locale: idLocale })}`, { size: 10, color: [90, 90, 90] });
  line(`Status: ${STATUS_LABEL[trip.status]}`, { size: 10, color: [90, 90, 90], gap: 8 });
  hr();

  // Peserta
  if (trip.participants.length) {
    line("Peserta:", { bold: true, size: 12, gap: 6 });
    const total = trip.participants.reduce((s, p) => s + (Number(p.count) || 0), 0);
    trip.participants.forEach((p, i) => {
      line(`${i + 1}. ${p.name} — ${p.count} orang`);
    });
    line(`Total Peserta: ${total} orang`, { bold: true, gap: 8 });
    hr();
  }

  // Pemasukan
  line("Pemasukan / Modal:", { bold: true, size: 12, gap: 6 });
  trip.incomes.forEach((inc) => kv(inc.description || "-", formatRupiah(inc.amount)));
  const totalIncome = sumIncome(trip.incomes);
  kv("Total Dana Tersedia:", formatRupiah(totalIncome), true);
  hr();

  // Pengeluaran
  line("Pengeluaran:", { bold: true, size: 12, gap: 6 });
  trip.expenses.forEach((e, i) => {
    const total = expenseLineTotal(e);
    const detail =
      e.qty > 1
        ? `${e.qty} × ${formatRupiah(e.unitPrice)} = ${formatRupiah(total)}`
        : formatRupiah(total);
    line(`${i + 1}. ${e.name} [${catLabel(e.category)}]`, { size: 10 });
    line(`   ${detail}`, { size: 10, color: [80, 80, 80], gap: 6 });
  });
  const totalExpense = sumExpense(trip.expenses);
  hr();
  kv("Total Pengeluaran:", formatRupiah(totalExpense), true);
  hr();

  // Ringkasan
  const balance = totalIncome - totalExpense;
  kv("Sisa Saldo:", formatRupiah(balance), true);
  if (trip.plannedExpense && trip.plannedExpense.amount > 0) {
    kv(`Rencana: ${trip.plannedExpense.description}`, `- ${formatRupiah(trip.plannedExpense.amount)}`);
    kv("Estimasi Sisa Setelah Rencana:", formatRupiah(balance - trip.plannedExpense.amount), true);
  }

  if (trip.notes && trip.notes.trim()) {
    hr();
    line("Catatan:", { bold: true, size: 12, gap: 6 });
    line(trip.notes, { size: 10 });
  }

  doc.save(`Laporan-${trip.name.replace(/\s+/g, "-")}-${trip.date}.pdf`);
}
