export type TripStatus = "booking" | "done" | "cancel";

export type ExpenseCategory =
  | "konsumsi"
  | "transport"
  | "tiket"
  | "rokok"
  | "toilet_parkir"
  | "lain";

export const EXPENSE_CATEGORIES: { value: ExpenseCategory; label: string }[] = [
  { value: "konsumsi", label: "Konsumsi" },
  { value: "transport", label: "Transport" },
  { value: "tiket", label: "Tiket" },
  { value: "rokok", label: "Rokok" },
  { value: "toilet_parkir", label: "Toilet & Parkir" },
  { value: "lain", label: "Lain-lain" },
];

export const STATUS_LABEL: Record<TripStatus, string> = {
  booking: "Booking",
  done: "Selesai",
  cancel: "Batal",
};

export interface Participant {
  id: string;
  name: string;
  count: number;
  contact?: string;
  pricePerPerson?: number;
  paidAmount?: number;
  invoiceNotes?: string;
}

export interface IncomeItem {
  id: string;
  description: string;
  amount: number;
}

export interface ExpenseItem {
  id: string;
  name: string;
  category: ExpenseCategory;
  qty: number;
  unitPrice: number;
}

export interface Trip {
  id: string;
  name: string;
  date: string; // ISO yyyy-mm-dd
  status: TripStatus;
  participants: Participant[];
  incomes: IncomeItem[];
  expenses: ExpenseItem[];
  plannedExpense?: { description: string; amount: number } | null;
  notes?: string;
  createdAt: string;
}
