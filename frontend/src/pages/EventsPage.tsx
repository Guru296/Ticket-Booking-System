import React, { useEffect, useState } from "react";
import { Calendar, MapPin, RotateCcw, Search, Ticket } from "lucide-react";
import { EventItem, SearchFilters } from "../types";
import { eventsApi } from "../lib/api";
import { BookModal } from "../components/BookModal";

export function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [filters, setFilters] = useState<SearchFilters>({
    name: "",
    venue: "",
    category: "",
    minPrice: "",
    maxPrice: "",
    startDate: "",
    endDate: "",
  });

  const loadEvents = async (activeFilters?: SearchFilters) => {
    setLoading(true);
    setError(null);
    try {
      const hasFilters =
        activeFilters &&
        Object.values(activeFilters).some((v) => v !== undefined && v !== "");
      const data = hasFilters
        ? await eventsApi.search(activeFilters!)
        : await eventsApi.getUpcoming();
      setEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load events");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadEvents(filters);
  };

  const handleReset = () => {
    const empty: SearchFilters = {
      name: "",
      venue: "",
      category: "",
      minPrice: "",
      maxPrice: "",
      startDate: "",
      endDate: "",
    };
    setFilters(empty);
    loadEvents();
  };

  const handleBookingSuccess = () => {
    setSelectedEvent(null);
    setToast("Tickets booked successfully! Check 'My Bookings' for details.");
    loadEvents(filters);
    setTimeout(() => setToast(null), 4000);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Upcoming Events</h1>
        <p className="mt-1 text-sm text-slate-400">
          Discover concerts, conferences, sports, and theatre near you.
        </p>
      </div>

      {toast && (
        <div className="mb-6 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          {toast}
        </div>
      )}

      {/* Search & Filter Bar */}
      <form
        onSubmit={handleSearch}
        className="mb-8 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="text"
            placeholder="Search event name..."
            value={filters.name}
            onChange={(e) => setFilters({ ...filters, name: e.target.value })}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />
          <input
            type="text"
            placeholder="Venue..."
            value={filters.venue}
            onChange={(e) => setFilters({ ...filters, venue: e.target.value })}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />
          <select
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
          >
            <option value="">All Categories</option>
            <option value="concert">Concert</option>
            <option value="conference">Conference</option>
            <option value="sports">Sports</option>
            <option value="theatre">Theatre</option>
          </select>
          <div className="flex gap-2">
            <input
              type="number"
              min={0}
              placeholder="Min $"
              value={filters.minPrice}
              onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
              className="w-1/2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
            <input
              type="number"
              min={0}
              placeholder="Max $"
              value={filters.maxPrice}
              onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
              className="w-1/2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>From:</span>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white focus:border-indigo-500 focus:outline-none"
            />
            <span>To:</span>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-1.5 rounded-xl border border-slate-700 px-3.5 py-2 text-sm text-slate-300 hover:bg-slate-800"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              <Search className="h-4 w-4" />
              Search
            </button>
          </div>
        </div>
      </form>

      {error && (
        <div className="mb-6 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-16 text-center text-slate-400">Loading events...</div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 py-16 text-center text-slate-400">
          No upcoming events match your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => {
            const isPast = new Date(event.dateTime) <= new Date();
            const isSoldOut = event.availableSeats <= 0;
            const disabled = isPast || isSoldOut;

            return (
              <div
                key={event.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/80 p-6 transition hover:border-indigo-500/40"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <span className="rounded-full bg-indigo-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-indigo-300">
                      {event.category}
                    </span>
                    <span className="font-mono text-xs text-slate-500">
                      {event.eventCode}
                    </span>
                  </div>

                  <h2 className="text-xl font-bold text-white">{event.name}</h2>

                  <div className="mt-3 space-y-2 text-sm text-slate-400">
                    <p className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-slate-500" />
                      {event.venue}
                    </p>
                    <p className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-slate-500" />
                      {new Date(event.dateTime).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="mt-6 border-t border-slate-800 pt-4">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-slate-500">Price</span>
                      <p className="text-lg font-bold text-white">
                        ${event.ticketPrice.toFixed(2)}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-slate-500">Seats Left</span>
                      <p
                        className={`text-sm font-semibold ${
                          isSoldOut
                            ? "text-rose-400"
                            : event.availableSeats < 10
                            ? "text-amber-400"
                            : "text-emerald-400"
                        }`}
                      >
                        {isSoldOut ? "Sold Out" : `${event.availableSeats} available`}
                      </p>
                    </div>
                  </div>

                  <button
                    disabled={disabled}
                    onClick={() => setSelectedEvent(event)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
                  >
                    <Ticket className="h-4 w-4" />
                    {isPast ? "Event Started" : isSoldOut ? "Sold Out" : "Book Tickets"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedEvent && (
        <BookModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onSuccess={handleBookingSuccess}
        />
      )}
    </div>
  );
}
