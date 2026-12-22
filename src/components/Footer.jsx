import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-16 bg-emerald-950 text-emerald-100">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <p className="text-lg font-extrabold text-white">
            TurfBook <span className="text-emerald-400">BD</span>
          </p>
          <p className="mt-2 text-sm leading-relaxed text-emerald-200/80">
            Book football, cricket and badminton turfs across Dhaka by the hour.
            Pick a slot, pay online, and just show up and play.
          </p>
        </div>
        <div>
          <p className="font-semibold text-white">Quick links</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/turfs" className="hover:text-white">Find a turf</Link></li>
            <li><Link href="/register" className="hover:text-white">Create an account</Link></li>
            <li><Link href="/dashboard" className="hover:text-white">My dashboard</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-white">For turf owners</p>
          <p className="mt-3 text-sm leading-relaxed text-emerald-200/80">
            List your turf, receive booking requests, approve slots and track
            your earnings from your own owner dashboard.
          </p>
        </div>
      </div>
      <div className="border-t border-emerald-900 py-4 text-center text-xs text-emerald-300/70">
        TurfBook BD — built with Next.js, Express and MongoDB.
      </div>
    </footer>
  );
}
