"use client";

import React, { useState } from "react";
import { Download, CheckCircle2, Copy, Check, Smartphone } from "lucide-react";
import { Sheet, btn } from "@/components/ui/Sheet";

interface InstallAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  hasNativePrompt: boolean;
  isStandalone: boolean;
  onNativeInstall: () => Promise<boolean>;
}

const STEPS: { title: string; text: string }[] = [
  { title: "Apri il menu di Chrome", text: "Tocca i tre puntini in alto a destra." },
  { title: "Scegli \"Installa app\"", text: "Su alcuni telefoni la voce si chiama \"Aggiungi a schermata Home\"." },
  { title: "Conferma", text: "L'icona arancione compare tra le tue app, pronta anche senza internet." },
];

export function InstallAppModal({
  isOpen,
  onClose,
  hasNativePrompt,
  isStandalone,
  onNativeInstall,
}: InstallAppModalProps) {
  const [installing, setInstalling] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleInstallClick = async () => {
    setInstalling(true);
    try {
      await onNativeInstall();
    } finally {
      setInstalling(false);
    }
  };

  const handleCopyLink = () => {
    void navigator.clipboard?.writeText(window.location.origin);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      icon={<Smartphone size={20} />}
      title="Installa l'app"
      subtitle="Si apre a schermo intero e funziona anche al supermercato senza rete"
    >
      {isStandalone ? (
        <div className="text-center py-6">
          <CheckCircle2 size={40} className="mx-auto text-leaf-ink" />
          <p className="font-display font-bold text-[21px] mt-3">L&apos;app è già installata</p>
          <p className="text-[14.5px] text-ink-2 mt-1">La trovi tra le applicazioni del telefono.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {hasNativePrompt && (
            <button type="button" onClick={handleInstallClick} disabled={installing} className={btn.primary + " w-full h-12"}>
              <Download size={18} />
              {installing ? "Installazione…" : "Installa ora"}
            </button>
          )}

          <section>
            <h3 className="text-[13px] font-semibold text-ink-2 mb-3">
              {hasNativePrompt ? "Oppure a mano, da Chrome su Android" : "Da Chrome su Android"}
            </h3>
            <ol className="space-y-4">
              {STEPS.map((step, i) => (
                <li key={step.title} className="flex gap-3.5">
                  <span className="w-8 h-8 rounded-full bg-leaf-soft text-leaf-ink font-display font-bold text-[15px] flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <div className="pt-0.5">
                    <p className="text-[15px] font-semibold text-ink">{step.title}</p>
                    <p className="text-[14px] text-ink-2">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <div className="flex items-center gap-3 rounded-[20px] bg-sunken p-4">
            <p className="flex-1 text-[14px] text-ink-2">Sei al computer? Copia l&apos;indirizzo e aprilo sul telefono.</p>
            <button type="button" onClick={handleCopyLink} className={btn.secondary + " bg-surface h-10 px-4 shrink-0"}>
              {copied ? <Check size={16} className="text-leaf-ink pop" /> : <Copy size={16} />}
              {copied ? "Copiato" : "Copia"}
            </button>
          </div>
        </div>
      )}
    </Sheet>
  );
}
