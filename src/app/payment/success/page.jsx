"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { LoadingState, ErrorState } from "@/components/States";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [state, setState] = useState("verifying"); // verifying | done | error
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!sessionId) {
      setState("error");
      setMessage("No payment session found in the URL.");
      return;
    }
    // The server asks Stripe directly whether this session was really paid.
    // We never mark a booking paid just because the browser landed here.
    api("/api/payments/verify", { method: "POST", body: { sessionId } })
      .then((data) => {
        setMessage(data.message);
        setState("done");
      })
      .catch((err) => {
        setMessage(err.message);
        setState("error");
      });
  }, [sessionId]);

  if (state === "verifying") return <LoadingState message="Verifying your payment with Stripe…" />;

  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      {state === "done" ? (
        <div className="card p-10">
          <p className="text-5xl">✅</p>
          <h1 className="mt-4 text-2xl font-extrabold text-gray-900">Payment successful!</h1>
          <p className="mt-2 text-sm text-gray-500">{message}</p>
          <p className="mt-1 text-sm text-gray-500">
            The turf owner will now approve your booking. You can track it in My Bookings.
          </p>
          <Link href="/dashboard/my-bookings" className="btn-primary mt-6">
            Go to My Bookings
          </Link>
        </div>
      ) : (
        <ErrorState message={message} />
      )}
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<LoadingState message="Verifying your payment…" />}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
