"use client";

import { useState } from "react";
import { formatHour } from "@/lib/api";

const SPORT_TYPES = ["Football", "Cricket", "Badminton", "Multi-sport"];
const SURFACES = ["Artificial Grass", "Natural Grass", "Concrete", "Indoor Court"];
const AREAS = ["Mirpur", "Uttara", "Dhanmondi", "Mohammadpur", "Bashundhara", "Badda", "Banani", "Gulshan", "Jatrabari", "Other"];

// Shared add/edit turf form. Client-side validation mirrors the server rules
// (the server validates again — the client check is only for fast feedback).
export default function TurfForm({ initialValues, submitLabel, onSubmit }) {
  const [form, setForm] = useState({
    name: "",
    description: "",
    area: "Mirpur",
    address: "",
    sportType: "Football",
    surface: "Artificial Grass",
    capacity: 14,
    pricePerHour: 1500,
    image: "",
    facilities: "",
    openingHour: 6,
    closingHour: 23,
    ...initialValues,
    facilities: Array.isArray(initialValues?.facilities)
      ? initialValues.facilities.join(", ")
      : initialValues?.facilities || "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function validate() {
    if (form.name.trim().length < 3) return "Turf name must be at least 3 characters";
    if (form.description.trim().length < 10) return "Description must be at least 10 characters";
    if (!form.address.trim()) return "Address is required";
    if (Number(form.capacity) < 2 || Number(form.capacity) > 100) return "Capacity must be between 2 and 100 players";
    if (Number(form.pricePerHour) < 100) return "Price per hour must be at least 100 BDT";
    if (Number(form.closingHour) <= Number(form.openingHour)) return "Closing hour must be after opening hour";
    if (form.image && !/^https?:\/\/.+/.test(form.image)) return "Image must be a valid http(s) URL";
    return null;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await onSubmit({
        ...form,
        capacity: Number(form.capacity),
        pricePerHour: Number(form.pricePerHour),
        openingHour: Number(form.openingHour),
        closingHour: Number(form.closingHour),
        facilities: form.facilities.split(",").map((f) => f.trim()).filter(Boolean),
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-5 p-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="label">Turf name *</label>
          <input className="input" value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="e.g. Mirpur Green Arena" required />
        </div>
        <div>
          <label className="label">Area *</label>
          <select className="input" value={form.area} onChange={(e) => update("area", e.target.value)}>
            {AREAS.map((area) => <option key={area} value={area}>{area}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label className="label">Address *</label>
        <input className="input" value={form.address} onChange={(e) => update("address", e.target.value)} placeholder="Road, block, area, Dhaka" required />
      </div>

      <div>
        <label className="label">Description *</label>
        <textarea className="input" rows={3} value={form.description} onChange={(e) => update("description", e.target.value)} placeholder="Describe your turf, its size, lighting and who it is best for…" required />
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="label">Sport type *</label>
          <select className="input" value={form.sportType} onChange={(e) => update("sportType", e.target.value)}>
            {SPORT_TYPES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Surface *</label>
          <select className="input" value={form.surface} onChange={(e) => update("surface", e.target.value)}>
            {SURFACES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Capacity (players) *</label>
          <input type="number" className="input" value={form.capacity} min={2} max={100} onChange={(e) => update("capacity", e.target.value)} required />
        </div>
        <div>
          <label className="label">Price per hour (BDT) *</label>
          <input type="number" className="input" value={form.pricePerHour} min={100} step={50} onChange={(e) => update("pricePerHour", e.target.value)} required />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="label">Opening time</label>
          <select className="input" value={form.openingHour} onChange={(e) => update("openingHour", e.target.value)}>
            {Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{formatHour(h)}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Closing time</label>
          <select className="input" value={form.closingHour} onChange={(e) => update("closingHour", e.target.value)}>
            {Array.from({ length: 24 }, (_, i) => i + 1).map((h) => <option key={h} value={h}>{formatHour(h)}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label className="label">Image URL</label>
        <input className="input" value={form.image} onChange={(e) => update("image", e.target.value)} placeholder="https://images.unsplash.com/…" />
        <p className="mt-1 text-xs text-gray-400">Paste any public image link (e.g. from Unsplash). Leave empty to use a default image.</p>
      </div>

      <div>
        <label className="label">Facilities (comma separated)</label>
        <input className="input" value={form.facilities} onChange={(e) => update("facilities", e.target.value)} placeholder="Floodlights, Parking, Changing Room" />
      </div>

      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}

      <button type="submit" disabled={submitting} className="btn-primary w-full !py-3 sm:w-auto sm:!px-8">
        {submitting ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
