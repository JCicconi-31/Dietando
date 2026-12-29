/**
 * Con le registrazioni chiuse entra solo chi ha già un account.
 * Il controllo vero è sul server; nel browser serve solo a nascondere il modulo.
 */
export const registrationsClosed = () => process.env.NEXT_PUBLIC_REGISTRATIONS_CLOSED === "true";
