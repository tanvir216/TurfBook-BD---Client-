"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import TurfCard from "@/components/TurfCard";
import { LoadingState, ErrorState, EmptyState } from "@/components/States";

const FALLBACK_AREAS = [
  "Mirpur",
  "Uttara",
  "Dhanmondi",
  "Mohammadpur",
  "Bashundhara",
  "Badda",
  "Banani",
  "Gulshan",
  "Motijheel",
];

function todayString() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function HomePage() {
  const [turfs, setTurfs] = useState([]);
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [finderDate, setFinderDate] = useState(todayString());
  const [finderArea, setFinderArea] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [turfData, areaData] = await Promise.all([
        api("/api/turfs?sort=rating&limit=6"),
        api("/api/turfs/areas"),
      ]);
      setTurfs(turfData.turfs);
      setAreas(areaData.areas);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const shownAreas = areas.length > 0 ? areas : FALLBACK_AREAS;
  const finderHref = finderArea
    ? `/turfs?area=${encodeURIComponent(finderArea)}`
    : "/turfs";

  return (
    <div>
      <section className="pitch-art text-white">
        <div className="pitch-halfway hidden lg:block" />
        <div className="relative mx-auto max-w-7xl px-4 pb-14 pt-16 sm:px-6 md:pb-20 md:pt-24">
          <p className="sticker animate-fade-up bg-ember-500 text-white">
            ● Floodlights on · Dhaka
          </p>
          <h1 className="display animate-fade-up mt-6 max-w-4xl text-6xl sm:text-7xl lg:text-8xl">
            Your match.
            <span className="block text-volt-400">Your slot.</span>
            <span
              className="block text-transparent"
              style={{ WebkitTextStroke: "2px #fbfaf3" }}
            >
              Your night.
            </span>
          </h1>
          <p className="animate-fade-up-delay mt-6 max-w-xl text-base leading-relaxed text-cream-100/80 md:text-lg">
            Football, cricket and badminton turfs across Dhaka, booked by the
            hour. See live slots, pay online, split the bill with your squad —
            then just show up and play.
          </p>

          <div className="animate-fade-up-delay mt-10 max-w-3xl rounded-[2rem] border border-white/15 bg-cream-50 p-4 shadow-2xl sm:p-5">
            <p className="px-1 text-xs font-extrabold uppercase tracking-[0.25em] text-ink-900/50">
              Quick slot finder
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1.4fr_auto]">
              <input
                type="date"
                className="input"
                value={finderDate}
                min={todayString()}
                onChange={(e) => setFinderDate(e.target.value)}
                aria-label="Match date"
              />
              <select
                className="input"
                value={finderArea}
                onChange={(e) => setFinderArea(e.target.value)}
                aria-label="Area"
              >
                <option value="">All areas in Dhaka</option>
                {shownAreas.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
              <Link href={finderHref} className="btn-primary !px-6 !py-3">
                Find slots →
              </Link>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 px-1">
              {shownAreas.slice(0, 6).map((area) => (
                <button
                  key={area}
                  type="button"
                  onClick={() => setFinderArea(area)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wide transition ${
                    finderArea === area
                      ? "bg-ink-900 text-volt-300"
                      : "bg-ink-900/5 text-ink-900/70 hover:bg-volt-400/40"
                  }`}
                >
                  {area}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-6 text-sm font-bold text-cream-100/70">
            <span>
              <span className="display text-2xl text-white">3</span> sports
            </span>
            <span>
              <span className="display text-2xl text-white">
                {shownAreas.length}+
              </span>{" "}
              areas
            </span>
            <span>
              <span className="display text-2xl text-volt-400">0</span> double
              bookings
            </span>
          </div>
        </div>
        <div className="relative overflow-hidden border-t border-white/10 bg-ink-950/60 py-3">
          <div className="animate-marquee flex w-max gap-8 whitespace-nowrap pr-8">
            {[...shownAreas, ...shownAreas].map((area, index) => (
              <span
                key={`${area}-${index}`}
                className="display text-sm text-cream-100/60"
              >
                {area} <span className="ml-8 text-volt-400">✦</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.3em] text-ember-500">
              Tonight&apos;s board
            </p>
            <h2 className="display mt-2 text-4xl text-ink-900 sm:text-5xl">
              Top-rated turfs
            </h2>
          </div>
          <Link href="/turfs" className="btn-secondary">
            View all turfs →
          </Link>
        </div>
        <div className="mt-8">
          {loading ? (
            <LoadingState message="Loading turfs…" />
          ) : error ? (
            <ErrorState message={error} onRetry={load} />
          ) : turfs.length === 0 ? (
            <EmptyState
              title="No turfs yet"
              message="No turfs have been listed yet. Please check back soon."
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {turfs.map((turf) => (
                <TurfCard key={turf._id} turf={turf} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <p className="text-xs font-extrabold uppercase tracking-[0.3em] text-ember-500">
          Why TurfBook
        </p>
        <h2 className="display mt-2 text-4xl text-ink-900 sm:text-5xl">
          Built like a match board
        </h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          <div className="pitch-art rounded-[2rem] p-8 text-white md:col-span-2">
            <div className="relative">
              <span className="sticker bg-volt-400 text-ink-900">
                No double booking
              </span>
              <h3 className="display mt-5 max-w-md text-3xl sm:text-4xl">
                One slot. One squad. Guaranteed by the server.
              </h3>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-cream-100/75">
                Every booking is checked for time overlap on the server before
                it is saved, so two teams can never land on the same turf at the
                same hour.
              </p>
            </div>
          </div>
          <div className="rounded-[2rem] bg-volt-400 p-8 text-ink-900">
            <p className="display text-5xl">÷14</p>
            <h3 className="display mt-3 text-2xl">Split the bill</h3>
            <p className="mt-2 text-sm font-semibold leading-relaxed text-ink-900/70">
              The squad cost splitter on every turf page shows exactly what each
              player pays.
            </p>
          </div>
          <div className="card p-8">
            <p className="display text-4xl text-ember-500">15 min</p>
            <h3 className="display mt-3 text-2xl text-ink-900">
              Slot held for you
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-900/60">
              Your slot stays reserved while you finish the online payment. No
              rushing, no losing it.
            </p>
          </div>
          <div className="card p-8">
            <p className="display text-4xl text-ink-900">Owner ✓</p>
            <h3 className="display mt-3 text-2xl text-ink-900">
              Approved by the owner
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-900/60">
              The turf owner confirms every booking, and you track the status
              live from your dashboard.
            </p>
          </div>
          <div className="rounded-[2rem] bg-ember-500 p-8 text-white">
            <p className="display text-4xl">Late night</p>
            <h3 className="display mt-3 text-2xl">Floodlit hours</h3>
            <p className="mt-2 text-sm font-semibold leading-relaxed text-white/85">
              Evening and late-night slots for after class, after office, after
              everything.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-4 sm:px-6">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              step: "01",
              title: "Find your turf",
              text: "Search by area, sport and price. Every turf shows its surface, capacity and facilities.",
            },
            {
              step: "02",
              title: "Pick a slot & pay",
              text: "Choose a date and hourly slot — booked slots are disabled automatically. Pay securely online.",
            },
            {
              step: "03",
              title: "Get approved & play",
              text: "The turf owner approves your booking. Track everything from your player dashboard.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="relative overflow-hidden rounded-[2rem] border border-ink-900/10 bg-cream-50 p-8"
            >
              <span className="display absolute -right-2 -top-4 text-8xl text-ink-900/5">
                {item.step}
              </span>
              <span className="sticker relative bg-ink-900 text-volt-300">
                Step {item.step}
              </span>
              <h3 className="display relative mt-5 text-2xl text-ink-900">
                {item.title}
              </h3>
              <p className="relative mt-2 text-sm leading-relaxed text-ink-900/60">
                {item.text}
              </p>
            </div>
          ))}
        </div>

        <div className="pitch-art mt-14 rounded-[2.5rem] px-6 py-14 text-center text-white sm:px-12">
          <div className="relative">
            <p className="sticker bg-ember-500 text-white">For turf owners</p>
            <h2 className="display mx-auto mt-6 max-w-2xl text-4xl sm:text-6xl">
              Empty hours?{" "}
              <span className="text-volt-400">Fill the board.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-cream-100/75 md:text-base">
              List your turf, approve booking requests and watch your earnings
              grow from your own owner dashboard.
            </p>
            <Link href="/register" className="btn-primary mt-8 !px-8 !py-3.5">
              List your turf →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
