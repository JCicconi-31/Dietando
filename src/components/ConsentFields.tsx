"use client";

import React from "react";
import { MIN_AGE } from "@/lib/consent";

export interface ConsentValues {
  healthConsent: boolean;
  ageConfirmed: boolean;
}

export const EMPTY_CONSENT: ConsentValues = { healthConsent: false, ageConfirmed: false };

const link = "font-semibold text-leaf-ink underline underline-offset-2";

/** Caselle separate e mai preselezionate: il consenso deve essere un gesto esplicito. */
export function ConsentFields({ value, onChange }: { value: ConsentValues; onChange: (v: ConsentValues) => void }) {
  const row = "flex items-start gap-3 text-[14px] text-ink-2 leading-relaxed cursor-pointer";
  const box = "mt-0.5 w-5 h-5 shrink-0 accent-[var(--leaf)] cursor-pointer";
  return (
    <div className="space-y-3">
      <label className={row}>
        <input
          type="checkbox"
          required
          checked={value.healthConsent}
          onChange={(e) => onChange({ ...value, healthConsent: e.target.checked })}
          className={box}
        />
        <span>
          Acconsento al trattamento dei dati sulla mia alimentazione, che possono rivelare informazioni sulla mia salute,
          per usare l&apos;app come descritto nell&apos;
          <a href="/privacy" target="_blank" rel="noopener" className={link}>
            informativa privacy
          </a>
          . Posso revocare il consenso quando voglio.
        </span>
      </label>
      <label className={row}>
        <input
          type="checkbox"
          required
          checked={value.ageConfirmed}
          onChange={(e) => onChange({ ...value, ageConfirmed: e.target.checked })}
          className={box}
        />
        <span>
          Ho almeno {MIN_AGE} anni e l&apos;età richiesta nel mio Paese per usare da solo i servizi online.
        </span>
      </label>
    </div>
  );
}

export function LegalLinks({ className = "" }: { className?: string }) {
  return (
    <p className={`text-[13.5px] flex flex-wrap gap-x-4 gap-y-1 ${className}`}>
      <a href="/privacy" target="_blank" rel="noopener" className={link}>
        Informativa privacy
      </a>
      <a href="/termini" target="_blank" rel="noopener" className={link}>
        Condizioni d&apos;uso
      </a>
    </p>
  );
}
