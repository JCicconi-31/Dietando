"use client";

import React, { useState } from "react";
import { AuthUser, updateAccount } from "@/lib/client-auth";
import { btn, field } from "@/components/ui/Sheet";

interface ProfileFormProps {
  user: AuthUser;
  onSaved: (user: AuthUser) => void;
  onCancel: () => void;
}

export function ProfileForm({ user, onSaved, onCancel }: ProfileFormProps) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [currentPassword, setCurrentPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    const res = await updateAccount(user.id, { name, email, currentPassword });
    setIsSaving(false);
    if (res.success && res.user) onSaved(res.user);
    else setError(res.error ?? "Impossibile salvare le modifiche. Riprova.");
  };

  const input = (
    id: string,
    label: string,
    type: string,
    autoComplete: string,
    value: string,
    onChange: (v: string) => void
  ) => (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-[14px] font-semibold">{label}</label>
      <input
        id={id}
        type={type}
        required
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={field}
      />
    </div>
  );

  return (
    <form onSubmit={submit} className="space-y-4">
      {input("profile-name", "Nome", "text", "given-name", name, setName)}
      {input("profile-email", "Email", "email", "email", email, setEmail)}
      {input("profile-password", "Password attuale", "password", "current-password", currentPassword, setCurrentPassword)}
      {error && <p role="alert" className="text-[14px] font-semibold text-tomato">{error}</p>}
      <div className="flex gap-2">
        <button type="submit" disabled={isSaving} className={btn.primary}>
          {isSaving ? "Salvataggio…" : "Salva"}
        </button>
        <button type="button" onClick={onCancel} className={btn.ghost + " h-11"}>Annulla</button>
      </div>
    </form>
  );
}
