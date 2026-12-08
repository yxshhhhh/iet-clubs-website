
"use client";

import { useState } from "react";

const clubs = [
  { value: "technical", label: "Technical" },
  { value: "sports", label: "Sports" },
  { value: "media", label: "Media" },
  { value: "literature", label: "Literature" },
  { value: "cultural", label: "Cultural" },
];

type Props = {
  allowedClubs: string[];
  isAdmin: boolean;
  onClose: () => void;
  onCreated: () => void;
};

export default function CreateEventForm({
  allowedClubs,
  isAdmin,
  onClose,
  onCreated,
}: Props) {
  const availableClubs = isAdmin
    ? clubs
    : clubs.filter((club) => allowedClubs.includes(club.value));

  const [form, setForm] = useState({
    title: "",
    club_slug: availableClubs[0]?.value ?? "",
    category: "",
    description: "",
    event_date: "",
    event_time: "",
    location: "",
    registration_deadline: "",
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function update(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const response = await fetch("/api/staff/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          registration_deadline: form.registration_deadline
            ? new Date(form.registration_deadline).toISOString()
            : null,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not create event.");
      }

      onCreated();
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none focus:border-blue-400/50";

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-event-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#111114] p-6 shadow-2xl sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-blue-400">
              Event management
            </p>
            <h2
              id="create-event-title"
              className="mt-2 text-xl font-semibold text-white"
            >
              Create a new event
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              New events are created with registration closed.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/10 px-3 py-2 text-sm text-zinc-400 hover:text-white"
          >
            Close
          </button>
        </div>

        {error && (
          <p className="mb-5 rounded-xl border border-red-500/20 bg-red-500/[0.06] p-3 text-sm text-red-400">
            {error}
          </p>
        )}

        <form onSubmit={submit} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="mb-2 block text-xs text-zinc-400">
                Event title
              </span>
              <input
                required
                maxLength={150}
                value={form.title}
                onChange={(e) => update("title", e.target.value)}
                className={inputClass}
                placeholder="Enter event title"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-xs text-zinc-400">
                Club
              </span>
              <select
                required
                value={form.club_slug}
                onChange={(e) => update("club_slug", e.target.value)}
                className={inputClass}
              >
                {availableClubs.map((club) => (
                  <option
                    key={club.value}
                    value={club.value}
                    className="bg-[#111114]"
                  >
                    {club.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-xs text-zinc-400">
                Category
              </span>
              <input
                required
                maxLength={80}
                value={form.category}
                onChange={(e) => update("category", e.target.value)}
                className={inputClass}
                placeholder="Workshop, Competition..."
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-xs text-zinc-400">
                Event date
              </span>
              <input
                required
                type="date"
                value={form.event_date}
                onChange={(e) => update("event_date", e.target.value)}
                className={inputClass}
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-xs text-zinc-400">
                Event time
              </span>
              <input
                required
                type="time"
                value={form.event_time}
                onChange={(e) => update("event_time", e.target.value)}
                className={inputClass}
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="mb-2 block text-xs text-zinc-400">
                Location
              </span>
              <input
                required
                maxLength={200}
                value={form.location}
                onChange={(e) => update("location", e.target.value)}
                className={inputClass}
                placeholder="Event venue"
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="mb-2 block text-xs text-zinc-400">
                Registration deadline (optional)
              </span>
              <input
                type="datetime-local"
                value={form.registration_deadline}
                onChange={(e) =>
                  update("registration_deadline", e.target.value)
                }
                className={inputClass}
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="mb-2 block text-xs text-zinc-400">
                Description
              </span>
              <textarea
                required
                maxLength={5000}
                rows={5}
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
                className={inputClass}
                placeholder="Describe the event..."
              />
            </label>
          </div>

          <div className="flex flex-wrap justify-end gap-3 border-t border-white/10 pt-6">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/10 px-5 py-3 text-sm text-zinc-300 hover:bg-white/5"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || availableClubs.length === 0}
              className="rounded-xl bg-blue-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Creating..." : "Create event"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

