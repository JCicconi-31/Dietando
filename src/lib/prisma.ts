import { PrismaClient } from "@prisma/client";

/**
 * Con `mode: "insensitive"` Prisma genera un ILIKE senza neutralizzare i jolly:
 * senza questo escape "%" e "_" scritti dall'utente corrispondono ad altri account.
 */
export function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, "\\$&");
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
