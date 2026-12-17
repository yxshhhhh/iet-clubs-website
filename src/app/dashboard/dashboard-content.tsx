
"use client";
import ClubProfileManagement from "./ClubProfileManagement";
import GalleryManagement from "./GalleryManagement";
import RegistrationsManagement from "./RegistrationsManagement";
import CreateEventForm from "./CreateEventForm";
import { useEffect, useMemo, useState } from "react";
import StaffManagement from "./StaffManagement";
import AnnouncementManagement from "./AnnouncementManagement";

type Application = {
  id: string;
  club_slug: string;
  full_name: string;
  student_id: string;
  email: string;
  phone: string | null;
  department: string;
  year_of_study: string;
  reason: string;
  event_ideas: string | null;
  status: "pending" | "approved" | "rejected";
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
  category: string;
  description: string;
  rules: string | null;
  posterUrl: string | null;
  eventDate: string | null;
  eventTime: string | null;
  location: string;
  registrationDeadline: string | null;
  registrationStatus: "open" | "closed";
  eventStatus: "upcoming" | "completed" | "cancelled" | "archived";
};

type EventForm = {
  title: string;
  category: string;
  description: string;
  rules: string;
  eventDate: string;
  eventTime: string;
  location: string;
  registrationDeadline: string;
  registrationStatus: "open" | "closed";
  eventStatus: "upcoming" | "completed" | "cancelled" | "archived";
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

type ApplicationFilter = "all" | "pending" | "approved" | "rejected";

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
        <span className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-1.5 text-xs text-zinc-400">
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
  const [filter, setFilter] = useState<ApplicationFilter>("all");
  const [search, setSearch] = useState("");
  const [selectedApplication, setSelectedApplication] =
    useState<Application | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [eventSaving, setEventSaving] = useState(false);
  const [eventError, setEventError] = useState("");
  const [eventSuccess, setEventSuccess] = useState("");
  const [eventForm, setEventForm] = useState<EventForm | null>(null);
  const [posterFile, setPosterFile] = useState<File | null>(null);
  const [posterUploading, setPosterUploading] = useState(false);

  const [createEventOpen, setCreateEventOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("overview");

  // Keep the page behind an open dialog from scrolling.
  useEffect(() => {
    const dialogOpen = createEventOpen || Boolean(selectedEvent);
    if (!dialogOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [createEventOpen, selectedEvent]);

  function openEventEditor(event: Event) {
    setSelectedEvent(event);
    setEventError("");
    setEventSuccess("");

    const deadline = event.registrationDeadline
      ? new Date(event.registrationDeadline)
      : null;

    const localDeadline = deadline
      ? new Date(
          deadline.getTime() - deadline.getTimezoneOffset() * 60000
        )
          .toISOString()
          .slice(0, 16)
      : "";
    setPosterFile(null);
    setEventForm({
      title: event.title,
      category: event.category,
      description: event.description,
      rules: event.rules ?? "",
      eventDate: event.eventDate ?? "",
      eventTime: event.eventTime?.slice(0, 5) ?? "",
      location: event.location,
      registrationDeadline: localDeadline,
      registrationStatus: event.registrationStatus,
      eventStatus: event.eventStatus,
    });
  }

  async function saveEventChanges() {
    if (!selectedEvent || !eventForm) return;

    setEventSaving(true);
    setEventError("");
    setEventSuccess("");

    try {
      const response = await fetch(
        `/api/staff/events/${encodeURIComponent(selectedEvent.slug)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: eventForm.title,
            category: eventForm.category,
            description: eventForm.description,
            rules: eventForm.rules,
            event_date: eventForm.eventDate || null,
            event_time: eventForm.eventTime || null,
            location: eventForm.location,
            registration_deadline: eventForm.registrationDeadline
              ? new Date(eventForm.registrationDeadline).toISOString()
              : null,
            registration_status: eventForm.registrationStatus,
            event_status: eventForm.eventStatus,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not update the event.");
      }

      setEventSuccess("Event updated successfully.");
      await loadDashboard();
    } catch (error) {
      setEventError(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setEventSaving(false);
    }
  }


  async function uploadEventPoster() {
    if (!selectedEvent || !posterFile) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(posterFile.type)) {
      setEventError("Only JPEG, PNG, and WebP images are allowed.");
      return;
    }

    if (posterFile.size > 5 * 1024 * 1024) {
      setEventError("Poster size must not exceed 5 MB.");
      return;
    }

    setPosterUploading(true);
    setEventError("");
    setEventSuccess("");

    try {
      const formData = new FormData();
      formData.append("poster", posterFile);

      const response = await fetch(
        `/api/staff/events/${encodeURIComponent(selectedEvent.slug)}/poster`,
        {
          method: "POST",
          body: formData,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not upload the poster.");
      }

      setSelectedEvent((current) =>
        current
          ? { ...current, posterUrl: result.poster_url }
          : current
      );

      setPosterFile(null);
      setEventSuccess("Event poster uploaded successfully.");

      await loadDashboard();
    } catch (error) {
      setEventError(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setPosterUploading(false);
    }
  }

  async function removeEventPoster() {
    if (!selectedEvent || !selectedEvent.posterUrl) return;

    const confirmed = window.confirm(
      `Remove the poster for "${selectedEvent.title}"?`
    );

    if (!confirmed) return;

    setPosterUploading(true);
    setEventError("");
    setEventSuccess("");

    try {
      const response = await fetch(
        `/api/staff/events/${encodeURIComponent(selectedEvent.slug)}/poster`,
        { method: "DELETE" }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not remove the poster.");
      }

      setSelectedEvent((current) =>
        current ? { ...current, posterUrl: null } : current
      );

      setPosterFile(null);
      setEventSuccess("Event poster removed successfully.");

      await loadDashboard();
    } catch (error) {
      setEventError(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setPosterUploading(false);
    }
  }



  async function closeEventRegistrations() {
    if (!selectedEvent) return;

    setEventSaving(true);
    setEventError("");
    setEventSuccess("");

    try {
      const response = await fetch(
        `/api/staff/events/${encodeURIComponent(selectedEvent.slug)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ registration_status: "closed" }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not close registrations.");
      }

      setEventSuccess("Registrations closed successfully.");
      setSelectedEvent({ ...selectedEvent, registrationStatus: "closed" });
      setEventForm((current) =>
        current ? { ...current, registrationStatus: "closed" } : current
      );

      await loadDashboard();
    } catch (error) {
      setEventError(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setEventSaving(false);
    }
  }

  async function archiveEvent() {
    if (!selectedEvent) return;

    const confirmed = window.confirm(
      `Are you sure you want to archive "${selectedEvent.title}"? Registrations will be closed.`
    );

    if (!confirmed) return;

    setEventSaving(true);
    setEventError("");
    setEventSuccess("");

    try {
      const response = await fetch(
        `/api/staff/events/${encodeURIComponent(selectedEvent.slug)}`,
        { method: "DELETE" }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not archive the event.");
      }

      setSelectedEvent(null);
      setEventForm(null);

      await loadDashboard();
    } catch (error) {
      setEventError(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setEventSaving(false);
    }
  }

  async function unarchiveEvent() {
    if (!selectedEvent) return;

    const confirmed = window.confirm(
      `Are you sure you want to unarchive "${selectedEvent.title}"? Registrations will remain closed.`
    );

    if (!confirmed) return;

    setEventSaving(true);
    setEventError("");
    setEventSuccess("");

    try {
      const response = await fetch(
        `/api/staff/events/${encodeURIComponent(selectedEvent.slug)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ event_status: "upcoming" }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not unarchive the event.");
      }

      setSelectedEvent({
        ...selectedEvent,
        eventStatus: "upcoming",
        registrationStatus: "closed",
      });
      setEventForm((current) =>
        current
          ? {
              ...current,
              eventStatus: "upcoming",
              registrationStatus: "closed",
            }
          : current
      );
      setEventSuccess(
        "Event unarchived successfully. Registrations remain closed."
      );

      await loadDashboard();
    } catch (error) {
      setEventError(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setEventSaving(false);
    }
  }

  async function loadDashboard() {
    setLoading(true);
    setError("");

    try {
      const [overviewResponse, applicationsResponse] = await Promise.all([
        fetch("/api/staff/overview", { cache: "no-store" }),
        fetch("/api/staff/applications", { cache: "no-store" }),
      ]);

      if (!overviewResponse.ok || !applicationsResponse.ok) {
        const response = !overviewResponse.ok
          ? overviewResponse
          : applicationsResponse;

        throw new Error(
          response.status === 401
            ? "Your session has expired. Please log in again."
            : "Unable to load dashboard data."
        );
      }

      const [overview, applicationResult] = await Promise.all([
        overviewResponse.json(),
        applicationsResponse.json(),
      ]);

      const result: DashboardData = {
        ...overview,
        applications: applicationResult.applications ?? [],
      };

      setData(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadDashboard();
  }, []);

  const filteredApplications = useMemo(() => {
    if (!data) return [];

    const normalizedSearch = search.trim().toLowerCase();

    return data.applications.filter((application) => {
      const matchesFilter =
        filter === "all" || application.status === filter;

      const matchesSearch =
        !normalizedSearch ||
        application.full_name.toLowerCase().includes(normalizedSearch) ||
        application.email.toLowerCase().includes(normalizedSearch) ||
        application.student_id.toLowerCase().includes(normalizedSearch);

      return matchesFilter && matchesSearch;
    });
  }, [data, filter, search]);

  async function updateApplication(
    application: Application,
    status: "approved" | "rejected"
  ) {
    const action = status === "approved" ? "approve" : "reject";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${application.full_name}'s application?`
    );

    if (!confirmed) return;

    setUpdatingId(application.id);
    setActionError("");
    setActionSuccess("");

    try {
      const response = await fetch(
        `/api/staff/applications/${application.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not update application.");
      }

      setData((current) => {
        if (!current) return current;

        return {
          ...current,
          applications: current.applications.map((item) =>
            item.id === application.id ? { ...item, status } : item
          ),
        };
      });

      setSelectedApplication((current) =>
        current?.id === application.id
          ? { ...current, status }
          : current
      );

      setActionSuccess(
        `${application.full_name}'s application was ${status}.`
      );
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-5 sm:grid-cols-2">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="h-36 animate-pulse rounded-2xl border border-white/[0.08] bg-white/[0.04]"
            />
          ))}
        </div>

        <div className="h-72 animate-pulse rounded-2xl border border-white/[0.08] bg-white/[0.04]" />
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

  const canReview =
    data.staff.role === "admin" || data.staff.role === "mentor";

  const pendingCount = data.applications.filter(
    (application) => application.status === "pending"
  ).length;

  const approvedCount = data.applications.filter(
    (application) => application.status === "approved"
  ).length;

  const rejectedCount = data.applications.filter(
    (application) => application.status === "rejected"
  ).length;

  return (
    <div className="grid min-w-0 gap-6 xl:grid-cols-[250px_minmax(0,1fr)]">
      <aside className="h-fit rounded-3xl border border-white/[0.08] bg-[#101116] p-4 shadow-[0_20px_70px_rgba(0,0,0,0.25)] xl:sticky xl:top-6">
        <div className="mb-6 flex items-center gap-3 px-2 pt-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 text-lg font-black text-white shadow-lg shadow-violet-950/40">I</div>
          <div><p className="text-sm font-bold tracking-wide text-white">IET PORTAL</p><p className="mt-0.5 text-[10px] uppercase tracking-[0.22em] text-zinc-500">Workspace</p></div>
        </div>
        <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-600">Workspace</p>
        <nav className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 xl:grid-cols-1">
          {[
            { id: "overview", label: "Overview", icon: "◫" },
            ...(canReview ? [{ id: "applications", label: "Applications", icon: "▤" }] : []),
            ...(data.staff.role === "admin" ? [{ id: "staff", label: "Staff management", icon: "♙" }] : []),
            { id: "events", label: "Event management", icon: "✳" },
            { id: "registrations", label: "Registrations", icon: "☷" },
            { id: "announcements", label: "Announcements", icon: "◉" },
            ...(canReview ? [{ id: "gallery", label: "Gallery management", icon: "▧" }] : []),
            ...(data.staff.role !== "secretary" ? [{ id: "clubs", label: "Club management", icon: "◇" }] : []),
          ].map((item) => (
            <button key={item.id} type="button" onClick={() => setActiveSection(item.id)} className={`flex min-w-0 items-center gap-3 rounded-xl px-3 py-3 text-left text-xs font-medium transition sm:text-sm ${activeSection === item.id ? "bg-violet-500/15 text-violet-200 ring-1 ring-violet-400/20" : "text-zinc-500 hover:bg-white/[0.045] hover:text-zinc-100"}`}>
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-base ${activeSection === item.id ? "bg-violet-500/20 text-violet-300" : "bg-white/[0.04] text-zinc-500"}`}>{item.icon}</span>
              <span className="truncate">{item.label}</span>
              {activeSection === item.id && <span className="ml-auto hidden h-1.5 w-1.5 rounded-full bg-violet-400 xl:block" />}
            </button>
          ))}
        </nav>
        <div className="mt-7 rounded-2xl border border-white/[0.06] bg-gradient-to-br from-violet-500/[0.10] to-transparent p-4">
          <p className="text-xs font-semibold text-zinc-200">Campus operations</p><p className="mt-1 text-[11px] leading-5 text-zinc-500">Manage your clubs, people and events from one place.</p>
        </div>
      </aside>
      <div className="min-w-0 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4 rounded-3xl border border-white/[0.07] bg-gradient-to-r from-[#15151d] via-[#111116] to-[#171321] px-6 py-6 sm:px-8">
          <div><p className="text-[10px] font-bold uppercase tracking-[0.24em] text-violet-400">Management workspace</p><h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">{({ overview: "Overview", applications: "Applications", staff: "Staff management", events: "Event management", registrations: "Registrations", announcements: "Announcements", gallery: "Gallery management", clubs: "Club management" } as Record<string,string>)[activeSection] ?? "Dashboard"}</h2><p className="mt-1 text-sm text-zinc-500">Your campus operations, organized.</p></div>
          <div className="rounded-xl border border-white/[0.08] bg-black/20 px-4 py-2"><p className="text-[10px] uppercase tracking-wider text-zinc-600">Access level</p><p className="mt-0.5 text-sm font-medium capitalize text-zinc-200">{data.staff.role}</p></div>
        </div>
        {activeSection === "staff" && data.staff.role === "admin" && <StaffManagement />}
        {activeSection === "clubs" && (data.staff.role === "admin" || data.staff.role === "mentor") && <ClubProfileManagement role={data.staff.role} clubSlugs={data.staff.clubSlugs} />}
        {activeSection === "announcements" && <AnnouncementManagement role={data.staff.role} clubSlugs={data.staff.clubSlugs} events={data.events.map((event) => ({ slug: event.slug, title: event.title, clubSlug: event.clubSlug }))} />}
        {activeSection === "gallery" && canReview && <GalleryManagement role={data.staff.role} clubSlugs={data.staff.role === "admin" ? ["technical", "sports", "media", "literature", "cultural"] : data.staff.clubSlugs} events={data.events.map((event) => ({ slug: event.slug, title: event.title, clubSlug: event.clubSlug }))} />}
        {activeSection === "overview" && <>
      {/* Statistics */}
      <section>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">Overview</h2>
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
          <div className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#14151d] p-6 transition duration-300 hover:-translate-y-1 hover:border-violet-500/40">
            <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-violet-500/10 blur-3xl transition group-hover:bg-violet-500/20" />

            <div className="relative">
              <p className="text-sm font-medium text-zinc-400">
                Club applications
              </p>
              <p className="mt-6 text-4xl font-semibold tracking-tight text-white">
                {data.statistics.totalApplications}
              </p>
              <p className="mt-2 text-xs text-zinc-500">
                Total applications received
              </p>
            </div>
          </div>

          <div className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#14151d] p-6 transition duration-300 hover:-translate-y-1 hover:border-violet-500/40">
            <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-violet-500/10 blur-3xl transition group-hover:bg-violet-500/20" />

            <div className="relative">
              <p className="text-sm font-medium text-zinc-400">
                Event registrations
              </p>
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

      </>}
      {activeSection === "applications" && <>
      {/* Application management */}
      <section id="applications">
        <SectionHeading
          title="Application management"
          subtitle="Review and manage student club applications."
          count={`${data.applications.length} applications`}
        />

        {actionSuccess && (
          <div className="mb-4 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] px-4 py-3 text-sm text-emerald-400">
            {actionSuccess}
          </div>
        )}

        {actionError && (
          <div className="mb-4 rounded-xl border border-red-500/20 bg-red-500/[0.06] px-4 py-3 text-sm text-red-400">
            {actionError}
          </div>
        )}

        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "All", value: data.applications.length },
            { label: "Pending", value: pendingCount },
            { label: "Approved", value: approvedCount },
            { label: "Rejected", value: rejectedCount },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-white/[0.08] bg-[#14151d] p-4"
            >
              <p className="text-xs text-zinc-500">{item.label}</p>
              <p className="mt-2 text-2xl font-semibold text-white">
                {item.value}
              </p>
            </div>
          ))}
        </div>

        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name, email or student ID..."
            className="min-w-0 flex-1 rounded-xl border border-white/[0.08] bg-[#14151d] px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-400/50"
          />

          <select
            value={filter}
            onChange={(event) =>
              setFilter(event.target.value as ApplicationFilter)
            }
            className="rounded-xl border border-white/[0.08] bg-[#14151d] px-4 py-3 text-sm text-white outline-none focus:border-violet-400/50"
          >
            <option value="all">All applications</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#14151d]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.08] bg-white/[0.035] text-xs uppercase tracking-wider text-zinc-500">
                  <th className="px-6 py-4 font-medium">Student</th>
                  <th className="px-6 py-4 font-medium">Club</th>
                  <th className="px-6 py-4 font-medium">Department</th>
                  <th className="px-6 py-4 font-medium">Date</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium">Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredApplications.map((application) => (
                  <tr
                    key={application.id}
                    className="border-b border-white/[0.06] transition hover:bg-white/[0.018] last:border-0"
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

                    <td className="px-6 py-5">
                      <button
                        onClick={() => {
                          setSelectedApplication(application);
                          setActionError("");
                        }}
                        className="whitespace-nowrap rounded-lg border border-white/[0.08] px-3 py-2 text-xs font-medium text-zinc-300 transition hover:border-violet-400/40 hover:text-white"
                      >
                        View details
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredApplications.length === 0 && (
                  <tr>
                    <td colSpan={6}>
                      <EmptyState message="No applications match your search or filter." />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Application details */}
      {selectedApplication && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setSelectedApplication(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="application-title"
            className="my-auto max-h-[calc(100dvh-2rem)] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-2xl border border-white/[0.08] bg-[#14151d] p-5 shadow-2xl sm:max-h-[calc(100dvh-3rem)] sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-violet-400">
                  Club application
                </p>
                <h2
                  id="application-title"
                  className="mt-2 text-xl font-semibold text-white"
                >
                  {selectedApplication.full_name}
                </h2>
                <p className="mt-1 text-sm text-zinc-500">
                  {clubNames[selectedApplication.club_slug] ??
                    selectedApplication.club_slug}
                </p>
              </div>

              <button
                onClick={() => setSelectedApplication(null)}
                aria-label="Close application details"
                className="rounded-lg border border-white/[0.08] px-3 py-2 text-sm text-zinc-400 hover:text-white"
              >
                Close
              </button>
            </div>

            <div className="mt-6 flex items-center justify-between border-y border-white/[0.08] py-4">
              <span className="text-sm text-zinc-400">Current status</span>
              <Status value={selectedApplication.status} />
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {[
                ["Student ID", selectedApplication.student_id],
                ["Email", selectedApplication.email],
                ["Phone", selectedApplication.phone || "Not provided"],
                ["Department", selectedApplication.department],
                ["Year of study", selectedApplication.year_of_study],
                ["Submitted", formatDate(selectedApplication.created_at)],
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="text-xs text-zinc-500">{label}</p>
                  <p className="mt-1 break-words text-sm text-zinc-200">
                    {value}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-7">
              <h3 className="text-sm font-semibold text-white">
                Why do you want to join this club?
              </h3>
              <p className="mt-2 whitespace-pre-wrap rounded-xl border border-white/[0.08] bg-white/[0.018] p-4 text-sm leading-6 text-zinc-300">
                {selectedApplication.reason || "No response provided."}
              </p>
            </div>

            <div className="mt-5">
              <h3 className="text-sm font-semibold text-white">
                Event ideas
              </h3>
              <p className="mt-2 whitespace-pre-wrap rounded-xl border border-white/[0.08] bg-white/[0.018] p-4 text-sm leading-6 text-zinc-300">
                {selectedApplication.event_ideas || "No event ideas provided."}
              </p>
            </div>

            {canReview && selectedApplication.status === "pending" && (
              <div className="mt-7 flex flex-col gap-3 border-t border-white/[0.08] pt-6 sm:flex-row sm:justify-end">
                <button
                  disabled={updatingId === selectedApplication.id}
                  onClick={() =>
                    updateApplication(selectedApplication, "rejected")
                  }
                  className="rounded-xl border border-red-500/30 px-5 py-3 text-sm font-medium text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {updatingId === selectedApplication.id
                    ? "Processing..."
                    : "Reject application"}
                </button>

                <button
                  disabled={updatingId === selectedApplication.id}
                  onClick={() =>
                    updateApplication(selectedApplication, "approved")
                  }
                  className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-black transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {updatingId === selectedApplication.id
                    ? "Processing..."
                    : "Approve application"}
                </button>
              </div>
            )}

            {!canReview && selectedApplication.status === "pending" && (
              <p className="mt-7 border-t border-white/[0.08] pt-5 text-sm text-zinc-500">
                You can view this application, but only an administrator or
                assigned mentor can approve or reject it.
              </p>
            )}
          </div>
        </div>
      )}

      </>}
      {activeSection === "registrations" && <>
      {/* Registration management */}
      <section id="registrations">
        <RegistrationsManagement />
      </section>

      </>}
      {activeSection === "events" && <>
      {/* Events */}
      <section>
        {(data.staff.role === "admin" || data.staff.role === "mentor") && (
          <div className="mb-5 flex justify-end">
            <button
              type="button"
              onClick={() => setCreateEventOpen(true)}
              className="rounded-xl bg-violet-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-400"
            >
              + Create event
            </button>
          </div>
        )}

        <SectionHeading
          title="Campus events"
          subtitle="Events currently available in the system."
          count={`${data.events.length} events`}
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.events.map((event, index) => (
            <button
              key={event.slug}
              type="button"
              onClick={() => openEventEditor(event)}
              className="group rounded-2xl border border-white/[0.08] bg-[#14151d] p-6 text-left transition duration-300 hover:-translate-y-1 hover:border-violet-400/40 hover:bg-[#17171b]"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.06] text-sm font-semibold text-zinc-300">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <span className="rounded-full bg-violet-500/10 px-3 py-1 text-xs text-violet-400">
                  {clubNames[event.clubSlug] ?? event.clubSlug ?? "No club"}
                </span>
              </div>

              <h3 className="mt-6 font-medium leading-6 text-white transition group-hover:text-violet-300">
                {event.title}
              </h3>

              <p className="mt-2 text-xs text-zinc-500">{event.slug}</p>

              <p className="mt-4 text-xs text-zinc-400">
                {event.registrationStatus === "open"
                  ? "Registration open"
                  : "Registration closed"}
                {" · "}
                {event.eventStatus}
              </p>

              <p className="mt-3 text-xs text-violet-400">
                Click to manage event →
              </p>
            </button>
          ))}

          {data.events.length === 0 && (
            <div className="col-span-full rounded-2xl border border-white/[0.08] bg-[#14151d]">
              <EmptyState message="No events are currently available." />
            </div>
          )}
        </div>
      </section>

      </>}
      {/* Create event modal */}
      {createEventOpen && (
        <CreateEventForm
          allowedClubs={data.staff.clubSlugs}
          isAdmin={data.staff.role === "admin"}
          onClose={() => setCreateEventOpen(false)}
          onCreated={loadDashboard}
        />
      )}

      {/* Event editor modal */}
      {selectedEvent && eventForm && (
        <div
          className="fixed inset-0 z-[9999] flex items-start justify-center overflow-y-auto overscroll-contain bg-black/85 p-3 pt-4 backdrop-blur-md sm:items-center sm:p-6"
          onClick={() => {
            setSelectedEvent(null);
            setEventForm(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="event-editor-title"
            className="my-auto max-h-[calc(100dvh-2rem)] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-2xl border border-white/[0.08] bg-[#14151d] p-5 shadow-2xl sm:max-h-[calc(100dvh-3rem)] sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-violet-400">
                  Event management
                </p>
                <h2
                  id="event-editor-title"
                  className="mt-2 text-xl font-semibold text-white"
                >
                  {selectedEvent.title}
                </h2>
                <p className="mt-1 text-sm text-zinc-500">
                  {clubNames[selectedEvent.clubSlug] ?? selectedEvent.clubSlug ?? "No club"}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedEvent(null);
                  setEventForm(null);
                }}
                className="rounded-lg border border-white/[0.08] px-3 py-2 text-sm text-zinc-400 hover:text-white"
              >
                Close
              </button>
            </div>

            {eventError && (
              <p className="mt-5 rounded-xl border border-red-500/20 bg-red-500/[0.06] p-3 text-sm text-red-400">
                {eventError}
              </p>
            )}

            {eventSuccess && (
              <p className="mt-5 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] p-3 text-sm text-emerald-400">
                {eventSuccess}
              </p>
            )}

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-xs text-zinc-400">
                  Event title
                </span>
                <input
                  disabled={!canReview || selectedEvent.eventStatus === "archived"}
                  value={eventForm.title}
                  onChange={(event) =>
                    setEventForm((current) =>
                      current
                        ? { ...current, title: event.target.value }
                        : current
                    )
                  }
                  className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm text-white outline-none focus:border-violet-400/50 disabled:opacity-60"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-xs text-zinc-400">
                  Category
                </span>
                <input
                  disabled={!canReview || selectedEvent.eventStatus === "archived"}
                  value={eventForm.category}
                  onChange={(event) =>
                    setEventForm((current) =>
                      current
                        ? { ...current, category: event.target.value }
                        : current
                    )
                  }
                  className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm text-white outline-none focus:border-violet-400/50 disabled:opacity-60"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-xs text-zinc-400">
                  Location
                </span>
                <input
                  disabled={!canReview || selectedEvent.eventStatus === "archived"}
                  value={eventForm.location}
                  onChange={(event) =>
                    setEventForm((current) =>
                      current
                        ? { ...current, location: event.target.value }
                        : current
                    )
                  }
                  className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm text-white outline-none focus:border-violet-400/50 disabled:opacity-60"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-xs text-zinc-400">
                  Event date
                </span>
                <input
                  type="date"
                  disabled={!canReview || selectedEvent.eventStatus === "archived"}
                  value={eventForm.eventDate}
                  onChange={(event) =>
                    setEventForm((current) =>
                      current
                        ? { ...current, eventDate: event.target.value }
                        : current
                    )
                  }
                  className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm text-white disabled:opacity-60"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-xs text-zinc-400">
                  Event time
                </span>
                <input
                  type="time"
                  disabled={!canReview || selectedEvent.eventStatus === "archived"}
                  value={eventForm.eventTime}
                  onChange={(event) =>
                    setEventForm((current) =>
                      current
                        ? { ...current, eventTime: event.target.value }
                        : current
                    )
                  }
                  className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm text-white disabled:opacity-60"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-xs text-zinc-400">
                  Registration deadline
                </span>
                <input
                  type="datetime-local"
                  disabled={!canReview || selectedEvent.eventStatus === "archived"}
                  value={eventForm.registrationDeadline}
                  onChange={(event) =>
                    setEventForm((current) =>
                      current
                        ? {
                            ...current,
                            registrationDeadline: event.target.value,
                          }
                        : current
                    )
                  }
                  className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm text-white disabled:opacity-60"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="mb-2 block text-xs text-zinc-400">
                  Description
                </span>
                <textarea
                  disabled={!canReview || selectedEvent.eventStatus === "archived"}
                  rows={4}
                  value={eventForm.description}
                  onChange={(event) =>
                    setEventForm((current) =>
                      current
                        ? { ...current, description: event.target.value }
                        : current
                    )
                  }
                  className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm text-white outline-none focus:border-violet-400/50 disabled:opacity-60"
                />
              </label>

              <label className="block sm:col-span-2">
               <span className="mb-2 block text-xs text-zinc-400">
                 Event rules (optional)
               </span>

               <textarea
                 disabled={!canReview || selectedEvent.eventStatus === "archived"}
                 rows={5}
                 maxLength={5000}
                 value={eventForm.rules}
                 onChange={(event) =>
                   setEventForm((current) =>
                     current
                       ? { ...current, rules: event.target.value }
                       : current
                   )
                 }
                 placeholder="Enter event rules, one per line..."
                 className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm text-white outline-none focus:border-violet-400/50 disabled:opacity-60"
               />

               <span className="mt-2 block text-xs text-zinc-600">
                 Leave empty if there are no special rules.
               </span>
             </label>


              <div className="block sm:col-span-2 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
                <div className="mb-4">
                  <h3 className="text-sm font-semibold text-white">
                    Event poster
                  </h3>
                  <p className="mt-1 text-xs text-zinc-500">
                    Upload an event banner or poster. JPEG, PNG, or WebP, maximum 5 MB.
                  </p>
                </div>

                {selectedEvent.posterUrl && (
                  <div className="mb-5 overflow-hidden rounded-xl border border-white/[0.08] bg-black/20">
                    <img
                      src={selectedEvent.posterUrl}
                      alt={`${selectedEvent.title} poster`}
                      className="max-h-80 w-full object-contain"
                    />
                  </div>
                )}

                {canReview && selectedEvent.eventStatus !== "archived" && (
                  <>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={posterUploading}
                      onChange={(event) => {
                        const file = event.target.files?.[0] ?? null;

                        if (!file) {
                          setPosterFile(null);
                          return;
                        }

                        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
                          setEventError("Only JPEG, PNG, and WebP images are allowed.");
                          event.target.value = "";
                          return;
                        }

                        if (file.size > 5 * 1024 * 1024) {
                          setEventError("Poster size must not exceed 5 MB.");
                          event.target.value = "";
                          return;
                        }

                        setEventError("");
                        setPosterFile(file);
                      }}
                      className="block w-full text-sm text-zinc-400 file:mr-4 file:rounded-lg file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-white/20 disabled:opacity-50"
                    />

                    {posterFile && (
                      <p className="mt-3 text-xs text-zinc-400">
                        Selected: {posterFile.name}
                      </p>
                    )}

                    <div className="mt-5 flex flex-wrap gap-3">
                      <button
                        type="button"
                        disabled={!posterFile || posterUploading}
                        onClick={uploadEventPoster}
                        className="rounded-xl bg-violet-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {posterUploading
                          ? "Uploading..."
                          : selectedEvent.posterUrl
                            ? "Replace poster"
                            : "Upload poster"}
                      </button>

                      {selectedEvent.posterUrl && (
                        <button
                          type="button"
                          disabled={posterUploading}
                          onClick={removeEventPoster}
                          className="rounded-xl border border-red-500/30 px-5 py-2.5 text-sm font-medium text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                        >
                          Remove poster
                        </button>
                      )}
                    </div>
                  </>
                )}

                {selectedEvent.eventStatus === "archived" && (
                  <p className="text-xs text-zinc-500">
                    Unarchive this event to manage its poster.
                  </p>
                )}
              </div>



              <label className="block">
                <span className="mb-2 block text-xs text-zinc-400">
                  Registration status
                </span>
                <select
                  disabled={!canReview || selectedEvent.eventStatus === "archived"}
                  value={eventForm.registrationStatus}
                  onChange={(event) =>
                    setEventForm((current) =>
                      current
                        ? {
                            ...current,
                            registrationStatus: event.target.value as
                              | "open"
                              | "closed",
                          }
                        : current
                    )
                  }
                  className="w-full rounded-xl border border-white/[0.08] bg-[#19191d] px-4 py-3 text-sm text-white disabled:opacity-60"
                >
                  <option value="open">Open</option>
                  <option value="closed">Closed</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-2 block text-xs text-zinc-400">
                  Event status
                </span>
                <select
                  disabled={!canReview || selectedEvent.eventStatus === "archived"}
                  value={eventForm.eventStatus}
                  onChange={(event) =>
                    setEventForm((current) =>
                      current
                        ? {
                            ...current,
                            eventStatus: event.target.value as EventForm["eventStatus"],
                          }
                        : current
                    )
                  }
                  className="w-full rounded-xl border border-white/[0.08] bg-[#19191d] px-4 py-3 text-sm text-white disabled:opacity-60"
                >
                  <option value="upcoming">Upcoming</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </label>
            </div>

            <div className="mt-7 flex flex-wrap justify-end gap-3 border-t border-white/[0.08] pt-6">
              {data.staff.role === "secretary" &&
                eventForm.registrationStatus === "open" && (
                  <button
                    type="button"
                    disabled={eventSaving}
                    onClick={closeEventRegistrations}
                    className="rounded-xl border border-amber-500/30 px-5 py-3 text-sm font-medium text-amber-400 hover:bg-amber-500/10 disabled:opacity-50"
                  >
                    {eventSaving ? "Processing..." : "Close registrations"}
                  </button>
                )}

              {canReview && eventForm.eventStatus !== "archived" && (
                <button
                  type="button"
                  disabled={eventSaving}
                  onClick={saveEventChanges}
                  className="rounded-xl bg-violet-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-400 disabled:opacity-50"
                >
                  {eventSaving ? "Saving..." : "Save changes"}
                </button>
              )}

              {canReview && eventForm.eventStatus === "archived" && (
                <button
                  type="button"
                  disabled={eventSaving}
                  onClick={unarchiveEvent}
                  className="rounded-xl border border-emerald-500/30 px-5 py-3 text-sm font-medium text-emerald-400 transition hover:bg-emerald-500/10 disabled:opacity-50"
                >
                  {eventSaving ? "Unarchiving..." : "Unarchive event"}
                </button>
              )}

              {canReview && eventForm.eventStatus !== "archived" && (
                <button
                  type="button"
                  disabled={eventSaving}
                  onClick={archiveEvent}
                  className="rounded-xl border border-red-500/30 px-5 py-3 text-sm font-medium text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                >
                  {eventSaving ? "Archiving..." : "Archive event"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
