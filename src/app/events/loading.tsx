export default function EventsLoading() {
  return (
    <main className="min-h-screen px-5 pb-20 pt-32 sm:px-8 lg:px-12">
      <section className="mx-auto max-w-7xl animate-pulse">
        <div className="mb-5 h-3 w-40 rounded bg-[#E6E2D9]" />

        <div className="h-16 w-full max-w-xl rounded-lg bg-[#E6E2D9] sm:h-24" />

        <div className="mt-6 h-5 w-full max-w-xl rounded bg-[#E6E2D9]" />

        <div className="mt-16 border-t border-[#E6E2D9] pt-6">
          <div className="h-8 w-56 rounded bg-[#E6E2D9]" />

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-64 rounded-2xl border border-[#E6E2D9] bg-[#F5F3EE]"
              />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}