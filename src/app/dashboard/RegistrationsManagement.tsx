
"use client";

import { useCallback, useEffect, useState } from "react";

type Registration = {
  id: string;
  event_slug: string;
  full_name: string;
  student_id: string;
  email: string;
  phone: string | null;
  department: string;
  year_of_study: string;
  status: string;
  created_at: string;
};

type EventOption = {
  slug: string;
  title: string;
  club_slug: string;
};

type Pagination = {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

type ApiResponse = {
  registrations: Registration[];
  events: EventOption[];
  pagination: Pagination;
  error?: string;
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function RegistrationsManagement() {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [events, setEvents] = useState<EventOption[]>([]);

  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    pageSize: 20,
    total: 0,
    totalPages: 0,
  });

  const [search, setSearch] = useState("");
  const [selectedEvent, setSelectedEvent] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");

  const [selectedRegistration, setSelectedRegistration] =
    useState<Registration | null>(null);

  const loadRegistrations = useCallback(
    async (page = 1) => {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams({
          page: String(page),
        });

        if (search.trim()) {
          params.set("search", search.trim());
        }

        if (selectedEvent) {
          params.set("event", selectedEvent);
        }

        const response = await fetch(
          `/api/staff/registrations?${params.toString()}`
        );

        const result = (await response.json()) as ApiResponse;

        if (!response.ok) {
          throw new Error(
            result.error || "Could not load registrations."
          );
        }

        setRegistrations(result.registrations);
        setEvents(result.events);
        setPagination(result.pagination);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    },
    [search, selectedEvent]
  );

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void loadRegistrations(1);
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [loadRegistrations]);

  const selectedEventTitle = (slug: string) =>
    events.find((event) => event.slug === slug)?.title ?? slug;

  const exportRegistrations = async (eventSlug: string) => {
    setExporting(true);
    setExportError("");

    try {
      const response = await fetch(
        `/api/staff/registrations/export?event=${encodeURIComponent(eventSlug)}`
      );

      if (!response.ok) {
        let message = "Could not export registrations.";

        try {
          const result = await response.json();
          message = result.error || message;
        } catch {
          // Keep the default error message.
        }

        throw new Error(message);
      }

      const blob = await response.blob();
      const objectUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = objectUrl;
      link.download = `registrations-${eventSlug}.docx`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(objectUrl);
    } catch (err) {
      setExportError(
        err instanceof Error
          ? err.message
          : "Something went wrong while exporting."
      );
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-white">
              Registration management
            </h2>

            <p className="mt-1 text-sm text-zinc-500">
              Search, filter and view students registered for campus events.
            </p>
          </div>

          <span className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-1.5 text-xs text-zinc-400">
            {pagination.total} registrations
          </span>
        </div>

        <div className="mb-5 grid gap-3 sm:grid-cols-2">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, email or student ID..."
            className="w-full rounded-xl border border-white/[0.08] bg-[#14151d] px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-400/50"
          />

          <select
            value={selectedEvent}
            onChange={(event) => setSelectedEvent(event.target.value)}
            className="w-full rounded-xl border border-white/[0.08] bg-[#14151d] px-4 py-3 text-sm text-white outline-none focus:border-violet-400/50"
          >
            <option value="">All events</option>

            {events.map((event) => (
              <option key={event.slug} value={event.slug}>
                {event.title}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-5 rounded-2xl border border-white/[0.08] bg-[#14151d] p-5">
          <h3 className="text-sm font-semibold text-white">
            Export event registrations
          </h3>

          <p className="mt-1 text-xs text-zinc-500">
            Download a separate Word document containing registrations for each event.
          </p>

          {exportError && (
            <div className="mt-4 rounded-xl border border-red-500/20 bg-red-500/[0.06] p-3 text-sm text-red-400">
              {exportError}
            </div>
          )}

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {events.length === 0 ? (
              <p className="text-sm text-zinc-500">
                No accessible events available.
              </p>
            ) : (
              events.map((event) => (
                <div
                  key={event.slug}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-white/[0.018] p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-zinc-200">
                      {event.title}
                    </p>

                    <p className="mt-1 text-xs text-zinc-500">
                      {event.club_slug}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      void exportRegistrations(event.slug)
                    }
                    disabled={exporting}
                    className="shrink-0 rounded-lg border border-violet-400/30 bg-violet-400/10 px-3 py-2 text-xs font-medium text-violet-300 transition hover:bg-violet-400/20 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {exporting ? "Preparing..." : "↓ DOCX"}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/[0.06] p-4 text-sm text-red-400">
            {error}
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#14151d]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.08] bg-white/[0.035] text-xs uppercase tracking-wider text-zinc-500">
                  <th className="px-5 py-4 font-medium">Student</th>
                  <th className="px-5 py-4 font-medium">Student ID</th>
                  <th className="px-5 py-4 font-medium">Event</th>
                  <th className="px-5 py-4 font-medium">Department</th>
                  <th className="px-5 py-4 font-medium">Registered</th>
                  <th className="px-5 py-4 font-medium">Details</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-12 text-center text-zinc-500"
                    >
                      Loading registrations...
                    </td>
                  </tr>
                ) : registrations.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-12 text-center text-zinc-500"
                    >
                      No registrations found.
                    </td>
                  </tr>
                ) : (
                  registrations.map((registration) => (
                    <tr
                      key={registration.id}
                      className="border-b border-white/[0.06] last:border-0 hover:bg-white/[0.018]"
                    >
                      <td className="px-5 py-4">
                        <p className="font-medium text-zinc-100">
                          {registration.full_name}
                        </p>

                        <p className="mt-1 text-xs text-zinc-500">
                          {registration.email}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-zinc-400">
                        {registration.student_id}
                      </td>

                      <td className="px-5 py-4 text-zinc-300">
                        {selectedEventTitle(registration.event_slug)}
                      </td>

                      <td className="px-5 py-4 text-zinc-400">
                        {registration.department}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-zinc-400">
                        {formatDate(registration.created_at)}
                      </td>

                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedRegistration(registration)
                          }
                          className="rounded-lg border border-white/[0.08] px-3 py-2 text-xs text-violet-400 transition hover:border-violet-400/40 hover:bg-violet-400/10"
                        >
                          View details
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-zinc-500">
            Page {pagination.page} of {Math.max(1, pagination.totalPages)}
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={loading || pagination.page <= 1}
              onClick={() => void loadRegistrations(pagination.page - 1)}
              className="rounded-lg border border-white/[0.08] px-4 py-2 text-sm text-zinc-300 transition hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <button
              type="button"
              disabled={
                loading ||
                pagination.page >= pagination.totalPages
              }
              onClick={() => void loadRegistrations(pagination.page + 1)}
              className="rounded-lg border border-white/[0.08] px-4 py-2 text-sm text-zinc-300 transition hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </section>

      {selectedRegistration && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setSelectedRegistration(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="registration-details-title"
            className="w-full max-w-lg rounded-2xl border border-white/[0.08] bg-[#14151d] p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-violet-400">
                  Registration details
                </p>

                <h3
                  id="registration-details-title"
                  className="mt-2 text-xl font-semibold text-white"
                >
                  {selectedRegistration.full_name}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedRegistration(null)}
                className="rounded-lg border border-white/[0.08] px-3 py-2 text-sm text-zinc-400 hover:text-white"
              >
                Close
              </button>
            </div>

            <div className="mt-6 space-y-4">
              {[
                ["Student ID", selectedRegistration.student_id],
                ["Email", selectedRegistration.email],
                ["Phone", selectedRegistration.phone || "Not provided"],
                ["Department", selectedRegistration.department],
                ["Year of study", selectedRegistration.year_of_study],
                ["Event", selectedEventTitle(selectedRegistration.event_slug)],
                ["Registered on", formatDate(selectedRegistration.created_at)],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex flex-col gap-1 border-b border-white/[0.06] pb-3 sm:flex-row sm:justify-between"
                >
                  <span className="text-sm text-zinc-500">
                    {label}
                  </span>

                  <span className="text-sm text-zinc-200 sm:text-right">
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
