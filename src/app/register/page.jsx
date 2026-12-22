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
  const [role, setRole] = useState("player");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (name.trim().length < 2)
      return setError("Name must be at least 2 characters");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      return setError("Please enter a valid email address");
    if (password.length < 6)
      return setError("Password must be at least 6 characters");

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
    [googleLogin, next, role, router, toast],
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-14">
      <div className="grid overflow-hidden rounded-[2.5rem] border border-ink-900/10 bg-cream-50 shadow-[0_35px_70px_-35px_rgba(7,19,13,0.65)] lg:grid-cols-2">
        <div className="pitch-art hidden p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="pitch-halfway" />
          <div className="relative">
            <span className="sticker bg-volt-400 text-ink-900">
              Join the night league
            </span>
            <p className="display mt-8 text-6xl">
              Your squad
              <span className="block text-volt-400">is waiting.</span>
            </p>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-cream-100/75">
              Join as a player to book floodlit turfs across Dhaka, or as an
              owner to fill your empty hours with matches.
            </p>
          </div>
          <div className="relative mt-12 space-y-3">
            {[
              "Live slot board with server-checked bookings",
              "Online payment with a 15-minute slot hold",
              "Squad cost splitter on every turf page",
            ].map((line) => (
              <p
                key={line}
                className="flex items-center gap-3 text-sm font-semibold text-cream-100/85"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-volt-400 text-xs font-black text-ink-900">
                  ✓
                </span>
                {line}
              </p>
            ))}
          </div>
        </div>

        <div className="p-7 sm:p-10">
          <p className="sticker bg-ink-900 text-volt-300 lg:hidden">
            Join the night league
          </p>
          <h1 className="display mt-4 text-4xl text-ink-900 lg:mt-0">
            Create account
          </h1>
          <p className="mt-2 text-sm text-ink-900/60">
            Join as a player to book turfs, or as an owner to list yours.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
              <label className="label">Full name</label>
              <input
                className="input"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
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
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label">I want to join as</label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  {
                    value: "player",
                    title: "⚽ Player",
                    text: "Book turfs & play",
                  },
                  {
                    value: "owner",
                    title: "🏟️ Turf Owner",
                    text: "List & manage turfs",
                  },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setRole(option.value)}
                    className={`rounded-3xl border px-4 py-4 text-left transition ${
                      role === option.value
                        ? "rotate-[-1deg] border-ink-900 bg-volt-400 shadow-lg"
                        : "border-ink-900/15 bg-white hover:border-ink-900"
                    }`}
                  >
                    <span className="block text-sm font-black uppercase tracking-wide text-ink-900">
                      {option.title}
                    </span>
                    <span className="mt-1 block text-xs font-semibold text-ink-900/60">
                      {option.text}
                    </span>
                  </button>
                ))}
              </div>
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
              {submitting ? "Creating account…" : "Register →"}
            </button>
          </form>

          <GoogleButton onCredential={handleGoogle} />

          <p className="mt-6 text-center text-sm text-ink-900/60">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-extrabold text-ink-900 underline decoration-volt-500 decoration-4 underline-offset-2"
            >
              Login
            </Link>
          </p>
        </div>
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
