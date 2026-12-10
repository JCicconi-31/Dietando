"use client";

import React from "react";
import { Moon, Sun, WifiOff, CloudOff, Download, ChevronDown } from "lucide-react";
import type { SyncStatus } from "@/lib/client-store";
import { LogoMark } from "@/components/ui/Logo";

/** Stato di salvataggio in forma compatta: un punto colorato e, se c'e spazio, una parola. */
export function SyncIndicator({
  isOnline,
  syncStatus,
  withLabel = false,
}: {
  isOnline: boolean;
  syncStatus: SyncStatus;
  withLabel?: boolean;
}) {
  if (!isOnline) {
    return (
      <span
        title="Sei offline: le modifiche restano su questo dispositivo"
        className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full bg-citrus-soft text-citrus-ink text-[12px] font-semibold"
      >
        <WifiOff size={13} />
        <span>Offline</span>
      </span>
    );
  }
  if (syncStatus === "error") {
    return (
      <span
        title="Le modifiche sono salvate su questo dispositivo: verranno inviate al prossimo tentativo."
        className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full bg-tomato-soft text-tomato text-[12px] font-semibold"
      >
        <CloudOff size={13} />
        <span className={withLabel ? "" : "sr-only"}>Non sincronizzato</span>
      </span>
    );
  }
  const saving = syncStatus === "syncing";
  return (
    <span
      title={saving ? "Salvataggio in corso" : "Tutto salvato"}
      className="inline-flex items-center gap-2 text-[12px] font-medium text-ink-2"
    >
      <span className={`w-2 h-2 rounded-full ${saving ? "bg-citrus pulse-dot" : "bg-leaf-ink"}`} />
      <span className={withLabel ? "" : "sr-only"}>{saving ? "Salvataggio…" : "Salvato"}</span>
    </span>
  );
}

interface HeaderProps {
  isOnline: boolean;
  syncStatus?: SyncStatus;
  planTitle?: string;
  onOpenPlan?: () => void;
  onOpenAccount: () => void;
  onOpenInstall?: () => void;
  isStandalone?: boolean;
  currentUserName?: string;
  isDark: boolean;
  onToggleTheme: () => void;
}

/** Barra superiore per telefono e tablet piccolo (su computer c'e la barra laterale). */
export function Header({
  isOnline,
  syncStatus = "idle",
  planTitle,
  onOpenPlan,
  onOpenAccount,
  onOpenInstall,
  isStandalone = false,
  currentUserName = "Utente",
  isDark,
  onToggleTheme,
}: HeaderProps) {
  return (
    <header className="md:hidden sticky top-0 z-30 pt-safe bg-paper/85 backdrop-blur-xl backdrop-saturate-150 border-b border-line/70">
      <div className="h-14 px-3 flex items-center gap-2">
        {planTitle && onOpenPlan ? (
          <button
            type="button"
            onClick={onOpenPlan}
            className="flex items-center gap-2.5 min-w-0 flex-1 h-11 pl-1 pr-2 rounded-2xl active:bg-sunken transition-colors cursor-pointer text-left"
            aria-label={`Piano attivo: ${planTitle}. Apri dettagli del piano`}
          >
            <LogoMark size={30} />
            <span className="min-w-0">
              <span className="block text-[11px] leading-tight text-ink-3">Il tuo piano</span>
              <span className="flex items-center gap-1 text-[14px] leading-tight font-semibold text-ink">
                <span className="truncate">{planTitle}</span>
                <ChevronDown size={14} className="shrink-0 text-ink-3" />
              </span>
            </span>
          </button>
        ) : (
          <div className="flex items-center gap-2.5 min-w-0 flex-1 pl-1">
            <LogoMark size={30} />
            <span className="font-display font-bold text-[17px] truncate">Organizzatore Dieta</span>
          </div>
        )}

        <div className="flex items-center gap-0.5 shrink-0">
          <span className="px-1.5">
            <SyncIndicator isOnline={isOnline} syncStatus={syncStatus} />
          </span>

          {onOpenInstall && !isStandalone && (
            <button
              type="button"
              onClick={onOpenInstall}
              aria-label="Installa l'app sul telefono"
              className="w-10 h-10 rounded-full flex items-center justify-center text-ink-2 active:bg-sunken cursor-pointer"
            >
              <Download size={19} />
            </button>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? "Passa al tema chiaro" : "Passa al tema scuro"}
            className="w-10 h-10 rounded-full flex items-center justify-center text-ink-2 active:bg-sunken cursor-pointer"
          >
            {isDark ? <Sun size={19} /> : <Moon size={19} />}
          </button>

          <button
            type="button"
            onClick={onOpenAccount}
            aria-label={`Account di ${currentUserName}`}
            className="ml-0.5 w-9 h-9 rounded-full bg-leaf text-on-leaf flex items-center justify-center font-bold text-[14px] active:scale-95 transition-transform cursor-pointer"
          >
            {currentUserName.slice(0, 1).toUpperCase()}
          </button>
        </div>
      </div>
    </header>
  );
}
