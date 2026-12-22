"use client";

import { formatBDT, formatHour } from "@/lib/api";
import { StatusBadge } from "@/components/States";

// Shared booking list used by My Bookings (player), Booking Requests
// (owner) and All Bookings (admin). Each page passes its own action buttons.
export default function BookingList({ bookings, showPlayer = false, renderActions }) {
  return (
    <div className="space-y-4">
      {bookings.map((booking) => (
        <article key={booking._id} className="card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-bold text-gray-900">{booking.turf?.name || "Turf removed"}</h3>
              <p className="mt-0.5 text-sm text-gray-500">
                📍 {booking.turf?.area} · 📅 {booking.date} · 🕐 {formatHour(booking.startHour)} – {formatHour(booking.endHour)}
              </p>
              {showPlayer && (
                <p className="mt-0.5 text-sm text-gray-500">
                  Player: {booking.player?.name} ({booking.player?.email})
                </p>
              )}
            </div>
            <div className="text-right">
              <p className="text-lg font-extrabold text-emerald-700">{formatBDT(booking.totalPrice)}</p>
              <div className="mt-1 flex gap-1.5">
                <StatusBadge status={booking.status} />
                <StatusBadge status={booking.paymentStatus} />
              </div>
            </div>
          </div>
          {renderActions && renderActions(booking) && (
            <div className="mt-4 flex flex-wrap gap-2 border-t border-gray-100 pt-4">
              {renderActions(booking)}
            </div>
          )}
        </article>
      ))}
    </div>
  );
}
