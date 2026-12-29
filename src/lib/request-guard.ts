import { NextResponse } from "next/server";
import { EXPECTED_USER_HEADER } from "@/types/diet";

/** Dimensione massima del body di login e registrazione. */
export const MAX_AUTH_PAYLOAD_BYTES = 10_000;

/**
 * True se la richiesta è partita da un altro sito (CSRF, compreso il login CSRF,
 * che SameSite=Lax non copre). I client senza browser non inviano questi header
 * e passano: non hanno cookie altrui da sfruttare.
 */
export function isCrossSiteRequest(req: Request): boolean {
  const site = req.headers.get("sec-fetch-site");
  if (site) return site !== "same-origin" && site !== "none";

  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    const { host } = new URL(origin);
    return host !== req.headers.get("host") && host !== req.headers.get("x-forwarded-host");
  } catch {
    return true; // "null" o valore malformato
  }
}

export const crossSiteResponse = () =>
  NextResponse.json({ success: false, error: "Richiesta non consentita." }, { status: 403 });

/**
 * Il cookie di sessione è condiviso tra le schede: se in un'altra scheda è entrato
 * un utente diverso, questa non deve leggere, scrivere o eliminare i suoi dati.
 */
export function isSessionMismatch(req: Request, sessionUserId: string): boolean {
  const expected = req.headers.get(EXPECTED_USER_HEADER);
  return expected !== null && expected !== sessionUserId;
}

export const sessionMismatchResponse = () =>
  NextResponse.json(
    { success: false, error: "Su questo dispositivo è entrato un altro utente. Ricarica la pagina." },
    { status: 409 }
  );

/** Senza consenso esplicito valido il server non legge né salva dati sull'alimentazione. */
export const consentRequiredResponse = () =>
  NextResponse.json(
    { success: false, error: "Serve il tuo consenso al trattamento dei dati sull'alimentazione." },
    { status: 403 }
  );

/** Legge il body fermandosi appena supera `maxBytes`. Restituisce null se è troppo grande. */
export async function readBodyLimited(req: Request, maxBytes: number): Promise<string | null> {
  if (Number(req.headers.get("content-length")) > maxBytes) return null;
  if (!req.body) return "";

  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString("utf-8");
}

/** Body JSON di login/registrazione; null se manca, è malformato o troppo grande. */
export async function readAuthJson(req: Request): Promise<unknown> {
  const raw = await readBodyLimited(req, MAX_AUTH_PAYLOAD_BYTES);
  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
