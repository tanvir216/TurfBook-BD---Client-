"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import TurfCard from "@/components/TurfCard";
import { LoadingState, ErrorState, EmptyState } from "@/components/States";

const SPORT_TYPES = ["Football", "Cricket", "Badminton", "Multi-sport"];

function TurfsContent() {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState("");
  const [area, setArea] = useState(searchParams.get("area") || "");
  const [sportType, setSportType] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const [areas, setAreas] = useState([]);
  const [turfs, setTurfs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/turfs/areas").then((data) => setAreas(data.areas)).catch(() => {});
  }, []);

  // All searching/filtering/sorting/pagination happens on the SERVER.
  // The client only sends query parameters and renders what comes back.
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page: String(page), limit: "9", sort });
      if (search.trim()) params.set("search", search.trim());
      if (area) params.set("area", area);
      if (sportType) params.set("sportType", sportType);
      if (maxPrice) params.set("maxPrice", maxPrice);
      const data = await api(`/api/turfs?${params.toString()}`);
      setTurfs(data.turfs);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, area, sportType, maxPrice, sort, page]);

  // Debounce: wait 400ms after typing stops before calling the API.
  useEffect(() => {
    const timer = setTimeout(load, 400);
    return () => clearTimeout(timer);
  }, [load]);

  function resetFilters() {
    setSearch("");
    setArea("");
    setSportType("");
    setMaxPrice("");
    setSort("newest");
    setPage(1);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-gray-900">Find a Turf</h1>
      <p className="mt-1 text-sm text-gray-500">
        {pagination.total} turf{pagination.total === 1 ? "" : "s"} available across Dhaka
      </p>

      {/* Filters */}
      <div className="card mt-6 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6">
        <input
          className="input lg:col-span-2"
          placeholder="Search by name, area or address…"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
        <select className="input" value={area} onChange={(e) => { setArea(e.target.value); setPage(1); }}>
          <option value="">All areas</option>
          {areas.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
        <select className="input" value={sportType} onChange={(e) => { setSportType(e.target.value); setPage(1); }}>
          <option value="">All sports</option>
          {SPORT_TYPES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select className="input" value={maxPrice} onChange={(e) => { setMaxPrice(e.target.value); setPage(1); }}>
          <option value="">Any price</option>
          <option value="1200">Up to ৳1,200/hr</option>
          <option value="1800">Up to ৳1,800/hr</option>
          <option value="2500">Up to ৳2,500/hr</option>
        </select>
        <select className="input" value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }}>
          <option value="newest">Newest first</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="rating">Highest rated</option>
        </select>
      </div>

      <div className="mt-8">
        {loading ? (
          <LoadingState message="Searching turfs…" />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : turfs.length === 0 ? (
          <EmptyState
            title="No turfs found"
            message="No turf matches your search and filters. Try a different area or clear the filters."
            action={<button onClick={resetFilters} className="btn-primary">Clear filters</button>}
          />
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {turfs.map((turf) => <TurfCard key={turf._id} turf={turf} />)}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-2">
                <button
                  className="btn-secondary !px-4 !py-2"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  ← Prev
                </button>
                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`h-10 w-10 rounded-xl text-sm font-semibold transition ${
                      p === page ? "bg-emerald-600 text-white" : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  className="btn-secondary !px-4 !py-2"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function TurfsPage() {
  return (
    <Suspense fallback={<LoadingState message="Loading turfs…" />}>
      <TurfsContent />
    </Suspense>
  );
}
