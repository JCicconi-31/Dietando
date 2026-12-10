import React from "react";

/*
 * Marchio "piatto a spicchi": un piatto visto dall'alto, diviso come una fetta d'arancia
 * nei pasti della giornata. Lo spicchio arancione e il prossimo pasto (l'arancia segna
 * cio che accade adesso), la foglia richiama il verde delle azioni.
 * Le icone PWA e la favicon si rigenerano con scripts/generate-icons.mjs.
 */
const WEDGES = [
  "M20 21.6L20 12A9.6 9.6 0 0 1 29.13 18.63Z",
  "M20 21.6L29.13 18.63A9.6 9.6 0 0 1 25.64 29.37Z",
  "M20 21.6L25.64 29.37A9.6 9.6 0 0 1 14.36 29.37Z",
  "M20 21.6L14.36 29.37A9.6 9.6 0 0 1 10.87 18.63Z",
  "M20 21.6L10.87 18.63A9.6 9.6 0 0 1 20 12Z",
];
const PLATE = "#f2f4ee";
const SEGMENT = "#9fcbb0";

export function LogoMark({
  size = 32,
  className = "",
  tile = "var(--leaf)",
}: {
  size?: number;
  className?: string;
  /** Colore della piastrella di fondo, da cambiare sugli sfondi verdi. */
  tile?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      aria-hidden
      className={`shrink-0 ${className}`}
    >
      <rect width="40" height="40" rx="11" fill={tile} />
      <path
        d="M25.2 12.2C25.4 6.6 29.4 3.4 35 3.9C35.2 9.4 31.2 12.8 25.2 12.2Z"
        fill="#8fd1ae"
      />
      <circle cx="20" cy="21.6" r="12.8" fill={PLATE} />
      {WEDGES.map((d, i) => {
        const fill = i === 0 ? "var(--citrus)" : SEGMENT;
        return (
          <path key={d} d={d} fill={fill} stroke={fill} strokeWidth="1" strokeLinejoin="round" />
        );
      })}
      <path
        d="M20 21.6L20 11M20 21.6L30.08 18.32M20 21.6L26.23 30.17M20 21.6L13.77 30.17M20 21.6L9.92 18.32"
        stroke={PLATE}
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <circle cx="20" cy="21.6" r="2.1" fill={PLATE} />
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-display font-bold text-[17px] leading-none text-ink ${className}`}>
      Organizzatore Dieta
    </span>
  );
}
