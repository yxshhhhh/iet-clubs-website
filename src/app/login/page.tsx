
"use client";

import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [resetMessage, setResetMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");
    setResetMessage("");
    setLoading(true);

    try {
      const { error } =
        await supabaseBrowser.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (error) {
        setError("Login failed. Check your email and password.");
        return;
      }

      window.location.href = "/dashboard";
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handlePasswordReset() {
    setError("");
    setResetMessage("");

    if (!email.trim()) {
      setError("Enter your email address first.");
      return;
    }

    setLoading(true);

    try {
      const { error } =
        await supabaseBrowser.auth.resetPasswordForEmail(
          email.trim(),
          {
            redirectTo: `${window.location.origin}/auth/callback`,
          }
        );

      if (error) {
        setError("Unable to send recovery email. Please try again.");
        return;
      }

      setResetMessage(
        "Password recovery email sent. Check your inbox."
      );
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
          Welcome back.
        </h1>

        <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
          Sign in with your authorized mentor or administrator account.
        </p>

        <form onSubmit={handleLogin} className="mt-10 space-y-5">
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium"
            >
              Email address
            </label>

            <input
              id="email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-xl border border-[var(--stone)] bg-transparent px-4 py-3 outline-none focus:border-[var(--foreground)]"
              placeholder="staff@college.edu"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium"
            >
              Password
            </label>

            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-xl border border-[var(--stone)] bg-transparent px-4 py-3 outline-none focus:border-[var(--foreground)]"
              placeholder="Enter your password"
            />

            <div className="mt-3 text-right">
              <button
                type="button"
                onClick={handlePasswordReset}
                disabled={loading}
                className="text-sm text-[var(--muted)] underline hover:text-foreground disabled:opacity-50"
              >
                Forgot password?
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          {resetMessage && (
            <p role="status" className="text-sm text-green-600">
              {resetMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-foreground px-5 py-3 font-medium text-background transition hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Please wait..." : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-xs leading-5 text-[var(--muted)]">
          Staff accounts are created through an authorized process.
          Public registration is not available.
        </p>
      </section>
    </main>
  );
}
