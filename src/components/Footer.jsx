import Link from "next/link";

const AREAS = [
  "Mirpur",
  "Uttara",
  "Dhanmondi",
  "Mohammadpur",
  "Bashundhara",
  "Badda",
  "Banani",
  "Gulshan",
];

export default function Footer() {
  return (
    <footer className="pitch-art mt-20 text-cream-100">
      <div className="pitch-halfway hidden lg:block" />
      <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-16 sm:px-6">
        <p className="display text-5xl text-white sm:text-7xl">
          Play under
          <span className="block text-volt-400">the lights.</span>
        </p>
        <div className="mt-12 grid gap-10 border-t border-white/15 pt-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <p className="text-lg font-black uppercase tracking-tight text-white">
              TurfBook <span className="text-volt-400">BD</span>
            </p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-cream-100/70">
              Book football, cricket and badminton turfs across Dhaka by the
              hour. Pick a slot, pay online, split the cost with your squad, and
              just show up and play.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {AREAS.map((area) => (
                <Link
                  key={area}
                  href={`/turfs?area=${encodeURIComponent(area)}`}
                  className="rounded-full border border-white/20 px-3 py-1 text-xs font-bold text-cream-100/80 transition hover:border-volt-400 hover:text-volt-300"
                >
                  {area}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-volt-300">
              Quick links
            </p>
            <ul className="mt-4 space-y-2.5 text-sm font-semibold">
              <li>
                <Link
                  href="/turfs"
                  className="text-cream-100/80 transition hover:text-white"
                >
                  Find a turf
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  className="text-cream-100/80 transition hover:text-white"
                >
                  Create an account
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="text-cream-100/80 transition hover:text-white"
                >
                  Login
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard"
                  className="text-cream-100/80 transition hover:text-white"
                >
                  My dashboard
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-ember-400">
              For turf owners
            </p>
            <p className="mt-4 text-sm leading-relaxed text-cream-100/70">
              List your turf, receive booking requests, approve slots and track
              your earnings from your own owner dashboard.
            </p>
            <Link href="/register" className="btn-primary mt-5 !px-4 !py-2">
              List your turf
            </Link>
          </div>
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-2 border-t border-white/15 pt-6 text-xs text-cream-100/50 sm:flex-row">
          <p>TurfBook BD — Dhaka&apos;s floodlit booking board.</p>
          <p>Built with Next.js, Express and MongoDB.</p>
        </div>
      </div>
    </footer>
  );
}
