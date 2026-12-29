"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { AuthScreen } from "@/components/AuthScreen";
import { ConsentScreen } from "@/components/ConsentScreen";
import { DietApp } from "@/components/DietApp";
import { InstallAppModal } from "@/components/InstallAppModal";
import { usePwaInstall } from "@/hooks/usePwaInstall";
import { LogoMark } from "@/components/ui/Logo";
import {
  AuthUser,
  deleteUserAccount,
  getCurrentAuthUser,
  logoutUser,
  purgeLegacyAuthData,
  refreshSession,
  withdrawConsent,
} from "@/lib/client-auth";

const noopSubscribe = () => () => {};

/** true solo dopo l'idratazione lato client (false durante il prerendering). */
function useIsClient() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
}

function LoadingScreen() {
  return (
    <div className="min-h-dvh flex items-center justify-center bg-paper">
      <div className="flex flex-col items-center gap-3 animate-fade-in">
        <LogoMark size={48} className="pulse-dot" />
        <span className="text-[14px] text-ink-2">Caricamento…</span>
      </div>
    </div>
  );
}

export default function HomePage() {
  const isClient = useIsClient();
  if (!isClient) return <LoadingScreen />;
  return <ClientRoot />;
}

function readInitialTheme(): boolean {
  try {
    const saved = localStorage.getItem("diet_theme");
    if (saved === "dark") return true;
    if (saved === "light") return false;
  } catch {
    // storage non disponibile
  }
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
}

function ClientRoot() {
  // Profilo in cache: permette di aprire subito l'app (anche offline); la sessione
  // viene poi verificata col server e, se scaduta, si torna alla schermata di accesso.
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(getCurrentAuthUser);
  const [isDark, setIsDark] = useState(readInitialTheme);
  const [isInstallOpen, setIsInstallOpen] = useState(false);
  const { isStandalone, triggerInstall, hasNativePrompt } = usePwaInstall();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  useEffect(() => {
    purgeLegacyAuthData();
    let cancelled = false;
    void refreshSession().then((user) => {
      if (!cancelled) setCurrentUser(user);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    try {
      localStorage.setItem("diet_theme", nextDark ? "dark" : "light");
    } catch {
      // storage non disponibile
    }
  };

  const handleLogout = () => {
    void logoutUser(currentUser?.id);
    setCurrentUser(null);
  };

  // Sessione scaduta → schermata di accesso; altro utente entrato in un'altra scheda → si passa a lui.
  const handleSessionExpired = () => {
    void refreshSession().then(setCurrentUser);
  };

  const handleDeleteAccount = async (): Promise<string | null> => {
    if (!currentUser) return null;
    const res = await deleteUserAccount(currentUser.id);
    if (!res.success) return res.error || "Impossibile eliminare l'account.";
    setCurrentUser(null);
    return null;
  };

  const handleWithdrawConsent = async (): Promise<string | null> => {
    if (!currentUser) return null;
    const res = await withdrawConsent(currentUser.id);
    if (!res.success || !res.user) return res.error || "Impossibile revocare il consenso.";
    setCurrentUser(res.user);
    return null;
  };

  if (!currentUser) {
    return (
      <>
        <AuthScreen
          onAuthenticated={setCurrentUser}
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onOpenInstall={() => setIsInstallOpen(true)}
          isStandalone={isStandalone}
        />
        <InstallAppModal
          isOpen={isInstallOpen}
          onClose={() => setIsInstallOpen(false)}
          hasNativePrompt={hasNativePrompt}
          isStandalone={isStandalone}
          onNativeInstall={triggerInstall}
        />
      </>
    );
  }

  if (currentUser.consent === "missing" || currentUser.consent === "withdrawn") {
    return (
      <ConsentScreen
        user={currentUser}
        onGranted={setCurrentUser}
        onLogout={handleLogout}
        onDeleteAccount={handleDeleteAccount}
      />
    );
  }

  return (
    <DietApp
      key={currentUser.id}
      currentUser={currentUser}
      isDark={isDark}
      onToggleTheme={toggleTheme}
      onLogout={handleLogout}
      onDeleteAccount={handleDeleteAccount}
      onWithdrawConsent={handleWithdrawConsent}
      onUserUpdated={setCurrentUser}
      onSessionExpired={handleSessionExpired}
      isStandalone={isStandalone}
      hasNativePrompt={hasNativePrompt}
      onNativeInstall={triggerInstall}
    />
  );
}
