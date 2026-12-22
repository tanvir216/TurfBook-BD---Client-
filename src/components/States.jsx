"use client";

// Shared loading / empty / error states + status badges,
// so every page handles these cases the same way.

export function LoadingState({ message = "Loading…" }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-gray-500">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-600" />
      <p className="mt-4 text-sm">{message}</p>
    </div>
  );
}

export function EmptyState({ title, message, action }) {
  return (
    <div className="card px-6 py-14 text-center">
      <p className="text-4xl">🏟️</p>
      <h3 className="mt-3 font-bold text-gray-900">{title}</h3>
      <p className="mx-auto mt-1 max-w-sm text-sm text-gray-500">{message}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center">
      <p className="font-bold text-red-700">Something went wrong</p>
      <p className="mx-auto mt-1 max-w-md text-sm text-red-600">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-secondary mt-5">
          Try again
        </button>
      )}
    </div>
  );
}

const STATUS_STYLES = {
  Pending: "bg-amber-100 text-amber-800",
  Approved: "bg-emerald-100 text-emerald-800",
  Completed: "bg-blue-100 text-blue-800",
  Cancelled: "bg-red-100 text-red-700",
  Paid: "bg-emerald-100 text-emerald-800",
  Unpaid: "bg-gray-200 text-gray-700",
  Failed: "bg-red-100 text-red-700",
};

export function StatusBadge({ status }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[status] || "bg-gray-100 text-gray-700"}`}>
      {status}
    </span>
  );
}
