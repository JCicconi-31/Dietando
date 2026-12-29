import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { escapeLike, prisma } from "@/lib/prisma";
import { setSessionCookie, toSessionUser } from "@/lib/auth";
import { grantConsentData } from "@/lib/consent";
import { RegisterSchema } from "@/lib/api-schemas";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { crossSiteResponse, isCrossSiteRequest, readAuthJson } from "@/lib/request-guard";
import { registrationsClosed } from "@/lib/registration";
import { logError } from "@/lib/log";

const alreadyExists = () =>
  NextResponse.json(
    { success: false, error: "Un account con questa email o questo nome utente esiste già." },
    { status: 409 }
  );

export async function POST(req: Request) {
  if (isCrossSiteRequest(req)) return crossSiteResponse();
  if (registrationsClosed()) {
    return NextResponse.json({ success: false, error: "Le registrazioni sono chiuse." }, { status: 403 });
  }
  try {
    const limit = checkRateLimit(`register:${getClientIp(req)}`, 5, 60 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { success: false, error: "Troppe registrazioni da questa rete. Riprova più tardi." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
      );
    }

    const parsed = RegisterSchema.safeParse(await readAuthJson(req));
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || "Dati non validi." },
        { status: 400 }
      );
    }
    const { name, email, password } = parsed.data;

    const existing = await prisma.user.findFirst({
      where: {
        OR: [
          { email: { equals: escapeLike(email), mode: "insensitive" } },
          { name: { equals: escapeLike(name), mode: "insensitive" } },
        ],
      },
      select: { id: true },
    });

    if (existing) return alreadyExists();

    const newUser = await prisma.user.create({
      data: { name, email, passwordHash: await bcrypt.hash(password, 10), ...grantConsentData() },
    });

    await setSessionCookie(newUser.id);

    return NextResponse.json({
      success: true,
      user: toSessionUser(newUser),
    });
  } catch (error) {
    // Due registrazioni simultanee con la stessa email: vince la prima.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return alreadyExists();
    logError("Errore registrazione utente", error);
    return NextResponse.json(
      { success: false, error: "Si è verificato un errore durante la registrazione." },
      { status: 500 }
    );
  }
}
