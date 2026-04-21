import jsPDF from "jspdf";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import type { Trip } from "@/types/trip";
import { buildParticipantInvoice, type ParticipantInvoice } from "@/lib/invoice";
import { buildTripReportModel, type TripReportModel } from "@/lib/pdfReport";
import { formatRupiah } from "@/lib/format";

type Align = "left" | "right" | "center";

interface PdfContext {
  doc: jsPDF;
  pageW: number;
  pageH: number;
  margin: number;
  y: number;
}

const brand = {
  ink: [27, 43, 39] as [number, number, number],
  muted: [89, 111, 106] as [number, number, number],
  line: [209, 224, 220] as [number, number, number],
  green: [18, 135, 118] as [number, number, number],
  greenSoft: [231, 247, 243] as [number, number, number],
  danger: [201, 64, 64] as [number, number, number],
  warning: [191, 123, 30] as [number, number, number],
};

const createContext = (doc = new jsPDF({ unit: "pt", format: "a4" })): PdfContext => ({
  doc,
  pageW: doc.internal.pageSize.getWidth(),
  pageH: doc.internal.pageSize.getHeight(),
  margin: 48,
  y: 48,
});

const text = (
  ctx: PdfContext,
  value: string,
  x: number,
  y: number,
  opts: { size?: number; bold?: boolean; color?: [number, number, number]; align?: Align } = {},
) => {
  const { size = 10, bold = false, color = brand.ink, align = "left" } = opts;
  ctx.doc.setFont("helvetica", bold ? "bold" : "normal");
  ctx.doc.setFontSize(size);
  ctx.doc.setTextColor(...color);
  ctx.doc.text(value, x, y, { align });
};

const ensureSpace = (ctx: PdfContext, height: number) => {
  if (ctx.y + height > ctx.pageH - ctx.margin) {
    ctx.doc.addPage();
    ctx.y = ctx.margin;
  }
};

const addFooter = (doc: jsPDF) => {
  const pageCount = doc.getNumberOfPages();
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();

  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);
    doc.setDrawColor(...brand.line);
    doc.line(48, pageH - 36, pageW - 48, pageH - 36);
    text({ doc, pageW, pageH, margin: 48, y: 0 }, "Open Trip Finance", 48, pageH - 18, {
      size: 8,
      color: brand.muted,
    });
    text({ doc, pageW, pageH, margin: 48, y: 0 }, `Halaman ${page}/${pageCount}`, pageW - 48, pageH - 18, {
      size: 8,
      color: brand.muted,
      align: "right",
    });
  }
};

const divider = (ctx: PdfContext, gap = 16) => {
  ensureSpace(ctx, gap);
  ctx.doc.setDrawColor(...brand.line);
  ctx.doc.setLineWidth(0.7);
  ctx.doc.line(ctx.margin, ctx.y, ctx.pageW - ctx.margin, ctx.y);
  ctx.y += gap;
};

const sectionTitle = (ctx: PdfContext, label: string) => {
  ensureSpace(ctx, 34);
  text(ctx, label.toUpperCase(), ctx.margin, ctx.y, {
    size: 9,
    bold: true,
    color: brand.green,
  });
  ctx.y += 18;
};

const paragraph = (ctx: PdfContext, value: string, opts: { size?: number; color?: [number, number, number] } = {}) => {
  const { size = 10, color = brand.muted } = opts;
  const lines = ctx.doc.splitTextToSize(value, ctx.pageW - ctx.margin * 2);
  ensureSpace(ctx, lines.length * 15 + 8);
  ctx.doc.setFont("helvetica", "normal");
  ctx.doc.setFontSize(size);
  ctx.doc.setTextColor(...color);
  ctx.doc.text(lines, ctx.margin, ctx.y);
  ctx.y += lines.length * 15 + 8;
};

const keyValue = (ctx: PdfContext, label: string, value: string, bold = false) => {
  ensureSpace(ctx, 20);
  text(ctx, label, ctx.margin, ctx.y, { bold });
  text(ctx, value, ctx.pageW - ctx.margin, ctx.y, { align: "right", bold });
  ctx.y += 20;
};

const metricCard = (ctx: PdfContext, x: number, width: number, label: string, value: string, color = brand.ink) => {
  ctx.doc.setDrawColor(...brand.line);
  ctx.doc.setFillColor(250, 253, 252);
  ctx.doc.roundedRect(x, ctx.y, width, 58, 8, 8, "FD");
  text(ctx, label, x + 14, ctx.y + 20, { size: 8, color: brand.muted });
  text(ctx, value, x + 14, ctx.y + 42, { size: 13, bold: true, color });
};

const addReportHeader = (ctx: PdfContext, report: TripReportModel) => {
  ctx.doc.setFillColor(...brand.green);
  ctx.doc.rect(0, 0, ctx.pageW, 126, "F");
  text(ctx, "LAPORAN KEUANGAN", ctx.margin, 54, { size: 10, bold: true, color: [230, 255, 250] });
  text(ctx, report.title, ctx.margin, 82, { size: 22, bold: true, color: [255, 255, 255] });
  text(ctx, format(new Date(report.date), "d MMMM yyyy", { locale: idLocale }), ctx.margin, 106, {
    size: 10,
    color: [230, 255, 250],
  });
  text(ctx, report.statusLabel, ctx.pageW - ctx.margin, 82, {
    size: 12,
    bold: true,
    color: [255, 255, 255],
    align: "right",
  });
  ctx.y = 164;
};

const addInvoiceHeader = (ctx: PdfContext, invoice: ParticipantInvoice) => {
  ctx.doc.setFillColor(...brand.green);
  ctx.doc.rect(0, 0, ctx.pageW, 118, "F");
  text(ctx, "INVOICE OPEN TRIP", ctx.margin, 54, { size: 18, bold: true, color: [255, 255, 255] });
  text(ctx, invoice.invoiceNumber, ctx.pageW - ctx.margin, 54, {
    size: 10,
    bold: true,
    color: [255, 255, 255],
    align: "right",
  });
  text(ctx, invoice.tripName, ctx.margin, 82, { size: 12, color: [230, 255, 250] });
  text(ctx, format(new Date(invoice.tripDate), "d MMMM yyyy", { locale: idLocale }), ctx.pageW - ctx.margin, 82, {
    size: 10,
    color: [230, 255, 250],
    align: "right",
  });
  ctx.y = 154;
};

const drawSimpleTable = (
  ctx: PdfContext,
  rows: Array<[string, string, string]>,
  headers: [string, string, string],
) => {
  ensureSpace(ctx, 30 + rows.length * 24);
  const colA = ctx.margin;
  const colB = ctx.pageW - ctx.margin - 180;
  const colC = ctx.pageW - ctx.margin;
  ctx.doc.setFillColor(...brand.greenSoft);
  ctx.doc.roundedRect(ctx.margin, ctx.y - 14, ctx.pageW - ctx.margin * 2, 24, 6, 6, "F");
  text(ctx, headers[0], colA + 8, ctx.y, { size: 8, bold: true, color: brand.green });
  text(ctx, headers[1], colB, ctx.y, { size: 8, bold: true, color: brand.green });
  text(ctx, headers[2], colC - 8, ctx.y, { size: 8, bold: true, color: brand.green, align: "right" });
  ctx.y += 24;

  rows.forEach((row) => {
    ensureSpace(ctx, 24);
    text(ctx, row[0], colA + 8, ctx.y, { size: 9 });
    text(ctx, row[1], colB, ctx.y, { size: 9, color: brand.muted });
    text(ctx, row[2], colC - 8, ctx.y, { size: 9, bold: true, align: "right" });
    ctx.y += 22;
  });
};

export function exportTripPdf(trip: Trip) {
  const report = buildTripReportModel(trip);
  const ctx = createContext();

  addReportHeader(ctx, report);

  const metricW = (ctx.pageW - ctx.margin * 2 - 24) / 3;
  metricCard(ctx, ctx.margin, metricW, "Dana Masuk", formatRupiah(report.totalIncome), brand.green);
  metricCard(ctx, ctx.margin + metricW + 12, metricW, "Pengeluaran", formatRupiah(report.totalExpense), brand.danger);
  metricCard(ctx, ctx.margin + (metricW + 12) * 2, metricW, "Sisa Saldo", formatRupiah(report.balance), report.balance >= 0 ? brand.green : brand.danger);
  ctx.y += 82;

  sectionTitle(ctx, "Ringkasan");
  keyValue(ctx, "Total peserta", `${report.totalParticipants} orang`);
  keyValue(ctx, "Total tagihan peserta", formatRupiah(report.invoiceSummary.totalBilled));
  keyValue(ctx, "Sisa tagihan peserta", formatRupiah(report.invoiceSummary.totalDue), true);
  if (report.plannedExpense > 0) {
    keyValue(ctx, "Rencana pengeluaran", `- ${formatRupiah(report.plannedExpense)}`);
    keyValue(ctx, "Estimasi sisa setelah rencana", formatRupiah(report.afterPlannedExpense), true);
  }
  divider(ctx);

  if (report.participantRows.length > 0) {
    sectionTitle(ctx, "Peserta & Invoice");
    drawSimpleTable(
      ctx,
      report.participantRows.map((row) => [
        `${row.name} (${row.count} orang)`,
        `Dibayar ${formatRupiah(row.paid)}`,
        formatRupiah(row.due),
      ]),
      ["Peserta", "Pembayaran", "Sisa"],
    );
    divider(ctx);
  }

  sectionTitle(ctx, "Pemasukan");
  if (report.incomeRows.length === 0) {
    paragraph(ctx, "Belum ada pemasukan tercatat.");
  } else {
    drawSimpleTable(ctx, report.incomeRows.map((row) => [row.label, "", formatRupiah(row.value)]), ["Keterangan", "", "Jumlah"]);
  }
  divider(ctx);

  sectionTitle(ctx, "Pengeluaran");
  if (report.expenseRows.length === 0) {
    paragraph(ctx, "Belum ada pengeluaran tercatat.");
  } else {
    drawSimpleTable(
      ctx,
      report.expenseRows.map((row) => [
        row.label,
        `${row.category} | ${row.qty} x ${formatRupiah(row.unitPrice)}`,
        formatRupiah(row.total),
      ]),
      ["Item", "Detail", "Total"],
    );
  }

  if (report.notes) {
    divider(ctx);
    sectionTitle(ctx, "Catatan");
    paragraph(ctx, report.notes);
  }

  addFooter(ctx.doc);
  ctx.doc.save(`Laporan-${report.title.replace(/\s+/g, "-")}-${report.date}.pdf`);
}

const drawInvoicePage = (ctx: PdfContext, invoice: ParticipantInvoice) => {
  addInvoiceHeader(ctx, invoice);

  text(ctx, "DITAGIHKAN KEPADA", ctx.margin, ctx.y, { size: 9, bold: true, color: brand.green });
  ctx.y += 22;
  text(ctx, invoice.participantName, ctx.margin, ctx.y, { size: 17, bold: true });
  ctx.y += 18;
  if (invoice.contact) {
    text(ctx, invoice.contact, ctx.margin, ctx.y, { size: 10, color: brand.muted });
    ctx.y += 18;
  }
  divider(ctx);

  keyValue(ctx, "Jumlah peserta", `${invoice.count} orang`);
  keyValue(ctx, "Harga per orang", formatRupiah(invoice.pricePerPerson));
  keyValue(ctx, "Subtotal", formatRupiah(invoice.subtotal), true);
  keyValue(ctx, "Sudah dibayar", `- ${formatRupiah(invoice.paidAmount)}`);
  divider(ctx);
  keyValue(ctx, "Sisa tagihan", formatRupiah(invoice.balanceDue), true);

  const statusLabel =
    invoice.status === "paid" ? "LUNAS" : invoice.status === "partial" ? "DIBAYAR SEBAGIAN" : "BELUM DIBAYAR";
  const statusColor = invoice.status === "paid" ? brand.green : invoice.status === "partial" ? brand.warning : brand.danger;
  ctx.y += 10;
  ctx.doc.setFillColor(...statusColor);
  ctx.doc.roundedRect(ctx.margin, ctx.y, 158, 30, 7, 7, "F");
  text(ctx, statusLabel, ctx.margin + 14, ctx.y + 20, { size: 9, bold: true, color: [255, 255, 255] });
  ctx.y += 52;

  if (invoice.notes) {
    sectionTitle(ctx, "Catatan Invoice");
    paragraph(ctx, invoice.notes);
  }
};

export function exportParticipantInvoicePdf(trip: Trip, participantId: string) {
  const participant = trip.participants.find((item) => item.id === participantId);
  if (!participant) return;

  const invoice = buildParticipantInvoice(trip, participant);
  const ctx = createContext();
  drawInvoicePage(ctx, invoice);
  addFooter(ctx.doc);

  const filenameName = invoice.participantName.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "");
  ctx.doc.save(`Invoice-${filenameName || "Peserta"}-${invoice.invoiceNumber}.pdf`);
}

export function exportAllParticipantInvoicesPdf(trip: Trip) {
  const invoices = trip.participants
    .filter((participant) => participant.name.trim() && (Number(participant.pricePerPerson) || 0) > 0)
    .map((participant) => buildParticipantInvoice(trip, participant));

  if (invoices.length === 0) return 0;

  const ctx = createContext();
  invoices.forEach((invoice, index) => {
    if (index > 0) ctx.doc.addPage();
    ctx.y = ctx.margin;
    drawInvoicePage(ctx, invoice);
  });
  addFooter(ctx.doc);
  ctx.doc.save(`Invoice-Pack-${(trip.name || "Open-Trip").replace(/\s+/g, "-")}-${trip.date}.pdf`);
  return invoices.length;
}
