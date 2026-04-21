import type { Trip } from "@/types/trip";
import { loadTrips, saveTrips } from "./storage";

const SEED_ID = "seed-bukit-premium-20260420";
const SEED_FLAG = "opentrip.seed.v1";

const seedTrip: Trip = {
  id: SEED_ID,
  name: "Open Trip Bukit Premium",
  date: "2026-04-20",
  status: "done",
  participants: [{ id: "p1", name: "Rombongan Bukit Premium", count: 5 }],
  incomes: [
    { id: "i1", description: "Modal Awal", amount: 500000 },
    { id: "i2", description: "Tambahan Dana (DP Masuk)", amount: 200000 },
    { id: "i3", description: "Tambahan Dana (Dari Kakak)", amount: 20000 },
  ],
  expenses: [
    { id: "e1", name: "Air Mineral (Leminera)", category: "konsumsi", qty: 5, unitPrice: 3000 },
    { id: "e2", name: "Rokok Gajah Baru", category: "rokok", qty: 1, unitPrice: 18000 },
    { id: "e3", name: "Tiket Bukit Premium", category: "tiket", qty: 5, unitPrice: 10000 },
    { id: "e4", name: "Teh", category: "konsumsi", qty: 2, unitPrice: 5000 },
    { id: "e5", name: "Kopi Hitam", category: "konsumsi", qty: 1, unitPrice: 6000 },
    { id: "e6", name: "Kopi Jahe (Sambutan)", category: "konsumsi", qty: 1, unitPrice: 8000 },
    { id: "e7", name: "Permen", category: "konsumsi", qty: 1, unitPrice: 1000 },
    { id: "e8", name: "Biaya Toilet", category: "toilet_parkir", qty: 1, unitPrice: 5000 },
    { id: "e9", name: "Roti AOK", category: "konsumsi", qty: 5, unitPrice: 5000 },
    { id: "e10", name: "Ojek", category: "transport", qty: 1, unitPrice: 88000 },
    { id: "e11", name: "Biaya Toilet (Tambahan)", category: "toilet_parkir", qty: 1, unitPrice: 4000 },
    { id: "e12", name: "Parkir & Lainnya", category: "toilet_parkir", qty: 1, unitPrice: 20000 },
    { id: "e13", name: "Makan Bakso", category: "konsumsi", qty: 1, unitPrice: 55000 },
    { id: "e14", name: "Rokok Gajah Baru (Tambahan)", category: "rokok", qty: 1, unitPrice: 19000 },
    { id: "e15", name: "Aqua & Gold", category: "konsumsi", qty: 1, unitPrice: 8000 },
    { id: "e16", name: "Parkir (Stasiun Kota Baru)", category: "toilet_parkir", qty: 1, unitPrice: 2000 },
  ],
  plannedExpense: { description: "DP Sewa Mobil (Akan Dibayar)", amount: 200000 },
  notes:
    "Telah ditambahkan biaya parkir di Stasiun Kota Baru. Saldo setelah sewa mobil merupakan estimasi jika DP sewa mobil dibayarkan.",
  createdAt: new Date("2026-04-20").toISOString(),
};

export function runSeed() {
  if (typeof window === "undefined") return;
  if (localStorage.getItem(SEED_FLAG)) return;
  const trips = loadTrips();
  if (!trips.find((t) => t.id === SEED_ID)) {
    saveTrips([...trips, seedTrip]);
  }
  localStorage.setItem(SEED_FLAG, "1");
}
