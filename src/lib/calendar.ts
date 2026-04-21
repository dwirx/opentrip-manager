import { isSameMonth } from "date-fns";
import { sumExpense, sumIncome } from "@/lib/calc";
import { summarizeParticipantInvoices } from "@/lib/invoice";
import type { Trip, TripStatus } from "@/types/trip";

export type CalendarStatusFilter = "all" | TripStatus;

export interface CalendarFilter {
  month: Date;
  status: CalendarStatusFilter;
  query: string;
}

export interface CalendarAgendaItem {
  trip: Trip;
  participantCount: number;
  income: number;
  expense: number;
  balance: number;
  billed: number;
  paymentPaid: number;
  paymentDue: number;
}

export interface CalendarSummary {
  total: number;
  booking: number;
  done: number;
  cancel: number;
  participants: number;
}

const normalize = (value: string) => value.trim().toLocaleLowerCase("id-ID");

const participantCount = (trip: Trip) =>
  trip.participants.reduce((total, participant) => total + (Number(participant.count) || 0), 0);

const matchesQuery = (trip: Trip, query: string) => {
  const q = normalize(query);
  if (!q) return true;

  const haystack = [
    trip.name,
    trip.notes ?? "",
    ...trip.participants.map((participant) => participant.name),
    ...trip.participants.map((participant) => participant.contact ?? ""),
  ]
    .join(" ")
    .toLocaleLowerCase("id-ID");

  return haystack.includes(q);
};

export function filterCalendarTrips(trips: Trip[], filter: CalendarFilter): Trip[] {
  return trips
    .filter((trip) => isSameMonth(new Date(trip.date), filter.month))
    .filter((trip) => filter.status === "all" || trip.status === filter.status)
    .filter((trip) => matchesQuery(trip, filter.query))
    .sort((a, b) => a.date.localeCompare(b.date) || a.name.localeCompare(b.name));
}

export function buildCalendarAgenda(trips: Trip[], filter: CalendarFilter): CalendarAgendaItem[] {
  return filterCalendarTrips(trips, filter).map((trip) => {
    const income = sumIncome(trip.incomes);
    const expense = sumExpense(trip.expenses);
    const invoiceSummary = summarizeParticipantInvoices(trip);
    return {
      trip,
      participantCount: participantCount(trip),
      income,
      expense,
      balance: income - expense,
      billed: invoiceSummary.totalBilled,
      paymentPaid: invoiceSummary.totalPaid,
      paymentDue: invoiceSummary.totalDue,
    };
  });
}

export function summarizeCalendarTrips(trips: Trip[], month: Date): CalendarSummary {
  return trips
    .filter((trip) => isSameMonth(new Date(trip.date), month))
    .reduce(
      (summary, trip) => ({
        total: summary.total + 1,
        booking: summary.booking + (trip.status === "booking" ? 1 : 0),
        done: summary.done + (trip.status === "done" ? 1 : 0),
        cancel: summary.cancel + (trip.status === "cancel" ? 1 : 0),
        participants: summary.participants + participantCount(trip),
      }),
      { total: 0, booking: 0, done: 0, cancel: 0, participants: 0 },
    );
}
