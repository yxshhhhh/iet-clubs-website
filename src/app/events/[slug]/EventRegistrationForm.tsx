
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
  const [messageType, setMessageType] = useState<"success" | "error" | "">("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage("");
    setMessageType("");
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
        setMessageType("error");
        setMessage(
          result.error ?? "Registration failed. Please try again later."
        );
        return;
      }

      setIsSuccess(true);
      setMessageType("success");

      setMessage(
        result.confirmationEmailSent
          ? "Registration saved successfully! Your confirmation email has been sent."
          : "Your registration was saved successfully, but we couldn't send the confirmation email."
      );
    } catch {
      setMessageType("error");
      setMessage(
        "Unable to contact the server. Please check your connection and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputClass =
    "min-h-12 w-full rounded-xl border border-white/10 bg-[#090C12] px-4 text-sm text-[#F1F1F4] outline-none transition placeholder:text-[#62686B] focus:border-[#4D91A4] focus:ring-2 focus:ring-[#4D91A4]/20 disabled:cursor-not-allowed disabled:opacity-50";

  const labelClass = "mb-2 block text-sm font-medium text-[#E5E5E8]";

  return (
    <div className="text-[#F1F1F4]">
      <h3 className="text-xl font-medium tracking-tight">
        {eventTitle}
      </h3>

      <p className="mt-3 max-w-2xl text-sm leading-7 text-[#858990]">
        Complete the details below to register for this event. Your
        registration will be saved once successfully submitted.
      </p>

      <form onSubmit={handleSubmit} className="mt-7 space-y-5">
        <div>
          <label htmlFor="registration-name" className={labelClass}>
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
          <label htmlFor="registration-student-id" className={labelClass}>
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
            placeholder="Enter your student ID"
          />
        </div>

        <div>
          <label htmlFor="registration-email" className={labelClass}>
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
          <label htmlFor="registration-phone" className={labelClass}>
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
            placeholder="Enter your phone number"
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="registration-department" className={labelClass}>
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
            <label htmlFor="registration-year" className={labelClass}>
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

        <div className="rounded-xl border border-white/10 bg-[#090C12] p-4">
          <p className="text-xs leading-6 text-[#858990]">
            Please check your details before submitting. You can register
            only once per event using the same email address.
          </p>
        </div>

        <button
          type="submit"
          disabled={isSubmitting || isSuccess}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#4D91A4] px-6 text-sm font-medium text-white transition hover:bg-[#397889] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4D91A4] focus-visible:ring-offset-2 focus-visible:ring-offset-[#10141C] disabled:cursor-not-allowed disabled:opacity-50"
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
            className={`rounded-xl border p-4 text-sm leading-6 ${
              messageType === "success"
                ? "border-[#4D91A4]/30 bg-[#4D91A4]/10 text-[#8BC5D3]"
                : "border-red-400/20 bg-red-400/10 text-red-300"
            }`}
          >
            {message}
          </p>
        )}
      </form>
    </div>
  );
}
