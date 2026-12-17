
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
    <main className="min-h-screen bg-[#090a0f] px-4 pb-8 pt-28 text-white sm:px-6 sm:pt-32 lg:px-8">
      <div className="mx-auto max-w-[1600px]">

        {/* Header */}
        <header className="mb-7 flex flex-col gap-5 rounded-3xl border border-white/[0.07] bg-[#101116] px-6 py-5 shadow-[0_18px_60px_rgba(0,0,0,0.22)] sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-violet-400">
              ADMINISTRATION WORKSPACE
            </p>

            <div className="mt-3 flex items-center gap-3">
              <span className="h-9 w-1 rounded-full bg-gradient-to-b from-violet-400 to-indigo-500" />
              <div>
                <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                  Control centre
                </h1>
                <p className="mt-1 text-sm text-zinc-500">
                  Welcome back. Here’s what’s happening across your campus.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.035] px-4 py-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-500/15 text-sm font-semibold text-violet-300">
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
        <footer className="mt-8 flex flex-col gap-4 border-t border-white/[0.07] px-2 pt-5 text-xs text-zinc-600 sm:flex-row sm:items-center sm:justify-between">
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
