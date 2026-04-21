import { describe, expect, it } from "vitest";
import { buildParticipantInvoice, summarizeParticipantInvoices } from "@/lib/invoice";
import type { Trip } from "@/types/trip";

const baseTrip: Trip = {
  id: "trip-01",
  name: "Open Trip Merbabu",
  date: "2026-04-21",
  status: "booking",
  participants: [],
  incomes: [],
  expenses: [],
  plannedExpense: null,
  notes: "",
  createdAt: "2026-04-21T00:00:00.000Z",
};

describe("participant invoices", () => {
  it("calculates participant invoice totals from count, package price, and paid amount", () => {
    const invoice = buildParticipantInvoice(baseTrip, {
      id: "p-01",
      name: "Rombongan Jakarta",
      contact: "0812",
      count: 3,
      pricePerPerson: 250000,
      paidAmount: 300000,
    });

    expect(invoice.invoiceNumber).toBe("INV-20260421-TRIP-P01");
    expect(invoice.subtotal).toBe(750000);
    expect(invoice.paidAmount).toBe(300000);
    expect(invoice.balanceDue).toBe(450000);
    expect(invoice.status).toBe("partial");
  });

  it("marks invoices paid when paid amount covers the subtotal", () => {
    const invoice = buildParticipantInvoice(baseTrip, {
      id: "p-02",
      name: "Dewi Lestari",
      count: 1,
      pricePerPerson: 450000,
      paidAmount: 500000,
    });

    expect(invoice.balanceDue).toBe(0);
    expect(invoice.status).toBe("paid");
  });

  it("summarizes all participant invoice balances", () => {
    const summary = summarizeParticipantInvoices({
      ...baseTrip,
      participants: [
        { id: "p-01", name: "A", count: 2, pricePerPerson: 300000, paidAmount: 100000 },
        { id: "p-02", name: "B", count: 1, pricePerPerson: 250000, paidAmount: 250000 },
      ],
    });

    expect(summary.totalParticipants).toBe(3);
    expect(summary.totalBilled).toBe(850000);
    expect(summary.totalPaid).toBe(350000);
    expect(summary.totalDue).toBe(500000);
  });
});
