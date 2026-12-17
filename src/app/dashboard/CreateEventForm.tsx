
"use client";

import { useState } from "react";

const clubs = [
  { value: "technical", label: "Technical" },
  { value: "sports", label: "Sports" },
  { value: "media", label: "Media" },
  { value: "literature", label: "Literature" },
  { value: "cultural", label: "Cultural" },
];

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const allowedTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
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
    rules: "",
    event_date: "",
    event_time: "",
    location: "",
    registration_deadline: "",
  });

  const [poster, setPoster] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState(false);
  const [error, setError] = useState("");

  function update(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function selectPoster(file: File | null) {
    setError("");

    if (!file) {
      setPoster(null);
      return;
    }

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPEG, PNG, and WebP images are allowed.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Poster size must not exceed 5 MB.");
      return;
    }

    setPoster(file);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (created || saving) return;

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

      setCreated(true);
      onCreated();

      if (poster) {
        const posterData = new FormData();
        posterData.append("poster", poster);

        const posterResponse = await fetch(
          `/api/staff/events/${encodeURIComponent(result.event.slug)}/poster`,
          {
            method: "POST",
            body: posterData,
          }
        );

        const posterResult = await posterResponse.json();

        if (!posterResponse.ok) {
          setError(
            `Event created successfully, but poster upload failed: ${
              posterResult.error || "Please upload it from event editing."
            }`
          );
          return;
        }
      }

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
    "w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm text-white outline-none transition focus:border-violet-400/50";

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-start justify-center overflow-y-auto overscroll-contain bg-black/85 p-3 pt-4 backdrop-blur-md sm:items-center sm:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-event-title"
        className="my-auto max-h-[calc(100dvh-2rem)] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-2xl border border-white/[0.08] bg-[#14151d] p-5 shadow-2xl sm:max-h-[calc(100dvh-3rem)] sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-violet-400">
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
            className="rounded-lg border border-white/[0.08] px-3 py-2 text-sm text-zinc-400 hover:text-white"
          >
            Close
          </button>
        </div>

        {error && (
          <p
            role="alert"
            className="mb-5 rounded-xl border border-red-500/20 bg-red-500/[0.06] p-3 text-sm text-red-400"
          >
            {error}
          </p>
        )}

        {created && (
          <p className="mb-5 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] p-3 text-sm text-emerald-400">
            Event created successfully. You can close this window.
          </p>
        )}

        <form onSubmit={submit} className="space-y-5">
          <fieldset disabled={created || saving} className="space-y-5">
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
                  
                  value={form.club_slug}
                  onChange={(e) => update("club_slug", e.target.value)}
                  className={inputClass}
                >
                  {availableClubs.map((club) => (
                    <option
                      key={club.value}
                      value={club.value}
                      className="bg-[#14151d]"
                    >
                      {club.label}
                    </option>
                  ))}
                    {isAdmin && (
                    <option value="" className="bg-[#14151d]">
                      No club (Events page only)
                    </option>
                  )}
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

              <label className="block sm:col-span-2">
                <span className="mb-2 block text-xs text-zinc-400">
                  Event rules (optional)
                </span>

                <textarea
                  maxLength={5000}
                  rows={5}
                  value={form.rules}
                  onChange={(e) => update("rules", e.target.value)}
                  className={inputClass}
                  placeholder={"Enter event rules...\n\nYou can use a new line for each rule."}
                />

                <span className="mt-2 block text-xs text-zinc-600">
                  Leave empty if the event has no special rules.
                </span>
              </label>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-xs text-zinc-400">
                  Event poster (optional)
                </label>

                <div className="rounded-xl border border-dashed border-white/15 bg-white/[0.02] p-4">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) =>
                      selectPoster(e.target.files?.[0] ?? null)
                    }
                    className="block w-full text-sm text-zinc-400 file:mr-4 file:rounded-lg file:border-0 file:bg-violet-500/15 file:px-4 file:py-2 file:text-sm file:font-medium file:text-violet-300 hover:file:bg-violet-500/25"
                  />

                  {poster ? (
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <p className="min-w-0 truncate text-xs text-zinc-400">
                        Selected: {poster.name}
                      </p>

                      <button
                        type="button"
                        onClick={() => setPoster(null)}
                        className="shrink-0 text-xs text-red-400 hover:text-red-300"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <p className="mt-3 text-xs text-zinc-600">
                      JPEG, PNG or WebP · Maximum 5 MB
                    </p>
                  )}
                </div>
              </div>
            </div>
          </fieldset>

          <div className="flex flex-wrap justify-end gap-3 border-t border-white/[0.08] pt-6">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/[0.08] px-5 py-3 text-sm text-zinc-300 hover:bg-white/5"
            >
              {created ? "Close" : "Cancel"}
            </button>

            {!created && (
              <button
                type="submit"
                disabled={saving || availableClubs.length === 0}
                className="rounded-xl bg-violet-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Creating event..." : "Create event"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
