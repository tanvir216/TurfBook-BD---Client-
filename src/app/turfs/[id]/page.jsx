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
  const [booking, setBooking] = useState(false);

  const loadTurf = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api(`/api/turfs/${id}`);
      setTurf(data.turf);
      setImageSrc(data.turf.image || FALLBACK_IMAGE);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadTurf();
  }, [loadTurf]);

  // Which hours are already taken on the chosen date?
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

  // Client-side validation (the server validates again — never trust client).
  function selectionError() {
    if (!turf) return "Turf not loaded";
    if (startHour === null) return "Please select a starting time slot";
    if (endHour > turf.closingHour) return `This turf closes at ${formatHour(turf.closingHour)}`;
    for (let h = startHour; h < endHour; h++) {
      if (bookedHours.has(h)) return "Part of your selected time is already booked";
    }
    return null;
  }

  async function handleBook() {
    // Private action: send guests to login, then back to THIS page (?next=).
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
      // 1) Create the booking (Pending + Unpaid, slot held for 15 minutes)
      const data = await api("/api/bookings", {
        method: "POST",
        body: { turfId: id, date, startHour, endHour },
      });
      toast.success("Booking created! Redirecting to payment…");
      // 2) Start Stripe Checkout and go to Stripe's hosted payment page
      try {
        const checkout = await api("/api/payments/checkout", {
          method: "POST",
          body: { bookingId: data.booking._id },
        });
        window.location.href = checkout.url;
      } catch (payErr) {
        // Payment gateway not configured yet — booking still exists,
        // the player can pay later from My Bookings.
        toast.error(payErr.message);
        router.push("/dashboard/my-bookings");
      }
    } catch (err) {
      toast.error(err.message); // e.g. 409 double-booking message from server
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

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Link href="/turfs" className="text-sm font-semibold text-emerald-700 hover:underline">
        ← Back to all turfs
      </Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-3">
        {/* Left: details */}
        <div className="lg:col-span-2">
          <div className="relative h-72 overflow-hidden rounded-3xl bg-emerald-100 md:h-96">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageSrc}
              alt={turf.name}
              className="h-full w-full object-cover"
              onError={() => imageSrc !== FALLBACK_IMAGE && setImageSrc(FALLBACK_IMAGE)}
            />
            <span className="absolute left-4 top-4 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-white">
              {turf.sportType}
            </span>
          </div>

          <h1 className="mt-6 text-3xl font-extrabold text-gray-900">{turf.name}</h1>
          <p className="mt-1 text-gray-500">
            📍 {turf.address} · {turf.area}
            {turf.rating > 0 && <span className="ml-2 font-semibold text-amber-600">★ {turf.rating.toFixed(1)} ({turf.totalReviews} reviews)</span>}
          </p>
          <p className="mt-4 leading-relaxed text-gray-600">{turf.description}</p>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["Surface", turf.surface],
              ["Capacity", `${turf.capacity} players`],
              ["Open", `${formatHour(turf.openingHour)} – ${formatHour(turf.closingHour)}`],
              ["Owner", turf.owner?.name || "—"],
            ].map(([label, value]) => (
              <div key={label} className="card p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">{label}</p>
                <p className="mt-1 text-sm font-bold text-gray-900">{value}</p>
              </div>
            ))}
          </div>

          {turf.facilities?.length > 0 && (
            <div className="mt-6">
              <h2 className="font-bold text-gray-900">Facilities</h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {turf.facilities.map((facility) => (
                  <span key={facility} className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    ✓ {facility}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: booking box */}
        <aside className="card h-fit p-6 lg:sticky lg:top-24">
          <p className="text-2xl font-extrabold text-emerald-700">
            {formatBDT(turf.pricePerHour)}
            <span className="text-sm font-medium text-gray-500"> /hour</span>
          </p>

          <label className="label mt-5">Select date</label>
          <input
            type="date"
            className="input"
            value={date}
            min={todayString()}
            onChange={(e) => setDate(e.target.value)}
          />

          <label className="label mt-5">Select starting slot</label>
          <div className="grid grid-cols-3 gap-2">
            {hours.map((hour) => {
              const isBooked = bookedHours.has(hour);
              const isSelected = startHour !== null && hour >= startHour && hour < endHour;
              return (
                <button
                  key={hour}
                  disabled={isBooked}
                  onClick={() => setStartHour(hour)}
                  className={`rounded-lg px-2 py-2 text-xs font-semibold transition ${
                    isBooked
                      ? "cursor-not-allowed bg-gray-100 text-gray-400 line-through"
                      : isSelected
                        ? "bg-emerald-600 text-white"
                        : "border border-gray-300 bg-white text-gray-700 hover:border-emerald-500 hover:text-emerald-700"
                  }`}
                  title={isBooked ? "Already booked" : `Book from ${formatHour(hour)}`}
                >
                  {formatHour(hour)}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-gray-400">Greyed-out slots are already booked for this date.</p>

          <label className="label mt-5">Duration</label>
          <select className="input" value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
            {[1, 2, 3, 4, 5, 6].map((h) => (
              <option key={h} value={h}>{h} hour{h > 1 ? "s" : ""}</option>
            ))}
          </select>

          <div className="mt-5 space-y-1.5 border-t border-dashed border-gray-200 pt-4 text-sm">
            <p className="flex justify-between text-gray-600">
              <span>Time</span>
              <span className="font-semibold text-gray-900">
                {startHour === null ? "Not selected" : `${formatHour(startHour)} – ${formatHour(endHour)}`}
              </span>
            </p>
            <p className="flex justify-between text-gray-600">
              <span>{formatBDT(turf.pricePerHour)} × {duration} hour{duration > 1 ? "s" : ""}</span>
              <span className="font-extrabold text-emerald-700">{formatBDT(totalPrice)}</span>
            </p>
          </div>

          {user && user.role === "owner" ? (
            <p className="mt-5 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
              You are logged in as a turf owner. Please use a player account to book a turf.
            </p>
          ) : (
            <button onClick={handleBook} disabled={booking || authLoading} className="btn-primary mt-5 w-full !py-3">
              {booking ? "Creating booking…" : user ? "Book & Pay Online" : "Login to Book"}
            </button>
          )}
          <p className="mt-3 text-center text-xs text-gray-400">
            Your slot is held for 15 minutes while you complete payment.
          </p>
        </aside>
      </div>
    </div>
  );
}
