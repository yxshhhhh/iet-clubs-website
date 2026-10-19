
import Link from "next/link";

const notifications = [
  {
    id: "notice-001",
    category: "Website update",
    title: "Welcome to the IET Clubs website",
    description:
      "Explore campus clubs, discover events, and find updates in one place.",
    date: "Development notice",
  },
  {
    id: "notice-002",
    category: "Events",
    title: "Event announcements will appear here",
    description:
      "Event announcements and registration updates will be displayed here when published by authorized college staff.",
    date: "Updates coming soon",
  },
  {
    id: "notice-003",
    category: "Clubs",
    title: "Club announcements will appear here",
    description:
      "Information about club activities and joining opportunities will be added here as it becomes available.",
    date: "Updates coming soon",
  },
];

export default function NotificationsPage() {
  return (
    <main className="min-h-screen px-5 pb-20 pt-32 sm:px-8 lg:px-12">
      <section className="mx-auto max-w-5xl">
        <p className="mb-5 text-xs font-semibold uppercase tracking-[0.25em] text-[#4D91A4]">
          IET · Campus Updates
        </p>

        <h1 className="font-display text-5xl font-medium tracking-tight sm:text-7xl">
          Stay in the loop.
        </h1>

        <p className="mt-6 max-w-xl text-base leading-8 text-[#62686B] sm:text-lg">
          Important announcements, club updates, and event information
          — all in one place.
        </p>

        <div className="mt-14 border-t border-[#E6E2D9]">
          {notifications.map((notification, index) => (
            <article
              key={notification.id}
              className="grid gap-4 border-b border-[#E6E2D9] py-8 sm:grid-cols-[140px_1fr] sm:gap-8 sm:py-10"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#4D91A4]">
                  {notification.category}
                </p>

                <p className="mt-2 text-xs text-[#62686B]">
                  {notification.date}
                </p>
              </div>

              <div>
                <h2 className="text-xl font-medium tracking-tight sm:text-2xl">
                  {notification.title}
                </h2>

                <p className="mt-3 max-w-2xl text-sm leading-7 text-[#62686B] sm:text-base">
                  {notification.description}
                </p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-12 rounded-2xl bg-[#F5F3EE] p-6 sm:p-8">
          <h2 className="text-xl font-medium">
            Looking for an event?
          </h2>

          <p className="mt-3 text-sm leading-7 text-[#62686B]">
            Visit the events page to explore the current event listings.
          </p>

          <Link
            href="/events"
            className="mt-6 inline-flex items-center gap-3 rounded-full border border-[#E6E2D9] px-5 py-3 text-sm font-medium transition hover:border-[#4D91A4]"
          >
            Explore events
            <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>
    </main>
  );
}