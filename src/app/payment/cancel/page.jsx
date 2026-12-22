"use client";

import Link from "next/link";

export default function PaymentCancelPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <div className="card p-10">
        <p className="text-5xl">⚠️</p>
        <h1 className="mt-4 text-2xl font-extrabold text-gray-900">Payment cancelled</h1>
        <p className="mt-2 text-sm text-gray-500">
          Your booking was created but not paid yet. The slot is held for 15 minutes —
          you can complete the payment from My Bookings.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/dashboard/my-bookings" className="btn-primary">Go to My Bookings</Link>
          <Link href="/turfs" className="btn-secondary">Browse Turfs</Link>
        </div>
      </div>
    </div>
  );
}
