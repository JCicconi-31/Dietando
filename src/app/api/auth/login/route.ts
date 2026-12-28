import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { escapeLike, prisma } from "@/lib/prisma";
import { setSessionCookie } from "@/lib/auth";
import { LoginSchema } from "@/lib/api-schemas";
import { checkRateLimit, getClientIp, resetRateLimit } from "@/lib/rate-limit";
import { crossSiteResponse, isCrossSiteRequest, readAuthJson } from "@/lib/request-guard";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_PER_IP_AND_LOGIN = 10;
/** Contro chi prova poche password su tanti account. */
const MAX_PER_IP = 60;
/** Contro chi attacca un solo account da tanti indirizzi. */
const MAX_PER_ACCOUNT = 50;

const INVALID_CREDENTIALS = "Credenziali non valide. Controlla email/nome utente e password.";

// Hash fittizio per uniformare i tempi di risposta quando l'utente non esiste.
let dummyHashPromise: Promise<string> | null = null;
function getDummyHash() {
  dummyHashPromise ??= bcrypt.hash("dummy-password-for-timing", 10);
  return dummyHashPromise;
}

const tooManyAttempts = (retryAfterSeconds: number) =>
  NextResponse.json(
    { success: false, error: "Troppi tentativi. Riprova tra qualche minuto." },
    { status: 429, headers: { "Retry-After": String(retryAfterSeconds) } }
  );

export async function POST(req: Request) {
  if (isCrossSiteRequest(req)) return crossSiteResponse();
  try {
    const parsed = LoginSchema.safeParse(await readAuthJson(req));
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Inserisci sia email/nome utente che la password." },
        { status: 400 }
      );
    }
    const query = parsed.data.emailOrName;
    const password = parsed.data.password;

    const ip = getClientIp(req);
    const ipLimit = checkRateLimit(`login-ip:${ip}`, MAX_PER_IP, WINDOW_MS);
    if (!ipLimit.allowed) return tooManyAttempts(ipLimit.retryAfterSeconds);

    const rateKey = `login:${ip}:${query.toLowerCase()}`;
    const limit = checkRateLimit(rateKey, MAX_PER_IP_AND_LOGIN, WINDOW_MS);
    if (!limit.allowed) return tooManyAttempts(limit.retryAfterSeconds);

    // L'email ha la precedenza sul nome utente (il nome non è univoco a livello DB).
    const pattern = escapeLike(query);
    const user =
      (await prisma.user.findFirst({ where: { email: { equals: pattern, mode: "insensitive" } } })) ??
      (await prisma.user.findFirst({
        where: { name: { equals: pattern, mode: "insensitive" } },
        orderBy: { createdAt: "asc" },
      }));

    const accountKey = user ? `login-user:${user.id}` : null;
    if (accountKey) {
      const accountLimit = checkRateLimit(accountKey, MAX_PER_ACCOUNT, WINDOW_MS);
      if (!accountLimit.allowed) return tooManyAttempts(accountLimit.retryAfterSeconds);
    }

    let isMatch = false;

    if (user?.passwordHash?.startsWith("$2")) {
      isMatch = await bcrypt.compare(password, user.passwordHash);
    } else if (user?.passwordHash) {
      // Hash legacy SHA-256 (account creati dalla vecchia modalità offline): migra a bcrypt.
      // TODO: rimuovere quando non restano più hash legacy nel database.
      const legacyHash = crypto
        .createHash("sha256")
        .update(password + "_diet_salt_2026")
        .digest("hex");
      const a = Buffer.from(legacyHash);
      const b = Buffer.from(user.passwordHash);
      if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
        isMatch = true;
        await prisma.user.update({
          where: { id: user.id },
          data: { passwordHash: await bcrypt.hash(password, 10) },
        });
      }
    } else {
      await bcrypt.compare(password, await getDummyHash());
    }

    if (!user || !isMatch) {
      return NextResponse.json({ success: false, error: INVALID_CREDENTIALS }, { status: 401 });
    }

    resetRateLimit(rateKey);
    if (accountKey) resetRateLimit(accountKey);
    await setSessionCookie(user.id);

    return NextResponse.json({
      success: true,
      user: { id: user.id, name: user.name || user.email.split("@")[0], email: user.email },
    });
  } catch (error) {
    console.error("Errore login utente:", error);
    return NextResponse.json(
      { success: false, error: "Si è verificato un errore durante il login." },
      { status: 500 }
    );
  }
}
