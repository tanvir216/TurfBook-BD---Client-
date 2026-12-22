"use client";

import Link from "next/link";
import { useState } from "react";
import { formatBDT } from "@/lib/api";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=1200&q=80";

export default function TurfCard({ turf }) {
  const [imageSrc, setImageSrc] = useState(turf.image || FALLBACK_IMAGE);

  return (
    <article className="card group overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative h-48 overflow-hidden bg-emerald-100">
        {/* Plain <img> + onError fallback: a dead image URL never breaks the UI */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageSrc}
          alt={turf.name}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          onError={() => imageSrc !== FALLBACK_IMAGE && setImageSrc(FALLBACK_IMAGE)}
          loading="lazy"
        />
        <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white">
          {turf.sportType}
        </span>
        {turf.rating > 0 && (
          <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold text-amber-600">
            ★ {turf.rating.toFixed(1)} ({turf.totalReviews})
          </span>
        )}
      </div>
      <div className="p-5">
        <h3 className="text-base font-bold text-gray-900">{turf.name}</h3>
        <p className="mt-1 text-sm text-gray-500">
          {turf.area} · {turf.surface} · {turf.capacity} players
        </p>
        <div className="mt-4 flex items-center justify-between">
          <p className="text-lg font-extrabold text-emerald-700">
            {formatBDT(turf.pricePerHour)}
            <span className="text-sm font-medium text-gray-500"> /hour</span>
          </p>
          <Link href={`/turfs/${turf._id}`} className="btn-primary !px-4 !py-2">
            Book Now
          </Link>
        </div>
      </div>
    </article>
  );
}
