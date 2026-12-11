import React, { useEffect, useState } from "react";
import { Pencil, Plus, PlusCircle, Trash2 } from "lucide-react";
import { EventItem } from "../types";
import { eventsApi } from "../lib/api";
import { Button } from "../components/Button";
import { StatusBadge } from "../components/StatusBadge";
import { ConfirmModal } from "../components/ConfirmModal";

interface EventFormState {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: string;
  availableSeats: string;
}

const emptyForm: EventFormState = {
  eventCode: "",
  name: "",
  venue: "",
  category: "concert",
  dateTime: "",
  ticketPrice: "",
  availableSeats: "",
};

function toLocalInputValue(iso: string): string {
  const date = new Date(iso);
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

function generateEventCode(category: string): string {
  const prefix = category.slice(0, 3).toUpperCase() || "EVT";
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `EVT-${prefix}-${suffix}`;
}

export function AdminPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [form, setForm] = useState<EventFormState>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EventItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [seatInputs, setSeatInputs] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const loadEvents = async () => {
    setLoading(true);
    try {
      const data = await eventsApi.getUpcoming();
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

  const flashMessage = (msg: string) => {
    setMessage(msg);
    setTimeout(() => setMessage(null), 3500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const payload = {
        eventCode: form.eventCode.trim(),
        name: form.name.trim(),
        venue: form.venue.trim(),
        category: form.category.trim(),
        dateTime: new Date(form.dateTime).toISOString(),
        ticketPrice: Number(form.ticketPrice),
        availableSeats: Number(form.availableSeats),
      };

      if (editingId !== null) {
        await eventsApi.update(editingId, payload);
        flashMessage("Event updated successfully.");
      } else {
        await eventsApi.create(payload);
        flashMessage("Event created successfully.");
      }

      setForm(emptyForm);
      setEditingId(null);
      await loadEvents();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (event: EventItem) => {
    setEditingId(event.id);
    setForm({
      eventCode: event.eventCode,
      name: event.name,
      venue: event.venue,
      category: event.category,
      dateTime: toLocalInputValue(event.dateTime),
      ticketPrice: String(event.ticketPrice),
      availableSeats: String(event.availableSeats),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setError(null);
    setDeleting(true);
    try {
      await eventsApi.remove(deleteTarget.id);
      setDeleteTarget(null);
      flashMessage("Event deleted.");
      await loadEvents();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  const handleAddSeats = async (id: number) => {
    const seats = Number(seatInputs[id]);
    if (!Number.isInteger(seats) || seats < 1) {
      setError("Enter a whole number of seats (>= 1) to add.");
      return;
    }
    setError(null);
    try {
      await eventsApi.addSeats(id, seats);
      setSeatInputs((prev) => ({ ...prev, [id]: "" }));
      flashMessage(`Added ${seats} seats.`);
      await loadEvents();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add seats");
    }
  };

  const totalSeats = events.reduce((acc, ev) => acc + ev.availableSeats, 0);
  const inputClass =
    "min-h-[40px] w-full rounded-[6px] border border-[#a8c3de] bg-white px-3 py-2 text-[14px] text-[#0d253d] placeholder-[#64748d]/75 focus:border-[#533afd] focus:outline-none";

  return (
    <div className="bg-[#f6f9fc] pb-12 min-h-[calc(100vh-11rem)]">
      {/* Dark-app dashboard header band inspired by DESIGN.md */}
      <section className="bg-[#1c1e54] py-10 px-4 text-white sm:px-6">
        <div className="mx-auto flex max-w-[1200px] flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <span className="inline-block rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-normal uppercase tracking-[0.06em] text-[#b9b9f9]">
              Admin Console
            </span>
            <h1 className="display-section mt-2 text-[32px] text-white">
              Event Inventory &amp; Capacity
            </h1>
            <p className="mt-1 text-[14px] text-[#b9b9f9]">
              Create, edit, delete events, and allocate additional seats.
            </p>
          </div>

          <div className="flex gap-6">
            <div className="rounded-[12px] border border-white/15 bg-white/5 px-5 py-3">
              <span className="text-[11px] uppercase tracking-[0.06em] text-[#b9b9f9]">
                Upcoming Events
              </span>
              <p className="tnum mt-1 text-[26px] font-light text-white">
                {events.length}
              </p>
            </div>
            <div className="rounded-[12px] border border-white/15 bg-white/5 px-5 py-3">
              <span className="text-[11px] uppercase tracking-[0.06em] text-[#b9b9f9]">
                Available Seats
              </span>
              <p className="tnum mt-1 text-[26px] font-light text-white">
                {totalSeats}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1200px] px-4 pt-8 sm:px-6">
        {error && (
          <div className="mb-6 rounded-[8px] border border-[#ea2261]/30 bg-[#ea2261]/10 px-4 py-3 text-[14px] text-[#ea2261]">
            {error}
          </div>
        )}
        {message && (
          <div className="mb-6 rounded-[8px] border border-emerald-200 bg-emerald-50 px-4 py-3 text-[14px] text-emerald-800">
            {message}
          </div>
        )}

        {/* Create / Edit Event Card */}
        <form
          onSubmit={handleSubmit}
          className="mb-8 rounded-[12px] border border-[#e3e8ee] bg-white p-6 shadow-level-1"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[20px] font-light tracking-[-0.2px] text-[#0d253d]">
              {editingId !== null ? "Update Event" : "Add New Event"}
            </h2>
            {editingId !== null && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyForm);
                }}
                className="text-[13px] text-[#533afd] hover:text-[#4434d4]"
              >
                Cancel edit
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="flex gap-2">
              <input
                type="text"
                required
                placeholder="Event Code (e.g. EVT-001)"
                value={form.eventCode}
                onChange={(e) => setForm({ ...form, eventCode: e.target.value })}
                className={`tnum ${inputClass}`}
              />
              <Button
                type="button"
                variant="subtle"
                size="sm"
                onClick={() =>
                  setForm({ ...form, eventCode: generateEventCode(form.category) })
                }
                className="shrink-0"
              >
                Generate
              </Button>
            </div>
            <input
              type="text"
              required
              placeholder="Event Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputClass}
            />
            <input
              type="text"
              required
              placeholder="Venue"
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
              className={inputClass}
            />
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className={inputClass}
            >
              <option value="concert">Concert</option>
              <option value="conference">Conference</option>
              <option value="sports">Sports</option>
              <option value="theatre">Theatre</option>
            </select>
            <input
              type="datetime-local"
              required
              value={form.dateTime}
              onChange={(e) => setForm({ ...form, dateTime: e.target.value })}
              className={`tnum ${inputClass}`}
            />
            <div className="flex gap-3">
              <input
                type="number"
                min={0}
                step="0.01"
                required
                placeholder="Price ($)"
                value={form.ticketPrice}
                onChange={(e) => setForm({ ...form, ticketPrice: e.target.value })}
                className={`tnum ${inputClass}`}
              />
              <input
                type="number"
                min={0}
                step={1}
                required
                placeholder="Seats"
                value={form.availableSeats}
                onChange={(e) => setForm({ ...form, availableSeats: e.target.value })}
                className={`tnum ${inputClass}`}
              />
            </div>
          </div>

          <div className="mt-5 flex justify-end">
            <Button type="submit" variant="primary" disabled={saving}>
              <PlusCircle className="h-4 w-4" />
              {saving
                ? "Saving..."
                : editingId !== null
                ? "Save changes"
                : "Create event"}
            </Button>
          </div>
        </form>

        {/* Events Ledger */}
        <div className="overflow-hidden rounded-[12px] border border-[#e3e8ee] bg-white shadow-level-1">
          {loading ? (
            <div className="p-8 text-center text-[#64748d]">Loading events...</div>
          ) : events.length === 0 ? (
            <div className="p-8 text-center text-[#64748d]">
              No upcoming events found. Create one above.
            </div>
          ) : (
            <div className="divide-y divide-[#e3e8ee]">
              {events.map((ev) => (
                <div
                  key={ev.id}
                  className="flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="tnum text-[11px] font-normal text-[#533afd]">
                        {ev.eventCode}
                      </span>
                      <StatusBadge tone="indigo">{ev.category}</StatusBadge>
                    </div>
                    <h3 className="mt-1.5 text-[18px] font-light text-[#0d253d]">
                      {ev.name}
                    </h3>
                    <p className="tnum mt-0.5 text-[13px] text-[#64748d]">
                      {ev.venue} · {new Date(ev.dateTime).toLocaleString()} · $
                      {ev.ticketPrice.toFixed(2)} ·{" "}
                      <span className="text-emerald-700">
                        {ev.availableSeats} seats left
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="+ Seats"
                        value={seatInputs[ev.id] || ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === "" || /^\d+$/.test(val)) {
                            setSeatInputs((prev) => ({
                              ...prev,
                              [ev.id]: val,
                            }));
                          }
                        }}
                        className="tnum min-h-[36px] w-24 rounded-[6px] border border-[#a8c3de] bg-white px-2.5 py-1 text-[13px] text-[#0d253d] placeholder-[#64748d]/75 focus:border-[#533afd] focus:outline-none"
                      />
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => handleAddSeats(ev.id)}
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add
                      </Button>
                    </div>

                    <Button
                      type="button"
                      variant="subtle"
                      size="sm"
                      onClick={() => startEdit(ev)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      onClick={() => setDeleteTarget(ev)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {deleteTarget && (
        <ConfirmModal
          eyebrow="Confirm Deletion"
          title="Are you sure you want to delete this event?"
          description={
            <>
              <span className="font-normal text-[#0d253d]">{deleteTarget.name}</span>{" "}
              (<span className="tnum">{deleteTarget.eventCode}</span>) and its associated
              bookings will be permanently removed.
            </>
          }
          confirmLabel={deleting ? "Deleting..." : "Delete event"}
          confirmIcon={<Trash2 className="h-4 w-4" />}
          loading={deleting}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={confirmDelete}
        />
      )}
    </div>
  );
}
