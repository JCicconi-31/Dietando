"use client";

import React, { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

interface SheetProps {
  isOpen: boolean;
  onClose: () => void;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  /** Larghezza massima su desktop. */
  size?: "sm" | "md" | "lg";
}

const SIZE: Record<NonNullable<SheetProps["size"]>, string> = {
  sm: "md:max-w-md",
  md: "md:max-w-lg",
  lg: "md:max-w-2xl",
};

/**
 * Contenitore unico per i modali: foglio dal basso sul telefono,
 * finestra centrata su computer. Chiude con Esc o toccando fuori.
 */
export function Sheet({ isOpen, onClose, title, subtitle, icon, children, footer, size = "md" }: SheetProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!isOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", onKey);

    // Porta il focus nel pannello senza rubarlo a un campo con autofocus
    const raf = requestAnimationFrame(() => {
      const panel = panelRef.current;
      if (panel && !panel.contains(document.activeElement)) panel.focus();
    });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus?.();
    };
  }, [isOpen]);

  if (!isOpen || typeof document === "undefined") return null;

  // Portal su body: cosi il foglio non resta intrappolato in contenitori animati o con overflow.
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:p-6">
      <div
        className="absolute inset-0 bg-[#0b1410]/55 backdrop-blur-[3px] backdrop-enter"
        onClick={onClose}
        aria-hidden
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`sheet-enter relative w-full ${SIZE[size]} max-h-[92dvh] md:max-h-[86dvh] flex flex-col bg-surface text-ink rounded-t-[28px] md:rounded-[24px] shadow-float outline-none`}
      >
        {/* Maniglia del foglio (solo telefono) */}
        <div className="md:hidden flex justify-center pt-2.5 pb-1" aria-hidden>
          <span className="w-10 h-1 rounded-full bg-line-strong" />
        </div>

        <header className="flex items-start gap-3 px-5 md:px-6 pt-2 md:pt-5 pb-4">
          {icon && (
            <span className="w-10 h-10 rounded-2xl bg-leaf-soft text-leaf-ink flex items-center justify-center shrink-0">
              {icon}
            </span>
          )}
          <div className="min-w-0 flex-1 pt-0.5">
            <h2 id={titleId} className="font-display font-bold text-[21px] leading-tight">
              {title}
            </h2>
            {subtitle && <p className="text-[13px] text-ink-2 mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi"
            className="-mr-1.5 w-9 h-9 rounded-full flex items-center justify-center text-ink-2 hover:text-ink hover:bg-sunken transition-colors cursor-pointer"
          >
            <X size={19} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5 md:px-6 pb-5">{children}</div>

        {footer && (
          <footer className="px-5 md:px-6 py-3.5 border-t border-line pb-[max(env(safe-area-inset-bottom),0.875rem)] md:pb-3.5">
            {footer}
          </footer>
        )}
        {!footer && <div className="md:hidden pb-safe" />}
      </div>
    </div>,
    document.body
  );
}

/** Pulsanti condivisi, per non ripetere le stesse classi ovunque. */
export const btn = {
  primary:
    "inline-flex items-center justify-center gap-2 rounded-full bg-leaf text-on-leaf font-semibold px-5 h-11 text-[15px] hover:bg-leaf-hover active:scale-[0.98] transition-[background-color,transform] duration-150 disabled:opacity-50 disabled:pointer-events-none cursor-pointer",
  secondary:
    "inline-flex items-center justify-center gap-2 rounded-full bg-sunken text-ink font-semibold px-5 h-11 text-[15px] hover:bg-line active:scale-[0.98] transition-[background-color,transform] duration-150 disabled:opacity-50 disabled:pointer-events-none cursor-pointer",
  ghost:
    "inline-flex items-center justify-center gap-2 rounded-full text-ink-2 font-semibold px-4 h-10 text-[14px] hover:text-ink hover:bg-sunken active:scale-[0.98] transition-[background-color,color,transform] duration-150 cursor-pointer",
  danger:
    "inline-flex items-center justify-center gap-2 rounded-full text-tomato font-semibold px-5 h-11 text-[15px] hover:bg-tomato-soft active:scale-[0.98] transition-[background-color,transform] duration-150 disabled:opacity-50 cursor-pointer",
};

export const field =
  "w-full h-11 px-3.5 rounded-xl bg-paper border border-line text-ink text-[15px] placeholder:text-ink-3 focus:outline-none focus-visible:outline-none focus:border-leaf focus:ring-4 focus:ring-leaf/15 transition-[border-color,box-shadow]";
