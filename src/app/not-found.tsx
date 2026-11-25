import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center justify-center px-5 py-24 text-center sm:px-8 sm:py-32">
      <p className="font-display text-[clamp(7rem,26vw,15rem)] leading-none tracking-[-0.06em] text-[#EDEDED]">
        4<span className="text-[#E53935]">0</span>4
      </p>
      <h1 className="mt-4 font-display text-3xl tracking-tight text-[#EDEDED] sm:text-4xl">
        This page could not be found.
      </h1>
      <p className="mt-4 max-w-md text-sm leading-6 text-[#9A9A9F]">
        The page may have moved, or the link may be incomplete. Return home or
        continue exploring the portfolio.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <Link
          href="/"
          className="inline-flex h-11 items-center justify-center rounded-full bg-[#E53935] px-6 text-xs font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#C92F2C]"
        >
          Back to home
        </Link>
        <Link
          href="/portfolio"
          className="inline-flex h-11 items-center justify-center rounded-full border border-white/15 px-6 text-xs font-medium uppercase tracking-[0.18em] text-[#EDEDED] transition-colors hover:border-white/30 hover:bg-white/5"
        >
          View portfolio
        </Link>
      </div>
    </div>
  );
}
