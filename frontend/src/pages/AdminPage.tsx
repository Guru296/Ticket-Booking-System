import React, { useEffect, useState } from "react";
import { Pencil, Plus, PlusCircle, Trash2 } from "lucide-react";
import { EventItem } from "../types";
import { eventsApi } from "../lib/api";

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

export function AdminPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [form, setForm] = useState<EventFormState>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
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

  const handleDelete = async (id: number) => {
    setError(null);
    try {
      await eventsApi.remove(id);
      flashMessage("Event deleted.");
      await loadEvents();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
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

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Admin Event Management</h1>
        <p className="mt-1 text-sm text-slate-400">
          Create, edit, delete events, and allocate additional seats.
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}
      {message && (
        <div className="mb-6 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          {message}
        </div>
      )}

      {/* Create / Edit Form */}
      <form
        onSubmit={handleSubmit}
        className="mb-10 rounded-2xl border border-slate-800 bg-slate-900/80 p-6"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">
            {editingId !== null ? "Update Event" : "Add New Event"}
          </h2>
          {editingId !== null && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
              }}
              className="text-xs text-slate-400 hover:text-white"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <input
            type="text"
            required
            placeholder="Event Code (e.g. EVT-001)"
            value={form.eventCode}
            onChange={(e) => setForm({ ...form, eventCode: e.target.value })}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />
          <input
            type="text"
            required
            placeholder="Event Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />
          <input
            type="text"
            required
            placeholder="Venue"
            value={form.venue}
            onChange={(e) => setForm({ ...form, venue: e.target.value })}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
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
            className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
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
              className="w-1/2 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
            <input
              type="number"
              min={0}
              step={1}
              required
              placeholder="Seats"
              value={form.availableSeats}
              onChange={(e) => setForm({ ...form, availableSeats: e.target.value })}
              className="w-1/2 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            <PlusCircle className="h-4 w-4" />
            {saving
              ? "Saving..."
              : editingId !== null
              ? "Save Changes"
              : "Create Event"}
          </button>
        </div>
      </form>

      {/* Events Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60">
        {loading ? (
          <div className="p-8 text-center text-slate-400">Loading events...</div>
        ) : events.length === 0 ? (
          <div className="p-8 text-center text-slate-400">No upcoming events found.</div>
        ) : (
          <div className="divide-y divide-slate-800">
            {events.map((ev) => (
              <div
                key={ev.id}
                className="flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-indigo-400">
                      {ev.eventCode}
                    </span>
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-[11px] uppercase text-slate-300">
                      {ev.category}
                    </span>
                  </div>
                  <h3 className="mt-1 text-base font-bold text-white">{ev.name}</h3>
                  <p className="text-xs text-slate-400">
                    {ev.venue} • {new Date(ev.dateTime).toLocaleString()} • $
                    {ev.ticketPrice.toFixed(2)} •{" "}
                    <span className="text-emerald-400">
                      {ev.availableSeats} seats left
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={1}
                      step={1}
                      placeholder="+Seats"
                      value={seatInputs[ev.id] || ""}
                      onChange={(e) =>
                        setSeatInputs((prev) => ({
                          ...prev,
                          [ev.id]: e.target.value,
                        }))
                      }
                      className="w-24 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddSeats(ev.id)}
                      className="flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => startEdit(ev)}
                    className="flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(ev.id)}
                    className="flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
