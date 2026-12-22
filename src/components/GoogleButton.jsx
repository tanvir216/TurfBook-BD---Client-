"use client";

import { useEffect, useRef } from "react";

// Google Identity Services button. Google returns an ID token ("credential");
// we send it to OUR server, which verifies it and issues our own JWT cookie.
export default function GoogleButton({ onCredential }) {
  const buttonRef = useRef(null);
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!clientId) return;

    function renderButton() {
      if (!window.google || !buttonRef.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => onCredential(response.credential),
      });
      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: "outline",
        size: "large",
        width: 320,
        text: "continue_with",
      });
    }

    if (window.google) {
      renderButton();
      return;
    }
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.onload = renderButton;
    document.body.appendChild(script);
  }, [clientId, onCredential]);

  if (!clientId) return null; // Google login not configured — hide the button

  return (
    <div>
      <div className="my-5 flex items-center gap-3 text-xs text-gray-400">
        <span className="h-px flex-1 bg-gray-200" /> OR <span className="h-px flex-1 bg-gray-200" />
      </div>
      <div className="flex justify-center" ref={buttonRef} />
    </div>
  );
}
