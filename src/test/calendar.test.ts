import { describe, expect, it } from "vitest";
import {
  buildCalendarAgenda,
  filterCalendarTrips,
  summarizeCalendarTrips,
  type CalendarStatusFilter,
} from "@/lib/calendar";
import type { Trip } from "@/types/trip";

const makeTrip = (overrides: Partial<Trip>): Trip => ({
  id: "trip-base",
  name: "Open Trip Base",
  date: "2026-04-01",
  status: "booking",
  participants: [],
  incomes: [],
  expenses: [],
  plannedExpense: null,
  notes: "",
  createdAt: "2026-04-01T00:00:00.000Z",
  ...overrides,
});

const trips: Trip[] = [
  makeTrip({
    id: "trip-01",
    name: "Open Trip Merbabu",
    date: "2026-04-20",
    status: "booking",
    participants: [
      {
        id: "p-01",
        name: "Rombongan Bandung",
        count: 3,
        pricePerPerson: 250000,
        paidAmount: 300000,
      },
    ],
  }),
  makeTrip({
    id: "trip-02",
    name: "Open Trip Prau",
    date: "2026-04-08",
    status: "done",
    participants: [{ id: "p-02", name: "Dewi Lestari", count: 1 }],
  }),
  makeTrip({
    id: "trip-03",
    name: "Open Trip Ijen",
    date: "2026-05-02",
    status: "cancel",
  }),
];

describe("calendar agenda helpers", () => {
  it("filters trips by active month and status", () => {
    const result = filterCalendarTrips(trips, {
      month: new Date("2026-04-01"),
      status: "done",
      query: "",
    });

    expect(result.map((trip) => trip.id)).toEqual(["trip-02"]);
  });

  it("searches by trip name and participant name", () => {
    const byTrip = filterCalendarTrips(trips, {
      month: new Date("2026-04-01"),
      status: "all",
      query: "merbabu",
    });
    const byParticipant = filterCalendarTrips(trips, {
      month: new Date("2026-04-01"),
      status: "all",
      query: "dewi",
    });

    expect(byTrip.map((trip) => trip.id)).toEqual(["trip-01"]);
    expect(byParticipant.map((trip) => trip.id)).toEqual(["trip-02"]);
  });

  it("builds a chronological agenda for the selected month", () => {
    const agenda = buildCalendarAgenda(trips, {
      month: new Date("2026-04-01"),
      status: "all" satisfies CalendarStatusFilter,
      query: "",
    });

    expect(agenda.map((item) => item.trip.id)).toEqual(["trip-02", "trip-01"]);
    expect(agenda[0].participantCount).toBe(1);
    expect(agenda[1].participantCount).toBe(3);
    expect(agenda[1]).toMatchObject({
      billed: 750000,
      paymentPaid: 300000,
      paymentDue: 450000,
    });
  });

  it("summarizes status counts for filtered calendar trips", () => {
    const summary = summarizeCalendarTrips(trips, new Date("2026-04-01"));

    expect(summary).toMatchObject({
      total: 2,
      booking: 1,
      done: 1,
      cancel: 0,
      participants: 4,
    });
  });
});
