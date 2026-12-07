
import DashboardContent from "./dashboard-content";
import { connection } from "next/server";
import { requireStaff } from "@/lib/staff-auth";
import Link from "next/link";

export const instant = false;

export default async function DashboardPage() {
  await connection();

  const staff = await requireStaff();

  const roleName =
    staff.role === "admin"
      ? "Administrator"
      : staff.role === "secretary"
        ? "Club Secretary"
        : "Club Mentor";

  return (
    <main className="min-h-screen bg-[#09090b] px-5 py-12 text-white sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <header className="mb-12 flex flex-col gap-6 border-b border-white/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-zinc-500">
              IET · The Living Campus
            </p>

            <div className="mt-6 flex items-center gap-3">
              <span className="h-8 w-1 rounded-full bg-blue-500" />
              <div>
                <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                  Staff dashboard
                </h1>
                <p className="mt-2 text-sm text-zinc-400">
                  Welcome to your management overview.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-500/15 text-sm font-semibold text-blue-400">
              {roleName.charAt(0)}
            </div>

            <div>
              <p className="text-xs text-zinc-500">Signed in as</p>
              <p className="text-sm font-medium text-white">
                {roleName}
              </p>
            </div>

            <span className="ml-2 h-2 w-2 rounded-full bg-emerald-400" />
          </div>
        </header>

        {/* Dashboard content */}
        <DashboardContent />

        {/* Footer */}
        <footer className="mt-16 flex flex-col gap-4 border-t border-white/10 pt-6 text-sm text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
          <p>IET · Staff Management Portal</p>

          <Link
            href="/"
            className="w-fit transition hover:text-white"
          >
            ← Back to website
          </Link>
        </footer>
      </div>
    </main>
  );
}
