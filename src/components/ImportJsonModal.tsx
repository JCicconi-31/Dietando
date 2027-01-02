"use client";

import React, { useState } from "react";
import { FileUp, Copy, Check, Upload, AlertTriangle, CheckCircle2 } from "lucide-react";
import { EXTRACTOR_AI_PROMPT } from "@/lib/ai-prompt";
import { PlanImportSchema, ValidatedPlan } from "@/lib/plan-schema";
import { Plan } from "@/types/diet";
import { Sheet, btn } from "@/components/ui/Sheet";

interface ImportJsonModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPlanImported: (plan: Plan) => void;
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="flex gap-3.5">
      <span className="w-8 h-8 rounded-full bg-leaf-soft text-leaf-ink font-display font-bold text-[15px] flex items-center justify-center shrink-0">
        {n}
      </span>
      <div className="flex-1 min-w-0 pt-0.5 space-y-2.5">
        <h3 className="text-[16px] font-semibold text-ink">{title}</h3>
        {children}
      </div>
    </section>
  );
}

export function ImportJsonModal({ isOpen, onClose, onPlanImported }: ImportJsonModalProps) {
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [jsonText, setJsonText] = useState("");
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [validatedPlan, setValidatedPlan] = useState<ValidatedPlan | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(EXTRACTOR_AI_PROMPT);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = EXTRACTOR_AI_PROMPT;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2500);
  };

  const validateJson = (rawContent: string) => {
    setValidationErrors([]);
    setValidatedPlan(null);

    let parsed: unknown;
    try {
      // Toglie eventuali blocchi markdown (```json ... ```) copiati insieme al JSON
      let cleaned = rawContent.trim();
      if (cleaned.startsWith("```json")) {
        cleaned = cleaned.replace(/^```json/, "").replace(/```$/, "").trim();
      } else if (cleaned.startsWith("```")) {
        cleaned = cleaned.replace(/^```/, "").replace(/```$/, "").trim();
      }
      parsed = JSON.parse(cleaned);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setValidationErrors([`Il testo non è un JSON valido: ${message}`]);
      return;
    }

    const result = PlanImportSchema.safeParse(parsed);
    if (!result.success) {
      setValidationErrors(result.error.issues.map((issue) => `${issue.path.join(" → ") || "radice"}: ${issue.message}`));
    } else {
      setValidatedPlan(result.data);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        setJsonText(content);
        validateJson(content);
      }
    };
    reader.readAsText(file);
  };

  const handleConfirmImport = () => {
    if (!validatedPlan) return;
    onPlanImported(validatedPlan as unknown as Plan);
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      onClose();
    }, 1200);
  };

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      icon={<FileUp size={20} />}
      title="Importa il piano alimentare"
      subtitle="Dal PDF del nutrizionista a un piano pronto da usare"
      footer={
        validatedPlan ? (
          <button type="button" onClick={handleConfirmImport} disabled={isSuccess} className={btn.primary + " w-full h-12"}>
            {isSuccess ? <CheckCircle2 size={18} className="pop" /> : <Check size={18} />}
            {isSuccess ? "Piano importato" : "Usa questo piano"}
          </button>
        ) : undefined
      }
    >
      <div className="space-y-6">
        <Step n={1} title="Copia il prompt">
          <p className="text-[14.5px] text-ink-2 leading-relaxed">
            Apri Gemini o Claude, allega il PDF del nutrizionista e incolla il prompt: otterrai il JSON nel formato
            giusto per questa app.
          </p>
          <p className="text-[14px] text-ink-2 leading-relaxed">
            Il PDF va a un servizio esterno, con le sue regole sulla privacy: prima togli nome, data di nascita, misure e
            diagnosi.
          </p>
          <button type="button" onClick={handleCopyPrompt} className={btn.secondary + " h-10"}>
            {copiedPrompt ? <Check size={16} className="pop text-leaf-ink" /> : <Copy size={16} />}
            {copiedPrompt ? "Prompt copiato" : "Copia il prompt"}
          </button>
        </Step>

        <Step n={2} title="Carica o incolla il JSON">
          <label
            htmlFor="json-file-input"
            className="flex items-center gap-3 rounded-[18px] border-2 border-dashed border-line-strong hover:border-leaf hover:bg-leaf-soft/40 px-4 py-3.5 cursor-pointer transition-colors"
          >
            <Upload size={20} className="text-leaf-ink shrink-0" />
            <span className="min-w-0">
              <span className="block text-[15px] font-semibold text-ink wrap-anywhere">
                {fileName ?? "Scegli un file .json"}
              </span>
              <span className="block text-[13px] text-ink-3">oppure incolla il testo qui sotto</span>
            </span>
          </label>
          <input type="file" accept=".json,application/json" onChange={handleFileUpload} className="sr-only" id="json-file-input" />

          <textarea
            rows={5}
            value={jsonText}
            onChange={(e) => {
              setJsonText(e.target.value);
              if (e.target.value.trim()) validateJson(e.target.value);
              else {
                setValidatedPlan(null);
                setValidationErrors([]);
              }
            }}
            placeholder='{"title": "...", "days": [...]}'
            aria-label="Testo JSON del piano"
            className="w-full p-3.5 rounded-[16px] bg-paper border border-line text-[13px] font-mono text-ink placeholder:text-ink-3 focus:outline-none focus-visible:outline-none focus:border-leaf focus:ring-4 focus:ring-leaf/15 transition-[border-color,box-shadow]"
          />

          {validationErrors.length > 0 && (
            <div className="rounded-[16px] bg-tomato-soft/70 p-3.5">
              <p className="flex items-center gap-2 text-[14px] font-semibold text-tomato">
                <AlertTriangle size={16} /> Il piano non si può importare così
              </p>
              <ul className="mt-1.5 pl-6 list-disc text-[13px] text-ink-2 space-y-1 max-h-32 overflow-y-auto">
                {validationErrors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}
        </Step>

        {validatedPlan && (
          <Step n={3} title="Controlla e conferma">
            <div className="rounded-[18px] bg-leaf-soft p-4">
              <p className="font-display font-bold text-[19px] leading-snug">{validatedPlan.title}</p>
              <p className="text-[14px] text-ink-2 mt-0.5">
                {validatedPlan.days.length} giorni, {validatedPlan.rules.length} regole
              </p>
              {validatedPlan.notes && (
                <p className="text-[14px] text-ink mt-2 leading-relaxed line-clamp-3">{validatedPlan.notes}</p>
              )}
            </div>
          </Step>
        )}
      </div>
    </Sheet>
  );
}
