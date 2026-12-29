/**
 * Registra un errore senza dati personali. I messaggi di Prisma possono contenere
 * i valori della query (email, piano alimentare), quindi di quelli si tiene solo
 * il tipo e il codice.
 */
export function logError(context: string, error: unknown) {
  if (!(error instanceof Error)) {
    console.error(`${context}:`, "errore sconosciuto");
    return;
  }
  const isPrismaQueryError =
    error.name.startsWith("PrismaClient") && error.name !== "PrismaClientInitializationError";
  const code = "code" in error && typeof error.code === "string" ? ` (${error.code})` : "";
  console.error(`${context}: ${error.name}${code}`, isPrismaQueryError ? "" : error.message);
}
