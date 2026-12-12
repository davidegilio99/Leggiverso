# Leggiverso

Piano editoriale per la pagina Instagram **Leggiverso**: libri e argomenti, idee di post,
calendario, passaggi da spuntare, promemoria sul telefono e ricerca automatica dei libri.

- **Frontend**: `public/` (HTML, CSS e JavaScript, senza build)
- **Backend**: `src/worker.js` (Cloudflare Worker)
- **Database**: Cloudflare D1 `leggiverso-db` (account, libri, argomenti, post, impostazioni)

## Cosa fa il Worker

| Percorso | Cosa fa |
|---|---|
| `POST /api/register`, `/api/login`, `/api/logout` | Account con email e password (PBKDF2), sessione in cookie sicuro per 60 giorni |
| `GET /api/data`, `PUT/DELETE /api/items/:tipo/:id` | Dati dell'utente su D1, un documento per libro, argomento e post |
| `GET /api/books/search?q=` | Cerca su Open Library e Google Books (titolo, autore o ISBN) e unisce i risultati |

Nella Libreria, **Importa** accetta una lista incollata, un PDF (letto sul dispositivo con PDF.js, in `public/vendor/pdfjs`, licenza Apache 2.0), un file .txt/.csv (anche Goodreads o Anobii) o, con Claude attivo, la foto di una lista o di uno scaffale: cerca ogni libro e li aggiunge tutti dopo il tuo controllo.
| `GET /cal/<token>.ics` | Calendario personale con i promemoria, da sottoscrivere sul telefono |
| `POST /api/ai` | Caption, scatti, idee e riconoscimento della copertina con Claude (facoltativo) |

## Pubblicazione (GitHub + Cloudflare)

Il database `leggiverso-db` esiste già sul tuo account Cloudflare, con le tabelle pronte,
e il suo id è già in `wrangler.jsonc`.

1. **GitHub**: crea un repository privato `leggiverso` e carica questi file.
   Dal Mac, nella cartella del progetto:
   ```bash
   git init && git add . && git commit -m "Leggiverso 1.0"
   gh repo create davidegilio99/leggiverso --private --source=. --push
   ```
2. **Cloudflare**: Workers & Pages › Crea › Importa un repository › `davidegilio99/leggiverso`.
   Lascia i valori proposti (il comando di deploy è `npx wrangler deploy`) e conferma.
   Ogni `git push` ripubblica l'app da sola.
3. L'app sarà su `https://leggiverso.<tuo-sottodominio>.workers.dev`.
   Aprila dal telefono e, da Safari, *Condividi › Aggiungi alla schermata Home*.

### Variabili facoltative (Workers › leggiverso › Impostazioni › Variabili e segreti)

| Nome | A cosa serve |
|---|---|
| `INVITE_CODE` | Se impostato, per creare un account serve questo codice (così non si iscrive chiunque trovi il link) |
| `ANTHROPIC_API_KEY` | Attiva i pulsanti con Claude: caption, lista scatti, idee, foto della copertina |
| `AI_MODEL` | Modello Claude da usare (predefinito `claude-haiku-5-5`) |
| `GOOGLE_BOOKS_KEY` | Chiave Google Books, utile solo se le ricerche diventano tante |

Aggiungili come **segreti** (cifrati), non nel codice.

## Prove in locale

```bash
npm install
npm run db:init:local
npm run dev        # http://localhost:8787
```

Per le prove con Claude o il codice invito, copia `.dev.vars.example` in `.dev.vars`.

## Date letterarie

Il Piano mostra (attivabile) giornate del libro e fiere da `public/litdates.js`, più le date aggiunte dall'utente. Le fiere con date variabili vanno aggiornate ogni anno nell'elenco `EVENTS` (solo date confermate dagli organizzatori). Finiscono anche nel calendario del telefono, con avviso configurabile in Impostazioni › Notifiche.

## Promemoria

In Impostazioni › *Collega al calendario del telefono* c'è il link personale `webcal://…`.
Su iPhone si sottoscrive con un tocco; su Google Calendar si aggiunge da computer con *Da URL*.
Ogni post crea un evento «Prepara» e uno «Pubblica» con le notifiche scelte, più il riepilogo
del lunedì alle 9:00. Il calendario si aggiorna da solo quando cambi il piano.

## Backup

Impostazioni › Dati › *Esporta backup* scarica un file JSON; *Importa backup* lo ricarica
(aggiunge e aggiorna, non cancella nulla).
