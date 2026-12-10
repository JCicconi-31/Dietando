"use client";

import React, { useEffect } from "react";
import { LogoMark } from "@/components/ui/Logo";
import { btn } from "@/components/ui/Sheet";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Page Error:", error);
  }, [error]);

  const handleHardReset = async () => {
    try {
      if ("serviceWorker" in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        for (const reg of registrations) {
          await reg.unregister();
        }
      }
      if ("caches" in window) {
        const keys = await caches.keys();
        for (const key of keys) {
          await caches.delete(key);
        }
      }
    } catch (e) {
      console.warn("Reset fallito:", e);
    }
    window.location.href = window.location.origin + "?t=" + Date.now();
  };

  return (
    <div className="min-h-dvh flex items-center justify-center p-5 bg-paper text-ink">
      <div className="max-w-md w-full text-center">
        <LogoMark size={52} className="mx-auto" />
        <h1 className="font-display font-bold text-[28px] leading-tight mt-5">La pagina non si è caricata</h1>
        <p className="text-[15px] text-ink-2 mt-2">
          Di solito dipende da dati salvati da una versione precedente dell&apos;app. Il ripristino li aggiorna senza
          toccare il tuo account.
        </p>

        <div className="grid gap-2 mt-7">
          <button type="button" onClick={handleHardReset} className={btn.primary + " w-full h-12"}>
            Ripristina e riapri
          </button>
          <button type="button" onClick={() => reset()} className={btn.ghost + " w-full h-11"}>
            Riprova
          </button>
        </div>

        {error?.message && (
          <details className="mt-6 text-left text-[13px] text-ink-3">
            <summary className="cursor-pointer">Dettagli tecnici</summary>
            <pre className="mt-2 p-3 bg-sunken rounded-xl overflow-x-auto whitespace-pre-wrap">{error.message}</pre>
          </details>
        )}
      </div>
    </div>
  );
}
