
"use client";

import { useEffect, useState } from "react";
import { clubs } from "@/lib/clubs";

type ClubProfile = {
  about: string | null;
  mission: string | null;
  activities: string | null;
  mentor_name: string | null;
  mentor_designation: string | null;
  mentor_bio: string | null;
  secretary_name: string | null;
  secretary_designation: string | null;
  secretary_bio: string | null;
};

type ProfileField = keyof ClubProfile;
type Person = "mentor" | "secretary";

type PhotoPaths = {
  mentor: string | null;
  secretary: string | null;
};

const emptyProfile: ClubProfile = {
  about: "",
  mission: "",
  activities: "",
  mentor_name: "",
  mentor_designation: "",
  mentor_bio: "",
  secretary_name: "",
  secretary_designation: "",
  secretary_bio: "",
};

type Props = {
  role: string;
  clubSlugs: string[];
};

function getPhotoUrl(path: string | null) {
  if (!path) return "";

  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!baseUrl) return "";

  return `${baseUrl.replace(/\/$/, "")}/storage/v1/object/public/gallery/${path
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
}

export default function ClubProfileManagement({
  role,
  clubSlugs,
}: Props) {
  const isAdmin = role === "admin";
  const canEdit = isAdmin || role === "mentor";

  const availableClubs = isAdmin
    ? clubs
    : clubs.filter((club) => clubSlugs.includes(club.slug));

  const [selectedClub, setSelectedClub] = useState(
    availableClubs[0]?.slug ?? ""
  );
  const [profile, setProfile] = useState<ClubProfile>(emptyProfile);
  const [photoPaths, setPhotoPaths] = useState<PhotoPaths>({
    mentor: null,
    secretary: null,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<Person | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!selectedClub || !canEdit) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function loadProfile() {
      setLoading(true);
      setError("");
      setSuccess("");

      try {
        const response = await fetch(
          `/api/clubs/${selectedClub}/profile`,
          { cache: "no-store" }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.error || "Could not load club profile."
          );
        }

        if (!cancelled) {
          setProfile({
            about: result.profile.about ?? "",
            mission: result.profile.mission ?? "",
            activities: result.profile.activities ?? "",
            mentor_name: result.profile.mentor_name ?? "",
            mentor_designation:
              result.profile.mentor_designation ?? "",
            mentor_bio: result.profile.mentor_bio ?? "",
            secretary_name: result.profile.secretary_name ?? "",
            secretary_designation:
              result.profile.secretary_designation ?? "",
            secretary_bio: result.profile.secretary_bio ?? "",
          });

          setPhotoPaths({
            mentor: result.profile.mentor_photo_path ?? null,
            secretary: result.profile.secretary_photo_path ?? null,
          });
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadProfile();

    return () => {
      cancelled = true;
    };
  }, [selectedClub, canEdit]);

  function updateField(field: ProfileField, value: string) {
    setProfile((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedClub) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `/api/clubs/${selectedClub}/profile`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(profile),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Could not save club profile."
        );
      }

      setSuccess("Club profile saved successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  async function uploadPhoto(person: Person, file: File | undefined) {
    if (!file || !selectedClub) return;

    setUploading(person);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();
      formData.append("photo", file);
      formData.append("person", person);

      const response = await fetch(
        `/api/staff/clubs/${selectedClub}/photo`,
        {
          method: "POST",
          body: formData,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Could not upload the photo."
        );
      }

      setPhotoPaths((current) => ({
        ...current,
        [person]: result.photoPath,
      }));

      setSuccess(
        `${person === "mentor" ? "Mentor" : "Secretary"} photo uploaded successfully.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setUploading(null);
    }
  }

  if (!canEdit || availableClubs.length === 0) {
    return null;
  }

  const selectedClubInfo = clubs.find(
    (club) => club.slug === selectedClub
  );

  function PhotoUpload({ person }: { person: Person }) {
    const path = photoPaths[person];
    const photoUrl = getPhotoUrl(path);
    const isUploading = uploading === person;

    return (
      <div className="mt-6 rounded-xl border border-white/[0.08] bg-white/[0.018] p-4">
        <p className="mb-3 text-xs font-medium text-zinc-300">
          {person === "mentor" ? "Mentor photo" : "Secretary photo"}
        </p>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.04]">
            {photoUrl ? (
              <img
                src={photoUrl}
                alt={`${person} profile`}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-3xl text-zinc-600">
                {person === "mentor" ? "✦" : "✧"}
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <label className="inline-flex cursor-pointer items-center rounded-lg border border-white/[0.08] bg-white/[0.06] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/10">
              {isUploading
                ? "Uploading..."
                : path
                  ? "Replace photo"
                  : "Upload photo"}

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={isUploading || uploading !== null}
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  void uploadPhoto(person, file);
                  event.target.value = "";
                }}
              />
            </label>

            <p className="mt-2 text-xs leading-5 text-zinc-500">
              JPEG, PNG or WebP. Maximum 5 MB.
              Images are optimized automatically.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Club profile editor
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            Manage the information and leadership details displayed
            on your public club page.
          </p>
        </div>

        <span className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-1.5 text-xs text-zinc-400">
          {isAdmin ? "All clubs" : "Assigned clubs only"}
        </span>
      </div>

      <div className="rounded-2xl border border-white/[0.08] bg-[#14151d] p-5 sm:p-7">
        <label className="block max-w-md">
          <span className="mb-2 block text-xs font-medium text-zinc-400">
            Select club
          </span>

          <select
            value={selectedClub}
            onChange={(event) => setSelectedClub(event.target.value)}
            className="w-full rounded-xl border border-white/[0.08] bg-[#19191d] px-4 py-3 text-sm text-white outline-none focus:border-violet-400/50"
          >
            {availableClubs.map((club) => (
              <option key={club.slug} value={club.slug}>
                {club.name}
              </option>
            ))}
          </select>
        </label>

        {selectedClubInfo && (
          <div className="mt-5 flex items-center gap-3">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-xl text-xl"
              style={{
                backgroundColor: `${selectedClubInfo.accent}18`,
                color: selectedClubInfo.accent,
              }}
            >
              {selectedClubInfo.symbol}
            </span>

            <div>
              <p className="text-sm font-medium text-white">
                {selectedClubInfo.name}
              </p>
              <p className="text-xs text-zinc-500">
                Public club information
              </p>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/[0.06] px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] px-4 py-3 text-sm text-emerald-400">
          {success}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-white/[0.08] bg-[#14151d] p-10 text-center text-sm text-zinc-500">
          Loading club profile...
        </div>
      ) : (
        <form onSubmit={saveProfile} className="space-y-6">
          <div className="rounded-2xl border border-white/[0.08] bg-[#14151d] p-5 sm:p-7">
            <div className="mb-6">
              <h3 className="font-semibold text-white">
                About the club
              </h3>
              <p className="mt-1 text-xs text-zinc-500">
                Tell visitors what this club is about.
              </p>
            </div>

            <div className="space-y-5">
              <label className="block">
                <span className="mb-2 block text-xs text-zinc-400">
                  About
                </span>
                <textarea
                  rows={5}
                  maxLength={5000}
                  value={profile.about ?? ""}
                  onChange={(event) =>
                    updateField("about", event.target.value)
                  }
                  placeholder="Introduce your club..."
                  className="w-full resize-y rounded-xl border border-white/[0.08] bg-white/[0.035] px-4 py-3 text-sm leading-6 text-white outline-none placeholder:text-zinc-600 focus:border-violet-400/50"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-xs text-zinc-400">
                  Mission
                </span>
                <textarea
                  rows={3}
                  maxLength={3000}
                  value={profile.mission ?? ""}
                  onChange={(event) =>
                    updateField("mission", event.target.value)
                  }
                  placeholder="What does your club aim to achieve?"
                  className="w-full resize-y rounded-xl border border-white/[0.08] bg-white/[0.035] px-4 py-3 text-sm leading-6 text-white outline-none placeholder:text-zinc-600 focus:border-violet-400/50"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-xs text-zinc-400">
                  Activities
                </span>
                <textarea
                  rows={4}
                  maxLength={5000}
                  value={profile.activities ?? ""}
                  onChange={(event) =>
                    updateField("activities", event.target.value)
                  }
                  placeholder="Workshops, competitions, projects, meetups..."
                  className="w-full resize-y rounded-xl border border-white/[0.08] bg-white/[0.035] px-4 py-3 text-sm leading-6 text-white outline-none placeholder:text-zinc-600 focus:border-violet-400/50"
                />
              </label>
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#14151d] p-5 sm:p-7">
            <div className="mb-6">
              <h3 className="font-semibold text-white">
                Faculty mentor
              </h3>
              <p className="mt-1 text-xs text-zinc-500">
                All fields are optional.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-xs text-zinc-400">
                  Mentor name
                </span>
                <input
                  maxLength={100}
                  value={profile.mentor_name ?? ""}
                  onChange={(event) =>
                    updateField("mentor_name", event.target.value)
                  }
                  placeholder="Full name"
                  className="w-full rounded-xl border border-white/[0.08] bg-white/[0.035] px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-400/50"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-xs text-zinc-400">
                  Designation
                </span>
                <input
                  maxLength={150}
                  value={profile.mentor_designation ?? ""}
                  onChange={(event) =>
                    updateField("mentor_designation", event.target.value)
                  }
                  placeholder="Faculty designation"
                  className="w-full rounded-xl border border-white/[0.08] bg-white/[0.035] px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-400/50"
                />
              </label>
            </div>

            <label className="mt-5 block">
              <span className="mb-2 block text-xs text-zinc-400">
                Short bio
              </span>
              <textarea
                rows={3}
                maxLength={2000}
                value={profile.mentor_bio ?? ""}
                onChange={(event) =>
                  updateField("mentor_bio", event.target.value)
                }
                placeholder="A short introduction..."
                className="w-full resize-y rounded-xl border border-white/[0.08] bg-white/[0.035] px-4 py-3 text-sm leading-6 text-white outline-none placeholder:text-zinc-600 focus:border-violet-400/50"
              />
            </label>

            <PhotoUpload person="mentor" />
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#14151d] p-5 sm:p-7">
            <div className="mb-6">
              <h3 className="font-semibold text-white">
                Club secretary
              </h3>
              <p className="mt-1 text-xs text-zinc-500">
                All fields are optional.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-xs text-zinc-400">
                  Secretary name
                </span>
                <input
                  maxLength={100}
                  value={profile.secretary_name ?? ""}
                  onChange={(event) =>
                    updateField("secretary_name", event.target.value)
                  }
                  placeholder="Full name"
                  className="w-full rounded-xl border border-white/[0.08] bg-white/[0.035] px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-400/50"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-xs text-zinc-400">
                  Designation
                </span>
                <input
                  maxLength={150}
                  value={profile.secretary_designation ?? ""}
                  onChange={(event) =>
                    updateField("secretary_designation", event.target.value)
                  }
                  placeholder="Club designation"
                  className="w-full rounded-xl border border-white/[0.08] bg-white/[0.035] px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-400/50"
                />
              </label>
            </div>

            <label className="mt-5 block">
              <span className="mb-2 block text-xs text-zinc-400">
                Short bio
              </span>
              <textarea
                rows={3}
                maxLength={2000}
                value={profile.secretary_bio ?? ""}
                onChange={(event) =>
                  updateField("secretary_bio", event.target.value)
                }
                placeholder="A short introduction..."
                className="w-full resize-y rounded-xl border border-white/[0.08] bg-white/[0.035] px-4 py-3 text-sm leading-6 text-white outline-none placeholder:text-zinc-600 focus:border-violet-400/50"
              />
            </label>

            <PhotoUpload person="secretary" />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-zinc-500">
              Empty fields will remain hidden on the public club page.
            </p>

            <button
              type="submit"
              disabled={saving || !selectedClub}
              className="rounded-xl bg-violet-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Saving profile..." : "Save club profile"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
