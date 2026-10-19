
"use client";

import { useState, type FormEvent } from "react";

type EventRegistrationFormProps = {
  eventSlug: string;
  eventTitle: string;
};

export default function EventRegistrationForm({
  eventSlug,
  eventTitle,
}: EventRegistrationFormProps) {
  const [fullName, setFullName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [department, setDepartment] = useState("");
  const [year, setYear] = useState("");

  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/event-registrations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          event_slug: eventSlug,
          full_name: fullName.trim(),
          student_id: studentId.trim(),
          email: email.trim(),
          phone: phone.trim(),
          department: department.trim(),
          year_of_study: year,
        }),
      });

      const result = (await response.json()) as {
        message?: string;
        error?: string;
        confirmationEmailSent?: boolean;
      };

      if (!response.ok) {
        setMessage(
          result.error ??
            "Registration failed. Please try again later."
        );
        return;
      }

      setIsSuccess(true);

      setMessage(
        result.confirmationEmailSent
          ? "Registration saved successfully! Your confirmation email has been sent."
          : "Your registration was saved successfully, but we couldn't send the confirmation email."
      );
    } catch {
      setMessage(
        "Unable to contact the server. Please check your connection and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputClass =
    "min-h-12 w-full rounded-xl border border-[#E6E2D9] bg-white px-4 text-sm outline-none focus:border-[#4D91A4] disabled:opacity-60";

  return (
    <div>
      <h3 className="text-lg font-medium">{eventTitle}</h3>

      <p className="mt-3 text-sm leading-7 text-[#62686B]">
        Complete this form to register for the event. A confirmation
        email will be sent if the email service accepts the request.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div>
          <label
            htmlFor="registration-name"
            className="mb-2 block text-sm font-medium"
          >
            Full name
          </label>
          <input
            id="registration-name"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            autoComplete="name"
            maxLength={100}
            required
            disabled={isSubmitting || isSuccess}
            className={inputClass}
            placeholder="Enter your full name"
          />
        </div>

        <div>
          <label
            htmlFor="registration-student-id"
            className="mb-2 block text-sm font-medium"
          >
            College student ID
          </label>
          <input
            id="registration-student-id"
            value={studentId}
            onChange={(event) => setStudentId(event.target.value)}
            maxLength={50}
            required
            disabled={isSubmitting || isSuccess}
            className={inputClass}
            placeholder="Enter a test student ID"
          />
        </div>

        <div>
          <label
            htmlFor="registration-email"
            className="mb-2 block text-sm font-medium"
          >
            Email address
          </label>
          <input
            id="registration-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            maxLength={254}
            required
            disabled={isSubmitting || isSuccess}
            className={inputClass}
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label
            htmlFor="registration-phone"
            className="mb-2 block text-sm font-medium"
          >
            Phone number
          </label>
          <input
            id="registration-phone"
            type="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            autoComplete="tel"
            maxLength={15}
            pattern="[0-9+() -]{7,15}"
            title="Enter a valid phone number."
            required
            disabled={isSubmitting || isSuccess}
            className={inputClass}
            placeholder="Enter a test phone number"
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="registration-department"
              className="mb-2 block text-sm font-medium"
            >
              Department
            </label>
            <input
              id="registration-department"
              value={department}
              onChange={(event) => setDepartment(event.target.value)}
              maxLength={100}
              required
              disabled={isSubmitting || isSuccess}
              className={inputClass}
              placeholder="e.g. CSE"
            />
          </div>

          <div>
            <label
              htmlFor="registration-year"
              className="mb-2 block text-sm font-medium"
            >
              Current year
            </label>
            <select
              id="registration-year"
              value={year}
              onChange={(event) => setYear(event.target.value)}
              required
              disabled={isSubmitting || isSuccess}
              className={inputClass}
            >
              <option value="" disabled>
                Select year
              </option>
              <option value="1">1st year</option>
              <option value="2">2nd year</option>
              <option value="3">3rd year</option>
              <option value="4">4th year</option>
            </select>
          </div>
        </div>

        <p className="text-xs leading-6 text-[#62686B]">
          Development testing only. Use test information, not real
          student details.
        </p>

        <button
          type="submit"
          disabled={isSubmitting || isSuccess}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#252A2D] px-6 text-sm font-medium text-white transition hover:bg-[#4D91A4] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting
            ? "Registering..."
            : isSuccess
              ? "Registration submitted"
              : "Register for event"}
          {!isSubmitting && !isSuccess && (
            <span aria-hidden="true">↗</span>
          )}
        </button>

        {message && (
          <p
            role="status"
            aria-live="polite"
            className="rounded-xl bg-[#EAF2F3] p-4 text-sm leading-6 text-[#252A2D]"
          >
            {message}
          </p>
        )}
      </form>
    </div>
  );
}
