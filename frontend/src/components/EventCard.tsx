import { Calendar, MapPin, Ticket } from "lucide-react";
import { EventItem } from "../types";
import { Button } from "./Button";
import { StatusBadge } from "./StatusBadge";

interface EventCardProps {
  event: EventItem;
  onBook: (event: EventItem) => void;
}

export function EventCard({ event, onBook }: EventCardProps) {
  const isPast = new Date(event.dateTime) <= new Date();
  const isSoldOut = event.availableSeats <= 0;
  const disabled = isPast || isSoldOut;

  const formattedDate = new Date(event.dateTime).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const formattedTime = new Date(event.dateTime).toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <article className="flex flex-col justify-between rounded-[12px] border border-[#e3e8ee] bg-white p-6 shadow-level-1 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#a8c3de] hover:shadow-level-2">
      <div>
        <div className="mb-4 flex items-center justify-between gap-2">
          <StatusBadge tone="indigo">{event.category}</StatusBadge>
          <span className="tnum text-[11px] text-[#64748d]">{event.eventCode}</span>
        </div>

        <h2 className="text-[22px] font-light leading-[1.15] tracking-[-0.22px] text-[#0d253d]">
          {event.name}
        </h2>

        <div className="mt-4 space-y-2 text-[14px] text-[#273951]">
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-[#64748d]" />
            <span>{event.venue}</span>
          </p>
          <p className="tnum flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-[#64748d]" />
            <span>
              {formattedDate} · {formattedTime}
            </span>
          </p>
        </div>
      </div>

      <div className="mt-6 border-t border-[#e3e8ee] pt-4">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <span className="block text-[11px] uppercase tracking-[0.06em] text-[#64748d]">
              Ticket Price
            </span>
            <p className="tnum mt-0.5 text-[26px] font-light leading-none text-[#0d253d]">
              ${event.ticketPrice.toFixed(2)}
            </p>
          </div>
          <div className="text-right">
            {isPast ? (
              <StatusBadge tone="neutral">Started</StatusBadge>
            ) : isSoldOut ? (
              <StatusBadge tone="ruby">Sold Out</StatusBadge>
            ) : event.availableSeats < 10 ? (
              <StatusBadge tone="amber">
                <span className="tnum">{event.availableSeats} left</span>
              </StatusBadge>
            ) : (
              <StatusBadge tone="emerald">
                <span className="tnum">{event.availableSeats} available</span>
              </StatusBadge>
            )}
          </div>
        </div>

        <Button
          variant="primary"
          disabled={disabled}
          onClick={() => onBook(event)}
          className="w-full"
        >
          <Ticket className="h-4 w-4" />
          {isPast ? "Event Started" : isSoldOut ? "Sold Out" : "Book Tickets"}
        </Button>
      </div>
    </article>
  );
}
