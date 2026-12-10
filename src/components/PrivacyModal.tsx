"use client";

import React, { useState } from "react";
import { ShieldCheck, Trash2, CheckCircle2 } from "lucide-react";
import { Sheet, btn } from "@/components/ui/Sheet";

interface PrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Restituisce un messaggio di errore, oppure null se l'eliminazione è riuscita. */
  onDeleteAllData: () => Promise<string | null>;
}

const POINTS: { title: string; text: string }[] = [
  {
    title: "Nessun tracciamento",
    text: "Niente cookie di profilazione e niente tracker di terze parti.",
  },
  {
    title: "Dati separati per utente",
    text: "Ogni account vede solo il proprio piano e le proprie scelte.",
  },
  {
    title: "Il PDF non passa da qui",
    text: "Il piano si importa come JSON: il PDF del nutrizionista resta nel tuo assistente AI.",
  },
  {
    title: "Funziona anche offline",
    text: "I dati restano sul dispositivo e si sincronizzano col tuo account quando torni online.",
  },
];

export function PrivacyModal({ isOpen, onClose, onDeleteAllData }: PrivacyModalProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deletedDone, setDeletedDone] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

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
