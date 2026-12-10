"use client";

import React from "react";
import { FileUp, BookOpen } from "lucide-react";
import { btn } from "@/components/ui/Sheet";

interface EmptyPlanStateProps {
  onOpenImport: () => void;
  onLoadSample?: () => void;
  userName?: string;
}

const STEPS = [
  {
    title: "Copia il prompt",
    text: "Dalla finestra di importazione, con un tocco.",
  },
  {
    title: "Allega il PDF del nutrizionista",
    text: "Su Gemini o Claude, insieme al prompt copiato.",
  },
  {
    title: "Incolla il JSON che ricevi",
    text: "L'app ricava giorni, pasti, alternative e grammature.",
  },
];

export function EmptyPlanState({ onOpenImport, onLoadSample, userName }: EmptyPlanStateProps) {
  return (
    <div className="view-enter space-y-8 md:pt-6">
      <header className="max-w-xl">
        <h1 className="font-display font-bold text-[36px] md:text-[52px] leading-[1.02] text-balance">
          {userName ? `Ciao ${userName}, ` : ""}manca solo il tuo piano.
        </h1>
        <p className="text-[16px] md:text-[17px] text-ink-2 mt-3 leading-relaxed">
          Importalo una volta: poi l&apos;app ti dice cosa mangiare a ogni pasto e prepara la lista della spesa.
        </p>
        <div className="flex flex-col sm:flex-row gap-2 mt-6">
          <button type="button" onClick={onOpenImport} className={btn.primary + " h-12 px-6"}>
            <FileUp size={18} /> Importa il piano
          </button>
          {onLoadSample && (
            <button type="button" onClick={onLoadSample} className={btn.ghost + " h-12"}>
              <BookOpen size={17} /> Prova con un piano di esempio
            </button>
          )}
        </div>
      </header>

      <section className="rounded-[24px] bg-surface border border-line p-5 md:p-7">
        <h2 className="font-display font-bold text-[20px] mb-5">Come si importa</h2>
        <ol className="grid gap-5 md:grid-cols-3 md:gap-6">
          {STEPS.map((step, i) => (
            <li key={step.title} className="flex md:flex-col gap-3.5">
              <span className="w-9 h-9 rounded-full bg-citrus text-on-citrus font-display font-bold text-[17px] flex items-center justify-center shrink-0">
                {i + 1}
              </span>
              <div>
                <p className="text-[15.5px] font-semibold text-ink">{step.title}</p>
                <p className="text-[14px] text-ink-2 mt-0.5">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
