"use client";

import React, { useState, useMemo, useEffect } from "react";
import { ChevronsDownUp, ChevronsUpDown } from "lucide-react";
import { Header } from "@/components/Header";
import { AppSidebar } from "@/components/AppSidebar";
import { DaySelector, getCurrentDayOfWeek, getDateOfWeekDay, DAYS_INFO } from "@/components/DaySelector";
import { MealCard } from "@/components/MealCard";
import { ShoppingListView } from "@/components/ShoppingListView";
import { RulesView } from "@/components/RulesView";
import { MobileBottomNav, NavTab } from "@/components/MobileBottomNav";
import { ImportJsonModal } from "@/components/ImportJsonModal";
import { PrivacyModal } from "@/components/PrivacyModal";
import { AccountModal } from "@/components/AccountModal";
import { InstallAppModal } from "@/components/InstallAppModal";
import { PlanSheet } from "@/components/PlanSheet";
import { EmptyPlanState } from "@/components/EmptyPlanState";
import { validateDietRules } from "@/lib/rules-validator";
import { useDietStore } from "@/lib/client-store";
import { downloadUserData, type AuthUser } from "@/lib/client-auth";
import { aggregateShoppingList } from "@/lib/shopping-list";
import { getNextMealId } from "@/lib/meal-timing";
import { DayOfWeek, Meal } from "@/types/diet";

type AppTab = NavTab;

interface DietAppProps {
  currentUser: AuthUser;
  isDark: boolean;
  onToggleTheme: () => void;
  onLogout: () => void;
  /** Restituisce un messaggio di errore, oppure null se l'eliminazione è riuscita. */
  onDeleteAccount: () => Promise<string | null>;
  onWithdrawConsent: () => Promise<string | null>;
  onUserUpdated: (user: AuthUser) => void;
  /** Chiamata quando il server risponde che la sessione non è più valida. */
  onSessionExpired: () => void;
  isStandalone: boolean;
  hasNativePrompt: boolean;
  onNativeInstall: () => Promise<boolean>;
}

const longDate = new Intl.DateTimeFormat("it-IT", { weekday: "long", day: "numeric", month: "long" });
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Applicazione principale per l'utente autenticato.
 * Va montata con `key={currentUser.id}` così lo store si reinizializza a ogni cambio utente.
 */
export function DietApp({
  currentUser,
  isDark,
  onToggleTheme: toggleTheme,
  onLogout: handleLogout,
  onDeleteAccount: handleDeleteAccount,
  onWithdrawConsent,
  onUserUpdated,
  onSessionExpired,
  isStandalone,
  hasNativePrompt,
  onNativeInstall: triggerInstall,
}: DietAppProps) {
  const {
    plan,
    selections,
    purchasedItems,
    weeksCount,
    addFixedVegetables,
    fixedVegetableGrams,
    selectedShoppingDays,
    isOnline,
    syncStatus,
    setOption,
    toggleFreeMeal,
    togglePurchased,
    setWeeksCount,
    setAddFixedVegetables,
    setSelectedShoppingDays,
    toggleShoppingDay,
    resetPurchased,
    updateCustomPlan,
    removePlan,
    loadSamplePlan,
    addCustomOption,
    removeCustomOption,
  } = useDietStore(currentUser.id, onSessionExpired);

  const [activeTab, setActiveTabState] = useState<AppTab>("OGGI");
  // Cambiando scheda si riparte dall'inizio della pagina.
  const setActiveTab = (tab: AppTab) => {
    setActiveTabState(tab);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  // Ora corrente, aggiornata ogni minuto, per evidenziare il prossimo pasto di oggi.
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);
  const [todayKey] = useState<DayOfWeek>(getCurrentDayOfWeek);
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(todayKey);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isImportJsonOpen, setIsImportJsonOpen] = useState(false);
  const [isInstallOpen, setIsInstallOpen] = useState(false);
  const [isPlanOpen, setIsPlanOpen] = useState(false);

  const [todayMealFilter, setTodayMealFilter] = useState<string>("ALL");
  const [weekMealFilter, setWeekMealFilter] = useState<string>("ALL");
  const [expandedMeals, setExpandedMeals] = useState<Record<string, boolean>>({});

  const isMealExpanded = (mealKey: string, defaultExpanded: boolean = true) =>
    expandedMeals[mealKey] !== undefined ? expandedMeals[mealKey] : defaultExpanded;

  const toggleMealExpanded = (mealKey: string, currentVal: boolean = true) => {
    setExpandedMeals((prev) => ({ ...prev, [mealKey]: !isMealExpanded(mealKey, currentVal) }));
  };

  const setAllMealsExpanded = (mealKeys: string[], expanded: boolean) => {
    const nextState: Record<string, boolean> = {};
    mealKeys.forEach((key) => {
      nextState[key] = expanded;
    });
    setExpandedMeals((prev) => ({ ...prev, ...nextState }));
  };

  // Prodotti ancora da comprare, per il contatore nella navigazione
  const unpurchasedCount = useMemo(() => {
    if (!plan) return 0;
    try {
      const groups = aggregateShoppingList(plan, selections, {
        weeksCount,
        addFixedVegetables,
        fixedVegetableGrams,
        purchasedItems,
        selectedDays: selectedShoppingDays,
      });
      return groups.reduce((acc, group) => acc + group.items.filter((item) => !item.isPurchased).length, 0);
    } catch {
      return 0;
    }
  }, [plan, selections, weeksCount, addFixedVegetables, fixedVegetableGrams, selectedShoppingDays, purchasedItems]);

  const ruleResults = useMemo(() => (plan ? validateDietRules(plan, selections) : []), [plan, selections]);
  const rulesWarnings = ruleResults.filter((r) => !r.passed).length;

  const todayDayPlan = plan?.days.find((d) => d.dayOfWeek === todayKey) || plan?.days[0];
  const activeDayPlan = plan?.days.find((d) => d.dayOfWeek === selectedDay) || plan?.days[0];

  // Prossimo pasto di oggi: i pasti già passati partono ridotti.
  const todayMealsList = todayDayPlan?.meals ?? [];
  const nextMealId = getNextMealId(todayMealsList, now);
  const nextMealIndex = todayMealsList.findIndex((m) => m.id === nextMealId);
  const isTodayMealPast = (mealId: string) =>
    nextMealId === null
      ? true
      : nextMealIndex > 0 && todayMealsList.findIndex((m) => m.id === mealId) < nextMealIndex;
  const nextMeal = todayMealsList.find((m) => m.id === nextMealId);

  const todayLabel = DAYS_INFO.find((d) => d.key === todayKey)?.label || "Oggi";
  const selectedDayLabel = DAYS_INFO.find((d) => d.key === selectedDay)?.label || "Lunedì";

  const renderMeal = (meal: Meal, day: DayOfWeek, dayLabel: string, opts: { isNext: boolean; isPast: boolean }) => {
    const mealKey = `${day}_${meal.id}`;
    const defaultOpen = !opts.isPast;
    return (
      <MealCard
        key={meal.id}
        meal={meal}
        dayOfWeek={day}
        dayLabel={dayLabel}
        isNext={opts.isNext}
        isPast={opts.isPast}
        selection={selections[`${day}_${meal.mealType}`]}
        addFixedVegetables={addFixedVegetables}
        fixedVegetableGrams={fixedVegetableGrams}
        onSelectOption={(optId) => setOption(day, meal.mealType, optId)}
        onToggleFreeMeal={() => toggleFreeMeal(day, meal.mealType)}
        onAddCustomOption={(data) => addCustomOption(day, meal.mealType, data)}
        onRemoveCustomOption={(optId) => removeCustomOption(day, meal.mealType, optId)}
        isExpanded={isMealExpanded(mealKey, defaultOpen)}
        onToggleExpand={() => toggleMealExpanded(mealKey, defaultOpen)}
      />
    );
  };

  /* ---------- Intestazione di ogni sezione ---------- */
  const pageHeader = (() => {
    switch (activeTab) {
      case "OGGI":
        return {
          title: capitalize(longDate.format(now)),
          subtitle: nextMeal
            ? `Prossimo pasto: ${nextMeal.name.toLowerCase()}.`
            : "Per oggi hai finito. Domani si riparte dalla colazione.",
        };
      case "SETTIMANA":
        return {
          title: "La settimana",
          subtitle: "Scegli le alternative di ogni giorno: la spesa si aggiorna da sola.",
        };
      case "SPESA":
        return {
          title: "Lista della spesa",
          subtitle: "Calcolata sui pasti scelti, divisa per reparto.",
        };
      case "REGOLE":
        return {
          title: "Regole del piano",
          subtitle: "Le frequenze settimanali indicate dal nutrizionista.",
        };
    }
  })();

  /** Filtri rapidi per pasto e pulsante apri/chiudi tutti. */
  const mealToolbar = ({
    meals,
    day,
    filter,
    setFilter,
    defaultOpen,
  }: {
    meals: Meal[];
    day: DayOfWeek;
    filter: string;
    setFilter: (f: string) => void;
    defaultOpen: (m: Meal) => boolean;
  }) => {
    const keys = meals.map((m) => `${day}_${m.id}`);
    const allOpen = meals.length > 0 && meals.every((m) => isMealExpanded(`${day}_${m.id}`, defaultOpen(m)));
    const chip = (active: boolean) =>
      `shrink-0 h-9 px-3.5 rounded-full text-[13.5px] transition-colors duration-200 cursor-pointer active:scale-[0.97] ${
        active ? "bg-ink text-paper font-semibold" : "bg-surface border border-line text-ink-2 hover:text-ink font-medium"
      }`;

    return (
      <div className="flex items-center gap-2">
        {meals.length > 1 ? (
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar flex-1 min-w-0 -ml-4 pl-4 md:ml-0 md:pl-0">
            <button type="button" onClick={() => setFilter("ALL")} className={chip(filter === "ALL")}>
              Tutti
            </button>
            {meals.map((meal) => {
              const isSelected = filter === meal.mealType || filter === meal.id;
              return (
                <button
                  key={meal.id}
                  type="button"
                  onClick={() => {
                    setFilter(isSelected ? "ALL" : meal.mealType);
                    setExpandedMeals((prev) => ({ ...prev, [`${day}_${meal.id}`]: true }));
                  }}
                  className={chip(isSelected)}
                >
                  {meal.name}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex-1" />
        )}
        <button
          type="button"
          onClick={() => setAllMealsExpanded(keys, !allOpen)}
          title={allOpen ? "Riduci tutti i pasti" : "Apri tutti i pasti"}
          aria-label={allOpen ? "Riduci tutti i pasti" : "Apri tutti i pasti"}
          className="shrink-0 w-9 h-9 rounded-full bg-surface border border-line flex items-center justify-center text-ink-2 hover:text-ink transition-colors cursor-pointer"
        >
          {allOpen ? <ChevronsDownUp size={17} /> : <ChevronsUpDown size={17} />}
        </button>
      </div>
    );
  };

  const filterMeals = (meals: Meal[], filter: string) =>
    filter === "ALL" ? meals : meals.filter((m) => m.mealType === filter || m.id === filter);

  const isWide = activeTab === "SPESA";

  return (
    <div className="min-h-dvh flex flex-col">
      <AppSidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        hasPlan={!!plan}
        planTitle={plan?.title}
        unpurchasedCount={unpurchasedCount}
        rulesWarnings={rulesWarnings}
        isOnline={isOnline}
        syncStatus={syncStatus}
        currentUserName={currentUser.name}
        isDark={isDark}
        isStandalone={isStandalone}
        onToggleTheme={toggleTheme}
        onOpenPlan={() => setIsPlanOpen(true)}
        onOpenImport={() => setIsImportJsonOpen(true)}
        onOpenAccount={() => setIsAccountOpen(true)}
        onOpenPrivacy={() => setIsPrivacyOpen(true)}
        onOpenInstall={() => setIsInstallOpen(true)}
        onLogout={handleLogout}
      />

      <Header
        isOnline={isOnline}
        syncStatus={syncStatus}
        planTitle={plan?.title}
        onOpenPlan={() => setIsPlanOpen(true)}
        onOpenAccount={() => setIsAccountOpen(true)}
        onOpenInstall={() => setIsInstallOpen(true)}
        isStandalone={isStandalone}
        currentUserName={currentUser.name}
        isDark={isDark}
        onToggleTheme={toggleTheme}
      />

      <main className="flex-1 md:pl-[248px] lg:pl-[264px]">
        <div
          className={`mx-auto w-full px-4 md:px-8 lg:px-12 pt-5 md:pt-10 pb-32 md:pb-16 ${
            isWide ? "max-w-5xl" : "max-w-3xl"
          }`}
        >
          {!plan ? (
            <EmptyPlanState
              userName={currentUser.name}
              onOpenImport={() => setIsImportJsonOpen(true)}
              onLoadSample={loadSamplePlan}
            />
          ) : (
            <div key={activeTab} className="view-enter space-y-5 md:space-y-6">
              <header>
                <h1 className="font-display font-bold text-[32px] md:text-[44px] leading-[1.05] text-ink text-balance">
                  {pageHeader.title}
                </h1>
                <p className="text-[15px] md:text-[16px] text-ink-2 mt-1.5">{pageHeader.subtitle}</p>
              </header>

              {/* OGGI */}
              {activeTab === "OGGI" && (
                <>
                  {mealToolbar({
                    meals: todayMealsList,
                    day: todayKey,
                    filter: todayMealFilter,
                    setFilter: setTodayMealFilter,
                    defaultOpen: (m) => !isTodayMealPast(m.id),
                    })}
                  {(() => {
                    // Il prossimo pasto va in cima; quelli già passati scendono in fondo.
                    const visible = filterMeals(todayMealsList, todayMealFilter);
                    const upcoming = visible.filter((m) => !isTodayMealPast(m.id));
                    const past = visible.filter((m) => isTodayMealPast(m.id));
                    const render = (meal: Meal) =>
                      renderMeal(meal, todayKey, todayLabel, {
                        isNext: meal.id === nextMealId,
                        isPast: isTodayMealPast(meal.id),
                      });
                    return (
                      <>
                        {upcoming.length > 0 && <div className="space-y-3">{upcoming.map(render)}</div>}
                        {past.length > 0 && (
                          <section className="space-y-3">
                            <h2 className="text-[14px] font-semibold text-ink-2 pt-2">Già passati oggi</h2>
                            {past.map(render)}
                          </section>
                        )}
                      </>
                    );
                  })()}
                </>
              )}

              {/* SETTIMANA */}
              {activeTab === "SETTIMANA" && (
                <>
                  <DaySelector selectedDay={selectedDay} onSelectDay={setSelectedDay} currentDay={todayKey} />
                  <div className="flex items-baseline justify-between gap-3 pt-1">
                    <h2 className="font-display font-bold text-[22px] md:text-[26px]">
                      {capitalize(longDate.format(getDateOfWeekDay(selectedDay, now)))}
                    </h2>
                    {selectedDay !== todayKey && (
                      <button
                        type="button"
                        onClick={() => setSelectedDay(todayKey)}
                        className="text-[14px] font-semibold text-leaf-ink hover:underline underline-offset-4 cursor-pointer"
                      >
                        Torna a oggi
                      </button>
                    )}
                  </div>
                  {mealToolbar({
                    meals: activeDayPlan?.meals ?? [],
                    day: selectedDay,
                    filter: weekMealFilter,
                    setFilter: setWeekMealFilter,
                    defaultOpen: () => true,
                    })}
                  <div key={selectedDay} className="view-enter space-y-3">
                    {filterMeals(activeDayPlan?.meals ?? [], weekMealFilter).map((meal) =>
                      renderMeal(meal, selectedDay, selectedDayLabel, {
                        isNext: selectedDay === todayKey && meal.id === nextMealId,
                        isPast: false,
                      })
                    )}
                  </div>
                </>
              )}

              {/* SPESA */}
              {activeTab === "SPESA" && (
                <ShoppingListView
                  plan={plan}
                  selections={selections}
                  purchasedItems={purchasedItems}
                  weeksCount={weeksCount}
                  addFixedVegetables={addFixedVegetables}
                  fixedVegetableGrams={fixedVegetableGrams}
                  selectedDays={selectedShoppingDays}
                  currentDay={todayKey}
                  onTogglePurchased={togglePurchased}
                  onResetPurchased={resetPurchased}
                  onSetWeeksCount={setWeeksCount}
                  onToggleFixedVegetables={setAddFixedVegetables}
                  onToggleDay={toggleShoppingDay}
                  onSetSelectedDays={setSelectedShoppingDays}
                />
              )}

              {/* REGOLE */}
              {activeTab === "REGOLE" && <RulesView plan={plan} selections={selections} results={ruleResults} />}
            </div>
          )}
        </div>
      </main>

      {/* Modali */}
      <ImportJsonModal
        isOpen={isImportJsonOpen}
        onClose={() => setIsImportJsonOpen(false)}
        onPlanImported={(newPlan) => {
          updateCustomPlan(newPlan);
          setActiveTab("OGGI");
        }}
      />

      {plan && (
        <PlanSheet
          isOpen={isPlanOpen}
          onClose={() => setIsPlanOpen(false)}
          plan={plan}
          onOpenImport={() => setIsImportJsonOpen(true)}
          onOpenRules={() => setActiveTab("REGOLE")}
          onRemovePlan={removePlan}
        />
      )}

      <PrivacyModal
        isOpen={isPrivacyOpen}
        onClose={() => setIsPrivacyOpen(false)}
        onExportData={() => downloadUserData(currentUser.id)}
        onWithdrawConsent={onWithdrawConsent}
        onDeleteAllData={handleDeleteAccount}
      />

      <AccountModal
        isOpen={isAccountOpen}
        onClose={() => setIsAccountOpen(false)}
        currentUser={currentUser}
        onUserUpdated={onUserUpdated}
        onLogout={handleLogout}
        onDeleteAccount={handleDeleteAccount}
        onResetPlan={removePlan}
        hasActivePlan={!!plan}
        onOpenInstall={isStandalone ? undefined : () => setIsInstallOpen(true)}
        onOpenPrivacy={() => setIsPrivacyOpen(true)}
      />

      <InstallAppModal
        isOpen={isInstallOpen}
        onClose={() => setIsInstallOpen(false)}
        hasNativePrompt={hasNativePrompt}
        isStandalone={isStandalone}
        onNativeInstall={triggerInstall}
      />

      {plan && (
        <MobileBottomNav
          activeTab={activeTab}
          onTabChange={setActiveTab}
          unpurchasedCount={unpurchasedCount}
          rulesWarnings={rulesWarnings}
        />
      )}
    </div>
  );
}
