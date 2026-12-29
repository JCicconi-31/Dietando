import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { UpdateAccountSchema } from "@/lib/api-schemas";
import { clearSessionCookie, getSessionUser, toSessionUser } from "@/lib/auth";
import { logError } from "@/lib/log";
import { escapeLike, prisma } from "@/lib/prisma";
import { checkRateLimit, resetRateLimit } from "@/lib/rate-limit";
import {
  crossSiteResponse,
  isCrossSiteRequest,
  isSessionMismatch,
  readAuthJson,
  sessionMismatchResponse,
} from "@/lib/request-guard";

const fail = (error: string, status: number) => NextResponse.json({ success: false, error }, { status });

const ALREADY_EXISTS = "Un account con questa email o questo nome utente esiste già.";

/** Correzione di nome ed email (GDPR art. 16). Richiede la password attuale. */
export async function PATCH(req: Request) {
  if (isCrossSiteRequest(req)) return crossSiteResponse();
  try {
    const session = await getSessionUser();
    if (!session) return fail("Non autenticato.", 401);
    if (isSessionMismatch(req, session.id)) return sessionMismatchResponse();

    const parsed = UpdateAccountSchema.safeParse(await readAuthJson(req));
    if (!parsed.success) return fail(parsed.error.issues[0]?.message || "Dati non validi.", 400);
    const { name, email, currentPassword } = parsed.data;

    const rateKey = `account:${session.id}`;
    if (!checkRateLimit(rateKey, 10, 15 * 60 * 1000).allowed) {
      return fail("Troppi tentativi. Riprova tra qualche minuto.", 429);
    }

    const user = await prisma.user.findUnique({ where: { id: session.id }, select: { passwordHash: true } });
    if (!user?.passwordHash || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
      return fail("La password attuale non è corretta.", 403);
    }
    resetRateLimit(rateKey);

    const taken = await prisma.user.findFirst({
      where: {
        id: { not: session.id },
        OR: [
          { email: { equals: escapeLike(email), mode: "insensitive" } },
          { name: { equals: escapeLike(name), mode: "insensitive" } },
        ],
      },
      select: { id: true },
    });
    if (taken) return fail(ALREADY_EXISTS, 409);

    const updated = await prisma.user.update({ where: { id: session.id }, data: { name, email } });
    return NextResponse.json({ success: true, user: toSessionUser(updated) });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return fail(ALREADY_EXISTS, 409);
    }
    logError("Errore modifica account", error);
    return fail("Impossibile salvare le modifiche. Riprova.", 500);
  }
}

/**
 * Elimina definitivamente l'account dell'utente autenticato e tutti i dati collegati
 * (le relazioni Prisma usano onDelete: Cascade).
 */
export async function DELETE(req: Request) {
  if (isCrossSiteRequest(req)) return crossSiteResponse();
  try {
    const user = await getSessionUser();
    if (!user) return fail("Non autenticato.", 401);
    if (isSessionMismatch(req, user.id)) return sessionMismatchResponse();

    await prisma.user.delete({ where: { id: user.id } });
    await clearSessionCookie();

    return NextResponse.json({ success: true });
  } catch (error) {
    logError("Errore eliminazione account", error);
    return fail("Impossibile eliminare l'account. Riprova.", 500);
  }
}
