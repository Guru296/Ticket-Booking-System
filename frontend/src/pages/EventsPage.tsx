import React, { useEffect, useState } from "react";
import { RotateCcw, Search } from "lucide-react";
import { EventItem, SearchFilters } from "../types";
import { eventsApi } from "../lib/api";
import { GradientMeshHero } from "../components/GradientMeshHero";
import { EventCard } from "../components/EventCard";
import { BookModal } from "../components/BookModal";
import { Button } from "../components/Button";

const CATEGORIES = ["concert", "conference", "sports", "theatre"] as const;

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

  const handleCategoryQuickFilter = (category: string) => {
    const next = { ...filters, category };
    setFilters(next);
    loadEvents(next);
  };

  const handleBookingSuccess = () => {
    setSelectedEvent(null);
    setToast("Tickets confirmed. View your reservation anytime in My Bookings.");
    loadEvents(filters);
    setTimeout(() => setToast(null), 4500);
  };

  const inputClass =
    "min-h-[40px] w-full rounded-[6px] border border-[#a8c3de] bg-white px-3 py-2 text-[14px] text-[#0d253d] placeholder-[#64748d]/75 focus:border-[#533afd] focus:outline-none";

  return (
    <div>
      {/* Upper-third atmospheric gradient mesh hero */}
      <GradientMeshHero>
        <div className="max-w-3xl">
          <span className="inline-block rounded-full bg-[#b9b9f9]/45 px-2.5 py-1 text-[10px] font-normal uppercase tracking-[0.06em] text-[#4434d4]">
            Upcoming Schedule
          </span>
          <h1 className="display-hero mt-4 text-[36px] text-[#0d253d] sm:text-[48px] lg:text-[56px]">
            Live experiences, effortlessly booked.
          </h1>
          <p className="mt-4 max-w-2xl text-[16px] text-[#273951]">
            Explore upcoming concerts, conferences, sports, and theatre with transparent pricing and real-time seat availability.
          </p>
        </div>

        {/* Floating Level-2 Search & Filter Panel */}
        <form
          onSubmit={handleSearch}
          className="mt-8 rounded-[12px] border border-[#e3e8ee] bg-white p-5 shadow-level-2"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="text"
              placeholder="Event name..."
              value={filters.name}
              onChange={(e) => setFilters({ ...filters, name: e.target.value })}
              className={inputClass}
            />
            <input
              type="text"
              placeholder="Venue..."
              value={filters.venue}
              onChange={(e) => setFilters({ ...filters, venue: e.target.value })}
              className={inputClass}
            />
            <select
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              className={inputClass}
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
                className={`tnum ${inputClass}`}
              />
              <input
                type="number"
                min={0}
                placeholder="Max $"
                value={filters.maxPrice}
                onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                className={`tnum ${inputClass}`}
              />
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#e3e8ee] pt-3">
            <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#64748d]">
              <span>Date range:</span>
              <input
                type="date"
                value={filters.startDate}
                onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                className="tnum min-h-[36px] rounded-[6px] border border-[#a8c3de] bg-white px-2.5 py-1 text-[13px] text-[#0d253d] focus:border-[#533afd] focus:outline-none"
              />
              <span>to</span>
              <input
                type="date"
                value={filters.endDate}
                onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                className="tnum min-h-[36px] rounded-[6px] border border-[#a8c3de] bg-white px-2.5 py-1 text-[13px] text-[#0d253d] focus:border-[#533afd] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <Button type="button" variant="subtle" size="sm" onClick={handleReset}>
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
              <Button type="submit" variant="primary" size="sm">
                <Search className="h-3.5 w-3.5" />
                Filter events
              </Button>
            </div>
          </div>
        </form>
      </GradientMeshHero>

      {/* Soft off-white discovery band */}
      <section className="bg-[#f6f9fc] py-12 px-4 sm:px-6">
        <div className="mx-auto max-w-[1200px]">
          {toast && (
            <div className="mb-6 rounded-[8px] border border-emerald-200 bg-emerald-50 px-4 py-3 text-[14px] text-emerald-800">
              {toast}
            </div>
          )}

          {error && (
            <div className="mb-6 rounded-[8px] border border-[#ea2261]/30 bg-[#ea2261]/10 px-4 py-3 text-[14px] text-[#ea2261]">
              {error}
            </div>
          )}

          <div className="mb-6 flex items-baseline justify-between">
            <h2 className="display-section text-[26px] text-[#0d253d]">
              Available Events
            </h2>
            <span className="tnum text-[13px] text-[#64748d]">
              {loading ? "Loading..." : `${events.length} upcoming`}
            </span>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-72 animate-pulse rounded-[12px] border border-[#e3e8ee] bg-white p-6"
                />
              ))}
            </div>
          ) : events.length === 0 ? (
            <div className="rounded-[12px] border border-[#e3e8ee] bg-white p-12 text-center shadow-level-1">
              <p className="text-[18px] font-light text-[#0d253d]">
                No upcoming events match your current filters.
              </p>
              <p className="mt-1 text-[14px] text-[#64748d]">
                Try clearing your search criteria or browse all categories.
              </p>
              <Button variant="secondary" size="sm" onClick={handleReset} className="mt-5">
                Show all upcoming events
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  onBook={(ev) => setSelectedEvent(ev)}
                />
              ))}
            </div>
          )}

          {/* Warm cream editorial interlude band */}
          <div className="mt-12 rounded-[12px] bg-[#f5e9d4] p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <span className="text-[10px] font-normal uppercase tracking-[0.06em] text-[#9b6829]">
                  Browse by Category
                </span>
                <h3 className="mt-1 text-[22px] font-light tracking-[-0.22px] text-[#0d253d]">
                  Jump straight to what you love
                </h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <Button
                    key={cat}
                    type="button"
                    variant={filters.category === cat ? "dark" : "subtle"}
                    size="sm"
                    onClick={() => handleCategoryQuickFilter(cat)}
                    className="capitalize"
                  >
                    {cat}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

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
