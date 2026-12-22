"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useToast } from "@/components/Toast";
import BookingList from "@/components/BookingList";
import { LoadingState, ErrorState, EmptyState } from "@/components/States";

export default function AdminAllBookingsPage() {
  const toast = useToast();
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api("/api/bookings");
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

  async function changeStatus(booking, status) {
    if (!window.confirm(`Change this booking to ${status}?`)) return;
    setBusyId(booking._id);
    try {
      await api(`/api/bookings/${booking._id}/status`, { method: "PATCH", body: { status } });
      toast.success(`Booking ${status.toLowerCase()} successfully`);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId("");
    }
  }

  if (loading) return <LoadingState message="Loading all bookings…" />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const visible = filter === "All" ? bookings : bookings.filter((b) => b.status === filter);

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-gray-900">All Bookings</h1>
      <p className="mt-1 text-sm text-gray-500">Every booking on the platform ({bookings.length} total).</p>

      <div className="mt-5 flex flex-wrap gap-2">
        {["All", "Pending", "Approved", "Completed", "Cancelled"].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
              filter === status ? "bg-emerald-600 text-white" : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {visible.length === 0 ? (
          <EmptyState title="No bookings" message="No bookings in this category yet." />
        ) : (
          <BookingList
            bookings={visible}
            showPlayer
            renderActions={(booking) => (
              <>
                {booking.status === "Pending" && (
                  <>
                    <button onClick={() => changeStatus(booking, "Approved")} disabled={busyId === booking._id} className="btn-primary !px-4 !py-2">Approve</button>
                    <button onClick={() => changeStatus(booking, "Cancelled")} disabled={busyId === booking._id} className="btn-danger">Cancel</button>
                  </>
                )}
                {booking.status === "Approved" && (
                  <>
                    <button onClick={() => changeStatus(booking, "Completed")} disabled={busyId === booking._id} className="btn-primary !px-4 !py-2">Mark Completed</button>
                    <button onClick={() => changeStatus(booking, "Cancelled")} disabled={busyId === booking._id} className="btn-danger">Cancel</button>
                  </>
                )}
              </>
            )}
          />
        )}
      </div>
    </div>
  );
}
