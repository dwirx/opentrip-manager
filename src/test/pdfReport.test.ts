import { describe, expect, it } from "vitest";
import { buildTripReportModel } from "@/lib/pdfReport";
import type { Trip } from "@/types/trip";

const trip: Trip = {
  id: "trip-report",
  name: "Open Trip Merbabu",
  date: "2026-04-21",
  status: "booking",
  participants: [
    { id: "p-01", name: "Rombongan Bandung", count: 3, pricePerPerson: 250000, paidAmount: 500000 },
    { id: "p-02", name: "Dewi Lestari", count: 1, pricePerPerson: 300000, paidAmount: 300000 },
  ],
  incomes: [
    { id: "i-01", description: "DP Peserta", amount: 800000 },
    { id: "i-02", description: "Modal Operasional", amount: 200000 },
  ],
  expenses: [
    { id: "e-01", name: "Elf", category: "transport", qty: 1, unitPrice: 450000 },
    { id: "e-02", name: "Makan", category: "konsumsi", qty: 4, unitPrice: 35000 },
  ],
  plannedExpense: { description: "DP Basecamp", amount: 100000 },
  notes: "Bawa jas hujan.",
  createdAt: "2026-04-21T00:00:00.000Z",
};

describe("trip PDF report model", () => {
  it("builds financial and participant totals for the report", () => {
    const report = buildTripReportModel(trip);

    expect(report.title).toBe("Open Trip Merbabu");
    expect(report.totalParticipants).toBe(4);
    expect(report.totalIncome).toBe(1000000);
    expect(report.totalExpense).toBe(590000);
    expect(report.balance).toBe(410000);
    expect(report.afterPlannedExpense).toBe(310000);
    expect(report.invoiceSummary.totalBilled).toBe(1050000);
    expect(report.invoiceSummary.totalDue).toBe(250000);
  });

  it("creates report rows for participants, incomes, and expenses", () => {
    const report = buildTripReportModel(trip);

    expect(report.participantRows).toHaveLength(2);
    expect(report.incomeRows.map((row) => row.label)).toEqual(["DP Peserta", "Modal Operasional"]);
    expect(report.expenseRows[0]).toMatchObject({
      label: "Elf",
      category: "Transport",
      qty: 1,
      total: 450000,
    });
  });
});
