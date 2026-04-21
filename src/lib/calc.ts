import type { ExpenseItem, IncomeItem, Trip } from "@/types/trip";

export const sumIncome = (items: IncomeItem[]) =>
  items.reduce((s, i) => s + (Number(i.amount) || 0), 0);

export const expenseLineTotal = (e: ExpenseItem) =>
  (Number(e.qty) || 0) * (Number(e.unitPrice) || 0);

export const sumExpense = (items: ExpenseItem[]) =>
  items.reduce((s, e) => s + expenseLineTotal(e), 0);

export const tripBalance = (trip: Trip) =>
  sumIncome(trip.incomes) - sumExpense(trip.expenses);

export const tripProfit = (trip: Trip) => tripBalance(trip);

export const expensesByCategory = (items: ExpenseItem[]) => {
  const map = new Map<string, number>();
  items.forEach((e) => {
    map.set(e.category, (map.get(e.category) || 0) + expenseLineTotal(e));
  });
  return map;
};
