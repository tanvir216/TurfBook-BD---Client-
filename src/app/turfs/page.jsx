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
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/turfs/areas")
      .then((data) => setAreas(data.areas))
      .catch(() => {});
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "9",
        sort,
      });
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

  const hasActiveFilters = Boolean(
    search || area || sportType || maxPrice || sort !== "newest",
  );

  return (
    <div>
      <section className="pitch-art text-white">
        <div className="pitch-halfway hidden lg:block" />
        <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-14 sm:px-6">
          <p className="sticker bg-volt-400 text-ink-900">
            Match board · Dhaka
          </p>
          <h1 className="display mt-5 text-5xl sm:text-7xl">
            Find your <span className="text-volt-400">turf</span>
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-cream-100/75 md:text-base">
            {pagination.total} turf{pagination.total === 1 ? "" : "s"} on the
            board
            {area ? ` in ${area}` : " across Dhaka"} — filter by area, sport and
            price, then lock your hour.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pb-6 sm:px-6">
        <div className="sticky top-[4.5rem] z-40 -mt-7 rounded-[2rem] border border-ink-900/10 bg-cream-50/95 p-4 shadow-[0_24px_50px_-28px_rgba(7,19,13,0.55)] backdrop-blur">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <input
              className="input lg:col-span-2"
              placeholder="Search name, area or address…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
            <select
              className="input"
              value={area}
              onChange={(e) => {
                setArea(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All areas</option>
              {areas.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
            <select
              className="input"
              value={sportType}
              onChange={(e) => {
                setSportType(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All sports</option>
              {SPORT_TYPES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select
              className="input"
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Any price</option>
              <option value="1200">Up to ৳1,200/hr</option>
              <option value="1800">Up to ৳1,800/hr</option>
              <option value="2500">Up to ৳2,500/hr</option>
            </select>
            <select
              className="input"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
            >
              <option value="newest">Newest first</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="rating">Highest rated</option>
            </select>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1">
            <p className="text-xs font-extrabold uppercase tracking-widest text-ink-900/50">
              {loading
                ? "Searching the board…"
                : `${pagination.total} result${pagination.total === 1 ? "" : "s"} · page ${page} of ${pagination.totalPages}`}
            </p>
            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="rounded-full bg-ember-500/10 px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wide text-ember-500 transition hover:bg-ember-500 hover:text-white"
              >
                Clear all filters ✕
              </button>
            )}
          </div>
        </div>

        <div className="mt-10">
          {loading ? (
            <LoadingState message="Searching turfs…" />
          ) : error ? (
            <ErrorState message={error} onRetry={load} />
          ) : turfs.length === 0 ? (
            <EmptyState
              title="No turfs found"
              message="No turf matches your search and filters. Try a different area or clear the filters."
              action={
                <button onClick={resetFilters} className="btn-primary">
                  Clear filters
                </button>
              }
            />
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {turfs.map((turf) => (
                  <TurfCard key={turf._id} turf={turf} />
                ))}
              </div>

              {pagination.totalPages > 1 && (
                <div className="mt-12 flex flex-wrap items-center justify-center gap-2">
                  <button
                    className="btn-secondary !px-4 !py-2"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    ← Prev
                  </button>
                  {Array.from(
                    { length: pagination.totalPages },
                    (_, i) => i + 1,
                  ).map((p) => (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={`h-11 w-11 rounded-full text-sm font-black transition ${
                        p === page
                          ? "rotate-[-3deg] bg-volt-400 text-ink-900 shadow-lg"
                          : "border border-ink-900/15 bg-cream-50 text-ink-900 hover:border-ink-900"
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
