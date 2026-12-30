# Organizzatore Dieta

Web app in italiano, installabile come PWA, che trasforma il piano alimentare del nutrizionista in uno strumento da usare ogni giorno: scegli cosa mangiare tra le alternative previste, ottieni la lista della spesa divisa per reparto e controlli le regole settimanali del piano.

> [!IMPORTANT]
> Organizzatore Dieta **non è un dispositivo medico** e non fornisce consulenze nutrizionali, diagnosi o calcoli calorici. Lavora solo sul piano che carichi tu, prescritto da un professionista abilitato. Controlla sempre i dati importati e per ogni dubbio sulla salute rivolgiti al tuo medico o nutrizionista.

## Come funziona

1. **Crei un account** con email e password.
2. **Importi il piano** come file JSON, ricavato dal PDF del nutrizionista con un assistente AI (vedi [Importare il piano](#importare-il-piano)). Se vuoi solo provare l'app, puoi caricare un piano di esempio.
3. **Usi l'app** attraverso quattro sezioni:

| Sezione | Cosa fa |
| --- | --- |
| **Oggi** | Mostra i pasti del giorno, con il prossimo in evidenza. |
| **Settimana** | Permette di scegliere le alternative giorno per giorno. |
| **Spesa** | Calcola la lista a partire dai pasti scelti. |
| **Regole** | Verifica le frequenze settimanali indicate nel piano. |

## Funzionalità

**Pasti**
- Scelta tra le alternative previste dal piano.
- Aggiunta di alternative personalizzate con uno o più cibi, scritti uno alla volta o insieme (per esempio `Pollo 150g, riso 80g`).
- Quantità, unità e reparto di ogni cibo vengono compilati in automatico e si possono correggere prima di salvare. Ogni cibo entra nella lista della spesa e nelle regole settimanali.
- Pasto libero: il pasto viene escluso dalla lista.

**Lista della spesa**
- Calcolo per i giorni che scegli (intera settimana, prossimi 2-4 giorni, lun-ven, weekend) e da 1 a 4 settimane.
- Prodotti raggruppati per reparto del supermercato, con conversione automatica in kg e litri.
- Porzione fissa di verdure (200 g) a pranzo e cena, facoltativa.
- Spunta dei prodotti presi; **Copia lista** copia solo quelli che mancano.

**Regole del piano**
- Controllo di limiti minimi e massimi per categoria (per esempio pesce o affettati) e del numero di pasti liberi.
- Gli avvisi informano, senza bloccare le scelte.

**App**
- Installabile su telefono e computer, con tema chiaro e scuro.
- I dati restano sul dispositivo e si sincronizzano con l'account quando torna la connessione. L'accesso richiede di essere online.

## Importare il piano

L'app non legge i PDF e non usa API di intelligenza artificiale a pagamento: la conversione la fai con l'assistente che preferisci.

1. Nell'app apri l'importazione del piano e premi **Copia il prompt**.
2. In [Claude](https://claude.ai/) o [Gemini](https://gemini.google.com/), allega il PDF e incolla il prompt.
3. Salva la risposta come file `.json`, oppure copiala.
4. Caricala o incollala nell'app, **rivedi il risultato** e conferma.

Il testo completo del prompt, con la struttura JSON attesa, è in [`src/lib/ai-prompt.ts`](src/lib/ai-prompt.ts).

## Privacy

- Nessun tracker né strumento di analisi di terze parti.
- Il PDF non passa dall'applicazione: viene elaborato nel tuo assistente AI, secondo le sue condizioni d'uso.
- Piano e scelte sono salvati sul dispositivo e nel database, separati per utente.
- I dati sull'alimentazione vengono trattati solo con un consenso esplicito, revocabile.
- Dall'app puoi scaricare i tuoi dati, correggere nome ed email, revocare il consenso ed eliminare l'account.

Informativa e condizioni sono nelle pagine `/privacy` e `/termini`. Chi pubblica una propria copia dell'app ne è il titolare del trattamento: vedi [`docs/GDPR.md`](docs/GDPR.md).

## Sviluppo

### Tecnologie

[Next.js 16](https://nextjs.org/) (App Router), TypeScript, [Tailwind CSS 4](https://tailwindcss.com/), [Prisma](https://www.prisma.io/) con PostgreSQL ([Neon](https://neon.tech/)), [Zod](https://zod.dev/) e [Vitest](https://vitest.dev/).

### Avvio in locale

Servono Node.js 22 e un database PostgreSQL.

```bash
git clone https://github.com/JCicconi-31/Dietando.git
cd Dietando
npm install
cp .env.example .env
```

Compila il file `.env`:

| Variabile | Contenuto |
| --- | --- |
| `DATABASE_URL` | Connessione al database. Su Neon usa quella del pooler (host con `-pooler`). |
| `DIRECT_URL` | Connessione diretta, usata da Prisma per lo schema. Su Neon è la stessa senza `-pooler`. |
| `AUTH_SECRET` | Chiave che firma i cookie di sessione. Obbligatoria in produzione, almeno 32 caratteri. |
| `PRIVACY_CONTROLLER_NAME` | Nome del titolare del trattamento, mostrato nell'informativa. |
| `PRIVACY_CONTACT_EMAIL` | Email per le richieste sulla privacy, mostrata nell'informativa. |
| `NEXT_PUBLIC_REGISTRATIONS_CLOSED` | `true` per chiudere le registrazioni, ad esempio in un'app usata solo in famiglia. |

Per generare `AUTH_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Poi crea le tabelle e avvia l'app su [http://localhost:3000](http://localhost:3000):

```bash
npx prisma db push
npm run dev
```

### Comandi

| Comando | Descrizione |
| --- | --- |
| `npm run dev` | Server di sviluppo |
| `npm test` | Test automatici |
| `npm run lint` | Controllo del codice |
| `npm run build` | Build di produzione |
| `npm start` | Avvio della build |

### Struttura

```text
prisma/          schema del database
public/          manifest, icone e service worker
src/app/         pagine e API
src/components/  interfaccia
src/lib/         logica: spesa, regole, autenticazione, sincronizzazione
```

Le scelte architetturali sono descritte in [`CONTEXT.md`](CONTEXT.md).

Il progetto è sviluppato con l'assistenza di strumenti di intelligenza artificiale.

## Licenza

Distribuito con licenza [MIT](LICENSE), che include una clausola di esclusione di responsabilità sanitaria. Il software è fornito "così com'è", senza garanzie.
