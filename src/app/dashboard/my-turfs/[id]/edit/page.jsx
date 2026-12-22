"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useToast } from "@/components/Toast";
import TurfForm from "@/components/TurfForm";
import { LoadingState, ErrorState } from "@/components/States";

export default function EditTurfPage() {
  const { id } = useParams();
  const router = useRouter();
  const toast = useToast();
  const [turf, setTurf] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api(`/api/turfs/${id}`);
      setTurf(data.turf);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleUpdate(values) {
    // The server checks ownership again — only the owner (or admin) can save.
    await api(`/api/turfs/${id}`, { method: "PUT", body: values });
    toast.success("Turf updated successfully");
    router.push("/dashboard/my-turfs");
  }

  if (loading) return <LoadingState message="Loading turf…" />;
  if (error || !turf) return <ErrorState message={error || "Turf not found"} onRetry={load} />;

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-gray-900">Edit Turf</h1>
      <p className="mt-1 text-sm text-gray-500">Update the details of {turf.name}.</p>
      <div className="mt-6">
        <TurfForm initialValues={turf} submitLabel="Save Changes" onSubmit={handleUpdate} />
      </div>
    </div>
  );
}
