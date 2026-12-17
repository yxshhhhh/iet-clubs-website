
"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { clubs } from "@/lib/clubs";

function ClubApplicationForm() {
  const searchParams = useSearchParams();
  const selectedSlug = searchParams.get("club") ?? "";

  const [selectedClubSlug, setSelectedClubSlug] =
    useState(selectedSlug);

  const selectedClub = clubs.find(
    (club) => club.slug === selectedClubSlug
  );

  const [fullName, setFullName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [department, setDepartment] = useState("");
  const [year, setYear] = useState("");
  const [reason, setReason] = useState("");
  const [eventIdeas, setEventIdeas] = useState("");

  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  function resetForm(clubSlug: string) {
    setSelectedClubSlug(clubSlug);
    setFullName("");
    setStudentId("");
    setEmail("");
    setPhone("");
    setDepartment("");
    setYear("");
    setReason("");
    setEventIdeas("");
    setMessage("");
    setIsSubmitting(false);
    setIsSuccess(false);
  }

  useEffect(() => {
   resetForm(selectedSlug);
  }, [selectedSlug]);
  
  const [isSuccess, setIsSuccess] = useState(false);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setMessage("");
    setIsSuccess(false);

    if (!selectedClub) {
      setMessage("Please select a valid club before applying.");
      return;
    }

    setIsSubmitting(true);
    setMessage("Submitting application...");

    try {
      const response = await fetch("/api/club-applications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          club_slug: selectedClubSlug,
          full_name: fullName.trim(),
          student_id: studentId.trim(),
          email: email.trim(),
          phone: phone.trim(),
          department: department.trim(),
          year_of_study: year,
          reason: reason.trim(),
          event_ideas: eventIdeas.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(
          result.error ??
            "The application could not be submitted. Please try again."
        );
        return;
      }

      setIsSuccess(true);
      
      setMessage(
      result.confirmationEmailSent
       ? "Application submitted successfully! A confirmation email has been sent to your email address."
       : "Your application was saved successfully, but we couldn't send the confirmation email. Your application is safe; please check your inbox later."
     );
    } catch {
      setMessage(
        "Unable to contact the server. Please check your connection and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen px-5 pb-20 pt-32 text-white sm:px-8 lg:px-12">
      <section className="mx-auto max-w-3xl">
        <Link
          href="/join"
          className="inline-flex items-center gap-2 text-sm text-white/65 transition hover:text-white"
        >
          <span aria-hidden="true">←</span>
          Explore clubs
        </Link>

        <p className="mt-10 text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300">
          IET · Club Application
        </p>

        <h1 className="mt-5 font-display text-4xl font-medium tracking-tight sm:text-6xl">
          Take the first step.
        </h1>

        <p className="mt-5 text-base leading-8 text-white/65">
          Tell us a little about yourself and the club you would
          like to join.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-10 space-y-7 rounded-2xl border border-white/20 bg-[#070d1b]/90 p-5 text-white shadow-[0_24px_90px_rgba(0,0,0,0.38)] backdrop-blur-2xl sm:p-8"
        >
          <div>
            <label
              htmlFor="club"
              className="mb-2 block text-sm font-medium text-white/85"
            >
              Club
            </label>

            <select
              id="club"
              value={selectedClubSlug}
              onChange={(event) => {
                resetForm(event.target.value);
              }}
              className="min-h-12 w-full rounded-xl border border-white/25 bg-[#0b1428] px-4 text-sm text-white outline-none transition-colors focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/15"
              required
              disabled={isSubmitting || isSuccess}
            >
              <option value="" disabled className="bg-[#0b1428] text-white">
                Select a club
              </option>

              {clubs.map((club) => (
                <option key={club.slug} value={club.slug}>
                  {club.name}
                </option>
              ))}
            </select>

            {!selectedClub && (
              <p className="mt-2 text-xs text-white/55">
                Choose a club to continue.
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="fullName"
              className="mb-2 block text-sm font-medium text-white/85"
            >
              Full name
            </label>

            <input
              id="fullName"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              autoComplete="name"
              required
              maxLength={100}
              disabled={isSubmitting || isSuccess}
              className="min-h-12 w-full rounded-xl border border-white/25 bg-[#0b1428] px-4 text-sm text-white placeholder:text-white/40 outline-none transition-colors focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/15"
              placeholder="Enter your full name"
            />
          </div>

          <div>
            <label
              htmlFor="studentId"
              className="mb-2 block text-sm font-medium text-white/85"
            >
              College student ID
            </label>

            <input
              id="studentId"
              value={studentId}
              onChange={(event) => setStudentId(event.target.value)}
              required
              maxLength={50}
              disabled={isSubmitting || isSuccess}
              className="min-h-12 w-full rounded-xl border border-white/25 bg-[#0b1428] px-4 text-sm text-white placeholder:text-white/40 outline-none transition-colors focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/15"
              placeholder="Enter your student ID"
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-white/85"
            >
              College or personal email
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
              maxLength={254}
              disabled={isSubmitting || isSuccess}
              className="min-h-12 w-full rounded-xl border border-white/25 bg-[#0b1428] px-4 text-sm text-white placeholder:text-white/40 outline-none transition-colors focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/15"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label
              htmlFor="phone"
              className="mb-2 block text-sm font-medium text-white/85"
            >
              Phone number
            </label>

            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              autoComplete="tel"
              required
              maxLength={15}
              pattern="[0-9+() -]{7,15}"
              title="Enter a valid phone number using digits, spaces, +, parentheses, or hyphens."
              disabled={isSubmitting || isSuccess}
              className="min-h-12 w-full rounded-xl border border-white/25 bg-[#0b1428] px-4 text-sm text-white placeholder:text-white/40 outline-none transition-colors focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/15"
              placeholder="Enter your phone number"
            />
          </div>

          <div className="grid gap-7 sm:grid-cols-2">
            <div>
              <label
                htmlFor="department"
                className="mb-2 block text-sm font-medium text-white/85"
              >
                Department
              </label>

              <input
                id="department"
                value={department}
                onChange={(event) =>
                  setDepartment(event.target.value)
                }
                required
                maxLength={100}
                disabled={isSubmitting || isSuccess}
                className="min-h-12 w-full rounded-xl border border-white/25 bg-[#0b1428] px-4 text-sm text-white placeholder:text-white/40 outline-none transition-colors focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/15"
                placeholder="e.g. CSE"
              />
            </div>

            <div>
              <label
                htmlFor="year"
                className="mb-2 block text-sm font-medium text-white/85"
              >
                Current year
              </label>

              <select
                id="year"
                value={year}
                onChange={(event) => setYear(event.target.value)}
                required
                disabled={isSubmitting || isSuccess}
                className="min-h-12 w-full rounded-xl border border-white/25 bg-[#0b1428] px-4 text-sm text-white outline-none transition-colors focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/15"
              >
                <option value="" disabled className="bg-[#0b1428] text-white">
                  Select year
                </option>
                <option value="1" className="bg-[#0b1428] text-white">1st year</option>
                <option value="2" className="bg-[#0b1428] text-white">2nd year</option>
                <option value="3" className="bg-[#0b1428] text-white">3rd year</option>
                <option value="4" className="bg-[#0b1428] text-white">4th year</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="reason"
              className="mb-2 block text-sm font-medium text-white/85"
            >
              Why would you like to join this club?
            </label>

            <textarea
              id="reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              required
              minLength={10}
              maxLength={1000}
              rows={5}
              disabled={isSubmitting || isSuccess}
              className="w-full rounded-xl border border-white/25 bg-[#0b1428] px-4 py-3 text-sm leading-6 text-white placeholder:text-white/40 outline-none transition-colors focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/15"
              placeholder="Tell us about your interests and what you hope to contribute..."
            />

            <p className="mt-2 text-xs text-white/55">
              10–1000 characters
            </p>
          </div>

          <div>
            <label
              htmlFor="eventIdeas"
              className="mb-2 block text-sm font-medium text-white/85"
            >
              Ideas for club events{" "}
              <span className="font-normal text-white/55">
                (Optional)
              </span>
            </label>

            <textarea
              id="eventIdeas"
              value={eventIdeas}
              onChange={(event) => setEventIdeas(event.target.value)}
              maxLength={1000}
              rows={4}
              disabled={isSubmitting || isSuccess}
              className="w-full rounded-xl border border-white/25 bg-[#0b1428] px-4 py-3 text-sm leading-6 text-white placeholder:text-white/40 outline-none transition-colors focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/15"
              placeholder="What workshops, competitions, activities, or events would you like this club to organize?"
            />

            <p className="mt-2 text-xs text-white/55">
              Share your ideas to help shape future club activities.
            </p>
          </div>

          <p className="text-xs leading-6 text-white/55">
            This form is being tested. Do not enter real student
            information yet.
          </p>

          <button
            type="submit"
            disabled={isSubmitting || isSuccess}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-6 text-sm font-semibold text-white shadow-[0_12px_35px_rgba(34,211,238,0.18)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_42px_rgba(34,211,238,0.28)] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
          >
            {isSubmitting
              ? "Submitting..."
              : isSuccess
                ? "Application submitted"
                : "Submit application"}

            {!isSubmitting && !isSuccess && (
              <span aria-hidden="true">↗</span>
            )}
          </button>

          {message && (
            <p
              role="status"
              aria-live="polite"
              className="rounded-xl border border-cyan-300/20 bg-cyan-300/10 p-4 text-sm leading-6 text-cyan-50"
            >
              {message}
            </p>
          )}
        </form>
      </section>
    </main>
  );
}

export default function ApplyPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen px-5 pb-20 pt-32">
          Loading application form...
        </main>
      }
    >
      <ClubApplicationForm />
    </Suspense>
  );
}
