"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, formatBDT } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/Toast";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=1200&q=80";

export default function TurfCard({ turf, onSaveChange }) {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const isSaved = Boolean(user?.savedTurfs?.includes(turf._id));
  const [imageSrc, setImageSrc] = useState(turf.image || FALLBACK_IMAGE);

  async function toggleSave() {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent("/turfs")}`);
      return;
    }
    setSaving(true);
    try {
      const data = await api(`/api/turfs/${turf._id}/save`, { method: "POST" });
      setUser({ ...user, savedTurfs: data.savedTurfs });
      toast.success(data.message);
      if (onSaveChange) onSaveChange(turf._id, data.saved);
    } catch (error) {
      toast.error(error.message || "Could not save this turf");
    } finally {
      setSaving(false);
    }
  }
  const facilities = Array.isArray(turf.facilities)
    ? turf.facilities.slice(0, 3)
    : [];

  return (
    <article className="group relative overflow-hidden rounded-[2rem] border border-ink-900/10 bg-cream-50 shadow-[0_24px_50px_-28px_rgba(7,19,13,0.55)] transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_34px_60px_-28px_rgba(7,19,13,0.65)]">
      <div className="relative h-56 overflow-hidden bg-ink-800">
        <img
          src={imageSrc}
          alt={turf.name}
          className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
          onError={() =>
            imageSrc !== FALLBACK_IMAGE && setImageSrc(FALLBACK_IMAGE)
          }
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/85 via-ink-950/10 to-transparent" />
        <span className="sticker absolute left-4 top-4 bg-volt-400 text-ink-900">
          {turf.sportType}
        </span>
        <button
          type="button"
          onClick={toggleSave}
          disabled={saving}
          aria-label={isSaved ? "Remove from saved turfs" : "Save this turf"}
          title={isSaved ? "Saved — click to remove" : "Save for later"}
          className={`absolute right-4 top-14 flex h-10 w-10 items-center justify-center rounded-full text-lg shadow-lg transition hover:scale-110 disabled:opacity-60 ${
            isSaved ? "bg-ember-500 text-white" : "bg-cream-50/95 text-ink-900"
          }`}
        >
          {isSaved ? "♥" : "♡"}
        </button>
        {turf.rating > 0 && (
          <span className="absolute right-4 top-4 rounded-full bg-cream-50/95 px-3 py-1 text-xs font-black text-ink-900">
            ★ {turf.rating.toFixed(1)}{" "}
            <span className="font-semibold text-ink-900/50">
              ({turf.totalReviews})
            </span>
          </span>
        )}
        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.25em] text-volt-300">
              {turf.area}
            </p>
            <h3 className="display mt-1 text-xl text-white">{turf.name}</h3>
          </div>
          <p className="shrink-0 rotate-[-2deg] rounded-2xl bg-ember-500 px-3 py-2 text-center leading-none text-white shadow-lg">
            <span className="block text-base font-black">
              {formatBDT(turf.pricePerHour)}
            </span>
            <span className="mt-0.5 block text-[10px] font-bold uppercase tracking-widest">
              per hour
            </span>
          </p>
        </div>
      </div>
      <div className="p-5">
        <div className="flex flex-wrap gap-2 text-xs font-bold text-ink-900/70">
          <span className="rounded-full bg-ink-900/5 px-3 py-1">
            {turf.surface}
          </span>
          <span className="rounded-full bg-ink-900/5 px-3 py-1">
            {turf.capacity} players
          </span>
          {facilities.map((facility) => (
            <span
              key={facility}
              className="rounded-full bg-volt-400/25 px-3 py-1 text-ink-800"
            >
              ✓ {facility}
            </span>
          ))}
        </div>
        <Link
          href={`/turfs/${turf._id}`}
          className="mt-5 flex items-center justify-between rounded-full bg-ink-900 px-5 py-3 text-sm font-extrabold uppercase tracking-wide text-white transition group-hover:bg-ink-800"
        >
          <span>Check slots</span>
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-volt-400 font-black text-ink-900 transition group-hover:translate-x-1">
            →
          </span>
        </Link>
      </div>
    </article>
  );
}
