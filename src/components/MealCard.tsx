"use client";

import React, { useState } from "react";
import {
  Coffee,
  Utensils,
  Apple,
  Moon,
  PartyPopper,
  Check,
  Sparkles,
  Plus,
  X,
  ChevronDown,
  Leaf,
} from "lucide-react";
import { Meal, MealSelection, MealType, CustomOptionInput } from "@/types/diet";
import { AddCustomOptionModal } from "@/components/AddCustomOptionModal";
import { formatQuantity } from "@/lib/shopping-list";
import { getMealEndLabel } from "@/lib/meal-timing";

interface MealCardProps {
  meal: Meal;
  selection?: MealSelection;
  dayOfWeek: string;
  /** Nome leggibile del giorno (es. "Martedì"), usato nel modale di aggiunta. */
  dayLabel?: string;
  /** Evidenzia la card come prossimo pasto della giornata. */
  isNext?: boolean;
  /** Pasto gia passato nella giornata di oggi: resta consultabile ma in secondo piano. */
  isPast?: boolean;
  addFixedVegetables: boolean;
  fixedVegetableGrams: number;
  onSelectOption: (optionId: string) => void;
  onToggleFreeMeal: () => void;
  onAddCustomOption?: (customData: CustomOptionInput) => void;
  onRemoveCustomOption?: (optionId: string) => void;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
}

function MealIcon({ type, size = 18 }: { type: MealType; size?: number }) {
  switch (type) {
    case "COLAZIONE":
      return <Coffee size={size} />;
    case "SPUNTINO_MATTINA":
    case "SPUNTINO_POMERIGGIO":
      return <Apple size={size} />;
    case "CENA":
      return <Moon size={size} />;
    default:
      return <Utensils size={size} />;
  }
}

export function MealCard({
  meal,
  selection,
  dayOfWeek,
  dayLabel,
  isNext = false,
  isPast = false,
  addFixedVegetables,
  fixedVegetableGrams,
  onSelectOption,
  onToggleFreeMeal,
  onAddCustomOption,
  onRemoveCustomOption,
  isExpanded: isExpandedProp,
  onToggleExpand,
}: MealCardProps) {
  const [internalExpanded, setInternalExpanded] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const isOpen = isExpandedProp !== undefined ? isExpandedProp : internalExpanded;
  const toggleCard = () => {
    if (onToggleExpand) onToggleExpand();
    else setInternalExpanded((prev) => !prev);
  };

  const isFreeMeal = selection?.isFreeMeal || false;
  const isMainMeal = meal.mealType === "PRANZO" || meal.mealType === "CENA";
  const isHero = isNext;

  const activeOptionId = selection?.selectedOptionId || meal.options[0]?.id;
  const activeOption = meal.options.find((opt) => opt.id === activeOptionId) || meal.options[0];
  const endLabel = getMealEndLabel(meal.mealType);

  const bodyId = `meal-body-${dayOfWeek}-${meal.id}`;

  // Riga riassuntiva sotto il nome del pasto
  const summary = isFreeMeal
    ? "Pasto libero"
    : activeOption?.name ?? "Nessuna opzione";

  /* ---------- Stili per variante ---------- */
  const shell = isHero
    ? "bg-hero text-on-leaf rounded-[28px]"
    : isFreeMeal
    ? "bg-citrus-soft/60 border border-citrus/30 rounded-[20px]"
    : `bg-surface border border-line rounded-[20px] ${isPast && !isOpen ? "opacity-75" : ""}`;

  const muted = isHero ? "text-on-leaf/70" : "text-ink-2";

  return (
    <>
      <article
        className={`${shell} transition-[opacity,background-color,border-color] duration-300`}
        aria-label={`${meal.name}${isHero ? ", prossimo pasto" : ""}`}
      >
        {/* Intestazione: tocca per aprire o chiudere */}
        <div className={`flex items-center gap-2 ${isHero ? "px-5 md:px-7 pt-5 md:pt-6" : "px-3.5 md:px-4 py-3"}`}>
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={bodyId}
            onClick={toggleCard}
            className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer rounded-xl"
          >
            {!isHero && (
              <span
                className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                  isFreeMeal ? "bg-citrus text-on-citrus" : "bg-sunken text-leaf-ink"
                }`}
              >
                {isFreeMeal ? <PartyPopper size={18} /> : <MealIcon type={meal.mealType} />}
              </span>
            )}

            <span className="min-w-0 flex-1">
              {isHero ? (
                <span className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-citrus text-on-citrus text-[13px] font-semibold whitespace-nowrap">
                    <MealIcon type={meal.mealType} size={14} />
                    {meal.name}
                  </span>
                  {endLabel && <span className="text-[13px] text-on-leaf/70">entro le {endLabel}</span>}
                </span>
              ) : (
                <>
                  <span className="flex items-baseline gap-2">
                    <span className="font-semibold text-[16px] leading-tight text-ink">{meal.name}</span>
                    {isPast && <span className="text-[12px] text-ink-3">passato</span>}
                  </span>
                  <span
                    className={`block text-[13.5px] leading-snug wrap-anywhere ${
                      isFreeMeal ? "text-citrus-ink font-medium" : muted
                    }`}
                  >
                    {isOpen && !isFreeMeal
                      ? meal.options.length > 1
                        ? `${meal.options.length} alternative tra cui scegliere`
                        : "Opzione unica"
                      : summary}
                  </span>
                </>
              )}
            </span>

            <ChevronDown
              size={18}
              aria-hidden
              className={`shrink-0 transition-transform duration-300 ${isHero ? "text-on-leaf/70" : "text-ink-3"} ${
                isOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {/* Pasto libero */}
          <button
            type="button"
            onClick={onToggleFreeMeal}
            aria-pressed={isFreeMeal}
            title={isFreeMeal ? "Torna al pasto del piano" : "Segna come pasto libero (escluso dalla spesa)"}
            aria-label={isFreeMeal ? "Pasto libero attivo, torna al piano" : "Segna come pasto libero"}
            className={`shrink-0 h-9 rounded-full text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer active:scale-95 ${
              isHero || isFreeMeal ? "px-3" : "w-9 sm:w-auto sm:px-3"
            } ${
              isFreeMeal
                ? "bg-citrus text-on-citrus"
                : isHero
                ? "bg-white/10 text-on-leaf hover:bg-white/20"
                : "bg-sunken text-ink-2 hover:text-ink hover:bg-line"
            }`}
          >
            {isFreeMeal ? <Check size={14} strokeWidth={2.6} /> : <PartyPopper size={14} />}
            <span className={isHero || isFreeMeal ? "" : "hidden sm:inline"}>Libero</span>
          </button>
        </div>

        {/* Nome grande del piatto (solo prossimo pasto) */}
        {isHero && (
          <button
            type="button"
            onClick={toggleCard}
            tabIndex={-1}
            aria-hidden
            className="block w-full text-left px-5 md:px-7 pt-3 pb-1 cursor-pointer"
          >
            <span className="block font-display font-bold text-[30px] md:text-[42px] leading-[1.02] text-balance wrap-anywhere">
              {isFreeMeal ? "Pasto libero" : summary}
            </span>
          </button>
        )}

        {/* Corpo con altezza animata */}
        <div className="collapse-grid" data-open={isOpen}>
          <div id={bodyId} inert={!isOpen}>
            <div className={isHero ? "px-5 md:px-7 pt-3 pb-5 md:pb-7" : "px-3.5 md:px-4 pb-4"}>
              {isFreeMeal ? (
                <p className={`text-[14px] leading-relaxed ${isHero ? "text-on-leaf/80" : "text-ink-2"}`}>
                  Gli ingredienti di questo pasto non entrano nella lista della spesa.{" "}
                  <button
                    type="button"
                    onClick={onToggleFreeMeal}
                    className={`font-semibold underline underline-offset-4 cursor-pointer ${
                      isHero ? "text-on-leaf" : "text-ink"
                    }`}
                  >
                    Torna al piano
                  </button>
                </p>
              ) : (
                <>
                  {/* Alternative */}
                  {meal.options.length > 1 && (
                    <div
                      role="radiogroup"
                      aria-label={`Alternative per ${meal.name}`}
                      className="flex flex-wrap gap-1.5 pb-3"
                    >
                      {meal.options.map((opt) => {
                        const isSelected = opt.id === activeOption?.id;
                        const isCustom = Boolean(opt.isCustom);
                        const base =
                          "max-w-full min-h-9 rounded-[18px] text-[13.5px] text-left leading-snug flex items-center gap-1.5 transition-colors duration-200 cursor-pointer active:scale-[0.97]";
                        const tone = isHero
                          ? isSelected
                            ? "bg-on-leaf text-hero font-semibold"
                            : "bg-white/10 text-on-leaf hover:bg-white/20 font-medium"
                          : isSelected
                          ? "bg-leaf text-on-leaf font-semibold"
                          : "bg-sunken text-ink hover:bg-line font-medium";
                        return (
                          <span key={opt.id} className={`${base} ${tone} ${isCustom && onRemoveCustomOption ? "pr-1" : "pr-3.5"} pl-3.5`}>
                            <button
                              type="button"
                              role="radio"
                              aria-checked={isSelected}
                              onClick={() => onSelectOption(opt.id)}
                              title={opt.name}
                              className="flex items-center gap-1.5 min-w-0 min-h-9 py-1.5 text-left cursor-pointer"
                            >
                              {isSelected ? (
                                <Check size={14} strokeWidth={2.6} className="shrink-0" />
                              ) : isCustom ? (
                                <Sparkles size={13} className="shrink-0 opacity-70" />
                              ) : null}
                              <span className="min-w-0 wrap-anywhere">{opt.name}</span>
                            </button>
                            {isCustom && onRemoveCustomOption && (
                              <button
                                type="button"
                                onClick={() => {
                                  if (window.confirm(`Vuoi rimuovere "${opt.name}" dalle tue alternative?`)) {
                                    onRemoveCustomOption(opt.id);
                                  }
                                }}
                                aria-label={`Elimina alternativa ${opt.name}`}
                                className="shrink-0 self-center w-7 h-7 rounded-full flex items-center justify-center opacity-60 hover:opacity-100 hover:bg-black/10 cursor-pointer"
                              >
                                <X size={14} />
                              </button>
                            )}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {/* Nome dell'opzione scelta (nelle card normali; il prossimo pasto lo mostra in grande) */}
                  {activeOption && !isHero && (
                    <h4 className="text-[15px] font-semibold text-ink mb-1 flex items-center gap-2 flex-wrap">
                      <span className="min-w-0 wrap-anywhere">{activeOption.name}</span>
                      {activeOption.isCustom && (
                        <span className="text-[12px] font-medium text-citrus-ink">tua alternativa</span>
                      )}
                    </h4>
                  )}

                  {/* Ingredienti con grammature */}
                  {activeOption && (
                    <ul className={`grid grid-cols-1 md:grid-cols-2 md:gap-x-8 ${isHero ? "text-[15px]" : "text-[14.5px]"}`}>
                      {activeOption.ingredients.map((optIng) => (
                        <li
                          key={optIng.id}
                          className={`flex items-baseline gap-2 py-2 border-b ${
                            isHero ? "border-white/15" : "border-line"
                          }`}
                        >
                          <span className="min-w-0 flex-1 wrap-anywhere">{optIng.ingredient.name}</span>
                          <span
                            className={`shrink-0 font-semibold tabular-nums ${
                              isHero ? "text-citrus" : "text-citrus-ink"
                            }`}
                          >
                            {formatQuantity(optIng.amount, optIng.unit)}
                          </span>
                        </li>
                      ))}

                      {isMainMeal && addFixedVegetables && (
                        <li
                          className={`flex items-baseline gap-2 py-2 border-b ${
                            isHero ? "border-white/15" : "border-line"
                          }`}
                        >
                          <span className="min-w-0 flex-1 flex items-center gap-1.5">
                            <Leaf size={14} className={isHero ? "text-on-leaf/70" : "text-leaf-ink"} />
                            Verdure di stagione
                          </span>
                          <span className={`shrink-0 font-semibold tabular-nums ${isHero ? "text-citrus" : "text-citrus-ink"}`}>
                            +{fixedVegetableGrams} g
                          </span>
                        </li>
                      )}
                    </ul>
                  )}

                  {onAddCustomOption && (
                    <button
                      type="button"
                      onClick={() => setIsAddModalOpen(true)}
                      className={`mt-3 h-9 px-3 -ml-1 rounded-full text-[13.5px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                        isHero
                          ? "text-on-leaf/80 hover:text-on-leaf hover:bg-white/10"
                          : "text-leaf-ink hover:bg-leaf-soft"
                      }`}
                    >
                      <Plus size={15} />
                      Aggiungi un&apos;alternativa
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </article>

      {onAddCustomOption && isAddModalOpen && (
        <AddCustomOptionModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          mealName={meal.name}
          dayLabel={dayLabel ?? dayOfWeek}
          onAdd={onAddCustomOption}
        />
      )}
    </>
  );
}
