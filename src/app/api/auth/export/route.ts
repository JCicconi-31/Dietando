import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSessionUser } from "@/lib/auth";
import { logError } from "@/lib/log";
import { prisma } from "@/lib/prisma";
import { isSessionMismatch, sessionMismatchResponse } from "@/lib/request-guard";

function parseJson(raw: string | null): unknown {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return raw; // dato illeggibile: si esporta com'è, senza nasconderlo
  }
}

/**
 * Copia di tutti i dati personali in formato leggibile da macchina
 * (GDPR art. 15 e 20). Disponibile anche senza consenso attivo.
 */
export async function GET(req: Request) {
  // Fuori dal try: con Cache Components il prerendering si interrompe qui.
  await cookies();
  try {
    const session = await getSessionUser();
    if (!session) return NextResponse.json({ success: false, error: "Non autenticato." }, { status: 401 });
    if (isSessionMismatch(req, session.id)) return sessionMismatchResponse();

    const user = await prisma.user.findUnique({
      where: { id: session.id },
      omit: { passwordHash: true },
      include: {
        settings: true,
        dietData: true,
        ingredients: true,
        plans: {
          include: {
            rules: true,
            days: { include: { meals: { include: { options: { include: { ingredients: true } } } } } },
          },
        },
        weekMenus: { include: { entries: true, purchasedItems: true } },
      },
    });
    if (!user) return NextResponse.json({ success: false, error: "Non autenticato." }, { status: 401 });

    const { dietData, settings, plans, ingredients, weekMenus, ...account } = user;
    return NextResponse.json(
      {
        exportedAt: new Date().toISOString(),
        account,
        diet: dietData && {
          plan: parseJson(dietData.planData),
          selections: parseJson(dietData.selections),
          purchased: parseJson(dietData.purchased),
          settings: parseJson(dietData.settings),
          updatedAt: dietData.updatedAt,
        },
        // Tabelle usate dalle prime versioni dell'app: di norma vuote.
        legacy: { settings, plans, ingredients, weekMenus },
      },
      { headers: { "Content-Disposition": 'attachment; filename="dieta-dati-personali.json"' } }
    );
  } catch (error) {
    logError("Errore esportazione dati", error);
    return NextResponse.json({ success: false, error: "Impossibile esportare i dati. Riprova." }, { status: 500 });
  }
}
