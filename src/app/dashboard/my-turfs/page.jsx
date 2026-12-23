"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api, formatBDT } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/Toast";
import { LoadingState, ErrorState, EmptyState } from "@/components/States";

export default function MyTurfsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [turfs, setTurfs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api("/api/turfs/my");
      setTurfs(data.turfs);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function deleteTurf(turf) {
    if (!window.confirm(`Delete "${turf.name}"? This cannot be undone.`))
      return;
    try {
      await api(`/api/turfs/${turf._id}`, { method: "DELETE" });
      toast.success("Turf deleted");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  if (loading) return <LoadingState message="Loading turfs…" />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">
            {user?.role === "admin" ? "All Turfs" : "My Turfs"}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {turfs.length} turf{turfs.length === 1 ? "" : "s"} listed
          </p>
        </div>
        <Link href="/dashboard/my-turfs/new" className="btn-primary">
          ➕ Add New Turf
        </Link>
      </div>

      <div className="mt-6">
        {turfs.length === 0 ? (
          <EmptyState
            title="No turfs yet"
            message="You have not listed any turf yet. Add your first turf so players can start booking."
            action={
              <Link href="/dashboard/my-turfs/new" className="btn-primary">
                Add Your First Turf
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {turfs.map((turf) => (
              <article
                key={turf._id}
                className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
              >
                <img
                  src={
                    turf.image ||
                    "https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=400&q=80"
                  }
                  alt={turf.name}
                  className="h-24 w-full rounded-xl object-cover sm:w-36"
                  onError={(e) => {
                    if (e.currentTarget.dataset.fallback) return;
                    e.currentTarget.dataset.fallback = "1";
                    e.currentTarget.src =
                      "https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=400&q=80";
                  }}
                />
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-gray-900">{turf.name}</h3>
                  <p className="text-sm text-gray-500">
                    {turf.area} · {turf.sportType} · {turf.surface}
                  </p>
                  <p className="mt-1 font-bold text-emerald-700">
                    {formatBDT(turf.pricePerHour)}
                    <span className="text-sm font-medium text-gray-500">
                      {" "}
                      /hour
                    </span>
                    {turf.rating > 0 && (
                      <span className="ml-2 text-sm text-amber-600">
                        ★ {turf.rating.toFixed(1)}
                      </span>
                    )}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Link
                    href={`/turfs/${turf._id}`}
                    className="btn-secondary !px-4 !py-2"
                  >
                    View
                  </Link>
                  <Link
                    href={`/dashboard/my-turfs/${turf._id}/edit`}
                    className="btn-primary !px-4 !py-2"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => deleteTurf(turf)}
                    className="btn-danger"
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
