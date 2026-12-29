/**
 * Consenso esplicito al trattamento dei dati sulla salute (GDPR art. 9.2.a).
 * Cambiare la versione quando cambiano le finalità o i destinatari descritti
 * nell'informativa: a tutti verrà chiesto di nuovo il consenso.
 */
export const CONSENT_VERSION = "2026-12-29";

/** Età minima per il consenso digitale in Italia (GDPR art. 8, art. 2-quinquies Codice Privacy). */
export const MIN_AGE = 14;

export type ConsentStatus = "granted" | "missing" | "withdrawn";

export function getConsentStatus(user: {
  healthConsentVersion: string | null;
  healthConsentWithdrawnAt: Date | null;
}): ConsentStatus {
  if (user.healthConsentWithdrawnAt) return "withdrawn";
  return user.healthConsentVersion === CONSENT_VERSION ? "granted" : "missing";
}

/** Campi da salvare quando l'utente dà il consenso e conferma l'età. */
export function grantConsentData(now: Date = new Date()) {
  return {
    healthConsentAt: now,
    healthConsentVersion: CONSENT_VERSION,
    healthConsentWithdrawnAt: null,
    ageConfirmedAt: now,
  };
}
