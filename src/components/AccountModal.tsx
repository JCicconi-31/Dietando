"use client";

import React, { useState } from "react";
import { LogOut, Pencil, Trash2, RefreshCw, Download, ShieldCheck, ChevronRight } from "lucide-react";
import { AuthUser } from "@/lib/client-auth";
import { ProfileForm } from "@/components/ProfileForm";
import { Sheet, btn } from "@/components/ui/Sheet";

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: AuthUser | null;
  onUserUpdated: (user: AuthUser) => void;
  onLogout: () => void;
  /** Restituisce un messaggio di errore, oppure null se l'eliminazione è riuscita. */
  onDeleteAccount: () => Promise<string | null>;
  onResetPlan?: () => void;
  hasActivePlan?: boolean;
  onOpenInstall?: () => void;
  onOpenPrivacy?: () => void;
}

export function AccountModal({
  isOpen,
  onClose,
  currentUser,
  onUserUpdated,
  onLogout,
  onDeleteAccount,
  onResetPlan,
  hasActivePlan,
  onOpenInstall,
  onOpenPrivacy,
}: AccountModalProps) {
  const [isEditing, setIsEditing] = useState(false);
  if (!currentUser) return null;

  const row =
    "w-full min-h-[52px] px-4 flex items-center gap-3 text-[15px] text-left hover:bg-sunken transition-colors cursor-pointer";

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      icon={<span className="font-display font-bold text-[18px]">{currentUser.name.slice(0, 1).toUpperCase()}</span>}
      title={currentUser.name}
      subtitle={currentUser.email}
    >
      <div className="space-y-4">
        <p className="text-[14px] text-ink-2 leading-relaxed">
          Piano, scelte dei pasti e lista della spesa sono legati al tuo account e non sono visibili agli altri utenti.
        </p>

        {isEditing && (
          <ProfileForm
            user={currentUser}
            onCancel={() => setIsEditing(false)}
            onSaved={(user) => {
              onUserUpdated(user);
              setIsEditing(false);
            }}
          />
        )}

        <div className="rounded-[20px] border border-line divide-y divide-line overflow-hidden">
          {!isEditing && (
            <button type="button" onClick={() => setIsEditing(true)} className={row}>
              <Pencil size={18} className="text-leaf-ink" />
              <span className="flex-1">Modifica nome ed email</span>
              <ChevronRight size={17} className="text-ink-3" />
            </button>
          )}
          {onOpenInstall && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenInstall();
              }}
              className={row}
            >
              <Download size={18} className="text-leaf-ink" />
              <span className="flex-1">Installa l&apos;app sul telefono</span>
              <ChevronRight size={17} className="text-ink-3" />
            </button>
          )}
          {onOpenPrivacy && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenPrivacy();
              }}
              className={row}
            >
              <ShieldCheck size={18} className="text-leaf-ink" />
              <span className="flex-1">Privacy e dati</span>
              <ChevronRight size={17} className="text-ink-3" />
            </button>
          )}
          {hasActivePlan && onResetPlan && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm("Vuoi rimuovere il piano attivo per inserirne uno nuovo?")) {
                  onResetPlan();
                  onClose();
                }
              }}
              className={row}
            >
              <RefreshCw size={18} className="text-leaf-ink" />
              <span className="flex-1">Rimuovi il piano attivo</span>
            </button>
          )}
        </div>

        <div className="grid gap-1 pt-1">
          <button
            type="button"
            onClick={() => {
              onLogout();
              onClose();
            }}
            className={btn.primary + " w-full"}
          >
            <LogOut size={17} /> Esci
          </button>
          <button
            type="button"
            onClick={() => {
              if (
                window.confirm(
                  "Vuoi eliminare definitivamente il tuo account e tutti i dati salvati (piano, pasti, spesa)?"
                )
              ) {
                void onDeleteAccount().then((error) => {
                  if (error) window.alert(error);
                  else onClose();
                });
              }
            }}
            className={btn.danger + " w-full"}
          >
            <Trash2 size={16} /> Elimina account e dati
          </button>
        </div>
      </div>
    </Sheet>
  );
}
