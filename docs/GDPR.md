# Conformità GDPR e norme UE

Documento di lavoro per chi gestisce un'installazione di Organizzatore Dieta. Non sostituisce il parere di un legale.

## Uso solo personale o domestico

Il GDPR non si applica alle attività esclusivamente personali o domestiche (art. 2.2.c), ad esempio un'app usata solo da te e da chi vive con te o ti è vicino. Perché regga, gli estranei non devono potersi iscrivere: impostare `NEXT_PUBLIC_REGISTRATIONS_CLOSED=true` e controllare che nel database non ci siano account di altre persone. Se l'app si apre ad altri, vale tutto quello che segue.

## Registro dei trattamenti (art. 30)

L'esenzione per chi ha meno di 250 dipendenti non vale se si trattano dati sulla salute, quindi il registro serve. Titolare e contatto sono quelli indicati nelle variabili `PRIVACY_*`.

| Trattamento | Interessati | Dati | Base giuridica | Conservazione |
| --- | --- | --- | --- | --- |
| Account e accesso | Utenti | Nome, email, hash della password | Art. 6.1.b | Fino all'eliminazione dell'account |
| Piano, pasti e spesa | Utenti | Dati sull'alimentazione, che possono rivelare la salute | Artt. 6.1.a e 9.2.a | Fino a revoca, rimozione o eliminazione |
| Prova del consenso | Utenti | Data, versione, revoca, conferma dell'età | Artt. 6.1.c e 7.1 | Fino all'eliminazione dell'account |
| Sicurezza ed errori | Visitatori e utenti | Indirizzo IP, dati della richiesta | Art. 6.1.f | In memoria per la finestra del limite (massimo 1 ora); log secondo il fornitore |

**Destinatari:** Vercel Inc. (hosting), Neon / Databricks, Inc. (database). **Trasferimenti:** Stati Uniti, Data Privacy Framework (art. 45).

**Misure di sicurezza (art. 32):** HTTPS, password con bcrypt, cookie di sessione firmato e `httpOnly`, isolamento per utente lato server, controllo delle richieste da altri siti, limiti ai tentativi, CSP, validazione dei dati, log senza dati personali.

## Da fare fuori dal codice

- [ ] **Contratto con i fornitori (art. 28).** Il [DPA di Vercel](https://vercel.com/legal/dpa) vale solo per i piani Pro ed Enterprise: con il piano Hobby non c'è. Verificare anche il DPA di Neon per il piano in uso.
- [ ] **Regione.** Le funzioni girano a Francoforte (`fra1`, in `vercel.json`): creare il database nella stessa regione. Vercel e Neon sono comunque società statunitensi, quindi l'informativa sui trasferimenti resta valida.
- [ ] **Titolare.** Impostare `PRIVACY_CONTROLLER_NAME` e `PRIVACY_CONTACT_EMAIL`.
- [ ] **Valutazione d'impatto (art. 35).** Annotare perché serve o non serve. È obbligatoria con dati sulla salute su larga scala; con pochi utenti di norma no, ma la decisione va motivata e rivista se crescono.
- [ ] **Account inattivi.** Decidere se eliminarli dopo un certo periodo (art. 5.1.e) e aggiornare l'informativa.

## Violazione dei dati (artt. 33 e 34)

1. Fermare la causa: ruotare `AUTH_SECRET` (disconnette tutti) e le credenziali del database.
2. Annotare cosa è successo, quando, quali dati e quante persone. La nota va conservata sempre.
3. Se c'è un rischio per le persone, notificare al [Garante](https://servizi.gpdp.it/databreach/s/) **entro 72 ore** da quando se ne viene a conoscenza.
4. Se il rischio è elevato, come è probabile con dati sulla salute leggibili, avvisare gli utenti senza ritardo.

## Altre norme UE

| Norma | Esito |
| --- | --- |
| ePrivacy (cookie) | Solo strumenti tecnici: basta l'informativa, niente banner. Vale finché non si aggiungono analytics o servizi esterni. |
| Dispositivi medici (Reg. 2017/745) | L'app riordina un piano già prescritto e conta i pasti. Rientrerebbe se suggerisse diete, calcolasse fabbisogni o valutasse la salute. |
| AI Act (Reg. 2024/1689) | L'app non integra sistemi di IA: l'utente usa il proprio assistente. Da rivedere se si aggiungono chiamate a modelli. |
| Digital Services Act (Reg. 2022/2065) | Contatto e condizioni pubblicati in `/termini`. |
| Accessibilità (Dir. 2019/882) | Riguarda alcuni servizi, tra cui l'e-commerce: un'app gratuita senza vendite non vi rientra. |

## Quando si modifica l'app

- Nuovi dati, finalità o fornitori: aggiornare `/privacy`, questo registro e `CONSENT_VERSION`.
- Nuove tabelle con dati personali: aggiungerle a esportazione, revoca ed eliminazione.
- Nuovi script o servizi esterni: valutare prima se serve un consenso.
