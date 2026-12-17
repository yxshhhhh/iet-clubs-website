"use client";

import Link from "next/link";

type Props = {
  role: string;
};

type NavigationItem = {
  label: string;
  href: string;
  description: string;
};

export default function DashboardSidebar({ role }: Props) {
  const items: NavigationItem[] = [
    { label: "Overview", href: "#overview", description: "Your workspace" },
    ...(role === "admin" || role === "mentor"
      ? [
          {
            label: "Club management",
            href: "#club-management",
            description: "Profiles and details",
          },
        ]
      : []),
    {
      label: "Announcements",
      href: "#announcements",
      description: "Campus updates",
    },
    ...(role === "admin" || role === "mentor"
      ? [
          {
            label: "Gallery management",
            href: "#gallery-management",
            description: "Photos and collections",
          },
        ]
      : []),
    {
      label: "Applications",
      href: "#applications",
      description: "Club applications",
    },
    {
      label: "Registrations",
      href: "#registrations",
      description: "Event attendees",
    },
    {
      label: "Event management",
      href: "#events",
      description: "Events and schedules",
    },
    ...(role === "admin"
      ? [
          {
            label: "Staff management",
            href: "#staff-management",
            description: "Team and access",
          },
        ]
      : []),
  ];

  return (
    <aside className="h-fit lg:sticky lg:top-6">
      <div className="overflow-hidden rounded-2xl border border-white/[0.09] bg-[#090f1b]/90 shadow-[0_20px_70px_rgba(0,0,0,0.28)] backdrop-blur-xl">
        <div className="border-b border-white/[0.08] p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-300/20 bg-sky-300/10 text-sm font-bold tracking-tight text-sky-200">
              IET
            </div>
            <div>
              <p className="text-sm font-semibold tracking-wide text-white">
                THE LIVING CAMPUS
              </p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.22em] text-slate-500">
                Management portal
              </p>
            </div>
          </div>
        </div>

        <div className="px-3 py-4">
          <p className="px-3 pb-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-600">
            Workspace
          </p>
          <nav aria-label="Dashboard navigation" className="grid gap-1">
            {items.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-center gap-3 rounded-xl border border-transparent px-3 py-3 transition duration-200 hover:border-sky-300/15 hover:bg-sky-300/[0.07]"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/[0.045] text-[10px] font-semibold tabular-nums text-slate-500 transition group-hover:bg-sky-300/10 group-hover:text-sky-200">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-slate-300 transition group-hover:text-white">
                    {item.label}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-slate-600 transition group-hover:text-slate-400">
                    {item.description}
                  </span>
                </span>
                <span className="ml-auto text-xs text-slate-700 transition group-hover:translate-x-0.5 group-hover:text-sky-200">
                  →
                </span>
              </Link>
            ))}
          </nav>
        </div>

        <div className="border-t border-white/[0.08] p-4">
          <Link
            href="/"
            className="flex items-center justify-between rounded-xl border border-white/[0.08] px-3 py-3 text-sm text-slate-400 transition hover:border-white/20 hover:bg-white/[0.04] hover:text-white"
          >
            <span>Back to website</span>
            <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
    </aside>
  );
}
