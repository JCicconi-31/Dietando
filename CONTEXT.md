# CONTEXT.md: Decisioni Architetturali e di Design

Questo documento riassume le decisioni architetturali, i vincoli e le motivazioni tecniche adottate nello sviluppo di **Organizzatore Dieta**.

---

## 1. Decisione su Importer PDF vs File JSON Guidato

### Contesto Iniziale
Il piano iniziale prevedeva un endpoint server-side con chiamate a modelli multimodali (es. Gemini Vision o GPT-4o) per analizzare il file PDF direttamente sul server.

### Decisione Adottata
È stato scelto di supportare l'importazione **esclusivamente tramite file JSON strutturato**, fornendo all'utente un prompt ottimizzato e collaudato da incollare assieme al proprio PDF su Gemini o Claude.

### Vantaggi:
1. **Costi Zero & No Lock-in:** Nessun costo di fatturazione API cloud per l'utente o lo sviluppatore.
2. **Privacy Superiore:** Nessun file PDF sanitario transita o risiede temporaneamente sui server dell'applicazione. L'utente elabora il documento direttamente nel suo account AI di fiducia.
3. **Controllo & Revisione Totale:** Il JSON generato viene validato con uno schema **Zod** rigoroso e sottoposto a una schermata di revisione prima dell'applicazione al piano attivo.
4. **Resilienza e Manutenibilità:** I modelli di visione e le API cambiano rapidamente parametri e formati; il parsing di un file JSON standardizzato rende l'app immune a breaking changes di terze parti.

---

## 2. Architettura Offline-First e PWA

### Motivazione
Uno dei principali casi d'uso dell'applicazione è la consultazione della lista della spesa all'interno dei supermercati, dove la connessione di rete cellulare è spesso debole o assente.

### Implementazione:
- **Service Worker (`public/sw.js`):** Cache delle risorse statiche dell'app shell per consentire il caricamento istantaneo anche senza rete.
- **Client Storage Sync (`src/lib/client-store.ts`):** Tutte le preferenze (scelta delle opzioni, pasti liberi, spunte dei prodotti acquistati, moltiplicatore settimane) vengono salvate in `localStorage` e conservate nel tempo.
- **Rilevamento Network:** Un indicatore visivo nell'header segnala quando l'app opera in modalità offline, garantendo all'utente trasparenza sull'affidabilità dei dati locali.

---

## 3. Disaccoppiamento della Logica di Business

Per garantire affidabilità e manutenibilità a lungo termine, le due logiche critiche del dominio sono state implementate come **funzioni pure TypeScript**, completamente separate da componenti React e database:

1. **Aggregatore Lista della Spesa (`src/lib/shopping-list.ts`):**
   - Riceve in input il piano, le selezioni dei pasti e le opzioni.
   - Restituisce la lista aggregata, suddivisa per reparto e con le unità convertite.
   - Coperto da test unitari automatici su scalabilità, conversioni e casi limite.

2. **Validatore delle Regole (`src/lib/rules-validator.ts`):**
   - Le regole del nutrizionista sono modellate come **dati** (`type`, `targetCategory`, `max`, `min`, `exceptions`), non come codice hardcoded.
   - Calcola le frequenze settimanali effettive e genera avvisi chiari senza mai bloccare le scelte dell'utente.

---

## 4. Isolamento Dati e Rispetto della Privacy

- **Dati Sanitari:** Il piano alimentare può rivelare dati sulla salute (GDPR art. 9). Nessun tracker, analytics o SDK pubblicitario; i dati risiedono presso i fornitori di hosting (Vercel) e database (Neon).
- **Consenso esplicito:** Registrato su `User` con data e versione (`src/lib/consent.ts`). Senza consenso valido `/api/diet/data` risponde 403 e il client mostra `ConsentScreen`. Cambiando `CONSENT_VERSION` il consenso viene richiesto di nuovo a tutti. La revoca cancella subito i dati sull'alimentazione.
- **Accesso, portabilità e rettifica:** `GET /api/auth/export` e `PATCH /api/auth/account`.
- **Log senza dati personali:** Le API registrano gli errori solo con `logError` (`src/lib/log.ts`), perché i messaggi di Prisma possono contenere i valori della query.
- **Sessione firmata:** Login e registrazione impostano un cookie `httpOnly` firmato HMAC-SHA256 con `AUTH_SECRET` (`src/lib/auth.ts`). Ogni Route Handler con dati personali ricava l'utente **solo** dalla sessione (`getSessionUser()`), mai da un `userId` inviato dal client.
- **Nessuna credenziale sul dispositivo:** In `localStorage` si conserva solo il profilo (id, nome, email) per aprire l'app offline; password e hash restano esclusivamente sul server (bcrypt). Il login richiede connessione.
- **Sincronizzazione:** I dati della dieta sono salvati in locale e sincronizzati su `UserDietData`. All'avvio il client riconcilia con il server prima di inviare modifiche; le modifiche fatte offline vengono marcate come pendenti e vince la più recente (`resolveInitialSync` in `src/lib/client-store.ts`).
- **Validazione:** I payload delle API sono validati con Zod (`src/lib/api-schemas.ts`) e limitati a 1 MB; login e registrazione hanno un rate limit in memoria.
- **Diritto all'Oblio (GDPR):** Il pulsante *"Elimina il mio account e tutti i miei dati"* chiama `DELETE /api/auth/account`, che elimina l'utente e tutti i dati collegati dal database (cascade), e poi ripulisce il dispositivo.
