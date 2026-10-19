
import Link from "next/link";

const galleryCategories = [
  {
    name: "Technical",
    description: "Innovation, experiments, and technology.",
    symbol: "⌘",
    background: "#EAF2F3",
    accent: "#4D91A4",
  },
  {
    name: "Sports",
    description: "Teamwork, competition, and campus spirit.",
    symbol: "◎",
    background: "#F4E9DD",
    accent: "#B96D40",
  },
  {
    name: "Media",
    description: "Photography, filmmaking, and storytelling.",
    symbol: "▧",
    background: "#F3E8DF",
    accent: "#A45F48",
  },
  {
    name: "Cultural",
    description: "Performances, creativity, and celebrations.",
    symbol: "✳",
    background: "#F7EAE4",
    accent: "#C96E53",
  },
  {
    name: "Literature",
    description: "Books, writing, and creative expression.",
    symbol: "Aa",
    background: "#EDF0E8",
    accent: "#718366",
  },
];

export default function GalleryPage() {
  return (
    <main className="min-h-screen px-5 pb-20 pt-32 sm:px-8 lg:px-12">
      <section className="mx-auto max-w-7xl">
        <p className="mb-5 text-xs font-semibold uppercase tracking-[0.25em] text-[#4D91A4]">
          IET · Campus Memories
        </p>

        <h1 className="font-display text-5xl font-medium tracking-tight sm:text-7xl">
          Moments worth
          <br />
          remembering.
        </h1>

        <p className="mt-6 max-w-xl text-base leading-8 text-[#62686B] sm:text-lg">
          Explore the creativity, energy, and experiences of our
          campus clubs. Photos and event highlights will appear here
          as the gallery grows.
        </p>

        <div className="mt-16 border-t border-[#E6E2D9] pt-6">
          <h2 className="text-2xl font-medium tracking-tight sm:text-3xl">
            Explore by club
          </h2>

          <p className="mt-3 max-w-xl text-sm leading-7 text-[#62686B]">
            Choose a category to discover its gallery. The sections
            below are currently design placeholders.
          </p>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {galleryCategories.map((category) => (
              <article
                key={category.name}
                className="group rounded-2xl border border-[#E6E2D9] p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                style={{
                  backgroundColor: category.background,
                }}
              >
                <span
                  aria-hidden="true"
                  className="flex h-14 w-14 items-center justify-center rounded-full border border-black/10 text-3xl"
                  style={{ color: category.accent }}
                >
                  {category.symbol}
                </span>

                <h3 className="mt-6 text-xl font-medium">
                  {category.name} Club
                </h3>

                <p className="mt-3 text-sm leading-6 text-[#62686B]">
                  {category.description}
                </p>

                <p
                  className="mt-6 text-sm font-medium"
                  style={{ color: category.accent }}
                >
                  Photos coming soon
                </p>
              </article>
            ))}
          </div>
        </div>

        <section className="mt-16 border-t border-[#E6E2D9] pt-8">
          <h2 className="text-2xl font-medium tracking-tight sm:text-3xl">
            Have memories to share?
          </h2>

          <p className="mt-4 max-w-xl text-sm leading-7 text-[#62686B]">
            Gallery uploads will be managed by authorized college
            staff once the media management system is connected.
          </p>

          <Link
            href="/clubs"
            className="mt-7 inline-flex items-center gap-3 rounded-full border border-[#E6E2D9] px-5 py-3 text-sm font-medium transition hover:border-[#4D91A4]"
          >
            Explore all clubs
            <span aria-hidden="true">↗</span>
          </Link>
        </section>
      </section>
    </main>
  );
}
