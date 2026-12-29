import type { Metadata } from "next";
import Link from "next/link";
import { ControllerContact, LegalPage, LegalSection } from "@/components/LegalPage";
import { MIN_AGE } from "@/lib/consent";

export const metadata: Metadata = {
  title: "Condizioni d'uso - Organizzatore Dieta",
  description: "Cosa fa e cosa non fa Organizzatore Dieta.",
};

export default function TermsPage() {
  return (
    <LegalPage title="Condizioni d'uso" updated="29 dicembre 2026">
      <LegalSection title="Chi offre il servizio">
        <ControllerContact />
        <p>
          Usa questo contatto anche per segnalazioni e comunicazioni delle autorità, in italiano o in inglese. Il servizio
          è gratuito.
        </p>
      </LegalSection>

      <LegalSection title="Non è un servizio medico">
        <p>
          Organizzatore Dieta riordina un piano alimentare che hai già ricevuto. Non è un dispositivo medico, non fa
          diagnosi, non prescrive diete e non valuta la tua salute. Lista della spesa e regole sono calcoli automatici e
          possono contenere errori.
        </p>
        <p>
          <strong>In caso di dubbi vale sempre il documento del tuo professionista.</strong> Se hai allergie, patologie o
          una gravidanza in corso, controlla ogni alimento con lui prima di seguire ciò che mostra l&apos;app.
        </p>
      </LegalSection>

      <LegalSection title="Il tuo account">
        <ul>
          <li>Devi avere almeno {MIN_AGE} anni.</li>
          <li>Inserisci solo il tuo piano, non dati di altre persone.</li>
          <li>Non usare il servizio per attività illecite o per comprometterne la sicurezza.</li>
          <li>Puoi eliminare l&apos;account in qualsiasi momento, dall&apos;app.</li>
        </ul>
        <p>
          Se un account viola queste condizioni può essere sospeso o chiuso da una persona, non da un sistema automatico.
          Ti spieghiamo il motivo e puoi contestare la decisione scrivendo al contatto qui sopra.
        </p>
      </LegalSection>

      <LegalSection title="Disponibilità e responsabilità">
        <p>
          Il servizio può essere interrotto o modificato. Conserva sempre il documento originale del tuo piano. Nulla in
          queste condizioni limita i diritti che la legge ti riconosce come consumatore, né la responsabilità per dolo o
          colpa grave.
        </p>
      </LegalSection>

      <LegalSection title="Legge applicabile e privacy">
        <p>
          Si applica la legge italiana, ferme le tutele inderogabili del Paese in cui vivi. Il trattamento dei dati è
          descritto nell&apos;<Link href="/privacy">informativa privacy</Link>.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
