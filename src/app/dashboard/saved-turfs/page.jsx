"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import TurfCard from "@/components/TurfCard";
import { EmptyState, ErrorState, LoadingState } from "@/components/States";

export default function SavedTurfsPage() {
  const [turfs, setTurfs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const data = await api("/api/turfs/saved");
      setTurfs(data.turfs || []);
    } catch (err) {
      setError(err.message || "Could not load saved turfs");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  if (loading) return <LoadingState message="Loading your saved turfs…" />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <h1 className="display text-3xl text-ink-900">Saved Turfs</h1>
      <p className="mt-2 text-sm font-semibold text-ink-900/60">
        Turfs you liked and kept here to book later.
      </p>
      {turfs.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="No saved turfs yet"
            message="Tap the heart on any turf card and it will wait for you here."
          />
          <Link href="/turfs" className="btn-primary mt-6 inline-flex">
            Find a turf
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {turfs.map((turf) => (
            <TurfCard
              key={turf._id}
              turf={turf}
              onSaveChange={(id, saved) => {
                if (!saved)
                  setTurfs((list) => list.filter((item) => item._id !== id));
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
