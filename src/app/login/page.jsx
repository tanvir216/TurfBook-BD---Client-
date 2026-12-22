"use client";

import Link from "next/link";
import { Suspense, useCallback, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/Toast";
import GoogleButton from "@/components/GoogleButton";
import { LoadingState } from "@/components/States";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  // After login, go back to the page the user originally wanted (?next=),
  // otherwise land on their role dashboard.
  const next = searchParams.get("next") || "/dashboard";
  const { login, googleLogin } = useAuth();
  const toast = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    // Client-side validation for fast feedback (server validates again).
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address");
      return;
    }
    if (!password) {
      setError("Please enter your password");
      return;
    }
    setSubmitting(true);
    try {
      const user = await login(email.trim(), password);
      toast.success(`Welcome back, ${user.name}!`);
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
        const user = await googleLogin(credential);
        toast.success(`Welcome, ${user.name}!`);
        router.push(next);
      } catch (err) {
        toast.error(err.message);
      }
    },
    [googleLogin, next, router, toast]
  );

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="card p-8">
        <h1 className="text-2xl font-extrabold text-gray-900">Welcome back</h1>
        <p className="mt-1 text-sm text-gray-500">Login to book turfs and manage your dashboard.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="label">Email</label>
            <input
              type="email"
              className="input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="label">Password</label>
            <input
              type="password"
              className="input"
              placeholder="Your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
          <button type="submit" disabled={submitting} className="btn-primary w-full !py-3">
            {submitting ? "Logging in…" : "Login"}
          </button>
        </form>

        <GoogleButton onCredential={handleGoogle} />

        <p className="mt-6 text-center text-sm text-gray-500">
          New to TurfBook BD?{" "}
          <Link href={`/register${next !== "/dashboard" ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-emerald-700 hover:underline">
            Create an account
          </Link>
        </p>

        <div className="mt-6 rounded-xl bg-gray-50 px-4 py-3 text-xs leading-relaxed text-gray-500">
          <p className="font-semibold text-gray-700">Demo accounts (after running the seed):</p>
          <p>Player: player@turfbook.test / Player@123</p>
          <p>Owner: owner@turfbook.test / Owner@123</p>
          <p>Admin: admin@turfbook.test / Admin@123</p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <LoginContent />
    </Suspense>
  );
}
