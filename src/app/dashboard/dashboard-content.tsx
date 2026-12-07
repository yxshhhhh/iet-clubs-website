
"use client";

import { useEffect, useState } from "react";

type Application = {
  id: string;
  club_slug: string;
  full_name: string;
  email: string;
  department: string;
  year_of_study: string;
  status: string;
  created_at: string;
};

type Registration = {
  id: string;
  event_slug: string;
  full_name: string;
  email: string;
  department: string;
  year_of_study: string;
  status: string;
  created_at: string;
};

type Event = {
  slug: string;
  title: string;
  clubSlug: string;
};

type DashboardData = {
  staff: {
    role: string;
    clubSlugs: string[];
  };
  statistics: {
    totalApplications: number;
    totalRegistrations: number;
  };
  applications: Application[];
  registrations: Registration[];
  events: Event[];
};

const clubNames: Record<string, string> = {
  technical: "Technical",
  sports: "Sports",
  media: "Media",
  literature: "Literature",
  cultural: "Cultural",
};

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function Status({ value }: { value: string }) {
  const styles: Record<string, string> = {
    approved: "bg-emerald-500/10 text-emerald-400 ring-emerald-500/20",
    registered: "bg-emerald-500/10 text-emerald-400 ring-emerald-500/20",
    rejected: "bg-red-500/10 text-red-400 ring-red-500/20",
    cancelled: "bg-red-500/10 text-red-400 ring-red-500/20",
    pending: "bg-amber-500/10 text-amber-400 ring-amber-500/20",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium capitalize ring-1 ring-inset ${
        styles[value] ?? "bg-zinc-500/10 text-zinc-400 ring-zinc-500/20"
      }`}
    >
      {value}
    </span>
  );
}

function SectionHeading({
  title,
  subtitle,
  count,
}: {
  title: string;
  subtitle: string;
  count?: string;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-white">
          {title}
        </h2>
        <p className="mt-1 text-sm text-zinc-500">{subtitle}</p>
      </div>

      {count && (
        <span className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-zinc-400">
          {count}
        </span>
      )}
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="px-6 py-12 text-center">
      <p className="text-sm text-zinc-500">{message}</p>
    </div>
  );
}

export default function DashboardContent() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/staff/overview", {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(
          response.status === 401
            ? "Your session has expired. Please log in again."
            : "Unable to load dashboard data."
        );
      }

      const result: DashboardData = await response.json();
      setData(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-5 sm:grid-cols-2">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="h-36 animate-pulse rounded-2xl border border-white/10 bg-white/[0.04]"
            />
          ))}
        </div>

        <div className="h-72 animate-pulse rounded-2xl border border-white/10 bg-white/[0.04]" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-red-500/20 bg-red-500/[0.06] p-8">
        <h2 className="font-semibold text-red-400">
          Unable to load dashboard
        </h2>

        <p className="mt-2 text-sm text-zinc-400">
          {error || "Dashboard data is unavailable."}
        </p>

        <button
          onClick={loadDashboard}
          className="mt-5 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-black transition hover:bg-zinc-200"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-12">

      {/* Statistics */}
      <section>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Overview
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              A snapshot of your campus activity.
            </p>
          </div>

          <span className="flex items-center gap-2 text-xs text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Live data
          </span>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">

          {/* Applications card */}
          <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#111114] p-6 transition duration-300 hover:-translate-y-1 hover:border-blue-500/40">
            <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-blue-500/10 blur-3xl transition group-hover:bg-blue-500/20" />

            <div className="relative">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-zinc-400">
                  Club applications
                </p>

                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-lg text-blue-400">
                  A
                </span>
              </div>

              <p className="mt-6 text-4xl font-semibold tracking-tight text-white">
                {data.statistics.totalApplications}
              </p>

              <p className="mt-2 text-xs text-zinc-500">
                Total applications received
              </p>
            </div>
          </div>

          {/* Registrations card */}
          <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#111114] p-6 transition duration-300 hover:-translate-y-1 hover:border-violet-500/40">
            <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-violet-500/10 blur-3xl transition group-hover:bg-violet-500/20" />

            <div className="relative">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-zinc-400">
                  Event registrations
                </p>

                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 text-lg text-violet-400">
                  E
                </span>
              </div>

              <p className="mt-6 text-4xl font-semibold tracking-tight text-white">
                {data.statistics.totalRegistrations}
              </p>

              <p className="mt-2 text-xs text-zinc-500">
                Total event registrations received
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Applications */}
      <section>
        <SectionHeading
          title="Club applications"
          subtitle="Recently submitted student applications."
          count="Latest 5"
        />

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111114]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.035] text-xs uppercase tracking-wider text-zinc-500">
                  <th className="px-6 py-4 font-medium">Student</th>
                  <th className="px-6 py-4 font-medium">Club</th>
                  <th className="px-6 py-4 font-medium">Department</th>
                  <th className="px-6 py-4 font-medium">Date</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                </tr>
              </thead>

              <tbody>
                {data.applications.map((application) => (
                  <tr
                    key={application.id}
                    className="border-b border-white/[0.06] transition hover:bg-white/[0.025] last:border-0"
                  >
                    <td className="px-6 py-5">
                      <p className="font-medium text-zinc-100">
                        {application.full_name}
                      </p>
                      <p className="mt-1 text-xs text-zinc-500">
                        {application.email}
                      </p>
                    </td>

                    <td className="px-6 py-5 text-zinc-300">
                      {clubNames[application.club_slug] ?? application.club_slug}
                    </td>

                    <td className="px-6 py-5 uppercase text-zinc-400">
                      {application.department}
                    </td>

                    <td className="whitespace-nowrap px-6 py-5 text-zinc-400">
                      {formatDate(application.created_at)}
                    </td>

                    <td className="px-6 py-5">
                      <Status value={application.status} />
                    </td>
                  </tr>
                ))}

                {data.applications.length === 0 && (
                  <tr>
                    <td colSpan={5}>
                      <EmptyState message="No club applications have been received yet." />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Registrations */}
      <section>
        <SectionHeading
          title="Event registrations"
          subtitle="Students registered for campus events."
          count="Latest 5"
        />

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111114]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.035] text-xs uppercase tracking-wider text-zinc-500">
                  <th className="px-6 py-4 font-medium">Student</th>
                  <th className="px-6 py-4 font-medium">Event</th>
                  <th className="px-6 py-4 font-medium">Department</th>
                  <th className="px-6 py-4 font-medium">Date</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                </tr>
              </thead>

              <tbody>
                {data.registrations.map((registration) => {
                  const event = data.events.find(
                    (item) => item.slug === registration.event_slug
                  );

                  return (
                    <tr
                      key={registration.id}
                      className="border-b border-white/[0.06] transition hover:bg-white/[0.025] last:border-0"
                    >
                      <td className="px-6 py-5">
                        <p className="font-medium text-zinc-100">
                          {registration.full_name}
                        </p>
                        <p className="mt-1 text-xs text-zinc-500">
                          {registration.email}
                        </p>
                      </td>

                      <td className="px-6 py-5 text-zinc-300">
                        {event?.title ?? registration.event_slug}
                      </td>

                      <td className="px-6 py-5 uppercase text-zinc-400">
                        {registration.department}
                      </td>

                      <td className="whitespace-nowrap px-6 py-5 text-zinc-400">
                        {formatDate(registration.created_at)}
                      </td>

                      <td className="px-6 py-5">
                        <Status value={registration.status} />
                      </td>
                    </tr>
                  );
                })}

                {data.registrations.length === 0 && (
                  <tr>
                    <td colSpan={5}>
                      <EmptyState message="No event registrations have been received yet." />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Events */}
      <section>
        <SectionHeading
          title="Campus events"
          subtitle="Events currently available in the system."
          count={`${data.events.length} events`}
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.events.map((event, index) => (
            <div
              key={event.slug}
              className="group rounded-2xl border border-white/10 bg-[#111114] p-6 transition duration-300 hover:-translate-y-1 hover:border-white/20 hover:bg-[#17171b]"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.06] text-sm font-semibold text-zinc-300">
                  0{index + 1}
                </span>

                <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-400">
                  {clubNames[event.clubSlug] ?? event.clubSlug}
                </span>
              </div>

              <h3 className="mt-6 font-medium leading-6 text-white transition group-hover:text-blue-300">
                {event.title}
              </h3>

              <p className="mt-2 text-xs text-zinc-500">
                {event.slug}
              </p>
            </div>
          ))}

          {data.events.length === 0 && (
            <div className="col-span-full rounded-2xl border border-white/10 bg-[#111114]">
              <EmptyState message="No events are currently available." />
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
