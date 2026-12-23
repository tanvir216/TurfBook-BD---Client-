"use client";

import { useState } from "react";
import { formatHour } from "@/lib/api";

const SPORT_TYPES = ["Football", "Cricket", "Badminton", "Multi-sport"];
const SURFACES = [
  "Artificial Grass",
  "Natural Grass",
  "Concrete",
  "Indoor Court",
];
const AREAS = [
  "Mirpur",
  "Uttara",
  "Dhanmondi",
  "Mohammadpur",
  "Bashundhara",
  "Badda",
  "Banani",
  "Gulshan",
  "Jatrabari",
  "Other",
];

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
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function validate() {
    if (form.name.trim().length < 3)
      return "Turf name must be at least 3 characters";
    if (form.description.trim().length < 10)
      return "Description must be at least 10 characters";
    if (!form.address.trim()) return "Address is required";
    if (Number(form.capacity) < 2 || Number(form.capacity) > 100)
      return "Capacity must be between 2 and 100 players";
    if (Number(form.pricePerHour) < 100)
      return "Price per hour must be at least 100 BDT";
    if (Number(form.closingHour) <= Number(form.openingHour))
      return "Closing hour must be after opening hour";
    if (form.image && !/^https?:\/\/.+/.test(form.image))
      return "Image must be a valid http(s) URL";
    return null;
  }

  async function handleImageUpload(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!apiKey) {
      setUploadError(
        "Image upload is not set up yet. Paste an image URL instead.",
      );
      return;
    }
    if (!file.type.startsWith("image/")) {
      setUploadError("Please choose an image file.");
      return;
    }
    if (file.size > 32 * 1024 * 1024) {
      setUploadError("Image must be smaller than 32 MB.");
      return;
    }
    setUploadError("");
    setUploading(true);
    try {
      const body = new FormData();
      body.append("image", file);
      const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
        method: "POST",
        body,
      });
      const data = await res.json().catch(() => null);
      const url = data?.data?.display_url || data?.data?.url;
      if (!res.ok || !url) {
        throw new Error(
          data?.error?.message || "Image upload failed. Please try again.",
        );
      }
      update("image", url);
    } catch (err) {
      setUploadError(err.message || "Image upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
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
        facilities: form.facilities
          .split(",")
          .map((f) => f.trim())
          .filter(Boolean),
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
          <input
            className="input"
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            placeholder="e.g. Mirpur Green Arena"
            required
          />
        </div>
        <div>
          <label className="label">Area *</label>
          <select
            className="input"
            value={form.area}
            onChange={(e) => update("area", e.target.value)}
          >
            {AREAS.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="label">Address *</label>
        <input
          className="input"
          value={form.address}
          onChange={(e) => update("address", e.target.value)}
          placeholder="Road, block, area, Dhaka"
          required
        />
      </div>

      <div>
        <label className="label">Description *</label>
        <textarea
          className="input"
          rows={3}
          value={form.description}
          onChange={(e) => update("description", e.target.value)}
          placeholder="Describe your turf, its size, lighting and who it is best for…"
          required
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="label">Sport type *</label>
          <select
            className="input"
            value={form.sportType}
            onChange={(e) => update("sportType", e.target.value)}
          >
            {SPORT_TYPES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Surface *</label>
          <select
            className="input"
            value={form.surface}
            onChange={(e) => update("surface", e.target.value)}
          >
            {SURFACES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Capacity (players) *</label>
          <input
            type="number"
            className="input"
            value={form.capacity}
            min={2}
            max={100}
            onChange={(e) => update("capacity", e.target.value)}
            required
          />
        </div>
        <div>
          <label className="label">Price per hour (BDT) *</label>
          <input
            type="number"
            className="input"
            value={form.pricePerHour}
            min={100}
            step={50}
            onChange={(e) => update("pricePerHour", e.target.value)}
            required
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="label">Opening time</label>
          <select
            className="input"
            value={form.openingHour}
            onChange={(e) => update("openingHour", e.target.value)}
          >
            {Array.from({ length: 24 }, (_, h) => (
              <option key={h} value={h}>
                {formatHour(h)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Closing time</label>
          <select
            className="input"
            value={form.closingHour}
            onChange={(e) => update("closingHour", e.target.value)}
          >
            {Array.from({ length: 24 }, (_, i) => i + 1).map((h) => (
              <option key={h} value={h}>
                {formatHour(h)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="label">Turf image</label>
        <div className="flex flex-wrap items-center gap-3">
          <label
            className={`btn-primary cursor-pointer !px-5 !py-2.5 ${uploading ? "pointer-events-none opacity-60" : ""}`}
          >
            {uploading ? "Uploading…" : "Upload image"}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageUpload}
              disabled={uploading}
            />
          </label>
          {form.image && (
            <button
              type="button"
              onClick={() => update("image", "")}
              className="text-sm font-semibold text-red-600 hover:underline"
            >
              Remove image
            </button>
          )}
        </div>
        {form.image && (
          <img
            src={form.image}
            alt="Turf preview"
            className="mt-3 h-44 w-full rounded-2xl object-cover"
          />
        )}
        <input
          className="input mt-3"
          value={form.image}
          onChange={(e) => update("image", e.target.value)}
          placeholder="Or paste an image URL: https://images.unsplash.com/…"
        />
        <p className="mt-1 text-xs text-gray-400">
          Upload a photo or paste any public image link. Leave empty to use a
          default image.
        </p>
        {uploadError && (
          <p className="mt-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {uploadError}
          </p>
        )}
      </div>

      <div>
        <label className="label">Facilities (comma separated)</label>
        <input
          className="input"
          value={form.facilities}
          onChange={(e) => update("facilities", e.target.value)}
          placeholder="Floodlights, Parking, Changing Room"
        />
      </div>

      {error && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting || uploading}
        className="btn-primary w-full !py-3 sm:w-auto sm:!px-8"
      >
        {uploading ? "Uploading image…" : submitting ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
