"use client";

import React, { useState } from "react";
import { AlertCircle, Sun, Moon, Download, Eye, EyeOff } from "lucide-react";
import { loginUser, registerUser, AuthUser } from "@/lib/client-auth";
import { ConsentFields, EMPTY_CONSENT, LegalLinks } from "@/components/ConsentFields";
import { registrationsClosed } from "@/lib/registration";
import { LogoMark } from "@/components/ui/Logo";
import { btn, field } from "@/components/ui/Sheet";

interface AuthScreenProps {
  onAuthenticated: (user: AuthUser) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenInstall?: () => void;
  isStandalone?: boolean;
}

export function AuthScreen({
  onAuthenticated,
  isDark,
  onToggleTheme,
  onOpenInstall,
  isStandalone = false,
}: AuthScreenProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [emailOrName, setEmailOrName] = useState("");
  const [registerName, setRegisterName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [password, setPassword] = useState("");
  const [consent, setConsent] = useState(EMPTY_CONSENT);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      const res =
        mode === "login"
          ? await loginUser(emailOrName, password)
          : await registerUser(registerName, registerEmail, password, consent);
      if (res.success && res.user) onAuthenticated(res.user);
      else setError(res.error || (mode === "login" ? "Accesso non riuscito." : "Registrazione non riuscita."));
    } catch {
      setError("Qualcosa non ha funzionato. Riprova tra poco.");
    } finally {
      setIsLoading(false);
    }
  };

  const switchMode = (next: "login" | "register") => {
    setMode(next);
    setError(null);
  };

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      {/* Pannello del marchio */}
      <section className="relative overflow-hidden bg-hero text-on-leaf px-6 pt-[max(env(safe-area-inset-top),1.25rem)] pb-10 md:p-12 lg:p-16 flex flex-col">
        <div className="relative z-10 flex items-center gap-2.5">
          <LogoMark size={34} tile="rgba(255,255,255,0.12)" />
          <span className="font-display font-bold text-[18px] flex-1">Organizzatore Dieta</span>
          <div className="md:hidden flex items-center">
            {onOpenInstall && !isStandalone && (
              <button
                type="button"
                onClick={onOpenInstall}
                aria-label="Installa l'app"
                className="w-10 h-10 rounded-full flex items-center justify-center text-on-leaf/80 active:bg-white/10 cursor-pointer"
              >
                <Download size={19} />
              </button>
            )}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? "Passa al tema chiaro" : "Passa al tema scuro"}
              className="w-10 h-10 rounded-full flex items-center justify-center text-on-leaf/80 active:bg-white/10 cursor-pointer"
            >
              {isDark ? <Sun size={19} /> : <Moon size={19} />}
            </button>
          </div>
        </div>

        <div className="relative z-10 mt-8 md:mt-auto md:mb-auto max-w-[21ch] md:max-w-xl">
          <h1 className="font-display font-bold text-[38px] leading-[0.98] md:text-[64px] lg:text-[76px] text-balance">
            Il piano del nutrizionista, pasto per pasto.
          </h1>
          <ul className="mt-6 md:mt-10 space-y-2 text-[15.5px] md:text-[17px] text-on-leaf/80 hidden sm:block">
            <li>Sai sempre cosa mangiare adesso.</li>
            <li>La spesa si calcola dalle alternative che scegli.</li>
            <li>Le regole della settimana restano sotto controllo.</li>
          </ul>
        </div>

        {/* Arancia decorativa che sporge dal bordo */}
        <svg
          aria-hidden
          viewBox="0 0 200 200"
          className="absolute -right-14 -bottom-24 md:-right-24 md:-bottom-24 w-44 md:w-[420px] pointer-events-none"
        >
          <circle cx="100" cy="100" r="96" fill="var(--citrus)" />
          <g stroke="#ffffff" strokeOpacity="0.35" strokeWidth="2.5">
            {Array.from({ length: 10 }).map((_, i) => {
              const a = (i / 10) * Math.PI * 2;
              return (
                <line key={i} x1="100" y1="100" x2={100 + Math.cos(a) * 78} y2={100 + Math.sin(a) * 78} />
              );
            })}
          </g>
          <circle cx="100" cy="100" r="80" fill="none" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="3" />
          <circle cx="100" cy="100" r="9" fill="#ffffff" fillOpacity="0.55" />
        </svg>
      </section>

      {/* Modulo */}
      <section className="relative flex flex-col px-5 md:px-12 lg:px-16 pt-2 md:pt-6 pb-[max(env(safe-area-inset-bottom),1.5rem)]">
        <div className="hidden md:flex items-center justify-end gap-1">
          {onOpenInstall && !isStandalone && (
            <button type="button" onClick={onOpenInstall} className={btn.ghost}>
              <Download size={17} /> Installa l&apos;app
            </button>
          )}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? "Passa al tema chiaro" : "Passa al tema scuro"}
            className="w-10 h-10 rounded-full flex items-center justify-center text-ink-2 hover:bg-sunken cursor-pointer"
          >
            {isDark ? <Sun size={19} /> : <Moon size={19} />}
          </button>
        </div>

        <div className="w-full max-w-[400px] mx-auto my-auto py-8">
          <h2 className="font-display font-bold text-[30px] md:text-[34px] leading-tight">
            {mode === "login" ? "Accedi al tuo piano" : "Crea il tuo account"}
          </h2>
          <p className="text-[15px] text-ink-2 mt-1">
            {mode === "login"
              ? "Accedi per ritrovare piano, scelte e lista della spesa."
              : "Serve solo per tenere il piano sincronizzato tra telefono e computer."}
          </p>

          {/* Selettore accedi / registrati */}
          {!registrationsClosed() && (
            <div role="tablist" className="relative grid grid-cols-2 p-1 mt-6 rounded-full bg-sunken">
              <span
                aria-hidden
                className="absolute top-1 bottom-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-surface shadow-sm transition-transform duration-[380ms] ease-[var(--ease-out-soft)]"
                style={{ transform: mode === "login" ? "translateX(0)" : "translateX(100%)" }}
              />
              {(["login", "register"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => switchMode(m)}
                  className={`relative z-10 h-10 rounded-full text-[14.5px] font-semibold transition-colors cursor-pointer ${
                    mode === m ? "text-ink" : "text-ink-2"
                  }`}
                >
                  {m === "login" ? "Accedi" : "Registrati"}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={submit} className="mt-6 space-y-4">
            {error && (
              <div role="alert" className="flex items-start gap-2.5 rounded-2xl bg-tomato-soft px-3.5 py-3 text-[14px] text-tomato animate-fade-in">
                <AlertCircle size={17} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {mode === "login" ? (
              <div className="space-y-1.5">
                <label htmlFor="auth-id" className="text-[14px] font-semibold">Email o nome utente</label>
                <input
                  id="auth-id"
                  type="text"
                  required
                  autoComplete="username"
                  value={emailOrName}
                  onChange={(e) => setEmailOrName(e.target.value)}
                  className={field + " h-12"}
                />
              </div>
            ) : (
              <>
                <div className="space-y-1.5">
                  <label htmlFor="auth-name" className="text-[14px] font-semibold">Nome</label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    autoComplete="given-name"
                    value={registerName}
                    onChange={(e) => setRegisterName(e.target.value)}
                    className={field + " h-12"}
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="auth-email" className="text-[14px] font-semibold">Email</label>
                  <input
                    id="auth-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={registerEmail}
                    onChange={(e) => setRegisterEmail(e.target.value)}
                    className={field + " h-12"}
                  />
                </div>
              </>
            )}

            <div className="space-y-1.5">
              <label htmlFor="auth-password" className="text-[14px] font-semibold flex justify-between">
                <span>Password</span>
                {mode === "register" && <span className="font-normal text-ink-3">almeno 8 caratteri</span>}
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={mode === "register" ? 8 : undefined}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={field + " h-12 pr-12"}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Nascondi password" : "Mostra password"}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center text-ink-3 hover:text-ink cursor-pointer"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {mode === "register" && <ConsentFields value={consent} onChange={setConsent} />}

            <button type="submit" disabled={isLoading} className={btn.primary + " w-full h-12 text-[16px] mt-2"}>
              {isLoading
                ? mode === "login"
                  ? "Accesso in corso…"
                  : "Creazione account…"
                : mode === "login"
                ? "Accedi"
                : "Crea account"}
            </button>
          </form>

          <p className="mt-6 text-[13px] text-ink-3 leading-relaxed">
            {mode === "register" && "Creando l'account accetti le condizioni d'uso. "}
            Gli altri utenti non vedono i tuoi dati. Nessun tracciamento, nessuna pubblicità.
          </p>
          <LegalLinks className="mt-3" />
        </div>
      </section>
    </div>
  );
}
