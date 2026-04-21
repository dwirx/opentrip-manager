import type { IncomeItem, Trip } from "@/types/trip";
import { uid } from "@/lib/format";

export const AUTO_PARTICIPANT_PAYMENT_LABEL = "Pembayaran Peserta (Auto)";

const paidTotal = (trip: Trip) =>
  trip.participants.reduce((total, participant) => total + (Number(participant.paidAmount) || 0), 0);

export function duplicateTripAsTemplate(trip: Trip, date: string): Trip {
  return {
    ...trip,
    id: uid(),
    name: `Salinan - ${trip.name || "Open Trip"}`,
    date,
    status: "booking",
    participants: trip.participants.map((participant) => ({
      ...participant,
      id: uid(),
      paidAmount: 0,
    })),
    incomes: [],
    expenses: trip.expenses.map((expense) => ({
      ...expense,
      id: uid(),
    })),
    plannedExpense: trip.plannedExpense ? { ...trip.plannedExpense } : null,
    createdAt: new Date().toISOString(),
  };
}

export function buildParticipantPaymentIncome(trip: Trip): IncomeItem | null {
  const amount = paidTotal(trip);
  if (amount <= 0) return null;

  const existing = trip.incomes.find((income) => income.description === AUTO_PARTICIPANT_PAYMENT_LABEL);
  return {
    id: existing?.id ?? uid(),
    description: AUTO_PARTICIPANT_PAYMENT_LABEL,
    amount,
  };
}

export function syncParticipantPaymentIncome(trip: Trip): Trip {
  const autoIncome = buildParticipantPaymentIncome(trip);
  const manualIncomes = trip.incomes.filter((income) => income.description !== AUTO_PARTICIPANT_PAYMENT_LABEL);

  return {
    ...trip,
    incomes: autoIncome ? [...manualIncomes, autoIncome] : manualIncomes,
  };
}
