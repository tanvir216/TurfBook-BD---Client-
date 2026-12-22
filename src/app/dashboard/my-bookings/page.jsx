"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useToast } from "@/components/Toast";
import BookingList from "@/components/BookingList";
import { LoadingState, ErrorState, EmptyState } from "@/components/States";

export default function MyBookingsPage() {
  const toast = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api("/api/bookings/my");
      setBookings(data.bookings);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function payNow(booking) {
    setBusyId(booking._id);
    try {
      const checkout = await api("/api/payments/checkout", {
        method: "POST",
        body: { bookingId: booking._id },
      });
      window.location.href = checkout.url; // Stripe hosted payment page
    } catch (err) {
      toast.error(err.message);
      setBusyId("");
    }
  }

  async function cancelBooking(booking) {
    if (!window.confirm(`Cancel your booking at ${booking.turf?.name} on ${booking.date}?`)) return;
    setBusyId(booking._id);
    try {
      await api(`/api/bookings/${booking._id}/cancel`, { method: "PATCH" });
      toast.success("Booking cancelled");
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId("");
    }
  }

  async function deleteBooking(booking) {
    if (!window.confirm("Delete this cancelled booking from your history?")) return;
    setBusyId(booking._id);
    try {
      await api(`/api/bookings/${booking._id}`, { method: "DELETE" });
      toast.success("Booking deleted");
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId("");
    }
  }

  if (loading) return <LoadingState message="Loading your bookings…" />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-gray-900">My Bookings</h1>
      <p className="mt-1 text-sm text-gray-500">Your booking history with payment status.</p>
      <div className="mt-6">
        {bookings.length === 0 ? (
          <EmptyState
            title="No bookings yet"
            message="You have not booked any turf yet. Find a turf and book your first slot!"
            action={<Link href="/turfs" className="btn-primary">Find a Turf</Link>}
          />
        ) : (
          <BookingList
            bookings={bookings}
            renderActions={(booking) => (
              <>
                {booking.paymentStatus === "Unpaid" && booking.status !== "Cancelled" && (
                  <button onClick={() => payNow(booking)} disabled={busyId === booking._id} className="btn-primary !px-4 !py-2">
                    {busyId === booking._id ? "Redirecting…" : "Pay Now"}
                  </button>
                )}
                {["Pending", "Approved"].includes(booking.status) && (
                  <button onClick={() => cancelBooking(booking)} disabled={busyId === booking._id} className="btn-danger">
                    Cancel Booking
                  </button>
                )}
                {booking.status === "Cancelled" && (
                  <button onClick={() => deleteBooking(booking)} disabled={busyId === booking._id} className="btn-secondary !px-4 !py-2">
                    Delete
                  </button>
                )}
              </>
            )}
          />
        )}
      </div>
    </div>
  );
}
