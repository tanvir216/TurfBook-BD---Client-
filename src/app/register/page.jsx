"use client";

import Link from "next/link";
import { Suspense, useCallback, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/Toast";
import GoogleButton from "@/components/GoogleButton";
import { LoadingState } from "@/components/States";

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/dashboard";
  const { register, googleLogin } = useAuth();
  const toast = useToast();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("player"); // player or owner — never admin
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    // Client-side validation (server validates again with the same rules).
    if (name.trim().length < 2) return setError("Name must be at least 2 characters");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError("Please enter a valid email address");
    if (password.length < 6) return setError("Password must be at least 6 characters");

    setSubmitting(true);
    try {
      const user = await register(name.trim(), email.trim(), password, role);
      toast.success(`Welcome to TurfBook BD, ${user.name}!`);
      router.push(next);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const handleGoogle = useCallback(
    async (credential) => {
      try {
        const user = await googleLogin(credential, role);
        toast.success(`Welcome to TurfBook BD, ${user.name}!`);
        router.push(next);
      } catch (err) {
        toast.error(err.message);
      }
    },
    [googleLogin, next, role, router, toast]
  );

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="card p-8">
        <h1 className="text-2xl font-extrabold text-gray-900">Create your account</h1>
        <p className="mt-1 text-sm text-gray-500">Join as a player to book turfs, or as an owner to list yours.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="label">Full name</label>
            <input className="input" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" className="input" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div>
            <label className="label">Password</label>
            <input type="password" className="input" placeholder="At least 6 characters" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <div>
            <label className="label">I want to join as</label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: "player", title: "⚽ Player", text: "Book turfs & play" },
                { value: "owner", title: "🏟️ Turf Owner", text: "List & manage turfs" },
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setRole(option.value)}
                  className={`rounded-xl border px-4 py-3 text-left transition ${
                    role === option.value
                      ? "border-emerald-600 bg-emerald-50 ring-2 ring-emerald-100"
                      : "border-gray-300 bg-white hover:border-gray-400"
                  }`}
                >
                  <span className="block text-sm font-bold text-gray-900">{option.title}</span>
                  <span className="block text-xs text-gray-500">{option.text}</span>
                </button>
              ))}
            </div>
          </div>
          {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
          <button type="submit" disabled={submitting} className="btn-primary w-full !py-3">
            {submitting ? "Creating account…" : "Register"}
          </button>
        </form>

        <GoogleButton onCredential={handleGoogle} />

        <p className="mt-6 text-center text-sm text-gray-500">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-emerald-700 hover:underline">Login</Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <RegisterContent />
    </Suspense>
  );
}
