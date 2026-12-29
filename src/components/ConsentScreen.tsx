"use client";

import React, { useState } from "react";
import { Download, LogOut, Trash2 } from "lucide-react";
import { AuthUser, downloadUserData, grantConsent } from "@/lib/client-auth";
import { ConsentFields, EMPTY_CONSENT, LegalLinks } from "@/components/ConsentFields";
import { LogoMark } from "@/components/ui/Logo";
import { btn } from "@/components/ui/Sheet";

interface ConsentScreenProps {
  user: AuthUser;
  onGranted: (user: AuthUser) => void;
  onLogout: () => void;
  /** Restituisce un messaggio di errore, oppure null se l'eliminazione è riuscita. */
  onDeleteAccount: () => Promise<string | null>;
}

/** Mostrata a chi è entrato ma non ha un consenso valido: account precedenti, revoca o nuova informativa. */
export function ConsentScreen({ user, onGranted, onLogout, onDeleteAccount }: ConsentScreenProps) {
  const [consent, setConsent] = useState(EMPTY_CONSENT);
  const [error, setError] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const withdrawn = user.consent === "withdrawn";

  const run = async (action: () => Promise<string | null>) => {
    setIsBusy(true);
    setError(null);
    setError(await action());
    setIsBusy(false);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    void run(async () => {
      const res = await grantConsent(user.id, consent);
      if (!res.success || !res.user) return res.error ?? "Impossibile salvare il consenso. Riprova.";
      onGranted(res.user);
      return null;
    });
  };

  const handleDelete = () => {
    if (!window.confirm("Vuoi eliminare definitivamente il tuo account e tutti i dati salvati?")) return;
    void run(onDeleteAccount);
  };

  return (
    <main className="min-h-dvh flex items-center justify-center px-5 py-10">
      <div className="w-full max-w-[460px]">
        <LogoMark size={44} />
        <h1 className="font-display font-bold text-[30px] leading-tight mt-5 text-balance">
          {withdrawn ? "Hai revocato il consenso" : "Prima di continuare, serve il tuo consenso"}
        </h1>
        <p className="text-[15px] text-ink-2 mt-2 leading-relaxed">
          {withdrawn
            ? "I dati sulla tua alimentazione sono stati cancellati. Per usare di nuovo l'app puoi dare un nuovo consenso e importare il piano."
            : "Il piano alimentare può rivelare informazioni sulla tua salute: per trattarlo la legge richiede un consenso esplicito. Finché non decidi, i dati già salvati restano dove sono."}
        </p>

        <form onSubmit={submit} className="mt-6 space-y-5">
          <ConsentFields value={consent} onChange={setConsent} />
          {error && (
            <p role="alert" className="rounded-2xl bg-tomato-soft px-3.5 py-3 text-[14px] text-tomato">
              {error}
            </p>
          )}
          <button type="submit" disabled={isBusy} className={btn.primary + " w-full h-12"}>
            Acconsento e continuo
          </button>
        </form>

        <LegalLinks className="mt-4" />

        <div className="mt-6 pt-4 border-t border-line flex flex-wrap gap-1 -mx-3">
          <button type="button" disabled={isBusy} onClick={() => void run(() => downloadUserData(user.id))} className={btn.ghost}>
            <Download size={16} /> Scarica i miei dati
          </button>
          <button type="button" disabled={isBusy} onClick={onLogout} className={btn.ghost}>
            <LogOut size={16} /> Esci
          </button>
          <button type="button" disabled={isBusy} onClick={handleDelete} className={btn.danger + " h-10 px-4 text-[14px]"}>
            <Trash2 size={16} /> Elimina account e dati
          </button>
        </div>
      </div>
    </main>
  );
}
