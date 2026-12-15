import SpaceBackground from "../components/SpaceBackground";

export default function BackgroundLabPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#050811] text-white">
      <SpaceBackground />

      <section className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <p className="mb-5 text-xs uppercase tracking-[0.5em] text-[#80D8FF]/60">
          IET CLUBS · BACKGROUND EXPERIMENT
        </p>

        <h1 className="font-[var(--font-manrope)] text-5xl font-semibold tracking-tight md:text-7xl">
          Beyond the
          <span className="block text-[#80D8FF]">Ordinary.</span>
        </h1>

        <p className="mt-6 max-w-xl text-sm leading-7 text-white/50 md:text-base">
          A quiet universe. Distant galaxies. Countless stars.
          An atmosphere that never stops moving.
        </p>

        <div className="mt-12 rounded-full border border-white/10 bg-white/[0.03] px-6 py-3 text-xs tracking-widest text-white/50 backdrop-blur-md">
          BACKGROUND LAB · 001
        </div>
      </section>
    </main>
  );
}