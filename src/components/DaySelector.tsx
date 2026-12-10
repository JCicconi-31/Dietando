"use client";

import React from "react";
import { DayOfWeek } from "@/types/diet";

export const DAYS_INFO: { key: DayOfWeek; short: string; label: string }[] = [
  { key: "LUNEDI", short: "Lun", label: "Lunedì" },
  { key: "MARTEDI", short: "Mar", label: "Martedì" },
  { key: "MERCOLEDI", short: "Mer", label: "Mercoledì" },
  { key: "GIOVEDI", short: "Gio", label: "Giovedì" },
  { key: "VENERDI", short: "Ven", label: "Venerdì" },
  { key: "SABATO", short: "Sab", label: "Sabato" },
  { key: "DOMENICA", short: "Dom", label: "Domenica" },
];

/**
 * Calcola il giorno corrente corrispondente all'enum DayOfWeek
 */
export function getCurrentDayOfWeek(): DayOfWeek {
  const dayIndex = new Date().getDay(); // 0 è Domenica, 1 è Lunedì, ecc.
  switch (dayIndex) {
    case 1:
      return "LUNEDI";
    case 2:
      return "MARTEDI";
    case 3:
      return "MERCOLEDI";
    case 4:
      return "GIOVEDI";
    case 5:
      return "VENERDI";
    case 6:
      return "SABATO";
    case 0:
    default:
      return "DOMENICA";
  }
}

/** Data di calendario del giorno indicato nella settimana corrente (lunedì-domenica). */
export function getDateOfWeekDay(day: DayOfWeek, today: Date = new Date()): Date {
  const todayIdx = (today.getDay() + 6) % 7; // lunedì = 0
  const targetIdx = DAYS_INFO.findIndex((d) => d.key === day);
  const date = new Date(today);
  date.setDate(today.getDate() + (targetIdx - todayIdx));
  return date;
}

interface DaySelectorProps {
  selectedDay: DayOfWeek;
  onSelectDay: (day: DayOfWeek) => void;
  currentDay?: DayOfWeek;
}

export function DaySelector({ selectedDay, onSelectDay, currentDay = "LUNEDI" }: DaySelectorProps) {
  const selectedIndex = DAYS_INFO.findIndex((d) => d.key === selectedDay);

  return (
    <div
      role="tablist"
      aria-label="Giorno della settimana"
      className="relative grid grid-cols-7 p-1 rounded-[20px] bg-surface border border-line"
    >
      {/* Evidenziatore che scorre sul giorno scelto */}
      <span
        aria-hidden
        className="absolute top-1 bottom-1 left-1 rounded-2xl bg-leaf transition-transform duration-[420ms] ease-[var(--ease-out-soft)]"
        style={{
          width: "calc((100% - 0.5rem) / 7)",
          transform: `translateX(${selectedIndex * 100}%)`,
        }}
      />
      {DAYS_INFO.map((d) => {
        const isSelected = selectedDay === d.key;
        const isToday = currentDay === d.key;
        const date = getDateOfWeekDay(d.key).getDate();

        return (
          <button
            key={d.key}
            type="button"
            role="tab"
            aria-selected={isSelected}
            aria-label={`${d.label}${isToday ? ", oggi" : ""}`}
            onClick={() => onSelectDay(d.key)}
            className={`relative z-10 h-[60px] flex flex-col items-center justify-center rounded-2xl transition-colors duration-300 cursor-pointer active:scale-95 ${
              isSelected ? "text-on-leaf" : "text-ink-2 hover:text-ink"
            }`}
          >
            <span className="text-[12px] font-medium leading-none">{d.short}</span>
            <span className="font-display text-[20px] font-bold leading-none mt-1 tabular-nums">{date}</span>
            <span
              aria-hidden
              className={`absolute bottom-1.5 w-1 h-1 rounded-full ${isToday ? "bg-citrus" : "bg-transparent"}`}
            />
          </button>
        );
      })}
    </div>
  );
}
