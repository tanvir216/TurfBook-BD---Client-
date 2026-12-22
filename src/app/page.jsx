"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import TurfCard from "@/components/TurfCard";
import { LoadingState, ErrorState, EmptyState } from "@/components/States";

export default function HomePage() {
  const [turfs, setTurfs] = useState([]);
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-700 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24">
          <p className="text-sm font-bold uppercase tracking-widest text-emerald-300">
            Dhaka&apos;s turf booking platform
          </p>
          <h1 className="mt-3 max-w-2xl text-4xl font-extrabold leading-tight md:text-5xl">
            Your next match starts with one booking.
          </h1>
          <p className="mt-4 max-w-xl text-emerald-100/90">
            Football, cricket and badminton turfs across Dhaka — pick your area,
            choose an hourly slot, pay online, and just show up and play.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/turfs" className="rounded-xl bg-white px-6 py-3 text-sm font-bold text-emerald-900 transition hover:bg-emerald-50">
              Find a Turf
            </Link>
            <Link href="/register" className="rounded-xl border border-emerald-300/60 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10">
              List Your Turf
            </Link>
          </div>
          {areas.length > 0 && (
            <div className="mt-10 flex flex-wrap gap-2">
              {areas.map((area) => (
                <Link
                  key={area}
                  href={`/turfs?area=${encodeURIComponent(area)}`}
                  className="rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-50 transition hover:bg-white/20"
                >
                  📍 {area}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 className="text-2xl font-extrabold text-gray-900">How TurfBook BD works</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {[
            { step: "1", title: "Find your turf", text: "Search by area, sport and price. Every turf shows its surface, capacity and facilities." },
            { step: "2", title: "Pick a slot & pay", text: "Choose a date and hourly slot — booked slots are disabled automatically. Pay securely online." },
            { step: "3", title: "Get approved & play", text: "The turf owner approves your booking. Track everything from your player dashboard." },
          ].map((item) => (
            <div key={item.step} className="card p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 font-extrabold text-white">
                {item.step}
              </span>
              <h3 className="mt-4 font-bold text-gray-900">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-gray-500">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured turfs (live data from the API) */}
      <section className="mx-auto max-w-7xl px-4 pb-6 sm:px-6">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-extrabold text-gray-900">Top-rated turfs</h2>
          <Link href="/turfs" className="text-sm font-semibold text-emerald-700 hover:underline">
            View all turfs →
          </Link>
        </div>
        <div className="mt-6">
          {loading ? (
            <LoadingState message="Loading turfs…" />
          ) : error ? (
            <ErrorState message={error} onRetry={load} />
          ) : turfs.length === 0 ? (
            <EmptyState title="No turfs yet" message="No turfs have been listed yet. Please check back soon." />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {turfs.map((turf) => (
                <TurfCard key={turf._id} turf={turf} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
