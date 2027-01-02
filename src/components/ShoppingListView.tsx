"use client";

import React, { useState, useMemo } from "react";
import { Copy, Check, RotateCcw, ShoppingBasket, ChevronDown, SlidersHorizontal, CalendarX2, PartyPopper } from "lucide-react";
import { Plan, MealSelection, DayOfWeek, ALL_DAYS } from "@/types/diet";
import { aggregateShoppingList, formatShoppingListAsText, getNextNDays } from "@/lib/shopping-list";
import { DAYS_INFO } from "@/components/DaySelector";
import { btn } from "@/components/ui/Sheet";

interface ShoppingListViewProps {
  plan: Plan;
  selections: Record<string, MealSelection>;
  purchasedItems: Record<string, boolean>;
  weeksCount: number;
  addFixedVegetables: boolean;
  fixedVegetableGrams: number;
  selectedDays?: DayOfWeek[];
  currentDay?: DayOfWeek;
  onTogglePurchased: (itemKey: string) => void;
  onResetPurchased: () => void;
  onSetWeeksCount: (weeks: number) => void;
  onToggleFixedVegetables: (enabled: boolean) => void;
  onToggleDay?: (day: DayOfWeek) => void;
  onSetSelectedDays?: (days: DayOfWeek[]) => void;
}

function getDepartmentIcon(dept: string) {
  switch (dept) {
    case "Ortofrutta":
      return "🥬";
    case "Banco Frigo":
      return "🧀";
    case "Macelleria":
      return "🥩";
    case "Pescheria":
      return "🐟";
    case "Dispensa e Cereali":
      return "🌾";
    case "Condimenti e Spezie":
      return "🫒";
    case "Surgelati":
      return "❄️";
    default:
      return "📦";
  }
}

const capitalizeFirst = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const sameDays = (a: DayOfWeek[], b: DayOfWeek[]) =>
  a.length === b.length && a.every((d) => b.includes(d));

/** Interruttore a pillola accessibile. */
function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: React.ReactNode;
}) {
  return (
    <label className="flex items-center justify-between gap-3 cursor-pointer min-h-11">
      <span className="text-[14.5px] text-ink">{label}</span>
      <span className="relative shrink-0">
        <input
          type="checkbox"
          role="switch"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <span className="block w-11 h-[26px] rounded-full bg-line-strong peer-checked:bg-leaf transition-colors duration-200 peer-focus-visible:outline-2 peer-focus-visible:outline-citrus peer-focus-visible:outline-offset-2" />
        <span className="absolute top-[3px] left-[3px] w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-300 ease-[var(--ease-spring)] peer-checked:translate-x-[18px]" />
      </span>
    </label>
  );
}

export function ShoppingListView({
  plan,
  selections,
  purchasedItems,
  weeksCount,
  addFixedVegetables,
  fixedVegetableGrams,
  selectedDays,
  currentDay = "LUNEDI",
  onTogglePurchased,
  onResetPurchased,
  onSetWeeksCount,
  onToggleFixedVegetables,
  onToggleDay,
  onSetSelectedDays,
}: ShoppingListViewProps) {
  const [copied, setCopied] = useState(false);
  const [collapsedDepts, setCollapsedDepts] = useState<Record<string, boolean>>({});
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [hidePurchased, setHidePurchased] = useState(false);

  const activeDays = useMemo(() => selectedDays ?? ALL_DAYS, [selectedDays]);

  const groups = useMemo(
    () =>
      aggregateShoppingList(plan, selections, {
        weeksCount,
        addFixedVegetables,
        fixedVegetableGrams,
        purchasedItems,
        selectedDays: activeDays,
      }),
    [plan, selections, weeksCount, addFixedVegetables, fixedVegetableGrams, purchasedItems, activeDays]
  );

  const { totalItems, purchasedCount } = useMemo(() => {
    let total = 0;
    let purchased = 0;
    for (const group of groups) {
      for (const item of group.items) {
        total++;
        if (item.isPurchased) purchased++;
      }
    }
    return { totalItems: total, purchasedCount: purchased };
  }, [groups]);

  const progress = totalItems > 0 ? purchasedCount / totalItems : 0;

  // I prodotti presi scendono in fondo al reparto, i reparti completati in fondo alla lista.
  const displayGroups = useMemo(() => {
    const sorted = groups.map((group) => {
      const todo = group.items.filter((i) => !i.isPurchased);
      const done = group.items.filter((i) => i.isPurchased);
      return {
        ...group,
        totalCount: group.items.length,
        purchasedCount: done.length,
        isComplete: todo.length === 0,
        items: hidePurchased ? todo : [...todo, ...done],
      };
    });
    const visible = hidePurchased ? sorted.filter((g) => !g.isComplete) : sorted;
    return [...visible.filter((g) => !g.isComplete), ...visible.filter((g) => g.isComplete)];
  }, [groups, hidePurchased]);

  const presets: { label: string; days: DayOfWeek[] }[] = [
    { label: "Tutta la settimana", days: ALL_DAYS },
    { label: "Prossimi 2 giorni", days: getNextNDays(currentDay, 2) },
    { label: "Prossimi 3 giorni", days: getNextNDays(currentDay, 3) },
    { label: "Prossimi 4 giorni", days: getNextNDays(currentDay, 4) },
    { label: "Lun-Ven", days: ["LUNEDI", "MARTEDI", "MERCOLEDI", "GIOVEDI", "VENERDI"] },
    { label: "Weekend", days: ["SABATO", "DOMENICA"] },
  ];

  const daysSummary =
    activeDays.length === 7
      ? "tutta la settimana"
      : activeDays.length === 0
      ? "nessun giorno"
      : activeDays.length === 1
      ? DAYS_INFO.find((d) => d.key === activeDays[0])?.label.toLowerCase()
      : `${activeDays.length} giorni`;
  const weeksSummary = weeksCount === 1 ? "1 settimana" : `${weeksCount} settimane`;

  const handleResetPurchased = () => {
    if (window.confirm(`Vuoi togliere la spunta a tutti i ${purchasedCount} prodotti già presi?`)) {
      onResetPurchased();
    }
  };

  const handleCopyList = async () => {
    const text = formatShoppingListAsText(groups, weeksCount, activeDays);
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error("Impossibile copiare la lista negli appunti:", err);
    }
  };

  /* ---------- Impostazioni (giorni, settimane, verdure) ---------- */
  const settings = (
    <div className="space-y-5">
      <section>
        <h3 className="text-[13px] font-semibold text-ink-2 mb-2">Per quali giorni</h3>
        <div className="flex flex-wrap gap-1.5 mb-3">
          {presets.map((p) => {
            const isActive = sameDays(p.days, activeDays);
            return (
              <button
                key={p.label}
                type="button"
                onClick={() => onSetSelectedDays?.(p.days)}
                aria-pressed={isActive}
                className={`h-8 px-3 rounded-full text-[13px] font-medium transition-colors cursor-pointer ${
                  isActive ? "bg-leaf text-on-leaf" : "bg-sunken text-ink hover:bg-line"
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {DAYS_INFO.map((d) => {
            const isSelected = activeDays.includes(d.key);
            const isToday = currentDay === d.key;
            return (
              <button
                key={d.key}
                type="button"
                onClick={() => onToggleDay?.(d.key)}
                aria-pressed={isSelected}
                aria-label={`${d.label}${isToday ? " (oggi)" : ""}`}
                className={`relative h-11 rounded-xl text-[13px] font-semibold transition-colors duration-200 cursor-pointer active:scale-95 ${
                  isSelected
                    ? "bg-leaf-soft text-leaf-ink ring-1 ring-inset ring-leaf/30"
                    : "text-ink-3 hover:bg-sunken"
                }`}
              >
                {d.short}
                {isToday && (
                  <span aria-hidden className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-citrus" />
                )}
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <h3 className="text-[13px] font-semibold text-ink-2 mb-2">Quante settimane</h3>
        <div className="grid grid-cols-4 p-1 rounded-2xl bg-sunken">
          {[1, 2, 3, 4].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => onSetWeeksCount(n)}
              aria-pressed={weeksCount === n}
              className={`h-9 rounded-xl text-[14px] font-semibold tabular-nums transition-all duration-200 cursor-pointer ${
                weeksCount === n ? "bg-surface text-ink shadow-sm" : "text-ink-2 hover:text-ink"
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </section>

      <Switch
        checked={addFixedVegetables}
        onChange={onToggleFixedVegetables}
        label={<>Verdure a pranzo e cena <span className="text-ink-3 tabular-nums whitespace-nowrap">+{fixedVegetableGrams} g</span></>}
      />
    </div>
  );

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-8 lg:items-start">
      {/* Colonna impostazioni: fissa a destra su computer */}
      <aside className="hidden lg:block lg:order-2 lg:sticky lg:top-8 rounded-[24px] bg-surface border border-line p-5">
        {settings}
      </aside>

      <div className="space-y-4 lg:order-1 min-w-0">
        {/* Avanzamento e azioni */}
        <div className="rounded-[24px] bg-surface border border-line p-4 md:p-5">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="font-display font-bold text-[34px] leading-none tabular-nums">
                {purchasedCount}
                <span className="text-ink-3 text-[22px]"> / {totalItems}</span>
              </p>
              <p className="text-[13.5px] text-ink-2 mt-1">
                prodotti presi, spesa per {daysSummary}
                {weeksCount > 1 ? ` (${weeksSummary})` : ""}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {purchasedCount > 0 && (
                <button
                  type="button"
                  onClick={handleResetPurchased}
                  title="Togli la spunta a tutti i prodotti"
                  aria-label="Togli la spunta a tutti i prodotti"
                  className="w-11 h-11 rounded-full flex items-center justify-center text-ink-2 bg-sunken hover:text-ink hover:bg-line transition-colors cursor-pointer"
                >
                  <RotateCcw size={17} />
                </button>
              )}
              <button
                type="button"
                onClick={handleCopyList}
                disabled={activeDays.length === 0 || purchasedCount === totalItems}
                className={`${btn.primary} ${copied ? "!bg-leaf-ink !text-surface" : ""}`}
              >
                {copied ? <Check size={17} strokeWidth={2.6} className="pop" /> : <Copy size={17} />}
                <span>{copied ? "Copiata" : "Copia lista"}</span>
              </button>
            </div>
          </div>

          <div
            className="mt-4 h-2 rounded-full bg-sunken overflow-hidden"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={totalItems}
            aria-valuenow={purchasedCount}
            aria-label="Avanzamento della spesa"
          >
            <div
              className="h-full rounded-full bg-leaf-ink transition-[width] duration-500 ease-[var(--ease-out-soft)]"
              style={{ width: `${progress * 100}%` }}
            />
          </div>

          <div className="mt-2">
            <Switch checked={hidePurchased} onChange={setHidePurchased} label="Nascondi i prodotti già presi" />
          </div>

          {/* Impostazioni ripiegabili su telefono e tablet */}
          <div className="lg:hidden border-t border-line mt-2 pt-1">
            <button
              type="button"
              onClick={() => setSettingsOpen((v) => !v)}
              aria-expanded={settingsOpen}
              className="w-full min-h-14 flex items-center gap-3 text-left cursor-pointer"
            >
              <SlidersHorizontal size={17} className="text-leaf-ink shrink-0" />
              <span className="flex-1 text-[14.5px]">
                <span className="block font-semibold leading-tight">Giorni e quantità</span>
                <span className="block text-[13.5px] text-ink-2 leading-tight mt-0.5">
                  {capitalizeFirst(daysSummary ?? "")}, {weeksSummary}
                </span>
              </span>
              <ChevronDown
                size={18}
                className={`text-ink-3 transition-transform duration-300 ${settingsOpen ? "rotate-180" : ""}`}
              />
            </button>
            <div className="collapse-grid" data-open={settingsOpen}>
              <div inert={!settingsOpen}>
                <div className="pt-3 pb-2">{settings}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Lista per reparto */}
        {activeDays.length === 0 ? (
          <EmptyBox
            icon={<CalendarX2 size={26} />}
            title="Nessun giorno selezionato"
            text="Scegli almeno un giorno per calcolare cosa comprare."
            action={
              <button type="button" onClick={() => onSetSelectedDays?.(ALL_DAYS)} className={btn.primary}>
                Usa tutta la settimana
              </button>
            }
          />
        ) : groups.length === 0 ? (
          <EmptyBox
            icon={<ShoppingBasket size={26} />}
            title="Niente da comprare"
            text="Con i giorni e i pasti scelti la lista è vuota: forse sono tutti pasti liberi."
          />
        ) : displayGroups.length === 0 ? (
          <EmptyBox
            icon={<PartyPopper size={26} />}
            title="Spesa completata"
            text="Hai preso tutto quello che serve."
            action={
              <button type="button" onClick={() => setHidePurchased(false)} className={btn.secondary}>
                Mostra i prodotti presi
              </button>
            }
          />
        ) : (
          <div className="space-y-5">
            {displayGroups.map((group) => {
              const isCollapsed = collapsedDepts[group.department] ?? group.isComplete;
              return (
                <section key={group.department}>
                  <button
                    type="button"
                    onClick={() =>
                      setCollapsedDepts((prev) => ({ ...prev, [group.department]: !isCollapsed }))
                    }
                    aria-expanded={!isCollapsed}
                    className="sticky z-10 top-[calc(3.5rem+env(safe-area-inset-top))] md:top-0 w-full flex items-center gap-2.5 py-2.5 px-1 bg-paper/90 backdrop-blur-md cursor-pointer text-left"
                  >
                    <span className="text-[20px] leading-none" aria-hidden>
                      {getDepartmentIcon(group.department)}
                    </span>
                    <span className="font-display font-bold text-[19px] leading-none">{group.department}</span>
                    {group.isComplete ? (
                      <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-leaf-ink">
                        <Check size={14} strokeWidth={2.6} /> fatto
                      </span>
                    ) : (
                      <span className="text-[13px] text-ink-3 tabular-nums">
                        {group.purchasedCount}/{group.totalCount}
                      </span>
                    )}
                    <ChevronDown
                      size={18}
                      className={`ml-auto text-ink-3 transition-transform duration-300 ${isCollapsed ? "" : "rotate-180"}`}
                    />
                  </button>

                  <div className="collapse-grid" data-open={!isCollapsed}>
                    <div inert={isCollapsed}>
                      <ul className="mt-1 rounded-[20px] bg-surface border border-line divide-y divide-line overflow-hidden">
                        {group.items.map((item) => (
                          <li key={item.itemKey}>
                            <label
                              className={`flex items-center gap-3.5 min-h-[56px] px-4 py-2.5 cursor-pointer transition-colors duration-200 active:bg-sunken md:hover:bg-sunken/60 ${
                                item.isPurchased ? "bg-sunken/40" : ""
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={Boolean(item.isPurchased)}
                                onChange={() => onTogglePurchased(item.itemKey)}
                                className="peer sr-only"
                              />
                              <span
                                aria-hidden
                                className={`w-6 h-6 rounded-full shrink-0 flex items-center justify-center transition-colors duration-200 peer-focus-visible:outline-2 peer-focus-visible:outline-citrus peer-focus-visible:outline-offset-2 ${
                                  item.isPurchased ? "bg-leaf text-on-leaf" : "border-2 border-line-strong"
                                }`}
                              >
                                {item.isPurchased && (
                                  <svg viewBox="0 0 16 16" width="14" height="14" className="check-draw">
                                    <path
                                      d="M3.5 8.5l3 3 6-7"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2.4"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />
                                  </svg>
                                )}
                              </span>
                              <span
                                className={`flex-1 min-w-0 wrap-anywhere text-[15.5px] leading-snug transition-colors duration-200 ${
                                  item.isPurchased ? "text-ink-3 line-through decoration-ink-3/60" : "text-ink"
                                }`}
                              >
                                {item.name}
                              </span>
                              <span
                                className={`shrink-0 text-[15px] font-semibold tabular-nums transition-colors duration-200 ${
                                  item.isPurchased ? "text-ink-3" : "text-citrus-ink"
                                }`}
                              >
                                {item.displayAmount}
                              </span>
                            </label>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function EmptyBox({
  icon,
  title,
  text,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-[24px] border border-dashed border-line-strong px-6 py-10 text-center">
      <span className="mx-auto w-14 h-14 rounded-full bg-leaf-soft text-leaf-ink flex items-center justify-center">
        {icon}
      </span>
      <h3 className="font-display font-bold text-[21px] mt-4">{title}</h3>
      <p className="text-[14.5px] text-ink-2 mt-1 max-w-sm mx-auto">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
