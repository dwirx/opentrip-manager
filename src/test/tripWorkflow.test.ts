import { describe, expect, it } from "vitest";
import {
  AUTO_PARTICIPANT_PAYMENT_LABEL,
  duplicateTripAsTemplate,
  syncParticipantPaymentIncome,
} from "@/lib/tripWorkflow";
import type { Trip } from "@/types/trip";

const trip: Trip = {
  id: "trip-source",
  name: "Open Trip Merbabu",
  date: "2026-04-21",
  status: "done",
  participants: [
    {
      id: "p-01",
      name: "Rombongan Bandung",
      contact: "0812",
      count: 3,
      pricePerPerson: 250000,
      paidAmount: 500000,
      invoiceNotes: "Pelunasan H-3",
    },
  ],
  incomes: [
    { id: "income-auto", description: AUTO_PARTICIPANT_PAYMENT_LABEL, amount: 500000 },
    { id: "income-manual", description: "Modal Operasional", amount: 200000 },
  ],
  expenses: [
    { id: "expense-01", name: "Elf", category: "transport", qty: 1, unitPrice: 450000 },
  ],
  plannedExpense: { description: "DP Basecamp", amount: 100000 },
  notes: "Trip lama",
  createdAt: "2026-04-21T00:00:00.000Z",
};

describe("trip workflow helpers", () => {
  it("duplicates a trip as a clean booking template", () => {
    const duplicated = duplicateTripAsTemplate(trip, "2026-05-10");

    expect(duplicated.id).not.toBe(trip.id);
    expect(duplicated.name).toBe("Salinan - Open Trip Merbabu");
    expect(duplicated.date).toBe("2026-05-10");
    expect(duplicated.status).toBe("booking");
    expect(duplicated.incomes).toEqual([]);
    expect(duplicated.participants[0]).toMatchObject({
      name: "Rombongan Bandung",
      contact: "0812",
      count: 3,
      pricePerPerson: 250000,
      paidAmount: 0,
      invoiceNotes: "Pelunasan H-3",
    });
    expect(duplicated.participants[0].id).not.toBe(trip.participants[0].id);
    expect(duplicated.expenses[0]).toMatchObject({
      name: "Elf",
      category: "transport",
      qty: 1,
      unitPrice: 450000,
    });
    expect(duplicated.expenses[0].id).not.toBe(trip.expenses[0].id);
  });

  it("creates or updates a single auto income from participant payments", () => {
    const synced = syncParticipantPaymentIncome({
      ...trip,
      participants: [
        { id: "p-01", name: "A", count: 2, paidAmount: 150000 },
        { id: "p-02", name: "B", count: 1, paidAmount: 250000 },
      ],
      incomes: [
        { id: "manual", description: "Modal Awal", amount: 100000 },
        { id: "old-auto", description: AUTO_PARTICIPANT_PAYMENT_LABEL, amount: 999999 },
      ],
    });

    expect(synced.incomes).toHaveLength(2);
    expect(synced.incomes.find((income) => income.description === "Modal Awal")).toMatchObject({
      amount: 100000,
    });
    expect(synced.incomes.find((income) => income.description === AUTO_PARTICIPANT_PAYMENT_LABEL)).toMatchObject({
      id: "old-auto",
      amount: 400000,
    });
  });

  it("removes the auto income when no participant payments exist", () => {
    const synced = syncParticipantPaymentIncome({
      ...trip,
      participants: [{ id: "p-01", name: "A", count: 1, paidAmount: 0 }],
    });

    expect(synced.incomes.some((income) => income.description === AUTO_PARTICIPANT_PAYMENT_LABEL)).toBe(false);
    expect(synced.incomes.find((income) => income.description === "Modal Operasional")).toBeDefined();
  });
});
