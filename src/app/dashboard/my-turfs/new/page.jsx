"use client";

import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useToast } from "@/components/Toast";
import TurfForm from "@/components/TurfForm";

export default function AddTurfPage() {
  const router = useRouter();
  const toast = useToast();

  async function handleCreate(values) {
    await api("/api/turfs", { method: "POST", body: values });
    toast.success("Turf added successfully! Players can now book it.");
    router.push("/dashboard/my-turfs");
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-gray-900">Add New Turf</h1>
      <p className="mt-1 text-sm text-gray-500">Fill in your turf details. It will appear in the public listing immediately.</p>
      <div className="mt-6">
        <TurfForm submitLabel="Publish Turf" onSubmit={handleCreate} />
      </div>
    </div>
  );
}
