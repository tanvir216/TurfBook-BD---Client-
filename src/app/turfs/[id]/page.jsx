"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { api, formatBDT, formatHour } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/Toast";
import { LoadingState, ErrorState } from "@/components/States";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=1200&q=80";

function todayString() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function TurfDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const toast = useToast();

  const [turf, setTurf] = useState(null);
  const [imageSrc, setImageSrc] = useState(FALLBACK_IMAGE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [date, setDate] = useState(todayString());
  const [bookedSlots, setBookedSlots] = useState([]);
  const [startHour, setStartHour] = useState(null);
  const [duration, setDuration] = useState(2);
  const [players, setPlayers] = useState(10);
  const [booking, setBooking] = useState(false);

  const loadTurf = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api(`/api/turfs/${id}`);
      setTurf(data.turf);
      setImageSrc(data.turf.image || FALLBACK_IMAGE);
      if (data.turf.capacity) {
        setPlayers(Math.min(14, Math.max(4, data.turf.capacity)));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadTurf();
  }, [loadTurf]);

  useEffect(() => {
    if (!turf) return;
    setStartHour(null);
    api(`/api/turfs/${id}/availability?date=${date}`)
      .then((data) => setBookedSlots(data.bookedSlots))
      .catch(() => setBookedSlots([]));
  }, [id, date, turf]);

  const bookedHours = useMemo(() => {
    const hours = new Set();
    for (const slot of bookedSlots) {
      for (let h = slot.startHour; h < slot.endHour; h++) hours.add(h);
    }
    return hours;
  }, [bookedSlots]);

  const endHour = startHour === null ? null : startHour + duration;
  const totalPrice = turf ? duration * turf.pricePerHour : 0;
  const maxPlayers = turf?.capacity ? Math.max(4, turf.capacity) : 22;
  const perPlayer = Math.ceil(totalPrice / Math.max(1, players));

  function selectionError() {
    if (!turf) return "Turf not loaded";
    if (startHour === null) return "Please select a starting time slot";
    if (endHour > turf.closingHour)
      return `This turf closes at ${formatHour(turf.closingHour)}`;
    for (let h = startHour; h < endHour; h++) {
      if (bookedHours.has(h))
        return "Part of your selected time is already booked";
    }
    return null;
  }

  async function handleBook() {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(`/turfs/${id}`)}`);
      return;
    }
    const err = selectionError();
    if (err) {
      toast.error(err);
      return;
    }
    setBooking(true);
    try {
      const data = await api("/api/bookings", {
        method: "POST",
        body: { turfId: id, date, startHour, endHour },
      });
      toast.success("Booking created! Redirecting to payment…");
      try {
        const checkout = await api("/api/payments/checkout", {
          method: "POST",
          body: { bookingId: data.booking._id },
        });
        window.location.href = checkout.url;
      } catch (payErr) {
        toast.error(payErr.message);
        router.push("/dashboard/my-bookings");
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBooking(false);
    }
  }

  if (loading) return <LoadingState message="Loading turf details…" />;
  if (error || !turf) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14">
        <ErrorState message={error || "Turf not found"} onRetry={loadTurf} />
      </div>
    );
  }

  const hours = [];
  for (let h = turf.openingHour; h < turf.closingHour; h++) hours.push(h);
  const freeCount = hours.filter((hour) => !bookedHours.has(hour)).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Link
        href="/turfs"
        className="inline-flex items-center gap-2 rounded-full border border-ink-900/15 bg-cream-50 px-4 py-2 text-sm font-extrabold uppercase tracking-wide text-ink-900 transition hover:border-ink-900"
      >
        ← All turfs
      </Link>

      <div className="relative mt-5 h-80 overflow-hidden rounded-[2.5rem] bg-ink-800 shadow-2xl md:h-[28rem]">
        <img
          src={imageSrc}
          alt={turf.name}
          className="h-full w-full object-cover"
          onError={() =>
            imageSrc !== FALLBACK_IMAGE && setImageSrc(FALLBACK_IMAGE)
          }
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/25 to-transparent" />
        <span className="sticker absolute left-5 top-5 bg-volt-400 text-ink-900">
          {turf.sportType}
        </span>
        {turf.rating > 0 && (
          <span className="absolute right-5 top-5 rounded-full bg-cream-50/95 px-3.5 py-1.5 text-sm font-black text-ink-900">
            ★ {turf.rating.toFixed(1)}{" "}
            <span className="font-semibold text-ink-900/50">
              ({turf.totalReviews} reviews)
            </span>
          </span>
        )}
        <div className="absolute bottom-0 left-0 right-0 flex flex-wrap items-end justify-between gap-4 p-6 sm:p-8">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.3em] text-volt-300">
              {turf.area} · {turf.address}
            </p>
            <h1 className="display mt-2 max-w-2xl text-4xl text-white sm:text-6xl">
              {turf.name}
            </h1>
          </div>
          <p className="rotate-[-2deg] rounded-3xl bg-ember-500 px-5 py-3 text-center leading-none text-white shadow-xl">
            <span className="block text-2xl font-black">
              {formatBDT(turf.pricePerHour)}
            </span>
            <span className="mt-1 block text-[10px] font-bold uppercase tracking-widest">
              per hour
            </span>
          </p>
        </div>
      </div>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <p className="text-base leading-relaxed text-ink-900/70">
            {turf.description}
          </p>

          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["Surface", turf.surface],
              ["Capacity", `${turf.capacity} players`],
              [
                "Open",
                `${formatHour(turf.openingHour)} – ${formatHour(turf.closingHour)}`,
              ],
              ["Owner", turf.owner?.name || "—"],
            ].map(([label, value]) => (
              <div
                key={label}
                className="rounded-3xl border border-ink-900/10 bg-cream-50 p-4"
              >
                <p className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-ink-900/45">
                  {label}
                </p>
                <p className="mt-1.5 text-sm font-black text-ink-900">
                  {value}
                </p>
              </div>
            ))}
          </div>

          {turf.facilities?.length > 0 && (
            <div className="mt-8">
              <h2 className="display text-2xl text-ink-900">Facilities</h2>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {turf.facilities.map((facility) => (
                  <div
                    key={facility}
                    className="flex items-center gap-2.5 rounded-2xl border border-ink-900/10 bg-cream-50 px-4 py-3 text-sm font-bold text-ink-900"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-volt-400 text-xs font-black text-ink-900">
                      ✓
                    </span>
                    {facility}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="pitch-art mt-8 rounded-[2rem] p-7 text-white">
            <div className="relative flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.3em] text-volt-300">
                  Match-day board
                </p>
                <p className="display mt-2 text-3xl">
                  {freeCount} of {hours.length} slots free
                </p>
                <p className="mt-1 text-sm text-cream-100/70">
                  on {date} at {turf.name}
                </p>
              </div>
              <span className="sticker bg-ember-500 text-white">
                Server-checked slots
              </span>
            </div>
          </div>
        </div>

        <aside className="pitch-art rounded-[2rem] p-6 text-white shadow-2xl lg:sticky lg:top-24">
          <div className="relative">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.3em] text-volt-300">
                  Book this turf
                </p>
                <p className="display mt-2 text-3xl">
                  {formatBDT(turf.pricePerHour)}
                  <span className="ml-1 align-middle text-sm font-bold normal-case tracking-normal text-cream-100/60">
                    /hour
                  </span>
                </p>
              </div>
              <span className="sticker bg-volt-400 text-ink-900">
                Live slots
              </span>
            </div>

            <label className="mb-1.5 mt-6 block text-xs font-extrabold uppercase tracking-widest text-cream-100/60">
              Match date
            </label>
            <input
              type="date"
              className="input"
              value={date}
              min={todayString()}
              onChange={(e) => setDate(e.target.value)}
            />

            <div className="mb-2 mt-6 flex items-center justify-between">
              <label className="text-xs font-extrabold uppercase tracking-widest text-cream-100/60">
                Kick-off slot
              </label>
              <span className="text-xs font-bold text-volt-300">
                {freeCount} free
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {hours.map((hour) => {
                const isBooked = bookedHours.has(hour);
                const isSelected =
                  startHour !== null && hour >= startHour && hour < endHour;
                return (
                  <button
                    key={hour}
                    disabled={isBooked}
                    onClick={() => setStartHour(hour)}
                    className={`rounded-2xl px-2 py-2.5 text-xs font-black transition ${
                      isBooked
                        ? "hatched cursor-not-allowed border border-ember-400/30 text-cream-100/35 line-through"
                        : isSelected
                          ? "rotate-[-1deg] bg-volt-400 text-ink-900 shadow-lg"
                          : "border border-volt-400/50 bg-white/5 text-volt-300 hover:bg-volt-400 hover:text-ink-900"
                    }`}
                    title={
                      isBooked
                        ? "Already booked"
                        : `Book from ${formatHour(hour)}`
                    }
                  >
                    {formatHour(hour)}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex flex-wrap gap-4 text-[11px] font-bold uppercase tracking-wide text-cream-100/55">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full border border-volt-400" />{" "}
                Available
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-volt-400" />{" "}
                Selected
              </span>
              <span className="flex items-center gap-1.5">
                <span className="hatched h-2.5 w-2.5 rounded-full border border-ember-400/50" />{" "}
                Booked
              </span>
            </div>

            <label className="mb-1.5 mt-6 block text-xs font-extrabold uppercase tracking-widest text-cream-100/60">
              Duration
            </label>
            <div className="flex items-center justify-between rounded-2xl border border-white/15 bg-white/5 p-2">
              <button
                type="button"
                onClick={() => setDuration((value) => Math.max(1, value - 1))}
                disabled={duration <= 1}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-lg font-black transition hover:bg-volt-400 hover:text-ink-900 disabled:opacity-30"
                aria-label="Decrease duration"
              >
                −
              </button>
              <p className="display text-xl">
                {duration} hour{duration > 1 ? "s" : ""}
              </p>
              <button
                type="button"
                onClick={() => setDuration((value) => Math.min(6, value + 1))}
                disabled={duration >= 6}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-lg font-black transition hover:bg-volt-400 hover:text-ink-900 disabled:opacity-30"
                aria-label="Increase duration"
              >
                +
              </button>
            </div>

            <div className="mt-6 rounded-3xl border border-volt-400/30 bg-volt-400/10 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-extrabold uppercase tracking-widest text-volt-300">
                  Squad cost splitter
                </p>
                <span className="rounded-full bg-volt-400 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wide text-ink-900">
                  New
                </span>
              </div>
              <div className="mt-3 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setPlayers((value) => Math.max(2, value - 1))}
                  disabled={players <= 2}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 font-black transition hover:bg-volt-400 hover:text-ink-900 disabled:opacity-30"
                  aria-label="Fewer players"
                >
                  −
                </button>
                <input
                  type="range"
                  min="2"
                  max={maxPlayers}
                  value={players}
                  onChange={(e) => setPlayers(Number(e.target.value))}
                  className="w-full"
                  aria-label="Number of players"
                />
                <button
                  type="button"
                  onClick={() =>
                    setPlayers((value) => Math.min(maxPlayers, value + 1))
                  }
                  disabled={players >= maxPlayers}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 font-black transition hover:bg-volt-400 hover:text-ink-900 disabled:opacity-30"
                  aria-label="More players"
                >
                  +
                </button>
              </div>
              <p className="mt-2 text-center text-sm text-cream-100/75">
                {players} players · each pays{" "}
                <span className="display text-xl text-volt-300">
                  {formatBDT(perPlayer)}
                </span>
              </p>
            </div>

            <div className="mt-6 space-y-2 border-t border-dashed border-white/20 pt-4 text-sm">
              <p className="flex justify-between text-cream-100/70">
                <span>Time</span>
                <span className="font-bold text-white">
                  {startHour === null
                    ? "Not selected"
                    : `${formatHour(startHour)} – ${formatHour(endHour)}`}
                </span>
              </p>
              <p className="flex justify-between text-cream-100/70">
                <span>
                  {formatBDT(turf.pricePerHour)} × {duration} hour
                  {duration > 1 ? "s" : ""}
                </span>
                <span className="font-bold text-white">
                  {formatBDT(totalPrice)}
                </span>
              </p>
              <p className="flex items-end justify-between border-t border-white/10 pt-2">
                <span className="text-xs font-extrabold uppercase tracking-widest text-cream-100/55">
                  Total
                </span>
                <span className="display text-3xl text-volt-400">
                  {formatBDT(totalPrice)}
                </span>
              </p>
            </div>

            {user && user.role === "owner" ? (
              <p className="mt-5 rounded-2xl bg-ember-500/15 px-4 py-3 text-sm font-semibold text-ember-400">
                You are logged in as a turf owner. Please use a player account
                to book a turf.
              </p>
            ) : (
              <button
                onClick={handleBook}
                disabled={booking || authLoading}
                className="btn-primary mt-5 w-full !py-3.5"
              >
                {booking
                  ? "Creating booking…"
                  : user
                    ? "Book & pay online →"
                    : "Login to book →"}
              </button>
            )}
            <p className="mt-3 text-center text-xs text-cream-100/50">
              Your slot is held for 15 minutes while you complete payment.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
