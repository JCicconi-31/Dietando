"use client";

import React, { useState } from "react";
import { Sparkles, ShoppingBag, Plus, Check, Scale } from "lucide-react";
import { Sheet, btn, field } from "@/components/ui/Sheet";
import { CustomOptionInput, IngredientCategory } from "@/types/diet";
import {
  parseCustomFoodInput,
  SUPERMARKET_DEPARTMENTS,
  COMMON_UNITS,
  SupermarketDepartment,
} from "@/lib/custom-food";

interface AddCustomOptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  mealName: string;
  dayLabel: string;
  onAdd: (data: CustomOptionInput) => void;
}

const PRESET_SUGGESTIONS = [
  "Primo Sale 100g",
  "Ricotta 150g",
  "Mozzarella 125g",
  "Petto di pollo 150g",
  "Salmone 150g",
  "2 uova",
  "Yogurt greco 150g",
];

export function AddCustomOptionModal({
  isOpen,
  onClose,
  mealName,
  dayLabel,
  onAdd,
}: AddCustomOptionModalProps) {
  const [quickInput, setQuickInput] = useState("");
  const [name, setName] = useState("");
  const [amount, setAmount] = useState<number>(100);
  const [unit, setUnit] = useState<string>("g");
  const [department, setDepartment] = useState<string>("Banco Frigo");
  const [category, setCategory] = useState<IngredientCategory>("ALTRO");
  const [hasAutoParsed, setHasAutoParsed] = useState(false);

  const handleQuickInputChange = (text: string) => {
    setQuickInput(text);
    if (!text.trim()) {
      setName("");
      setHasAutoParsed(false);
      return;
    }

    const parsed = parseCustomFoodInput(text);
    setName(parsed.name);
    setAmount(parsed.amount);
    setUnit(parsed.unit);
    setDepartment(parsed.department);
    setCategory(parsed.category);
    setHasAutoParsed(true);
  };

  const handleApplyPreset = (suggestion: string) => {
    setQuickInput(suggestion);
    const parsed = parseCustomFoodInput(suggestion);
    setName(parsed.name);
    setAmount(parsed.amount);
    setUnit(parsed.unit);
    setDepartment(parsed.department);
    setCategory(parsed.category);
    setHasAutoParsed(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = name.trim() || quickInput.trim();
    if (!finalName) return;

    // Se l'utente ha solo scritto nel quickInput senza ritoccare
    const parsed = parseCustomFoodInput(finalName);
    const resolvedName = name.trim() || parsed.name || finalName;
    const resolvedAmount = amount > 0 ? amount : parsed.amount || 100;
    const resolvedUnit = unit.trim() || parsed.unit || "g";
    const resolvedDept = department || parsed.department || "Banco Frigo";
    const resolvedCat = category || parsed.category || "ALTRO";

    onAdd({
      name: resolvedName,
      amount: resolvedAmount,
      unit: resolvedUnit,
      department: resolvedDept,
      category: resolvedCat,
    });

    onClose();
  };

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      icon={<Plus size={20} />}
      title="Nuova alternativa"
      subtitle={`${mealName}, ${dayLabel.toLowerCase()}`}
      footer={
        <div className="flex items-center justify-end gap-2">
          <button type="button" onClick={onClose} className={btn.ghost + " h-11"}>
            Annulla
          </button>
          <button
            type="submit"
            form="custom-option-form"
            disabled={!name.trim() && !quickInput.trim()}
            className={btn.primary}
          >
            <Plus size={17} /> Aggiungi al pasto
          </button>
        </div>
      }
    >
      <form id="custom-option-form" onSubmit={handleSubmit} className="space-y-5">
        <p className="text-[14px] text-ink-2 leading-relaxed">
          Non conta come pasto libero e i suoi ingredienti entrano nella lista della spesa.
        </p>

        <div className="space-y-2">
          <label htmlFor="custom-quick" className="text-[14px] font-semibold text-ink flex items-center gap-1.5">
            <Sparkles size={15} className="text-citrus-ink" /> Scrivi l&apos;alimento con la quantità
          </label>
          <input
            id="custom-quick"
            type="text"
            value={quickInput}
            onChange={(e) => handleQuickInputChange(e.target.value)}
            placeholder="Es. Ricotta 150g, 2 uova"
            autoFocus
            className={field}
          />
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-5 px-5 md:mx-0 md:px-0 md:flex-wrap">
            {PRESET_SUGGESTIONS.map((sugg) => (
              <button
                key={sugg}
                type="button"
                onClick={() => handleApplyPreset(sugg)}
                className="shrink-0 h-8 px-3 rounded-full text-[13px] font-medium bg-sunken text-ink hover:bg-line transition-colors cursor-pointer"
              >
                {sugg}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-[20px] border border-line p-4 space-y-3.5">
          <h3 className="text-[13px] font-semibold text-ink-2 flex items-center gap-2">
            Dettagli
            {hasAutoParsed && (
              <span className="inline-flex items-center gap-1 text-leaf-ink">
                <Check size={13} strokeWidth={2.6} /> compilati in automatico
              </span>
            )}
          </h3>

          <div className="space-y-1.5">
            <label htmlFor="custom-name" className="text-[13px] font-medium text-ink-2">Nome</label>
            <input
              id="custom-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Es. Primo sale"
              className={field}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="custom-amount" className="text-[13px] font-medium text-ink-2 flex items-center gap-1">
                <Scale size={13} /> Quantità
              </label>
              <input
                id="custom-amount"
                type="number"
                inputMode="decimal"
                min="0.1"
                step="any"
                value={amount}
                onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                className={field + " tabular-nums"}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="custom-unit" className="text-[13px] font-medium text-ink-2">Unità</label>
              <select id="custom-unit" value={unit} onChange={(e) => setUnit(e.target.value)} className={field}>
                {COMMON_UNITS.map((u) => (
                  <option key={u.value} value={u.value}>
                    {u.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="custom-dept" className="text-[13px] font-medium text-ink-2 flex items-center gap-1">
              <ShoppingBag size={13} /> Reparto del supermercato
            </label>
            <select
              id="custom-dept"
              value={department}
              onChange={(e) => setDepartment(e.target.value as SupermarketDepartment)}
              className={field}
            >
              {SUPERMARKET_DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>
        </div>
      </form>
    </Sheet>
  );
}
