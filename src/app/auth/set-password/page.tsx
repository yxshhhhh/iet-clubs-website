
"use client";

import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";

export default function SetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Use a password with at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const { data: userData, error: userError } =
        await supabaseBrowser.auth.getUser();

      if (userError || !userData.user) {
        setError("Your invitation session is missing or expired. Please open a fresh invitation link.");
        return;
      }

      const { error: updateError } =
        await supabaseBrowser.auth.updateUser({ password });

      if (updateError) {
        setError("Unable to set your password. Please try again.");
        return;
      }

      setSuccess(true);
      window.location.href = "/dashboard";
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 py-16 text-foreground">
      <section className="w-full max-w-md">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--muted)]">
          IET · Staff Portal
        </p>

        <h1 className="mt-5 text-4xl font-medium tracking-tight">
          Set your password.
        </h1>

        <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
          Create a password for your invited staff account.
        </p>

        <form onSubmit={handleSubmit} className="mt-10 space-y-5">
          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-medium">
              New password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-xl border border-[var(--stone)] bg-transparent px-4 py-3 outline-none focus:border-[var(--foreground)]"
            />
          </div>

          <div>
            <label htmlFor="confirmPassword" className="mb-2 block text-sm font-medium">
              Confirm password
            </label>
            <input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className="w-full rounded-xl border border-[var(--stone)] bg-transparent px-4 py-3 outline-none focus:border-[var(--foreground)]"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          {success && (
            <p role="status" className="text-sm">
              Password updated. Redirecting…
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-foreground px-5 py-3 font-medium text-background transition hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Saving..." : "Set password"}
          </button>
        </form>
      </section>
    </main>
  );
}

