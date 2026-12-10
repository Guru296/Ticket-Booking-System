import { Ticket } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-[#e3e8ee] bg-white py-12 px-4 sm:px-6">
      <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2 text-[14px] font-normal text-[#0d253d]">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#533afd] text-white">
            <Ticket className="h-3.5 w-3.5" />
          </span>
          <span>EventPulse</span>
        </div>
        <p className="tnum text-[13px] text-[#64748d]">
          Event Ticket Booking System · Real-time seat reservation &amp; instant cancellation
        </p>
      </div>
    </footer>
  );
}
