import { NextResponse } from "next/server";
import { ConsentSchema } from "@/lib/api-schemas";
import { getSessionUser, toSessionUser } from "@/lib/auth";
import { grantConsentData } from "@/lib/consent";
import { logError } from "@/lib/log";
import { prisma } from "@/lib/prisma";
import {
  crossSiteResponse,
  isCrossSiteRequest,
  isSessionMismatch,
  readAuthJson,
  sessionMismatchResponse,
} from "@/lib/request-guard";

const unauthorized = () => NextResponse.json({ success: false, error: "Non autenticato." }, { status: 401 });

/** Registra il consenso esplicito e la conferma dell'età. */
export async function POST(req: Request) {
  if (isCrossSiteRequest(req)) return crossSiteResponse();
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    if (isSessionMismatch(req, user.id)) return sessionMismatchResponse();

    const parsed = ConsentSchema.safeParse(await readAuthJson(req));
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || "Dati non validi." },
        { status: 400 }
      );
    }

    const updated = await prisma.user.update({ where: { id: user.id }, data: grantConsentData() });
    return NextResponse.json({ success: true, user: toSessionUser(updated) });
  } catch (error) {
    logError("Errore salvataggio consenso", error);
    return NextResponse.json({ success: false, error: "Impossibile salvare il consenso. Riprova." }, { status: 500 });
  }
}

/**
 * Revoca del consenso (GDPR art. 7.3): i dati sull'alimentazione non hanno più una
 * base giuridica e vengono cancellati subito. L'account resta.
 */
export async function DELETE(req: Request) {
  if (isCrossSiteRequest(req)) return crossSiteResponse();
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    if (isSessionMismatch(req, user.id)) return sessionMismatchResponse();

    const where = { userId: user.id };
    const [updated] = await prisma.$transaction([
      prisma.user.update({ where: { id: user.id }, data: { healthConsentWithdrawnAt: new Date() } }),
      prisma.userDietData.deleteMany({ where }),
      prisma.weekMenu.deleteMany({ where }),
      prisma.plan.deleteMany({ where }),
      prisma.ingredient.deleteMany({ where }),
    ]);
    return NextResponse.json({ success: true, user: toSessionUser(updated) });
  } catch (error) {
    logError("Errore revoca consenso", error);
    return NextResponse.json({ success: false, error: "Impossibile revocare il consenso. Riprova." }, { status: 500 });
  }
}
