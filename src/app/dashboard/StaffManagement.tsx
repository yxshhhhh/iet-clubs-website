
"use client";

import { useEffect, useState } from "react";

type StaffMember = {
  userId: string;
  fullName: string | null;
  email: string | null;
  role: "admin" | "mentor" | "secretary";
  clubSlugs: string[];
  isActive: boolean;
  createdAt: string;
};

type StaffDraft = {
  role: "mentor" | "secretary";
  clubSlugs: string[];
};

const clubs = [
  { slug: "technical", name: "Technical" },
  { slug: "sports", name: "Sports" },
  { slug: "media", name: "Media" },
  { slug: "literature", name: "Literature" },
  { slug: "cultural", name: "Cultural" },
];

export default function StaffManagement() {
  const [members, setMembers] = useState<StaffMember[]>([]);
  const [drafts, setDrafts] = useState<Record<string, StaffDraft>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"mentor" | "secretary">("mentor");
  const [selectedClubs, setSelectedClubs] = useState<string[]>([]);

  const [invitationUrl, setInvitationUrl] = useState("");
  const [copied, setCopied] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadStaff() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/staff/management", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not load staff members.");
      }

      const staff: StaffMember[] = result.staff ?? [];
      setMembers(staff);

      const nextDrafts: Record<string, StaffDraft> = {};

      staff.forEach((member) => {
        if (member.role !== "admin") {
          nextDrafts[member.userId] = {
            role: member.role,
            clubSlugs: [...member.clubSlugs],
          };
        }
      });

      setDrafts(nextDrafts);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadStaff();
  }, []);

  function toggleClub(current: string[], clubSlug: string): string[] {
    return current.includes(clubSlug)
      ? current.filter((item) => item !== clubSlug)
      : [...current, clubSlug];
  }

  async function inviteStaff(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");
    setInvitationUrl("");
    setCopied(false);

    if (!fullName.trim()) {
      setError("Enter the staff member's full name.");
      return;
    }

    if (selectedClubs.length === 0) {
      setError("Select at least one club.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/staff/management", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email,
          role,
          clubSlugs: selectedClubs,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not create invitation.");
      }

      if (!result.invitationUrl) {
        throw new Error("Invitation was created, but no link was returned.");
      }

      setInvitationUrl(result.invitationUrl);
      setSuccess("Invitation link generated successfully.");

      setFullName("");
      setEmail("");
      setRole("mentor");
      setSelectedClubs([]);

      await loadStaff();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  async function copyInvitationLink() {
    try {
      await navigator.clipboard.writeText(invitationUrl);
      setCopied(true);
    } catch {
      setError("Could not copy the link. Please copy it manually.");
    }
  }

  async function saveMember(member: StaffMember) {
    const draft = drafts[member.userId];

    if (!draft || draft.clubSlugs.length === 0) {
      setError("Each staff member must have at least one club.");
      return;
    }

    setUpdatingId(member.userId);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/staff/management", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: member.userId,
          role: draft.role,
          clubSlugs: draft.clubSlugs,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not update staff member.");
      }

      setSuccess("Staff member updated successfully.");
      await loadStaff();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  async function toggleActive(member: StaffMember) {
    const action = member.isActive ? "deactivate" : "activate";

    if (
      !window.confirm(
        `Are you sure you want to ${action} ${member.fullName ?? member.email ?? "this staff member"}?`
      )
    ) {
      return;
    }

    setUpdatingId(member.userId);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/staff/management", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: member.userId,
          isActive: !member.isActive,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not update account status.");
      }

      setSuccess(
        `Staff account ${member.isActive ? "deactivated" : "activated"} successfully.`
      );

      await loadStaff();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  async function deleteMember(member: StaffMember) {
    const name =
      member.fullName || member.email || "this staff member";

    const confirmed = window.confirm(
      `PERMANENTLY DELETE ${name}?\n\nThis will delete their staff account and profile. This action cannot be undone.\n\nChoose Cancel if you only want to deactivate their account.`
    );

    if (!confirmed) return;

    setUpdatingId(member.userId);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/staff/management", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: member.userId,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not delete staff member.");
      }

      setMembers((current) =>
        current.filter((item) => item.userId !== member.userId)
      );

      setDrafts((current) => {
        const next = { ...current };
        delete next[member.userId];
        return next;
      });

      setSuccess(`${name} has been permanently deleted.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <section id="staff-management">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Staff management
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            Invite mentors and secretaries and manage their club access.
          </p>
        </div>

        <span className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-1.5 text-xs text-zinc-400">
          {members.length} staff accounts
        </span>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-red-500/20 bg-red-500/[0.06] px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] px-4 py-3 text-sm text-emerald-400">
          {success}
        </div>
      )}

      <div className="mb-8 rounded-2xl border border-white/[0.08] bg-[#14151d] p-6 sm:p-8">
        <h3 className="font-semibold text-white">Invite a staff member</h3>

        <p className="mt-1 text-sm text-zinc-500">
          Generate an invitation link and share it privately with the staff member.
        </p>

        <form onSubmit={inviteStaff} className="mt-6 space-y-5">
          <label className="block">
            <span className="mb-2 block text-xs text-zinc-400">
              Full name
            </span>

            <input
              type="text"
              required
              maxLength={100}
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Enter staff member's full name"
              className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-400/50"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-xs text-zinc-400">
              Email address
            </span>

            <input
              type="email"
              required
              maxLength={254}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="staff@example.com"
              className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-400/50"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-xs text-zinc-400">
              Staff role
            </span>

            <select
              value={role}
              onChange={(event) =>
                setRole(event.target.value as "mentor" | "secretary")
              }
              className="w-full rounded-xl border border-white/[0.08] bg-[#19191d] px-4 py-3 text-sm text-white outline-none focus:border-violet-400/50"
            >
              <option value="mentor">Club Mentor</option>
              <option value="secretary">Club Secretary</option>
            </select>
          </label>

          <div>
            <p className="mb-3 text-xs text-zinc-400">Assign clubs</p>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {clubs.map((club) => (
                <label
                  key={club.slug}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.018] px-4 py-3 text-sm text-zinc-300 transition hover:border-violet-400/30"
                >
                  <input
                    type="checkbox"
                    checked={selectedClubs.includes(club.slug)}
                    onChange={() =>
                      setSelectedClubs((current) =>
                        toggleClub(current, club.slug)
                      )
                    }
                    className="h-4 w-4 accent-violet-500"
                  />

                  {club.name}
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-violet-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Generating link..." : "Generate invitation link"}
          </button>
        </form>

        {invitationUrl && (
          <div className="mt-6 rounded-xl border border-violet-400/20 bg-violet-500/[0.06] p-4">
            <p className="text-sm font-medium text-white">
              Invitation link generated
            </p>

            <p className="mt-1 text-xs text-zinc-400">
              Share this private link with the staff member. It contains a one-time invitation token.
            </p>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                readOnly
                value={invitationUrl}
                className="min-w-0 flex-1 rounded-lg border border-white/[0.08] bg-black/20 px-3 py-3 text-xs text-zinc-300 outline-none"
              />

              <button
                type="button"
                onClick={copyInvitationLink}
                className="shrink-0 rounded-lg bg-violet-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-400"
              >
                {copied ? "Copied!" : "Copy invitation link"}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-white">Existing staff</h3>

          <button
            type="button"
            onClick={loadStaff}
            disabled={loading}
            className="rounded-lg border border-white/[0.08] px-3 py-2 text-xs text-zinc-300 transition hover:border-white/20 hover:text-white disabled:opacity-50"
          >
            Refresh list
          </button>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-white/[0.08] bg-[#14151d] p-8 text-center text-sm text-zinc-500">
            Loading staff members...
          </div>
        ) : members.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-[#14151d] p-8 text-center text-sm text-zinc-500">
            No staff members found.
          </div>
        ) : (
          members.map((member) => {
            const isAdmin = member.role === "admin";
            const draft = drafts[member.userId];
            const isUpdating = updatingId === member.userId;

            return (
              <div
                key={member.userId}
                className="rounded-2xl border border-white/[0.08] bg-[#14151d] p-6 sm:p-7"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="font-medium text-white">
                      {member.fullName || "Name not available"}
                    </p>

                    <p className="mt-1 break-all text-sm text-zinc-400">
                      {member.email ?? "Email unavailable"}
                    </p>

                    <p className="mt-1 text-xs text-zinc-500">
                      Added{" "}
                      {new Date(member.createdAt).toLocaleDateString("en-IN")}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="rounded-full bg-violet-500/10 px-3 py-1 text-xs capitalize text-violet-400">
                        {member.role}
                      </span>

                      <span
                        className={`rounded-full px-3 py-1 text-xs ${
                          member.isActive
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-red-500/10 text-red-400"
                        }`}
                      >
                        {member.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>

                  {isAdmin && (
                    <span className="text-xs text-zinc-500">
                      Protected administrator account
                    </span>
                  )}
                </div>

                {!isAdmin && draft && (
                  <>
                    <div className="mt-6 grid gap-5 sm:grid-cols-2">
                      <label className="block">
                        <span className="mb-2 block text-xs text-zinc-400">
                          Role
                        </span>

                        <select
                          value={draft.role}
                          onChange={(event) =>
                            setDrafts((current) => ({
                              ...current,
                              [member.userId]: {
                                ...draft,
                                role: event.target.value as
                                  | "mentor"
                                  | "secretary",
                              },
                            }))
                          }
                          className="w-full rounded-xl border border-white/[0.08] bg-[#19191d] px-4 py-3 text-sm text-white"
                        >
                          <option value="mentor">Club Mentor</option>
                          <option value="secretary">Club Secretary</option>
                        </select>
                      </label>

                      <div>
                        <span className="mb-2 block text-xs text-zinc-400">
                          Assigned clubs
                        </span>

                        <div className="flex flex-wrap gap-2">
                          {clubs.map((club) => {
                            const checked = draft.clubSlugs.includes(
                              club.slug
                            );

                            return (
                              <label
                                key={club.slug}
                                className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs transition ${
                                  checked
                                    ? "border-violet-400/40 bg-violet-500/10 text-violet-300"
                                    : "border-white/[0.08] text-zinc-400"
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() =>
                                    setDrafts((current) => ({
                                      ...current,
                                      [member.userId]: {
                                        ...draft,
                                        clubSlugs: toggleClub(
                                          draft.clubSlugs,
                                          club.slug
                                        ),
                                      },
                                    }))
                                  }
                                  className="accent-violet-500"
                                />

                                {club.name}
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-3 border-t border-white/[0.08] pt-5">
                      <button
                        type="button"
                        disabled={isUpdating || draft.clubSlugs.length === 0}
                        onClick={() => saveMember(member)}
                        className="rounded-xl bg-violet-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-400 disabled:opacity-50"
                      >
                        {isUpdating ? "Processing..." : "Save changes"}
                      </button>

                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() => toggleActive(member)}
                        className={`rounded-xl border px-5 py-3 text-sm font-medium transition disabled:opacity-50 ${
                          member.isActive
                            ? "border-red-500/30 text-red-400 hover:bg-red-500/10"
                            : "border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
                        }`}
                      >
                        {member.isActive
                          ? "Deactivate account"
                          : "Activate account"}
                      </button>

                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() => deleteMember(member)}
                        className="rounded-xl border border-red-500/30 px-5 py-3 text-sm font-medium text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isUpdating ? "Processing..." : "Delete permanently"}
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
