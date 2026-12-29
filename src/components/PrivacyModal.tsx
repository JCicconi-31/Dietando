"use client";

import React, { useState } from "react";
import { Download, ShieldCheck, Trash2, CheckCircle2, Undo2 } from "lucide-react";
import { LegalLinks } from "@/components/ConsentFields";
import { Sheet, btn } from "@/components/ui/Sheet";

interface PrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
  // Ogni azione restituisce un messaggio di errore, oppure null se è riuscita.
  onExportData: () => Promise<string | null>;
  onWithdrawConsent: () => Promise<string | null>;
  onDeleteAllData: () => Promise<string | null>;
}

const POINTS: { title: string; text: string }[] = [
  {
    title: "Nessun tracciamento",
    text: "Niente cookie di profilazione e niente tracker di terze parti.",
  },
  {
    title: "Dati separati per utente",
    text: "Gli altri utenti non vedono il tuo piano. Il database è ospitato da Neon e l'app da Vercel, anche negli Stati Uniti.",
  },
  {
    title: "Il PDF non passa da qui",
    text: "Il piano si importa come JSON: il PDF va solo all'assistente AI che scegli, secondo le sue condizioni.",
  },
  {
    title: "Funziona anche offline",
    text: "I dati restano sul dispositivo e si sincronizzano col tuo account quando torni online.",
  },
];

export function PrivacyModal({ isOpen, onClose, onExportData, onWithdrawConsent, onDeleteAllData }: PrivacyModalProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deletedDone, setDeletedDone] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [actionError, setActionError] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const run = async (action: () => Promise<string | null>) => {
    setIsBusy(true);
    setActionError(null);
    setActionError(await action());
    setIsBusy(false);
  };

  const handleWithdraw = () => {
    if (
      window.confirm(
        "Revocando il consenso cancelliamo subito piano, scelte e lista della spesa. L'account resta. Vuoi continuare?"
      )
    ) {
      void run(onWithdrawConsent);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    setDeleteError(null);
    const error = await onDeleteAllData();
    setIsDeleting(false);
    if (error) {
      setDeleteError(error);
      return;
    }
    setDeletedDone(true);
    setTimeout(() => {
      setDeletedDone(false);
      setConfirmDelete(false);
      onClose();
    }, 1500);
  };

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      icon={<ShieldCheck size={20} />}
      title="Privacy e dati"
      subtitle="Come vengono trattati i tuoi dati alimentari"
    >
      <div className="space-y-6">
        <dl className="space-y-3.5">
          {POINTS.map((p) => (
            <div key={p.title}>
              <dt className="text-[15px] font-semibold text-ink">{p.title}</dt>
              <dd className="text-[14.5px] text-ink-2 leading-relaxed">{p.text}</dd>
            </div>
          ))}
        </dl>

        <LegalLinks />

        <section className="space-y-2">
          <h3 className="text-[15px] font-semibold text-ink">I tuoi diritti</h3>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={isBusy} onClick={() => void run(onExportData)} className={btn.secondary}>
              <Download size={16} /> Scarica i miei dati
            </button>
            <button type="button" disabled={isBusy} onClick={handleWithdraw} className={btn.secondary}>
              <Undo2 size={16} /> Revoca il consenso
            </button>
          </div>
          {actionError && <p role="alert" className="text-[14px] font-semibold text-tomato">{actionError}</p>}
        </section>

        <section className="rounded-[20px] bg-tomato-soft/60 p-4 space-y-3">
          <div>
            <h3 className="text-[15px] font-semibold text-ink">Diritto all&apos;oblio</h3>
            <p className="text-[14px] text-ink-2">
              Elimina l&apos;account e tutti i dati salvati sul server e su questo dispositivo.
            </p>
          </div>

          {deletedDone ? (
            <p className="flex items-center gap-2 text-[14.5px] font-semibold text-leaf-ink">
              <CheckCircle2 size={18} /> Account e dati eliminati.
            </p>
          ) : !confirmDelete ? (
            <button type="button" onClick={() => setConfirmDelete(true)} className={btn.danger + " -ml-2 px-3"}>
              <Trash2 size={16} /> Elimina account e dati
            </button>
          ) : (
            <div className="space-y-3">
              <p className="text-[14px] font-medium text-tomato">
                L&apos;eliminazione è definitiva: piano, scelte, preferenze e spunte non si potranno recuperare.
              </p>
              {deleteError && <p className="text-[14px] font-semibold text-tomato">{deleteError}</p>}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="inline-flex items-center justify-center h-11 px-5 rounded-full bg-tomato text-white dark:text-[#2a0d09] font-semibold text-[15px] disabled:opacity-60 cursor-pointer"
                >
                  {isDeleting ? "Eliminazione…" : "Elimina definitivamente"}
                </button>
                <button type="button" onClick={() => setConfirmDelete(false)} className={btn.ghost + " h-11"}>
                  Annulla
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </Sheet>
  );
}
