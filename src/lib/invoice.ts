import type { Participant, Trip } from "@/types/trip";

export type InvoiceStatus = "unpaid" | "partial" | "paid";

export interface ParticipantInvoice {
  invoiceNumber: string;
  tripName: string;
  tripDate: string;
  participantName: string;
  contact: string;
  count: number;
  pricePerPerson: number;
  subtotal: number;
  paidAmount: number;
  balanceDue: number;
  status: InvoiceStatus;
  notes: string;
}

export interface ParticipantInvoiceSummary {
  totalParticipants: number;
  totalBilled: number;
  totalPaid: number;
  totalDue: number;
}

const cleanNumber = (value: number | undefined) => Math.max(0, Number(value) || 0);

const invoiceToken = (value: string, fallback: string) => {
  const token = value.replace(/[^a-z0-9]/gi, "").toUpperCase().slice(0, 4);
  return token || fallback;
};

export function buildParticipantInvoice(trip: Trip, participant: Participant): ParticipantInvoice {
  const count = cleanNumber(participant.count);
  const pricePerPerson = cleanNumber(participant.pricePerPerson);
  const subtotal = count * pricePerPerson;
  const paidAmount = cleanNumber(participant.paidAmount);
  const balanceDue = Math.max(0, subtotal - paidAmount);
  const status: InvoiceStatus =
    subtotal > 0 && balanceDue === 0 ? "paid" : paidAmount > 0 ? "partial" : "unpaid";

  return {
    invoiceNumber: `INV-${trip.date.replace(/-/g, "")}-${invoiceToken(trip.id, "TRIP")}-${invoiceToken(participant.id, "PAX")}`,
    tripName: trip.name || "Open Trip",
    tripDate: trip.date,
    participantName: participant.name || "Peserta",
    contact: participant.contact?.trim() ?? "",
    count,
    pricePerPerson,
    subtotal,
    paidAmount,
    balanceDue,
    status,
    notes: participant.invoiceNotes?.trim() ?? "",
  };
}

export function summarizeParticipantInvoices(trip: Trip): ParticipantInvoiceSummary {
  return trip.participants.map((participant) => buildParticipantInvoice(trip, participant)).reduce(
    (summary, invoice) => ({
      totalParticipants: summary.totalParticipants + invoice.count,
      totalBilled: summary.totalBilled + invoice.subtotal,
      totalPaid: summary.totalPaid + invoice.paidAmount,
      totalDue: summary.totalDue + invoice.balanceDue,
    }),
    {
      totalParticipants: 0,
      totalBilled: 0,
      totalPaid: 0,
      totalDue: 0,
    },
  );
}
