"use client";

import React from "react";
import { Sun, CalendarDays, ShoppingBasket, ListChecks } from "lucide-react";

export type NavTab = "OGGI" | "SETTIMANA" | "SPESA" | "REGOLE";

export const NAV_ITEMS: {
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
}[] = [
  { id: "OGGI", label: "Oggi", icon: Sun },
  { id: "SETTIMANA", label: "Settimana", icon: CalendarDays },
  { id: "SPESA", label: "Spesa", icon: ShoppingBasket },
  { id: "REGOLE", label: "Regole", icon: ListChecks },
];

interface MobileBottomNavProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  unpurchasedCount?: number;
  /** Regole non rispettate: mostrate come avviso sulla voce Regole. */
  rulesWarnings?: number;
}

/** Barra di navigazione flottante per il telefono, con indicatore che scorre tra le voci. */
export function MobileBottomNav({
  activeTab,
  onTabChange,
  unpurchasedCount = 0,
  rulesWarnings = 0,
}: MobileBottomNavProps) {
  const activeIndex = Math.max(
    0,
    NAV_ITEMS.findIndex((t) => t.id === activeTab)
  );

  const badgeFor = (id: NavTab) => {
    if (id === "SPESA" && unpurchasedCount > 0) return unpurchasedCount > 99 ? "99+" : String(unpurchasedCount);
    if (id === "REGOLE" && rulesWarnings > 0) return String(rulesWarnings);
    return null;
  };

  return (
    <nav
      aria-label="Navigazione principale"
      className="md:hidden fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(env(safe-area-inset-bottom),0.75rem)] pointer-events-none"
    >
      <div className="pointer-events-auto relative mx-auto max-w-md h-16 rounded-[22px] bg-surface/90 backdrop-blur-xl backdrop-saturate-150 border border-line shadow-float grid grid-cols-4 p-1.5">
        {/* Indicatore della voce attiva */}
        <span
          aria-hidden
          className="absolute top-1.5 bottom-1.5 left-1.5 rounded-2xl bg-leaf transition-transform duration-[420ms] ease-[var(--ease-out-soft)]"
          style={{
            width: "calc((100% - 0.75rem) / 4)",
            transform: `translateX(${activeIndex * 100}%)`,
          }}
        />

        {NAV_ITEMS.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          const badge = badgeFor(tab.id);

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              aria-current={isActive ? "page" : undefined}
              className={`relative z-10 flex flex-col items-center justify-center gap-0.5 rounded-2xl transition-colors duration-300 cursor-pointer active:scale-95 ${
                isActive ? "text-on-leaf" : "text-ink-2"
              }`}
            >
              <span className="relative">
                <Icon size={21} strokeWidth={isActive ? 2.3 : 1.9} />
                {badge && (
                  <span
                    key={badge}
                    className={`pop absolute -top-1.5 left-3.5 min-w-[18px] h-[18px] px-1 rounded-full text-[10.5px] font-bold tabular-nums flex items-center justify-center ring-2 ${
                      tab.id === "SPESA"
                        ? "bg-citrus text-on-citrus"
                        : "bg-tomato text-white dark:text-[#2a0d09]"
                    } ${isActive ? "ring-leaf" : "ring-surface"}`}
                  >
                    {badge}
                  </span>
                )}
              </span>
              <span className={`text-[11.5px] leading-none ${isActive ? "font-semibold" : "font-medium"}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
