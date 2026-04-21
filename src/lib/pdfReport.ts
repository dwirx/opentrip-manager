import { EXPENSE_CATEGORIES, STATUS_LABEL, type ExpenseItem, type Trip } from "@/types/trip";
import { expenseLineTotal, sumExpense, sumIncome } from "@/lib/calc";
import { buildParticipantInvoice, summarizeParticipantInvoices } from "@/lib/invoice";

export interface TripReportRow {
  label: string;
  value: number;
}

export interface TripReportParticipantRow {
  name: string;
  count: number;
  billed: number;
  paid: number;
  due: number;
}

export interface TripReportExpenseRow {
  label: string;
  category: string;
  qty: number;
  unitPrice: number;
  total: number;
}

export interface TripReportModel {
  title: string;
  date: string;
  statusLabel: string;
  totalParticipants: number;
  totalIncome: number;
  totalExpense: number;
  balance: number;
  plannedExpense: number;
  afterPlannedExpense: number;
  invoiceSummary: ReturnType<typeof summarizeParticipantInvoices>;
  participantRows: TripReportParticipantRow[];
  incomeRows: TripReportRow[];
  expenseRows: TripReportExpenseRow[];
  notes: string;
}

const categoryLabel = (expense: ExpenseItem) =>
  EXPENSE_CATEGORIES.find((category) => category.value === expense.category)?.label ?? expense.category;

export function buildTripReportModel(trip: Trip): TripReportModel {
  const totalIncome = sumIncome(trip.incomes);
  const totalExpense = sumExpense(trip.expenses);
  const balance = totalIncome - totalExpense;
  const plannedExpense = Number(trip.plannedExpense?.amount) || 0;
  const participantRows = trip.participants.map((participant) => {
    const invoice = buildParticipantInvoice(trip, participant);
    return {
      name: invoice.participantName,
      count: invoice.count,
      billed: invoice.subtotal,
      paid: invoice.paidAmount,
      due: invoice.balanceDue,
    };
  });

  return {
    title: trip.name || "Open Trip",
    date: trip.date,
    statusLabel: STATUS_LABEL[trip.status],
    totalParticipants: participantRows.reduce((total, row) => total + row.count, 0),
    totalIncome,
    totalExpense,
    balance,
    plannedExpense,
    afterPlannedExpense: balance - plannedExpense,
    invoiceSummary: summarizeParticipantInvoices(trip),
    participantRows,
    incomeRows: trip.incomes.map((income) => ({
      label: income.description || "-",
      value: Number(income.amount) || 0,
    })),
    expenseRows: trip.expenses.map((expense) => ({
      label: expense.name || "-",
      category: categoryLabel(expense),
      qty: Number(expense.qty) || 0,
      unitPrice: Number(expense.unitPrice) || 0,
      total: expenseLineTotal(expense),
    })),
    notes: trip.notes?.trim() ?? "",
  };
}
