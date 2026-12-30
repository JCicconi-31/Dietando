# Alternativa con più cibi: design (approvato il 30/12/2026)

**Perché:** oggi "Aggiungi un'alternativa" accetta un solo cibo. Con più cibi separati, ognuno finisce nel reparto giusto della spesa e conta nelle regole settimanali.

**Obiettivo:** un'alternativa (non pasto libero) può contenere più cibi, ognuno con quantità, unità e reparto.

**Fuori scopo:** modificare un'alternativa già salvata; cambiare database, spesa o regole (gestiscono già più ingredienti per opzione).

## Comportamento
- Si scrive un cibo e con Invio o "+" entra in elenco; il campo si svuota e resta attivo. I suggerimenti si aggiungono con un tocco.
- "Pollo 150g, riso 80g" si divide in due cibi. Separatori: virgola, punto e virgola, a capo, "+" tra spazi. "1,5 kg" e "Ricotta, 150g" restano interi.
- Quantità, unità e reparto si compilano da soli; ✎ modifica la riga, ✕ la toglie.
- Nome del pasto facoltativo; se vuoto si crea dai cibi ("Petto di pollo, riso e zucchine").
- Il testo non ancora confermato viene incluso al salvataggio. Un solo cibo funziona come prima.
- Si salva un'unica opzione `CUSTOM_SUBSTITUTION`, subito selezionata. Le alternative esistenti non cambiano.

## Approcci
1. **Elenco di cibi con riga di inserimento (scelto):** correzioni facili dal telefono, reparto per ogni cibo.
2. Sola casella di testo separata da virgole: più semplice, ma gli errori si correggono peggio.
