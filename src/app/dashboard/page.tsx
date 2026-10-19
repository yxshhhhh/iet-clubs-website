
import { requireStaff } from "@/lib/staff-auth";
import Link from "next/link";
export const instant = false;

export default async function DashboardPage() {
  const staff = await requireStaff();

  return (
    <main className="min-h-screen bg-background px-6 py-16 text-foreground sm:px-10">
      <div className="mx-auto max-w-5xl">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--muted)]">
          IET · Staff Portal
        </p>

        <h1 className="mt-5 text-4xl font-medium tracking-tight sm:text-5xl">
          Staff dashboard
        </h1>
       <p className="mt-4 max-w-xl leading-7 text-[var(--muted)]">
         Signed in as: {staff.role === "admin" ? "Administrator" : "Club Mentor"}
       </p>

        <div className="mt-10 rounded-2xl border border-[var(--stone)] p-6">
          <h2 className="text-xl font-medium">
            Club applications
          </h2>

          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Application records will appear here after we implement
            server-side staff authorization and secure data access.
          </p>
        </div>

        <Link
          href="/"
          className="mt-8 inline-flex rounded-full border border-[var(--stone)] px-5 py-3 text-sm font-medium transition hover:border-[var(--foreground)]"
        >
          Back to website
        </Link>
      </div>
    </main>
  );
}

