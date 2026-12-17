
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type AnnouncementCategory = "event" | "club" | "college" | "important";
type AnnouncementStatus = "pending" | "published" | "archived";

type Announcement = {
  id: string;
  title: string;
  content: string;
  category: AnnouncementCategory;
  club_slug: string | null;
  event_slug: string | null;
  created_by: string | null;
  approved_by: string | null;
  status: AnnouncementStatus;
  expires_at: string | null;
  published_at: string | null;
  created_at: string;
};

type EventOption = {
  slug: string;
  title: string;
  clubSlug: string;
};

type Props = {
  role: string;
  clubSlugs: string[];
  events: EventOption[];
};

const CLUB_NAMES: Record<string, string> = {
  technical: "Technical Club",
  sports: "Sports Club",
  media: "Media Club",
  literature: "Literature Club",
  cultural: "Cultural Club",
};

const CATEGORY_NAMES: Record<AnnouncementCategory, string> = {
  event: "Event",
  club: "Club",
  college: "College",
  important: "Important",
};

const STATUS_STYLES: Record<AnnouncementStatus, string> = {
  pending: "border-amber-400/30 bg-amber-400/10 text-amber-300",
  published: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
  archived: "border-white/15 bg-white/5 text-white/50",
};

export default function AnnouncementManagement({
  role,
  clubSlugs,
  events,
}: Props) {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [currentUserId, setCurrentUserId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [filter, setFilter] = useState<"all" | AnnouncementStatus>("all");

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] =
    useState<AnnouncementCategory>("event");
  const [selectedClub, setSelectedClub] = useState("");
  const [selectedEvent, setSelectedEvent] = useState("");
  const [expiresAt, setExpiresAt] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editExpiresAt, setEditExpiresAt] = useState("");

  const isAdmin = role === "admin";
  const isMentor = role === "mentor";
  const isSecretary = role === "secretary";

  const availableClubs = useMemo(
    () =>
      isAdmin
        ? Object.keys(CLUB_NAMES)
        : clubSlugs.filter((slug) => Boolean(CLUB_NAMES[slug])),
    [isAdmin, clubSlugs]
  );

  const availableEvents = useMemo(
    () =>
      events.filter(
        (event) =>
          isAdmin || clubSlugs.includes(event.clubSlug)
      ),
    [events, isAdmin, clubSlugs]
  );

  const filteredAnnouncements = useMemo(
    () =>
      announcements.filter(
        (announcement) =>
          filter === "all" || announcement.status === filter
      ),
    [announcements, filter]
  );

  const loadAnnouncements = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/staff/announcements", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not load announcements.");
      }

      setAnnouncements(result.announcements ?? []);
      setCurrentUserId(result.currentUserId ?? "");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading announcements."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAnnouncements();
  }, [loadAnnouncements]);

  function resetForm() {
    setTitle("");
    setContent("");
    setCategory("event");
    setSelectedClub("");
    setSelectedEvent("");
    setExpiresAt("");
  }

  function getAnnouncementLocation(announcement: Announcement) {
    if (announcement.event_slug) {
      const event = events.find(
        (item) => item.slug === announcement.event_slug
      );
      return event?.title ?? "Event announcement";
    }

    if (announcement.club_slug) {
      return CLUB_NAMES[announcement.club_slug] ?? announcement.club_slug;
    }

    return "College-wide";
  }

  function canEdit(announcement: Announcement) {
    if (isAdmin) return announcement.status !== "archived";

    if (
      isMentor &&
      announcement.club_slug &&
      clubSlugs.includes(announcement.club_slug)
    ) {
      return announcement.status !== "archived";
    }

    return (
      isSecretary &&
      announcement.status === "pending" &&
      announcement.created_by === currentUserId
    );
  }

  function canApprove(announcement: Announcement) {
    if (announcement.status !== "pending") return false;

    if (isAdmin) return true;

    return (
      isMentor &&
      Boolean(
        announcement.club_slug &&
          clubSlugs.includes(announcement.club_slug)
      )
    );
  }

  function canArchive(announcement: Announcement) {
    if (announcement.status !== "published") return false;

    if (isAdmin) return true;

    return (
      isMentor &&
      Boolean(
        announcement.club_slug &&
          clubSlugs.includes(announcement.club_slug)
      )
    );
  }

  async function createAnnouncement(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!title.trim() || !content.trim()) {
      setError("Please enter both a title and announcement content.");
      return;
    }

    if (category === "event" && !selectedEvent) {
      setError("Please select an event.");
      return;
    }

    if (
      (category === "club" ||
        category === "important" ||
        category === "college") &&
      category !== "college" &&
      !selectedClub &&
      !isAdmin
    ) {
      setError("Please select a club.");
      return;
    }

    if (category === "club" && !selectedClub) {
      setError("Please select a club.");
      return;
    }

    if (category === "important" && !selectedClub && !isAdmin) {
      setError("Please select a club for this important announcement.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/staff/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          content: content.trim(),
          category,
          club_slug:
            category === "event" || category === "college"
              ? null
              : selectedClub || null,
          event_slug: category === "event" ? selectedEvent : null,
          expires_at: expiresAt
            ? new Date(expiresAt).toISOString()
            : null,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not create announcement.");
      }

      resetForm();
      setSuccess(
        isSecretary
          ? "Announcement submitted for mentor approval."
          : "Announcement created successfully."
      );

      await loadAnnouncements();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  function startEditing(announcement: Announcement) {
    setEditingId(announcement.id);
    setEditTitle(announcement.title);
    setEditContent(announcement.content);
    setEditExpiresAt(
      announcement.expires_at
        ? new Date(announcement.expires_at).toISOString().slice(0, 16)
        : ""
    );
    setError("");
    setSuccess("");
  }

  async function saveEdit(id: string) {
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`/api/staff/announcements/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle.trim(),
          content: editContent.trim(),
          expires_at: editExpiresAt
            ? new Date(editExpiresAt).toISOString()
            : null,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not update announcement.");
      }

      setEditingId(null);
      setSuccess("Announcement updated successfully.");
      await loadAnnouncements();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  async function performAction(
    id: string,
    action: "approve" | "archive" | "restore"
  ) {
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`/api/staff/announcements/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not update announcement.");
      }

      const messages = {
        approve: "Announcement approved and published.",
        archive: "Announcement archived.",
        restore: "Announcement restored successfully.",
      };

      setSuccess(messages[action]);
      await loadAnnouncements();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteAnnouncement(id: string) {
    if (
      !window.confirm(
        "Permanently delete this announcement? This action cannot be undone."
      )
    ) {
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`/api/staff/announcements/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not delete announcement.");
      }

      setSuccess("Announcement permanently deleted.");
      await loadAnnouncements();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-300">
            Communication centre
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">
            Announcement Management
          </h2>
          <p className="mt-2 text-sm text-white/50">
            Create updates, review submissions and manage published announcements.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadAnnouncements()}
          disabled={loading || saving}
          className="rounded-xl border border-white/[0.08] bg-white/5 px-4 py-2.5 text-sm text-white/80 transition hover:bg-white/10 disabled:opacity-50"
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-300">
          {success}
        </div>
      )}

      <div className="rounded-2xl border border-white/[0.08] bg-[#0b1220] p-5 sm:p-7">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-white">
            Create announcement
          </h3>
          <p className="mt-1 text-sm text-white/45">
            {isSecretary
              ? "Your announcement will be sent to your assigned mentor for approval."
              : "Published announcements become visible on the public notifications page."}
          </p>
        </div>

        <form onSubmit={createAnnouncement} className="space-y-7">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-3">
             <label className="mb-3 block text-sm text-white/70">
               Announcement title
             </label>
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={150}
                required
                placeholder="Enter a clear announcement title"
                className="w-full rounded-xl border border-white/[0.08] bg-black/20 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-sky-400/50"
              />
            </div>

            <div className="space-y-3">
              <label className="mb-3 block text-sm text-white/70">Category</label>
              <select
                value={category}
                onChange={(event) => {
                  setCategory(event.target.value as AnnouncementCategory);
                  setSelectedClub("");
                  setSelectedEvent("");
                }}
                className="w-full rounded-xl border border-white/[0.08] bg-[#111b2b] px-4 py-3 text-sm text-white outline-none focus:border-sky-400/50"
              >
                <option value="event">Event</option>
                <option value="club">Club</option>
                <option value="important">Important</option>
                {isAdmin && <option value="college">College</option>}
              </select>
            </div>
          </div>

          {category === "event" && (
            <div className="space-y-3">
              <label className="mb-3 block text-sm text-white/70">Select event</label>
              <select
                value={selectedEvent}
                onChange={(event) => setSelectedEvent(event.target.value)}
                required
                className="w-full rounded-xl border border-white/[0.08] bg-[#111b2b] px-4 py-3 text-sm text-white outline-none focus:border-sky-400/50"
              >
                <option value="">Choose an event</option>
                {availableEvents.map((event) => (
                  <option key={event.slug} value={event.slug}>
                    {event.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          {(category === "club" || category === "important") && (
            <div className="space-y-3">
              <label className="mb-3 block text-sm text-white/70">
                Select club {category === "important" && isAdmin ? "(optional)" : ""}
              </label>
              <select
                value={selectedClub}
                onChange={(event) => setSelectedClub(event.target.value)}
                required={category === "club" || !isAdmin}
                className="w-full rounded-xl border border-white/[0.08] bg-[#111b2b] px-4 py-3 text-sm text-white outline-none focus:border-sky-400/50"
              >
                <option value="">
                  {isAdmin && category === "important"
                    ? "College-wide important announcement"
                    : "Choose a club"}
                </option>
                {availableClubs.map((slug) => (
                  <option key={slug} value={slug}>
                    {CLUB_NAMES[slug]}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="space-y-3">
            <label className="mb-3 block text-sm text-white/70">Announcement content</label>
            <textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              maxLength={10000}
              required
              rows={5}
              placeholder="Write the announcement details..."
              className="w-full resize-y rounded-xl border border-white/[0.08] bg-black/20 px-4 py-3 text-sm leading-6 text-white outline-none transition placeholder:text-white/25 focus:border-sky-400/50"
            />
            <p className="text-right text-xs text-white/30">
              {content.length}/10000
            </p>
          </div>

          <div className="space-y-3">
            <label className="text-sm text-white/70">
              Expiry date and time <span className="text-white/35">(optional)</span>
            </label>
            <input
              type="datetime-local"
              value={expiresAt}
              onChange={(event) => setExpiresAt(event.target.value)}
              className="w-full rounded-xl border border-white/[0.08] bg-[#111b2b] px-4 py-3 text-sm text-white outline-none focus:border-sky-400/50 sm:max-w-sm"
            />
            <p className="text-xs text-white/35">
              Expired announcements are automatically archived.
            </p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-sky-400 px-6 py-3 text-sm font-semibold text-[#06111c] transition hover:bg-sky-300 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving
              ? "Submitting..."
              : isSecretary
                ? "Submit for approval"
                : "Publish announcement"}
          </button>
        </form>
      </div>

      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-xl font-semibold text-white">
              All announcements
            </h3>
            <p className="mt-1 text-sm text-white/45">
              {announcements.length} announcement
              {announcements.length === 1 ? "" : "s"} available to manage
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {(["all", "pending", "published", "archived"] as const).map(
              (item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setFilter(item)}
                  className={`rounded-full border px-5 py-3 text-sm font-medium capitalize transition  ${
                    filter === item
                      ? "border-sky-300/40 bg-sky-300/10 text-sky-200"
                      : "border-white/[0.08] bg-white/[0.03] text-white/50 hover:bg-white/[0.07]"
                  }`}
                >
                  {item === "all" ? "All" : item}
                </button>
              )
            )}
          </div>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-10 text-center text-sm text-white/45">
            Loading announcements...
          </div>
        ) : filteredAnnouncements.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/[0.08] bg-white/[0.02] p-10 text-center">
            <p className="text-white/70">No announcements found.</p>
            <p className="mt-2 text-sm text-white/35">
              Announcements matching this filter will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredAnnouncements.map((announcement) => (
              <article
                key={announcement.id}
                className="rounded-2xl border border-white/[0.08] bg-[#0b1220] p-5 sm:p-6"
              >
                {editingId === announcement.id ? (
                  <div className="space-y-4">
                    <h4 className="font-semibold text-white">
                      Edit announcement
                    </h4>

                    <input
                      value={editTitle}
                      onChange={(event) => setEditTitle(event.target.value)}
                      maxLength={150}
                      className="w-full rounded-xl border border-white/[0.08] bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-sky-400/50"
                    />

                    <textarea
                      value={editContent}
                      onChange={(event) => setEditContent(event.target.value)}
                      maxLength={10000}
                      rows={5}
                      className="w-full rounded-xl border border-white/[0.08] bg-black/20 px-4 py-3 text-sm leading-6 text-white outline-none focus:border-sky-400/50"
                    />

                    <div className="space-y-3">
                      <label className="text-sm text-white/60">
                        Expiry date and time
                      </label>
                      <input
                        type="datetime-local"
                        value={editExpiresAt}
                        onChange={(event) => setEditExpiresAt(event.target.value)}
                        className="w-full rounded-xl border border-white/[0.08] bg-[#111b2b] px-4 py-3 text-sm text-white outline-none focus:border-sky-400/50 sm:max-w-sm"
                      />
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => void saveEdit(announcement.id)}
                        disabled={saving || !editTitle.trim() || !editContent.trim()}
                        className="rounded-lg bg-sky-400 px-4 py-2.5 text-sm font-semibold text-[#06111c] disabled:opacity-50"
                      >
                        Save changes
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-lg border border-white/[0.08] px-4 py-2.5 text-sm text-white/65 hover:bg-white/5"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-sky-300/20 bg-sky-300/10 px-3 py-1 text-[11px] font-medium text-sky-200">
                        {CATEGORY_NAMES[announcement.category]}
                      </span>
                      <span
                        className={`rounded-full border px-3 py-1 text-[11px] font-medium capitalize ${
                          STATUS_STYLES[announcement.status]
                        }`}
                      >
                        {announcement.status}
                      </span>
                    </div>

                    <div className="mt-4">
                      <h4 className="text-lg font-semibold text-white">
                        {announcement.title}
                      </h4>
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-white/60">
                        {announcement.content}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-white/35">
                      <span>{getAnnouncementLocation(announcement)}</span>
                      <span>
                        Created{" "}
                        {new Date(announcement.created_at).toLocaleDateString()}
                      </span>
                      {announcement.expires_at && (
                        <span>
                          Expires{" "}
                          {new Date(announcement.expires_at).toLocaleString()}
                        </span>
                      )}
                    </div>

                    {isSecretary &&
                      announcement.status === "pending" &&
                      announcement.created_by === currentUserId && (
                        <p className="mt-4 text-xs text-amber-300/80">
                          Awaiting mentor approval.
                        </p>
                      )}

                    <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-white/[0.07] pt-5">
                      {canEdit(announcement) && (
                        <button
                          type="button"
                          onClick={() => startEditing(announcement)}
                          disabled={saving}
                          className="inline-flex items-center justify-center rounded-xl border border-sky-400/20 bg-sky-400/10 px-5 py-3 text-sm font-medium text-sky-200 transition hover:border-sky-400/40 hover:bg-sky-400/20 disabled:opacity-50"
                        >
                          Edit
                        </button>
                      )}

                      {canApprove(announcement) && (
                        <button
                          type="button"
                          onClick={() =>
                            void performAction(announcement.id, "approve")
                          }
                          disabled={saving}
                          className="rounded-lg bg-emerald-400/15 px-3.5 py-2 text-xs font-medium text-emerald-300 transition hover:bg-emerald-400/25"
                        >
                          Approve & publish
                        </button>
                      )}

                      {canArchive(announcement) && (
                        <button
                          type="button"
                          onClick={() =>
                            void performAction(announcement.id, "archive")
                          }
                          disabled={saving}
                          className="inline-flex items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] px-5 py-3 text-sm font-medium text-white/75 transition hover:border-white/20 hover:bg-white/10 disabled:opacity-50"
                        >
                          Archive
                        </button>
                      )}

                      {isAdmin && announcement.status === "archived" && (
                        <button
                          type="button"
                          onClick={() =>
                            void performAction(announcement.id, "restore")
                          }
                          disabled={saving}
                          className="rounded-lg bg-sky-400/15 px-3.5 py-2 text-xs font-medium text-sky-200 transition hover:bg-sky-400/25"
                        >
                          Restore
                        </button>
                      )}

                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => void deleteAnnouncement(announcement.id)}
                          disabled={saving}
                          className="inline-flex items-center justify-center rounded-xl border border-red-400/20 bg-red-400/[0.07] px-5 py-3 text-sm font-medium text-red-300 transition hover:border-red-400/40 hover:bg-red-400/15 disabled:opacity-50"
                        >
                          Permanently delete
                        </button>
                      )}
                    </div>
                  </>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
