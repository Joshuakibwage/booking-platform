"use client";

import { useEffect } from "react";
import { AlertCircle } from "lucide-react";

type GlobalErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

/**
 * global-error replaces the root layout, so Tailwind and globals.css are not
 * loaded here. Everything is inline styles with fallbacks, plus a tiny
 * stylesheet for the entrance animation.
 */
const css = `
@keyframes ge-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
@keyframes ge-settle { from { opacity: 0; transform: scale(.92); } to { opacity: 1; transform: none; } }
.ge-rise { animation: ge-rise .6s cubic-bezier(.22,1,.36,1) both; }
.ge-settle { animation: ge-settle .9s cubic-bezier(.22,1,.36,1) both; }
.ge-button { transition: opacity .2s ease; }
.ge-button:hover { opacity: .9; }
.ge-button:focus-visible { outline: 2px solid var(--ring, #3b8f8a); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) {
  .ge-rise, .ge-settle { animation: none; }
  .ge-button { transition: none; }
}
`;

// Four-leaf clover used as a CSS mask (opaque = visible), same shape as the rest of the site.
const cloverMask =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='30' cy='30' r='28'/%3E%3Ccircle cx='70' cy='30' r='28'/%3E%3Ccircle cx='30' cy='70' r='28'/%3E%3Ccircle cx='70' cy='70' r='28'/%3E%3Crect x='25' y='25' width='50' height='50'/%3E%3C/svg%3E\")";

export default function GlobalError({
  error,
  reset,
}: GlobalErrorProps) {
  useEffect(() => {
    console.error("Critical application error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          minHeight: "100vh",
          margin: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
          background: "var(--background, #f7f6f2)",
          color: "var(--foreground, #263238)",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <style>{css}</style>

        <main
          style={{
            width: "100%",
            maxWidth: "800px",
            display: "flex",
            // wrap-reverse puts the shape above the text on narrow screens
            flexWrap: "wrap-reverse",
            alignItems: "center",
            justifyContent: "center",
            gap: "48px",
          }}
        >
          <div style={{ flex: "1 1 320px", maxWidth: "440px" }}>
            <h1
              className="ge-rise"
              style={{
                margin: 0,
                fontSize: "32px",
                lineHeight: 1.15,
                letterSpacing: "-0.02em",
              }}
            >
              Something went wrong
            </h1>

            <p
              className="ge-rise"
              style={{
                marginTop: "16px",
                marginBottom: 0,
                lineHeight: 1.7,
                color: "var(--muted-foreground, #64748b)",
                animationDelay: "80ms",
              }}
            >
              Schedulyn encountered an unexpected problem. Please try
              reloading the application.
            </p>

            {error.digest && (
              <p
                className="ge-rise"
                style={{
                  marginTop: "16px",
                  marginBottom: 0,
                  fontSize: "12px",
                  fontFamily: "monospace",
                  color: "var(--muted-foreground, #64748b)",
                  animationDelay: "160ms",
                }}
              >
                Error reference: {error.digest}
              </p>
            )}

            <button
              type="button"
              onClick={reset}
              className="ge-rise ge-button"
              style={{
                marginTop: "28px",
                padding: "10px 20px",
                border: 0,
                borderRadius: "8px",
                background: "var(--primary, #236b68)",
                color: "var(--primary-foreground, white)",
                fontSize: "14px",
                fontWeight: 600,
                cursor: "pointer",
                animationDelay: "240ms",
              }}
            >
              Try again
            </button>
          </div>

          {/* One clover (CSS mask) with the alert icon on top */}
          <div
            aria-hidden="true"
            className="ge-settle"
            style={{
              position: "relative",
              width: "200px",
              height: "200px",
              flexShrink: 0,
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: "rgba(220, 38, 38, 0.1)",
                WebkitMaskImage: cloverMask,
                maskImage: cloverMask,
                WebkitMaskSize: "100% 100%",
                maskSize: "100% 100%",
                WebkitMaskRepeat: "no-repeat",
                maskRepeat: "no-repeat",
              }}
            />

            <span
              style={{
                position: "absolute",
                inset: 0,
                display: "grid",
                placeItems: "center",
              }}
            >
              <AlertCircle size={64} strokeWidth={1.5} color="#dc2626" />
            </span>
          </div>
        </main>
      </body>
    </html>
  );
}