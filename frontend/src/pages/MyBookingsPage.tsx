import { useEffect, useState } from "react";
import { Calendar, MapPin, Ticket, XCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { Booking } from "../types";
import { bookingsApi } from "../lib/api";
import { Button } from "../components/Button";
import { StatusBadge } from "../components/StatusBadge";

export function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  const loadBookings = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await bookingsApi.getMine();
      setBookings(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancel = async (bookingId: number) => {
    setError(null);
    setCancellingId(bookingId);
    try {
      await bookingsApi.cancel(bookingId);
      await loadBookings();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to cancel booking");
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="bg-[#f6f9fc] py-10 px-4 sm:px-6 min-h-[calc(100vh-11rem)]">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-[10px] font-normal uppercase tracking-[0.06em] text-[#533afd]">
              Reservations
            </span>
            <h1 className="display-section mt-1 text-[32px] text-[#0d253d]">
              My Bookings
            </h1>
            <p className="mt-1 text-[15px] text-[#64748d]">
              Review your confirmed tickets and cancel upcoming reservations if plans change.
            </p>
          </div>
          <Link to="/">
            <Button variant="secondary" size="sm">
              Browse events
            </Button>
          </Link>
        </div>

        {error && (
          <div className="mb-6 rounded-[8px] border border-[#ea2261]/30 bg-[#ea2261]/10 px-4 py-3 text-[14px] text-[#ea2261]">
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-32 animate-pulse rounded-[12px] border border-[#e3e8ee] bg-white"
              />
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="rounded-[12px] border border-[#e3e8ee] bg-white p-12 text-center shadow-level-1">
            <p className="text-[18px] font-light text-[#0d253d]">
              You haven&apos;t booked any tickets yet.
            </p>
            <p className="mt-1 text-[14px] text-[#64748d]">
              Explore upcoming events to reserve your seats.
            </p>
            <Link to="/" className="mt-5 inline-block">
              <Button variant="primary" size="sm">
                Discover events
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => {
              const eventStarted = new Date(booking.event.dateTime) <= new Date();
              const canCancel = booking.status === "CONFIRMED" && !eventStarted;

              return (
                <div
                  key={booking.id}
                  className="flex flex-col justify-between gap-5 rounded-[12px] border border-[#e3e8ee] bg-white p-6 shadow-level-1 sm:flex-row sm:items-center"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge
                        tone={booking.status === "CONFIRMED" ? "emerald" : "neutral"}
                      >
                        {booking.status}
                      </StatusBadge>
                      <span className="tnum text-[11px] text-[#64748d]">
                        {booking.event.eventCode}
                      </span>
                    </div>

                    <h2 className="text-[20px] font-light tracking-[-0.2px] text-[#0d253d]">
                      {booking.event.name}
                    </h2>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-[#273951]">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#64748d]" />
                        {booking.event.venue}
                      </span>
                      <span className="tnum flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-[#64748d]" />
                        {new Date(booking.event.dateTime).toLocaleString()}
                      </span>
                      <span className="tnum flex items-center gap-1.5">
                        <Ticket className="h-3.5 w-3.5 text-[#64748d]" />
                        {booking.tickets} {booking.tickets === 1 ? "ticket" : "tickets"}
                      </span>
                    </div>

                    <p className="tnum text-[12px] text-[#64748d]">
                      Booked on {new Date(booking.bookingTime).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 border-t border-[#e3e8ee] pt-4 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                    <div className="text-left sm:text-right">
                      <span className="text-[11px] uppercase tracking-[0.06em] text-[#64748d]">
                        Total Paid
                      </span>
                      <p className="tnum text-[24px] font-light leading-tight text-[#0d253d]">
                        ${booking.totalPrice.toFixed(2)}
                      </p>
                    </div>

                    {canCancel && (
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleCancel(booking.id)}
                        disabled={cancellingId === booking.id}
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        {cancellingId === booking.id ? "Cancelling..." : "Cancel booking"}
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
