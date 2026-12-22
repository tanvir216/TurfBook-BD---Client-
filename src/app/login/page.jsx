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
    [googleLogin, next, router, toast],
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-14">
      <div className="grid overflow-hidden rounded-[2.5rem] border border-ink-900/10 bg-cream-50 shadow-[0_35px_70px_-35px_rgba(7,19,13,0.65)] lg:grid-cols-2">
        <div className="pitch-art hidden p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="pitch-halfway" />
          <div className="relative">
            <span className="sticker bg-ember-500 text-white">
              ● Floodlights on
            </span>
            <p className="display mt-8 text-6xl">
              Back to
              <span className="block text-volt-400">the pitch.</span>
            </p>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-cream-100/75">
              Your slots, your squad and your dashboard are waiting exactly
              where you left them.
            </p>
          </div>
          <div className="relative mt-12 grid grid-cols-3 gap-3 text-center">
            {[
              ["01", "Pick a slot"],
              ["02", "Pay online"],
              ["03", "Play"],
            ].map(([step, label]) => (
              <div
                key={step}
                className="rounded-3xl border border-white/15 bg-white/5 px-3 py-4"
              >
                <p className="display text-2xl text-volt-400">{step}</p>
                <p className="mt-1 text-[11px] font-extrabold uppercase tracking-widest text-cream-100/65">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="p-7 sm:p-10">
          <p className="sticker bg-ink-900 text-volt-300 lg:hidden">
            ● Floodlights on
          </p>
          <h1 className="display mt-4 text-4xl text-ink-900 lg:mt-0">
            Welcome back
          </h1>
          <p className="mt-2 text-sm text-ink-900/60">
            Login to book turfs and manage your dashboard.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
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
            {error && (
              <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full !py-3.5"
            >
              {submitting ? "Logging in…" : "Login →"}
            </button>
          </form>

          <GoogleButton onCredential={handleGoogle} />

          <p className="mt-6 text-center text-sm text-ink-900/60">
            New to TurfBook BD?{" "}
            <Link
              href={`/register${next !== "/dashboard" ? `?next=${encodeURIComponent(next)}` : ""}`}
              className="font-extrabold text-ink-900 underline decoration-volt-500 decoration-4 underline-offset-2"
            >
              Create an account
            </Link>
          </p>

          <div className="mt-7 rounded-3xl bg-ink-900 px-5 py-4 text-xs leading-relaxed text-cream-100/75">
            <p className="font-extrabold uppercase tracking-widest text-volt-300">
              Demo accounts · after seed
            </p>
            <p className="mt-2">Player: player@turfbook.test / Player@123</p>
            <p>Owner: owner@turfbook.test / Owner@123</p>
            <p>Admin: admin@turfbook.test / Admin@123</p>
          </div>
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
