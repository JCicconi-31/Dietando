import type { Metadata } from "next";
import { ControllerContact, LegalPage, LegalSection } from "@/components/LegalPage";
import { MIN_AGE } from "@/lib/consent";

export const metadata: Metadata = {
  title: "Informativa privacy - Organizzatore Dieta",
  description: "Quali dati raccoglie Organizzatore Dieta, perché, dove finiscono e come esercitare i tuoi diritti.",
};

// Se cambiano finalità, dati o destinatari, aggiornare anche CONSENT_VERSION in src/lib/consent.ts.
export default function PrivacyPage() {
  return (
    <LegalPage title="Informativa privacy" updated="29 dicembre 2026">
      <LegalSection title="Chi tratta i tuoi dati">
        <p>Il titolare del trattamento, a cui puoi scrivere per qualsiasi richiesta sui tuoi dati, è:</p>
        <ControllerContact />
      </LegalSection>

      <LegalSection title="Quali dati, perché e con quale base giuridica">
        <ul>
          <li>
            <strong>Account</strong>: nome, email e password (conservata solo in forma cifrata non reversibile). Servono a
            farti accedere e a sincronizzare i dispositivi. Base giuridica: esecuzione del servizio che chiedi (art.
            6.1.b GDPR).
          </li>
          <li>
            <strong>Alimentazione</strong>: piano alimentare, regole e note del nutrizionista, pasti scelti, lista della
            spesa e preferenze. Servono a mostrarti il piano e a calcolare spesa e regole. Possono rivelare informazioni
            sulla tua salute, quindi li trattiamo solo con il tuo <strong>consenso esplicito</strong> (artt. 6.1.a e
            9.2.a GDPR).
          </li>
          <li>
            <strong>Consenso</strong>: data e versione del consenso, eventuale revoca e conferma dell&apos;età. Servono a
            dimostrare che il trattamento è lecito (artt. 6.1.c e 7.1 GDPR).
          </li>
          <li>
            <strong>Dati tecnici</strong>: indirizzo IP e informazioni sulla richiesta, usati per far funzionare il
            servizio, limitare i tentativi di accesso e gestire gli errori. Base giuridica: legittimo interesse alla
            sicurezza (art. 6.1.f GDPR).
          </li>
        </ul>
        <p>
          Nome, email, password e consenso sono necessari per usare l&apos;app: senza, l&apos;account non può funzionare.
          Non facciamo pubblicità, non vendiamo dati e non prendiamo decisioni automatizzate con effetti su di te. Le
          verifiche sulle regole sono semplici conteggi dei pasti che scegli.
        </p>
      </LegalSection>

      <LegalSection title="Chi riceve i dati">
        <p>I dati sono gestiti tramite due fornitori:</p>
        <ul>
          <li>
            <strong>Vercel Inc.</strong> (Stati Uniti): ospita l&apos;app e le sue funzioni.
          </li>
          <li>
            <strong>Neon</strong>, del gruppo Databricks, Inc. (Stati Uniti): ospita il database.
          </li>
        </ul>
        <p>
          Gli altri utenti non vedono i tuoi dati. Il titolare può accedere al database solo per manutenzione, sicurezza
          o per rispondere a una tua richiesta.
        </p>
        <p>
          I dati possono quindi essere trattati negli Stati Uniti. Il trasferimento si basa sulla decisione di adeguatezza
          della Commissione europea sul{" "}
          <a href="https://www.dataprivacyframework.gov/list" target="_blank" rel="noopener noreferrer">
            Data Privacy Framework UE-USA
          </a>{" "}
          (art. 45 GDPR), a cui aderiscono Vercel Inc. e Databricks, Inc. Puoi chiedere al titolare maggiori informazioni
          sulle garanzie.
        </p>
      </LegalSection>

      <LegalSection title="Il PDF e gli assistenti AI">
        <p>
          L&apos;app non riceve il PDF del nutrizionista e non usa sistemi di intelligenza artificiale. Se per convertirlo
          scegli un assistente esterno, come Gemini o Claude, il documento va direttamente a quel servizio, secondo le sue
          condizioni. Prima di caricarlo togli nome, data di nascita, misure e diagnosi. Puoi anche scrivere il JSON a mano.
        </p>
      </LegalSection>

      <LegalSection title="Per quanto tempo">
        <ul>
          <li>Account e dati sull&apos;alimentazione: finché non li elimini, non revochi il consenso o non elimini l&apos;account.</li>
          <li>Con la revoca del consenso i dati sull&apos;alimentazione vengono cancellati subito dal database.</li>
          <li>Con l&apos;eliminazione dell&apos;account viene cancellato tutto, compresa la registrazione del consenso.</li>
          <li>
            Copie di ripristino del database e registri tecnici dei fornitori possono conservare tracce per un periodo
            limitato, poi si cancellano automaticamente.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Cookie e memoria del dispositivo">
        <p>
          Usiamo solo strumenti tecnici, necessari al servizio che chiedi. Per questi la legge non richiede un banner di
          consenso.
        </p>
        <ul>
          <li>
            <strong>diet_session</strong>: cookie che ti mantiene connesso, dura 30 giorni o fino all&apos;uscita.
          </li>
          <li>
            <strong>Memoria locale del browser</strong>: profilo, piano, scelte, spesa e tema, per usare l&apos;app anche
            offline. Uscendo si cancella il profilo e, se è già tutto sincronizzato, anche il piano.
          </li>
          <li>
            <strong>Cache dell&apos;app</strong>: pagine e icone, senza dati personali.
          </li>
        </ul>
        <p>Su un dispositivo condiviso esci sempre dall&apos;account.</p>
      </LegalSection>

      <LegalSection title="I tuoi diritti">
        <p>Puoi esercitarli da solo nell&apos;app, oppure scrivendo al titolare, che risponde entro un mese:</p>
        <ul>
          <li>
            <strong>Accesso e portabilità</strong>: Privacy e dati, Scarica i miei dati.
          </li>
          <li>
            <strong>Rettifica</strong>: Account, Modifica nome ed email. Piano e scelte si cambiano dall&apos;app.
          </li>
          <li>
            <strong>Revoca del consenso</strong>: Privacy e dati, Revoca il consenso. Il trattamento avvenuto prima resta
            lecito.
          </li>
          <li>
            <strong>Cancellazione</strong>: Privacy e dati, Elimina account e dati.
          </li>
          <li>
            <strong>Limitazione e opposizione</strong>: scrivendo al titolare.
          </li>
        </ul>
        <p>
          Puoi anche presentare reclamo al{" "}
          <a href="https://www.garanteprivacy.it" target="_blank" rel="noopener noreferrer">
            Garante per la protezione dei dati personali
          </a>{" "}
          o all&apos;autorità del Paese UE in cui vivi o lavori.
        </p>
      </LegalSection>

      <LegalSection title="Minori">
        <p>
          L&apos;app è riservata a chi ha almeno {MIN_AGE} anni, o l&apos;età superiore prevista dal proprio Paese UE per
          dare il consenso ai servizi online.
        </p>
      </LegalSection>

      <LegalSection title="Modifiche">
        <p>
          Se cambiano le finalità, i dati o i destinatari descritti qui, l&apos;app ti mostra la novità e ti chiede di nuovo
          il consenso.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
