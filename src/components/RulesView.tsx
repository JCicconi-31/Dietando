"use client";

import React from "react";
import { Check, AlertTriangle } from "lucide-react";
import { Plan, MealSelection } from "@/types/diet";
import { RuleValidationResult } from "@/lib/rules-validator";

interface RulesViewProps {
  plan: Plan;
  selections: Record<string, MealSelection>;
  results: RuleValidationResult[];
}

/** Regole del nutrizionista confrontate con i pasti scelti per la settimana. */
export function RulesView({ plan, results }: RulesViewProps) {
  const failing = results.filter((r) => !r.passed);
  const passing = results.filter((r) => r.passed);
  const ordered = [...failing, ...passing];

  return (
    <div className="space-y-6">
      <div className="rounded-[24px] bg-surface border border-line p-5 md:p-6 flex items-center gap-4">
        <div
          className={`w-14 h-14 rounded-full flex items-center justify-center shrink-0 ${
            failing.length === 0 ? "bg-leaf text-on-leaf" : "bg-citrus text-on-citrus"
          }`}
        >
          {failing.length === 0 ? <Check size={26} strokeWidth={2.6} /> : <AlertTriangle size={24} />}
        </div>
        <div>
          <p className="font-display font-bold text-[24px] leading-tight">
            {results.length === 0
              ? "Il piano non ha regole"
              : failing.length === 0
              ? "Settimana in regola"
              : failing.length === 1
              ? "Una regola da sistemare"
              : `${failing.length} regole da sistemare`}
          </p>
          <p className="text-[14.5px] text-ink-2">
            {results.length === 0
              ? "Non ci sono frequenze settimanali da controllare."
              : `${passing.length} su ${results.length} rispettate con i pasti scelti questa settimana.`}
          </p>
        </div>
      </div>

      {ordered.length > 0 && (
        <ul className="rounded-[24px] bg-surface border border-line divide-y divide-line overflow-hidden">
          {ordered.map((res) => {
            const rule = plan.rules.find((r) => r.id === res.ruleId);
            return (
              <li key={res.ruleId} className="flex gap-3.5 px-4 md:px-5 py-4">
                <span
                  className={`mt-0.5 w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                    res.passed ? "bg-leaf-soft text-leaf-ink" : "bg-citrus-soft text-citrus-ink"
                  }`}
                  aria-label={res.passed ? "Rispettata" : "Da sistemare"}
                >
                  {res.passed ? <Check size={15} strokeWidth={2.6} /> : <AlertTriangle size={14} />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[15.5px] font-semibold leading-snug text-ink">
                    {rule?.description || res.message}
                  </p>
                  <p className={`text-[14px] mt-0.5 ${res.passed ? "text-ink-2" : "text-citrus-ink"}`}>
                    {res.message}
                  </p>
                  {rule?.exceptions && rule.exceptions.length > 0 && (
                    <p className="text-[13px] text-ink-3 mt-1">
                      Eccezioni ammesse: {Array.from(new Set(rule.exceptions.map((e) => e.toLowerCase()))).join(", ")}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {plan.notes && (
        <section className="rounded-[24px] bg-leaf-soft px-5 md:px-6 py-5">
          <h3 className="text-[13px] font-semibold text-leaf-ink mb-1">Note del nutrizionista</h3>
          <p className="text-[15.5px] leading-relaxed text-ink max-w-[65ch]">{plan.notes}</p>
        </section>
      )}
    </div>
  );
}
