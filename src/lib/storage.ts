import type { Trip } from "@/types/trip";

const KEY = "opentrip.trips.v1";

export function loadTrips(): Trip[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveTrips(trips: Trip[]) {
  localStorage.setItem(KEY, JSON.stringify(trips));
}

export function upsertTrip(trip: Trip) {
  const trips = loadTrips();
  const idx = trips.findIndex((t) => t.id === trip.id);
  if (idx >= 0) trips[idx] = trip;
  else trips.push(trip);
  saveTrips(trips);
}

export function deleteTrip(id: string) {
  saveTrips(loadTrips().filter((t) => t.id !== id));
}

export function getTrip(id: string): Trip | undefined {
  return loadTrips().find((t) => t.id === id);
}
