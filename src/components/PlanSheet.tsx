"use client";

import React from "react";
import { FileUp, ListChecks, Trash2, NotebookText } from "lucide-react";
import { Plan } from "@/types/diet";
import { Sheet, btn } from "@/components/ui/Sheet";

interface PlanSheetProps {
  isOpen: boolean;
  onClose: () => void;
  plan: Plan;
  onOpenImport: () => void;
  onOpenRules: () => void;
  onRemovePlan: () => void;
}

/** Dettagli del piano attivo: note del nutrizionista e azioni sul piano. */
export function PlanSheet({ isOpen, onClose, plan, onOpenImport, onOpenRules, onRemovePlan }: PlanSheetProps) {
  const mealsPerDay = plan.days[0]?.meals.length ?? 0;

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      icon={<NotebookText size={20} />}
      title={plan.title}
      subtitle={`${plan.days.length} giorni, ${mealsPerDay} pasti al giorno, ${plan.rules?.length ?? 0} regole`}
    >
      <div className="space-y-5">
        <section>
          <h3 className="text-[13px] font-semibold text-ink-2 mb-1.5">Note del nutrizionista</h3>
          {plan.notes ? (
            <p className="text-[15px] leading-relaxed text-ink">{plan.notes}</p>
          ) : (
            <p className="text-[15px] text-ink-3">Il piano non contiene note.</p>
          )}
        </section>

        <div className="grid gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenRules();
            }}
            className={btn.secondary + " w-full justify-start"}
          >
            <ListChecks size={18} /> Vedi le regole della settimana
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenImport();
            }}
            className={btn.secondary + " w-full justify-start"}
          >
            <FileUp size={18} /> Importa un nuovo piano
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm("Vuoi rimuovere questo piano alimentare? Le scelte dei pasti verranno perse.")) {
                onRemovePlan();
                onClose();
              }
            }}
            className={btn.danger + " w-full justify-start"}
          >
            <Trash2 size={18} /> Rimuovi il piano
          </button>
        </div>
      </div>
    </Sheet>
  );
}
