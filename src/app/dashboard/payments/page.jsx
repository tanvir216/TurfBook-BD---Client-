"use client";

import { useCallback, useEffect, useState } from "react";
import { api, formatBDT, formatHour } from "@/lib/api";
import { LoadingState, ErrorState, EmptyState, StatusBadge } from "@/components/States";

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api("/api/payments");
      setPayments(data.payments);
      setTotalRevenue(data.totalRevenue);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <LoadingState message="Loading payments…" />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-gray-900">Payments</h1>
      <p className="mt-1 text-sm text-gray-500">
        All verified payments on the platform. Total revenue:{" "}
        <span className="font-extrabold text-emerald-700">{formatBDT(totalRevenue)}</span>
      </p>

      <div className="mt-6">
        {payments.length === 0 ? (
          <EmptyState title="No payments yet" message="Verified payments will appear here once players start paying." />
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-gray-100 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Player</th>
                  <th className="px-5 py-3 font-semibold">Turf & Slot</th>
                  <th className="px-5 py-3 font-semibold">Amount</th>
                  <th className="px-5 py-3 font-semibold">Method</th>
                  <th className="px-5 py-3 font-semibold">Transaction ID</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {payments.map((payment) => (
                  <tr key={payment._id}>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-gray-900">{payment.player?.name || "—"}</p>
                      <p className="text-xs text-gray-500">{payment.player?.email}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-gray-900">{payment.booking?.turf?.name || "—"}</p>
                      <p className="text-xs text-gray-500">
                        {payment.booking?.date} · {payment.booking ? `${formatHour(payment.booking.startHour)} – ${formatHour(payment.booking.endHour)}` : ""}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 font-bold text-emerald-700">{formatBDT(payment.amount)}</td>
                    <td className="px-5 py-3.5">{payment.method}</td>
                    <td className="max-w-[180px] truncate px-5 py-3.5 text-xs text-gray-500" title={payment.transactionId}>
                      {payment.transactionId}
                    </td>
                    <td className="px-5 py-3.5"><StatusBadge status={payment.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
