import React from "react";

/** Marchio: un'arancia con la sua foglia. */
export function LogoMark({
  size = 32,
  className = "",
  leaf = "var(--leaf)",
}: {
  size?: number;
  className?: string;
  /** Colore della foglia, da schiarire sugli sfondi verdi. */
  leaf?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      aria-hidden
      className={`shrink-0 ${className}`}
    >
      <circle cx="19" cy="23" r="15" fill="var(--citrus)" />
      <circle cx="14" cy="18" r="4.2" fill="#ffffff" opacity="0.28" />
      <path
        d="M21 9.5c.6-4.2 4.4-7.4 9.8-7.3.3 5.2-3.6 9-9.8 7.3Z"
        fill={leaf}
      />
      <path d="M19.4 10.6c.4-1.6 1-2.9 2-4" stroke={leaf} strokeWidth="1.6" strokeLinecap="round" fill="none" />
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
