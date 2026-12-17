
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type GalleryImage = {
  id: string;
  club_slug: string;
  event_slug: string | null;
  storage_path: string;
  caption: string;
  created_at: string;
  publicUrl: string;
};

type GalleryEvent = {
  slug: string;
  title: string;
  clubSlug: string;
};

type GalleryManagementProps = {
  role: string;
  clubSlugs: string[];
  events: GalleryEvent[];
};

type SelectedFile = {
  id: string;
  file: File;
  preview: string;
};

type GalleryGroup = {
  key: string;
  title: string;
  clubLabel: string;
  images: GalleryImage[];
};

const clubNames: Record<string, string> = {
  technical: "Technical",
  sports: "Sports",
  media: "Media",
  literature: "Literature",
  cultural: "Cultural",
};

const MAX_FILES = 10;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const allowedTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export default function GalleryManagement({
  clubSlugs,
  events,
}: GalleryManagementProps) {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [galleryType, setGalleryType] = useState<"event" | "club">("event");
  const [selectedEvent, setSelectedEvent] = useState(events[0]?.slug ?? "");
  const [selectedClub, setSelectedClub] = useState(clubSlugs[0] ?? "");
  const [caption, setCaption] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<SelectedFile[]>([]);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [uploadFailures, setUploadFailures] = useState<
    { name: string; error: string }[]
  >([]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrlsRef = useRef<Map<string, string>>(new Map());

  const allowedEventSlugs = useMemo(
    () => new Set(events.map((event) => event.slug)),
    [events]
  );

  const allowedClubSlugs = useMemo(
    () => new Set(clubSlugs),
    [clubSlugs]
  );

  const visibleImages = useMemo(
    () =>
      images.filter(
        (image) =>
          (image.event_slug !== null &&
            allowedEventSlugs.has(image.event_slug)) ||
          (image.event_slug === null &&
            allowedClubSlugs.has(image.club_slug))
      ),
    [images, allowedEventSlugs, allowedClubSlugs]
  );

  const groupedImages = useMemo(() => {
    const groups = new Map<string, GalleryGroup>();

    visibleImages.forEach((image) => {
      const linkedEvent = events.find(
        (event) => event.slug === image.event_slug
      );

      const key = linkedEvent
        ? `event:${linkedEvent.slug}`
        : `club:${image.club_slug}`;

      const title = linkedEvent
        ? linkedEvent.title
        : `${clubNames[image.club_slug] ?? image.club_slug} club gallery`;

      const clubLabel =
        clubNames[image.club_slug] ?? image.club_slug;

      const existingGroup = groups.get(key);

      if (existingGroup) {
        existingGroup.images.push(image);
      } else {
        groups.set(key, {
          key,
          title,
          clubLabel,
          images: [image],
        });
      }
    });

    return Array.from(groups.values());
  }, [visibleImages, events]);

  const loadImages = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/gallery");
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not load gallery images.");
      }

      setImages(result.images ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load gallery images."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadImages();
  }, [loadImages]);

  useEffect(() => {
    return () => {
      previewUrlsRef.current.forEach((url) => {
        URL.revokeObjectURL(url);
      });

      previewUrlsRef.current.clear();
    };
  }, []);

  function addFiles(fileList: FileList | File[]) {
    setError("");
    setSuccess("");
    setUploadFailures([]);

    const incoming = Array.from(fileList);

    if (incoming.length === 0) return;

    const accepted: SelectedFile[] = [];
    const rejected: string[] = [];

    for (const file of incoming) {
      if (selectedFiles.length + accepted.length >= MAX_FILES) {
        rejected.push(`${file.name}: Maximum of ${MAX_FILES} photos reached.`);
        continue;
      }

      if (!allowedTypes.includes(file.type)) {
        rejected.push(`${file.name}: Only JPEG, PNG and WebP are allowed.`);
        continue;
      }

      if (file.size === 0 || file.size > MAX_FILE_SIZE) {
        rejected.push(`${file.name}: File must be between 1 byte and 5 MB.`);
        continue;
      }

      const duplicate = [...selectedFiles, ...accepted].some(
        (item) =>
          item.file.name === file.name &&
          item.file.size === file.size &&
          item.file.lastModified === file.lastModified
      );

      if (duplicate) {
        rejected.push(`${file.name}: This photo is already selected.`);
        continue;
      }

      const id = crypto.randomUUID();
      const preview = URL.createObjectURL(file);

      previewUrlsRef.current.set(id, preview);

      accepted.push({
        id,
        file,
        preview,
      });
    }

    if (accepted.length > 0) {
      setSelectedFiles((current) => [...current, ...accepted]);
    }

    if (rejected.length > 0) {
      setError(rejected.join("\n"));
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function removeSelectedFile(id: string) {
    const preview = previewUrlsRef.current.get(id);

    if (preview) {
      URL.revokeObjectURL(preview);
      previewUrlsRef.current.delete(id);
    }

    setSelectedFiles((current) =>
      current.filter((item) => item.id !== id)
    );
  }

  function clearSelectedFiles() {
    previewUrlsRef.current.forEach((url) => {
      URL.revokeObjectURL(url);
    });

    previewUrlsRef.current.clear();
    setSelectedFiles([]);
  }

  async function handleUpload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");
    setUploadFailures([]);
    setUploadProgress(0);

    if (selectedFiles.length === 0) {
      setError("Please select at least one photo.");
      return;
    }

    if (galleryType === "event" && !selectedEvent) {
      setError("Please select an event.");
      return;
    }

    if (galleryType === "club" && !selectedClub) {
      setError("Please select a club.");
      return;
    }

    const formData = new FormData();

    selectedFiles.forEach((item) => {
      formData.append("images", item.file);
    });

    if (galleryType === "event") {
      formData.append("event_slug", selectedEvent);
    } else {
      formData.append("club_slug", selectedClub);
    }

    formData.append("caption", caption);

    setUploading(true);

    try {
      const response = await fetch("/api/staff/gallery/upload", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Image upload failed.");
      }

      const uploadedCount = result.uploaded?.length ?? 0;
      const failedFiles = result.failed ?? [];

      setUploadProgress(100);
      setUploadFailures(failedFiles);

      if (uploadedCount > 0) {
        setSuccess(
          `${uploadedCount} photo${uploadedCount === 1 ? "" : "s"} uploaded successfully.`
        );

        clearSelectedFiles();
        setCaption("");

        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }

        await loadImages();
      }

      if (uploadedCount === 0 && failedFiles.length > 0) {
        setError("No photos could be uploaded. Check the failures below.");
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Image upload failed."
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(image: GalleryImage) {
    const confirmed = window.confirm(
      "Permanently delete this photo? It will also disappear from the main gallery and its event page. This cannot be undone."
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");
    setDeletingId(image.id);

    try {
      const response = await fetch(
        `/api/staff/gallery/${image.id}`,
        { method: "DELETE" }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not delete image.");
      }

      setImages((current) =>
        current.filter((item) => item.id !== image.id)
      );

      setSuccess("Gallery photo deleted successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not delete image."
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section id="gallery-management">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-white">
          Gallery management
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          Upload and manage photos for clubs and individual events. Event
          photos appear in the main campus gallery and their respective
          event pages.
        </p>
      </div>

      <form
        onSubmit={handleUpload}
        className="rounded-2xl border border-white/[0.08] bg-[#14151d] p-6"
      >
        <h3 className="text-sm font-semibold text-white">
          Upload photos
        </h3>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setGalleryType("event")}
            disabled={uploading}
            className={`rounded-xl px-5 py-2.5 text-sm transition ${
              galleryType === "event"
                ? "bg-violet-500 text-white"
                : "border border-white/[0.08] text-zinc-400 hover:bg-white/5"
            }`}
          >
            Event gallery
          </button>

          <button
            type="button"
            onClick={() => setGalleryType("club")}
            disabled={uploading || clubSlugs.length === 0}
            className={`rounded-xl px-5 py-2.5 text-sm transition ${
              galleryType === "club"
                ? "bg-violet-500 text-white"
                : "border border-white/[0.08] text-zinc-400 hover:bg-white/5"
            }`}
          >
            Club gallery
          </button>
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {galleryType === "event" ? (
            <label className="block">
              <span className="mb-2 block text-xs text-zinc-400">
                Select event
              </span>

              <select
                value={selectedEvent}
                onChange={(event) => setSelectedEvent(event.target.value)}
                required
                disabled={uploading || events.length === 0}
                className="w-full rounded-xl border border-white/[0.08] bg-[#19191d] px-4 py-3 text-sm text-white"
              >
                {events.map((event) => (
                  <option key={event.slug} value={event.slug}>
                    {event.title} — {clubNames[event.clubSlug] ?? event.clubSlug}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <label className="block">
              <span className="mb-2 block text-xs text-zinc-400">
                Select club
              </span>

              <select
                value={selectedClub}
                onChange={(event) => setSelectedClub(event.target.value)}
                required
                disabled={uploading || clubSlugs.length === 0}
                className="w-full rounded-xl border border-white/[0.08] bg-[#19191d] px-4 py-3 text-sm text-white"
              >
                {clubSlugs.map((slug) => (
                  <option key={slug} value={slug}>
                    {clubNames[slug] ?? slug}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="block">
            <span className="mb-2 block text-xs text-zinc-400">
              Shared photo caption
            </span>

            <input
              type="text"
              maxLength={200}
              value={caption}
              onChange={(event) => setCaption(event.target.value)}
              placeholder="Describe these photos..."
              disabled={uploading}
              className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm text-white outline-none focus:border-violet-400/50"
            />

            <span className="mt-2 block text-xs text-zinc-500">
              This caption will be applied to every photo in this batch.
            </span>
          </label>
        </div>

        <div
          onDragOver={(event) => {
            event.preventDefault();
            if (!uploading) setDragging(true);
          }}
          onDragLeave={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node)) {
              setDragging(false);
            }
          }}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            if (!uploading) addFiles(event.dataTransfer.files);
          }}
          onClick={() => {
            if (!uploading) fileInputRef.current?.click();
          }}
          className={`mt-6 flex min-h-48 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-8 text-center transition ${
            dragging
              ? "border-violet-400 bg-violet-500/10"
              : "border-white/15 bg-white/[0.02] hover:border-violet-400/50 hover:bg-white/[0.04]"
          } ${uploading ? "cursor-not-allowed opacity-50" : ""}`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            disabled={uploading}
            onChange={(event) => {
              if (event.target.files) addFiles(event.target.files);
            }}
            className="hidden"
          />

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/10 text-2xl text-violet-400">
            ↑
          </div>

          <p className="mt-4 text-sm font-semibold text-white">
            {dragging ? "Drop your photos here" : "Drag and drop photos here"}
          </p>

          <p className="mt-2 text-xs text-zinc-500">
            Or click to browse your files
          </p>

          <p className="mt-3 text-xs text-zinc-600">
            JPEG, PNG or WebP · Up to 5 MB each · Maximum 10 photos
          </p>
        </div>

        {selectedFiles.length > 0 && (
          <div className="mt-7">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-semibold text-white">
                  Selected photos
                </h4>
                <p className="mt-1 text-xs text-zinc-500">
                  {selectedFiles.length} of {MAX_FILES} photos selected
                </p>
              </div>

              <button
                type="button"
                disabled={uploading}
                onClick={clearSelectedFiles}
                className="text-xs text-red-400 hover:text-red-300 disabled:opacity-50"
              >
                Clear all
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {selectedFiles.map((item) => (
                <div
                  key={item.id}
                  className="group relative overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.03]"
                >
                  <img
                    src={item.preview}
                    alt={item.file.name}
                    className="aspect-square w-full object-cover"
                  />

                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => removeSelectedFile(item.id)}
                    aria-label={`Remove ${item.file.name}`}
                    className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/80 text-sm text-white transition hover:bg-red-500 disabled:opacity-50"
                  >
                    ×
                  </button>

                  <div className="p-2">
                    <p className="truncate text-xs text-zinc-300">
                      {item.file.name}
                    </p>
                    <p className="mt-1 text-[10px] text-zinc-500">
                      {(item.file.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {uploading && (
          <div className="mt-6">
            <div className="mb-2 flex justify-between text-xs text-zinc-400">
              <span>Uploading photos...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-violet-500 transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={
            uploading ||
            selectedFiles.length === 0 ||
            (galleryType === "event" && !selectedEvent) ||
            (galleryType === "club" && !selectedClub)
          }
          className="mt-6 rounded-xl bg-violet-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {uploading
            ? "Uploading..."
            : `Upload ${selectedFiles.length || ""} ${selectedFiles.length === 1 ? "photo" : "photos"}`}
        </button>
      </form>

      {error && (
        <p className="mt-5 whitespace-pre-line rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </p>
      )}

      {success && (
        <p className="mt-5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-400">
          {success}
        </p>
      )}

      {uploadFailures.length > 0 && (
        <div className="mt-5 rounded-xl border border-amber-500/20 bg-amber-500/10 p-4">
          <p className="text-sm font-semibold text-amber-300">
            Some photos could not be uploaded
          </p>
          <ul className="mt-3 space-y-2">
            {uploadFailures.map((failure, index) => (
              <li
                key={`${failure.name}-${index}`}
                className="text-xs text-amber-200/80"
              >
                <span className="font-medium">{failure.name}:</span>{" "}
                {failure.error}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-10">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-white">
              Photo collections
            </h3>
            <p className="mt-1 text-xs text-zinc-500">
              {visibleImages.length} photos across {groupedImages.length} collections
            </p>
          </div>

          <button
            type="button"
            onClick={loadImages}
            disabled={loading || uploading}
            className="rounded-lg border border-white/[0.08] px-4 py-2 text-xs text-zinc-300 transition hover:bg-white/5 disabled:opacity-50"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-zinc-500">
            Loading gallery photos...
          </p>
        ) : groupedImages.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-[#14151d] py-12 text-center">
            <p className="text-sm text-zinc-400">
              No gallery photos uploaded yet.
            </p>
            <p className="mt-2 text-xs text-zinc-600">
              Upload your first club or event photo using the form above.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {groupedImages.map((group, index) => (
              <details
                key={group.key}
                open={index === 0}
                className="group overflow-hidden rounded-2xl border border-white/[0.08] bg-[#14151d]"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 transition hover:bg-white/[0.03]">
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-xl text-violet-400">
                      <span aria-hidden="true">▤</span>
                    </div>

                    <div className="min-w-0">
                      <h4 className="truncate text-sm font-semibold text-white">
                        {group.title}
                      </h4>
                      <p className="mt-1 text-xs text-zinc-500">
                        {group.clubLabel} club
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <span className="rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1.5 text-xs text-zinc-300">
                      {group.images.length}{" "}
                      {group.images.length === 1 ? "photo" : "photos"}
                    </span>

                    <span className="text-lg text-zinc-400 transition-transform group-open:rotate-180">
                      ⌄
                    </span>
                  </div>
                </summary>

                <div className="border-t border-white/[0.08] p-4 sm:p-5">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                    {group.images.map((image) => (
                      <div
                        key={image.id}
                        className="overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.02]"
                      >
                        <img
                          src={image.publicUrl}
                          alt={image.caption || "Gallery photo"}
                          loading="lazy"
                          className="aspect-square w-full object-cover"
                        />

                        <div className="p-3">
                          <p className="min-h-5 truncate text-xs text-zinc-400">
                            {image.caption || "No caption"}
                          </p>

                          <button
                            type="button"
                            onClick={() => handleDelete(image)}
                            disabled={
                              deletingId === image.id || uploading
                            }
                            className="mt-3 w-full rounded-lg border border-red-500/20 px-3 py-2 text-xs font-medium text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                          >
                            {deletingId === image.id
                              ? "Deleting..."
                              : "Delete photo"}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </details>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
