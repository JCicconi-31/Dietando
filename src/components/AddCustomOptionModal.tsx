"use client";

import React, { useRef, useState } from "react";
import { Sparkles, ShoppingBag, Plus, Pencil, Check, Scale, X } from "lucide-react";
import { Sheet, btn, field } from "@/components/ui/Sheet";
import { CustomOptionInput } from "@/types/diet";
import {
  buildMealName,
  COMMON_UNITS,
  ParsedFoodItem,
  parseFoodList,
  renameFood,
  SUPERMARKET_DEPARTMENTS,
} from "@/lib/custom-food";
import { formatQuantity } from "@/lib/shopping-list";

interface AddCustomOptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  mealName: string;
  dayLabel: string;
  onAdd: (data: CustomOptionInput) => void;
}

/** Cibo in elenco. `amount` è NaN mentre il campo quantità è vuoto. */
interface FoodRow extends ParsedFoodItem {
  key: number;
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

const isComplete = (food: ParsedFoodItem) => food.name.trim() !== "" && food.amount > 0;

const iconButton =
  "w-9 h-9 shrink-0 rounded-full flex items-center justify-center text-ink-2 hover:text-ink hover:bg-sunken transition-colors cursor-pointer";

export function AddCustomOptionModal({
  isOpen,
  onClose,
  mealName,
  dayLabel,
  onAdd,
}: AddCustomOptionModalProps) {
  const [text, setText] = useState("");
  const [foods, setFoods] = useState<FoodRow[]>([]);
  const [editingKey, setEditingKey] = useState<number | null>(null);
  const [customName, setCustomName] = useState("");
  const nextKey = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFoods = (value: string) => {
    const added = parseFoodList(value).map((food) => ({ ...food, key: nextKey.current++ }));
    setFoods((prev) => [...prev, ...added]);
  };

  const addTypedText = (value: string) => {
    addFoods(value);
    setText("");
    inputRef.current?.focus();
  };

  const updateFood = (updated: FoodRow) =>
    setFoods((prev) => prev.map((food) => (food.key === updated.key ? updated : food)));

  // Anche il testo non ancora confermato con "+" fa parte del pasto
  const pending = parseFoodList(text);
  const allFoods: ParsedFoodItem[] = [...foods, ...pending];
  const canSave = allFoods.length > 0 && foods.every(isComplete);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSave) return;
    onAdd({
      name: customName,
      foods: allFoods.map(({ name, amount, unit, category, department }) => ({
        name,
        amount,
        unit,
        category,
        department,
      })),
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
          <button type="submit" form="custom-option-form" disabled={!canSave} className={btn.primary}>
            <Plus size={17} /> Aggiungi al pasto
          </button>
        </div>
      }
    >
      <div className="space-y-5">
        <p className="text-[14px] text-ink-2 leading-relaxed">
          Aggiungi uno o più cibi. Non conta come pasto libero e ogni cibo entra nella lista della spesa.
        </p>

        {/* Form separato: Invio aggiunge il cibo all'elenco senza salvare il pasto */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addTypedText(text);
          }}
          className="space-y-2"
        >
          <label htmlFor="custom-quick" className="text-[14px] font-semibold text-ink flex items-center gap-1.5">
            <Sparkles size={15} className="text-citrus-ink" /> Scrivi un cibo con la quantità
          </label>
          <div className="flex gap-2">
            <input
              ref={inputRef}
              id="custom-quick"
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onPaste={(e) => {
                // Un campo a riga singola unirebbe le righe incollate: le dividiamo in cibi
                const pasted = e.clipboardData.getData("text");
                if (!/\n/.test(pasted.trim())) return;
                e.preventDefault();
                addTypedText(`${text}\n${pasted}`);
              }}
              placeholder="Es. Riso 80g"
              autoComplete="off"
              autoFocus
              className={field}
            />
            <button
              type="submit"
              disabled={pending.length === 0}
              aria-label="Aggiungi il cibo all'elenco"
              className={btn.secondary + " shrink-0 w-11 px-0!"}
            >
              <Plus size={18} />
            </button>
          </div>
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-5 px-5 md:mx-0 md:px-0 md:flex-wrap">
            {PRESET_SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => addFoods(suggestion)}
                className="shrink-0 h-8 px-3 rounded-full text-[13px] font-medium bg-sunken text-ink hover:bg-line transition-colors cursor-pointer"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </form>

        <form id="custom-option-form" onSubmit={handleSubmit} className="space-y-5">
          {foods.length > 0 && (
            <ul aria-label="Cibi del pasto" className="rounded-[20px] border border-line divide-y divide-line">
              {foods.map((food) => {
                const label = food.name.trim() || "cibo senza nome";
                const isEditing = editingKey === food.key || !isComplete(food);
                return (
                  <li key={food.key} className="py-2 pl-4 pr-2">
                    <div className="flex items-center gap-1">
                      <div className="min-w-0 flex-1">
                        <span className="block text-[15px] font-medium text-ink wrap-anywhere">{label}</span>
                        <span className="block text-[13px] text-ink-2 wrap-anywhere">
                          {food.amount > 0 && (
                            <span className="font-semibold text-citrus-ink tabular-nums">
                              {formatQuantity(food.amount, food.unit)}
                            </span>
                          )}{" "}
                          {food.department}
                        </span>
                      </div>
                      <button
                        type="button"
                        aria-expanded={isEditing}
                        aria-label={isEditing ? `Chiudi modifica di ${label}` : `Modifica ${label}`}
                        disabled={!isComplete(food)}
                        onClick={() => setEditingKey(isEditing ? null : food.key)}
                        className={iconButton + " disabled:opacity-40 disabled:pointer-events-none"}
                      >
                        {isEditing ? <Check size={17} /> : <Pencil size={15} />}
                      </button>
                      <button
                        type="button"
                        aria-label={`Togli ${label}`}
                        onClick={() => setFoods((prev) => prev.filter((f) => f.key !== food.key))}
                        className={iconButton}
                      >
                        <X size={17} />
                      </button>
                    </div>
                    {isEditing && (
                      <FoodEditor
                        food={food}
                        onChange={(updated) => {
                          // Resta aperto anche quando il campo svuotato torna valido
                          setEditingKey(food.key);
                          updateFood(updated);
                        }}
                        onDone={() => setEditingKey(null)}
                      />
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          {allFoods.length > 0 && (
            <div className="space-y-1.5">
              <label htmlFor="custom-name" className="text-[13px] font-medium text-ink-2">
                Nome del pasto (facoltativo)
              </label>
              <input
                id="custom-name"
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder={buildMealName(allFoods.map((food) => food.name))}
                autoComplete="off"
                className={field}
              />
            </div>
          )}
        </form>
      </div>
    </Sheet>
  );
}

function FoodEditor({
  food,
  onChange,
  onDone,
}: {
  food: FoodRow;
  onChange: (food: FoodRow) => void;
  onDone: () => void;
}) {
  const id = `custom-food-${food.key}`;
  // Unità scritte a mano ma fuori elenco (es. kg) restano selezionabili
  const units = COMMON_UNITS.some((u) => u.value === food.unit)
    ? COMMON_UNITS
    : [{ value: food.unit, label: food.unit }, ...COMMON_UNITS];

  return (
    <div
      className="space-y-3 pt-2 pb-2 pr-2"
      onKeyDown={(e) => {
        // Invio chiude la modifica invece di salvare tutto il pasto
        if (e.key === "Enter" && e.target instanceof HTMLInputElement) {
          e.preventDefault();
          if (isComplete(food)) onDone();
        }
      }}
    >
      <div className="space-y-1.5">
        <label htmlFor={`${id}-name`} className="text-[13px] font-medium text-ink-2">Nome</label>
        <input
          id={`${id}-name`}
          type="text"
          value={food.name}
          onChange={(e) => onChange(renameFood(food, e.target.value))}
          className={field}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label htmlFor={`${id}-amount`} className="text-[13px] font-medium text-ink-2 flex items-center gap-1">
            <Scale size={13} /> Quantità
          </label>
          <input
            id={`${id}-amount`}
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={Number.isNaN(food.amount) ? "" : food.amount}
            onChange={(e) => onChange({ ...food, amount: e.target.valueAsNumber })}
            className={field + " tabular-nums"}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor={`${id}-unit`} className="text-[13px] font-medium text-ink-2">Unità</label>
          <select
            id={`${id}-unit`}
            value={food.unit}
            onChange={(e) => onChange({ ...food, unit: e.target.value })}
            className={field}
          >
            {units.map((u) => (
              <option key={u.value} value={u.value}>
                {u.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor={`${id}-dept`} className="text-[13px] font-medium text-ink-2 flex items-center gap-1">
          <ShoppingBag size={13} /> Reparto del supermercato
        </label>
        <select
          id={`${id}-dept`}
          value={food.department}
          onChange={(e) => onChange({ ...food, department: e.target.value })}
          className={field}
        >
          {SUPERMARKET_DEPARTMENTS.map((dept) => (
            <option key={dept} value={dept}>
              {dept}
            </option>
          ))}
        </select>
      </div>

      {!isComplete(food) && (
        <p role="alert" className="text-[13px] text-tomato">
          Scrivi il nome e una quantità maggiore di zero.
        </p>
      )}
    </div>
  );
}
