/**
 * Titolare del trattamento, da mostrare nell'informativa (GDPR art. 13.1.a).
 * Sta nelle variabili d'ambiente e non nel codice perché il repository è pubblico
 * e chi installa una propria copia dell'app è un titolare diverso.
 * Letto durante la build: dopo una modifica serve un nuovo deploy.
 */
export function getController(): { name: string; email: string } | null {
  const name = process.env.PRIVACY_CONTROLLER_NAME?.trim();
  const email = process.env.PRIVACY_CONTACT_EMAIL?.trim();
  if (name && email) return { name, email };
  if (process.env.NODE_ENV === "production") {
    console.warn(
      "ATTENZIONE: PRIVACY_CONTROLLER_NAME o PRIVACY_CONTACT_EMAIL mancanti. Senza titolare e contatto l'informativa privacy non è valida."
    );
  }
  return null;
}
