import React, { useState } from "react";
import { Minus, Plus, Ticket, X } from "lucide-react";
import { EventItem } from "../types";
import { eventsApi } from "../lib/api";
import { Button } from "./Button";

interface BookModalProps {
  event: EventItem;
  onClose: () => void;
  onSuccess: () => void;
}

export function BookModal({ event, onClose, onSuccess }: BookModalProps) {
  // Store as string so the user can freely clear and type single-digit numbers
  const [ticketInput, setTicketInput] = useState("1");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parsedTickets = Number(ticketInput);
  const isValidCount =
    ticketInput.trim() !== "" &&
    Number.isInteger(parsedTickets) &&
    parsedTickets >= 1 &&
    parsedTickets <= event.availableSeats;

  const displayCount = Number.isFinite(parsedTickets) && parsedTickets > 0 ? parsedTickets : 0;
  const totalPrice = (event.ticketPrice * displayCount).toFixed(2);

  const stepTickets = (delta: number) => {
    const base = Number.isInteger(parsedTickets) && parsedTickets >= 1 ? parsedTickets : 1;
    const next = Math.min(event.availableSeats, Math.max(1, base + delta));
    setTicketInput(String(next));
    setError(null);
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidCount) {
      setError(`Enter a whole number between 1 and ${event.availableSeats}.`);
      return;
    }

    setError(null);
    setLoading(true);
    try {
      await eventsApi.book(event.id, parsedTickets);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Booking failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d253d]/45 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-[12px] border border-[#e3e8ee] bg-white p-6 shadow-level-2">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <span className="tnum text-[10px] uppercase tracking-[0.06em] text-[#533afd]">
              {event.eventCode}
            </span>
            <h2 className="mt-1 text-[22px] font-light tracking-[-0.22px] text-[#0d253d]">
              {event.name}
            </h2>
            <p className="tnum mt-1 text-[13px] text-[#64748d]">
              {event.venue} · {new Date(event.dateTime).toLocaleString()}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close booking dialog"
            onClick={onClose}
            className="rounded-full p-1.5 text-[#64748d] transition hover:bg-[#f6f9fc] hover:text-[#0d253d]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-[8px] border border-[#ea2261]/30 bg-[#ea2261]/10 px-3.5 py-2.5 text-[13px] text-[#ea2261]">
            {error}
          </div>
        )}

        <form onSubmit={handleConfirm} className="space-y-4">
          <div>
            <label className="mb-1.5 flex items-center justify-between text-[13px] text-[#273951]">
              <span>Number of tickets</span>
              <span className="tnum text-[#64748d]">
                {event.availableSeats} available
              </span>
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Decrease tickets"
                onClick={() => stepTickets(-1)}
                disabled={displayCount <= 1}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#a8c3de] text-[#0d253d] transition hover:border-[#533afd] hover:text-[#533afd] disabled:opacity-40"
              >
                <Minus className="h-4 w-4" />
              </button>

              <input
                type="text"
                inputMode="numeric"
                value={ticketInput}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "" || /^\d+$/.test(val)) {
                    setTicketInput(val);
                    setError(null);
                  }
                }}
                onBlur={() => {
                  if (ticketInput === "" || Number(ticketInput) < 1) {
                    setTicketInput("1");
                  }
                }}
                className="tnum min-h-[40px] flex-1 rounded-[6px] border border-[#a8c3de] bg-white px-3 py-2 text-center text-[15px] text-[#0d253d] focus:border-[#533afd] focus:outline-none"
              />

              <button
                type="button"
                aria-label="Increase tickets"
                onClick={() => stepTickets(1)}
                disabled={displayCount >= event.availableSeats}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#a8c3de] text-[#0d253d] transition hover:border-[#533afd] hover:text-[#533afd] disabled:opacity-40"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="rounded-[8px] border border-[#e3e8ee] bg-[#f6f9fc] p-4 space-y-2">
            <div className="flex items-center justify-between text-[13px] text-[#64748d]">
              <span>Price per ticket</span>
              <span className="tnum text-[#273951]">${event.ticketPrice.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between border-t border-[#e3e8ee] pt-2">
              <span className="text-[14px] text-[#0d253d]">Total</span>
              <span className="tnum text-[22px] font-light text-[#0d253d]">
                ${totalPrice}
              </span>
            </div>
          </div>

          <div className="flex gap-3 pt-1">
            <Button type="button" variant="subtle" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={loading || !isValidCount}
              className="flex-1"
            >
              <Ticket className="h-4 w-4" />
              {loading ? "Booking..." : "Confirm booking"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
