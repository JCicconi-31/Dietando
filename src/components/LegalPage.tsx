import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getController } from "@/lib/controller";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-2xl px-5 md:px-8 pt-[max(env(safe-area-inset-top),1.5rem)] pb-16">
      <Link href="/" className="inline-flex items-center gap-2 h-11 text-[15px] font-semibold text-leaf-ink">
        <ArrowLeft size={18} /> Torna all&apos;app
      </Link>
      <h1 className="font-display font-bold text-[34px] md:text-[44px] leading-[1.05] mt-4 text-balance">{title}</h1>
      <p className="text-[14px] text-ink-2 mt-2">Ultimo aggiornamento: {updated}</p>
      <div className="mt-8 space-y-8">{children}</div>
    </main>
  );
}

export function LegalSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="font-display font-bold text-[21px] leading-tight mb-2">{title}</h2>
      <div className="space-y-3 text-[15.5px] text-ink-2 leading-relaxed [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_strong]:text-ink [&_a]:text-leaf-ink [&_a]:underline [&_a]:underline-offset-2">
        {children}
      </div>
    </section>
  );
}

export function ControllerContact() {
  const controller = getController();
  if (!controller) {
    return (
      <p role="alert" className="rounded-2xl bg-tomato-soft px-4 py-3 text-tomato">
        Il gestore di questa installazione non ha ancora indicato i propri contatti.
      </p>
    );
  }
  return (
    <p>
      <strong>{controller.name}</strong>, email <a href={`mailto:${controller.email}`}>{controller.email}</a>.
    </p>
  );
}
