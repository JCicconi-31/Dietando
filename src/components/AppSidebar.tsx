"use client";

import React from "react";
import { Moon, Sun, Download, ShieldCheck, LogOut, FileUp } from "lucide-react";
import type { SyncStatus } from "@/lib/client-store";
import { LogoMark, Wordmark } from "@/components/ui/Logo";
import { NAV_ITEMS, NavTab } from "@/components/MobileBottomNav";
import { SyncIndicator } from "@/components/Header";

interface AppSidebarProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  hasPlan: boolean;
  planTitle?: string;
  unpurchasedCount: number;
  rulesWarnings: number;
  isOnline: boolean;
  syncStatus: SyncStatus;
  currentUserName: string;
  isDark: boolean;
  isStandalone: boolean;
  onToggleTheme: () => void;
  onOpenPlan: () => void;
  onOpenImport: () => void;
  onOpenAccount: () => void;
  onOpenPrivacy: () => void;
  onOpenInstall: () => void;
  onLogout: () => void;
}

/** Navigazione laterale fissa per tablet orizzontale e computer. */
export function AppSidebar({
  activeTab,
  onTabChange,
  hasPlan,
  planTitle,
  unpurchasedCount,
  rulesWarnings,
  isOnline,
  syncStatus,
  currentUserName,
  isDark,
  isStandalone,
  onToggleTheme,
  onOpenPlan,
  onOpenImport,
  onOpenAccount,
  onOpenPrivacy,
  onOpenInstall,
  onLogout,
}: AppSidebarProps) {
  const counterFor = (id: NavTab) => {
    if (id === "SPESA" && unpurchasedCount > 0) {
      return (
        <span className="ml-auto min-w-6 h-6 px-1.5 rounded-full bg-citrus text-on-citrus text-[12px] font-bold tabular-nums flex items-center justify-center">
          {unpurchasedCount}
        </span>
      );
    }
    if (id === "REGOLE" && rulesWarnings > 0) {
      return (
        <span
          className="ml-auto min-w-6 h-6 px-1.5 rounded-full bg-tomato-soft text-tomato text-[12px] font-bold tabular-nums flex items-center justify-center"
          title={`${rulesWarnings} regole da sistemare`}
        >
          {rulesWarnings}
        </span>
      );
    }
    return null;
  };

  return (
    <aside className="hidden md:flex fixed inset-y-0 left-0 z-30 w-[248px] lg:w-[264px] flex-col border-r border-line bg-paper">
      <div className="px-5 pt-6 pb-5 flex items-center gap-2.5">
        <LogoMark size={34} />
        <Wordmark />
      </div>

      {/* Piano attivo */}
      {hasPlan && planTitle ? (
        <button
          type="button"
          onClick={onOpenPlan}
          className="mx-3 mb-4 px-3.5 py-3 rounded-2xl bg-surface border border-line text-left hover:border-line-strong transition-colors cursor-pointer group"
        >
          <span className="block text-[12px] text-ink-3">Piano attivo</span>
          <span className="block text-[14px] font-semibold leading-snug text-ink line-clamp-2 group-hover:text-leaf-ink transition-colors">
            {planTitle}
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={onOpenImport}
          className="mx-3 mb-4 px-3.5 py-3 rounded-2xl border border-dashed border-line-strong text-left hover:bg-surface transition-colors cursor-pointer flex items-center gap-2.5"
        >
          <FileUp size={18} className="text-leaf-ink" />
          <span className="text-[14px] font-semibold">Importa il tuo piano</span>
        </button>
      )}

      {hasPlan && (
        <nav aria-label="Sezioni" className="px-3 flex flex-col gap-0.5">
          {NAV_ITEMS.map((item) => {
            const isActive = item.id === activeTab;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                aria-current={isActive ? "page" : undefined}
                className={`h-11 px-3 rounded-xl flex items-center gap-3 text-[15px] transition-colors cursor-pointer ${
                  isActive
                    ? "bg-leaf text-on-leaf font-semibold"
                    : "text-ink-2 hover:text-ink hover:bg-sunken font-medium"
                }`}
              >
                <Icon size={19} strokeWidth={isActive ? 2.3 : 1.9} />
                <span>{item.label === "Spesa" ? "Lista della spesa" : item.label}</span>
                {counterFor(item.id)}
              </button>
            );
          })}
        </nav>
      )}

      <div className="mt-auto px-3 pb-5 space-y-1">
        <div className="px-3 pb-3">
          <SyncIndicator isOnline={isOnline} syncStatus={syncStatus} withLabel />
        </div>

        {!isStandalone && (
          <SideAction icon={<Download size={18} />} label="Installa l'app" onClick={onOpenInstall} />
        )}
        <SideAction icon={<ShieldCheck size={18} />} label="Privacy" onClick={onOpenPrivacy} />
        <SideAction
          icon={isDark ? <Sun size={18} /> : <Moon size={18} />}
          label={isDark ? "Tema chiaro" : "Tema scuro"}
          onClick={onToggleTheme}
        />

        <div className="mt-3 pt-3 border-t border-line flex items-center gap-1">
          <button
            type="button"
            onClick={onOpenAccount}
            className="flex-1 min-w-0 h-12 px-2 rounded-xl flex items-center gap-2.5 hover:bg-sunken transition-colors cursor-pointer text-left"
          >
            <span className="w-8 h-8 rounded-full bg-leaf text-on-leaf flex items-center justify-center font-bold text-[14px] shrink-0">
              {currentUserName.slice(0, 1).toUpperCase()}
            </span>
            <span className="truncate text-[14px] font-semibold">{currentUserName}</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            title="Esci"
            aria-label="Esci dall'account"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-ink-3 hover:text-tomato hover:bg-tomato-soft transition-colors cursor-pointer"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </aside>
  );
}

function SideAction({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full h-10 px-3 rounded-xl flex items-center gap-3 text-[14px] font-medium text-ink-2 hover:text-ink hover:bg-sunken transition-colors cursor-pointer"
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
