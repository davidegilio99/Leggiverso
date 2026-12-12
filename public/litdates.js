// Leggiverso — calendario delle date letterarie
// Giornate del libro, fiere e date aggiunte dall'utente.
// Usato sia dall'app (import dinamico) sia dal Worker (calendario .ics).
// Le fiere con date variabili vanno aggiornate ogni anno in EVENTS.

// Giornate che cadono ogni anno nello stesso giorno (MM-GG)
export const FIXED = [
  { md: '01-27', title: 'Giorno della Memoria', fmt: 'Consigli a tema', idea: 'Libri per ricordare: Primo Levi, testimonianze e romanzi sulla Shoah.' },
  { md: '02-14', title: 'Giornata internazionale del dono dei libri', fmt: 'Domanda', idea: 'Qual è il libro che regaleresti a chi ami? Invita a donare un libro.' },
  { md: '02-21', title: 'Giornata internazionale della lingua madre', fmt: 'Approfondimento', idea: 'Parole intraducibili, dialetti in letteratura, autori che scrivono in più lingue.' },
  { md: '03-08', title: 'Giornata internazionale della donna', fmt: 'Consigli a tema', idea: 'Autrici da leggere almeno una volta, dalle classiche alle contemporanee.' },
  { md: '03-21', title: 'Giornata mondiale della poesia', fmt: 'Citazione', idea: 'Una poesia che ami, letta o fotografata, e la domanda: qual è la vostra?' },
  { md: '03-25', title: 'Dantedì', fmt: 'Citazione', idea: 'Un verso della Commedia e cosa ci dice oggi.' },
  { md: '04-02', title: 'Giornata internazionale del libro per ragazzi', fmt: 'Consigli a tema', idea: 'I libri della tua infanzia e quelli da far leggere oggi (è il compleanno di Andersen).' },
  { md: '04-23', title: 'Giornata mondiale del libro e del diritto d’autore', fmt: 'Domanda', idea: 'Il libro che ti ha cambiato la vita. Da oggi parte anche Il Maggio dei Libri.' },
  { md: '04-25', title: 'Festa della Liberazione', fmt: 'Consigli a tema', idea: 'Romanzi sulla Resistenza: Fenoglio, Calvino, Viganò, Meneghello.' },
  { md: '06-16', title: 'Bloomsday', fmt: 'Approfondimento', idea: 'La giornata dell’Ulisse di Joyce: perché leggerlo (o perché ancora non ci sei riuscito).' },
  { md: '08-09', title: 'Book Lovers Day', fmt: 'Dietro le quinte', idea: 'La tua libreria, il tuo angolo lettura, le abitudini da lettore.' },
  { md: '09-06', title: 'Read a Book Day', fmt: 'Domanda', idea: 'Cosa state leggendo in questo momento? Raccogli i consigli nei commenti.' },
  { md: '09-08', title: 'Giornata internazionale dell’alfabetizzazione', fmt: 'Approfondimento', idea: 'Leggere è un diritto: dati, iniziative e libri sul tema.' },
  { md: '09-30', title: 'Giornata internazionale della traduzione', fmt: 'Approfondimento', idea: 'Le traduzioni che hanno fatto la differenza e i traduttori da conoscere.' },
  { md: '10-31', title: 'Halloween', fmt: 'Consigli a tema', idea: 'Letture da brivido: gotico, horror e gialli per la notte più spaventosa.' },
  { md: '12-10', title: 'Consegna dei Premi Nobel', fmt: 'Approfondimento', idea: 'Il Nobel per la letteratura di quest’anno e un libro da cui iniziare.' },
];

// Fiere ed eventi con date che cambiano ogni anno (solo date confermate dagli organizzatori)
export const EVENTS = [
  { start: '2027-04-05', end: '2027-04-08', title: 'Bologna Children’s Book Fair', fmt: 'Consigli a tema', idea: 'La fiera mondiale del libro per ragazzi: illustrazione e novità da segnalare.' },
  { start: '2027-05-13', end: '2027-05-17', title: 'Salone del Libro di Torino', fmt: 'Dietro le quinte', idea: 'Racconta il Salone: novità, incontri, il bottino di libri (book haul).' },
];

const norm = (x) => String(x || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const lastWord = (x) => norm(x).split(' ').pop();

function* daysBetween(from, to) {
  const [y, m, d] = from.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  for (;;) {
    const s = t.toISOString().slice(0, 10);
    if (s > to) return;
    yield s;
    t.setUTCDate(t.getUTCDate() + 1);
  }
}

/**
 * Date letterarie tra from e to (YYYY-MM-DD, inclusi).
 * opts: { days, custom: [{ id, title, date, yearly, note }] }
 * Ritorna [{ date, kind: 'day'|'event'|'custom', title, idea, fmt, start, end, first }]
 */
export function litForRange(from, to, opts = {}) {
  const o = { days: true, custom: [], ...opts };
  const fixed = new Map(), custom = new Map();
  if (o.days) for (const f of FIXED) fixed.set(f.md, [...(fixed.get(f.md) || []), f]);
  for (const c of o.custom || []) {
    if (!c || !/^\d{4}-\d{2}-\d{2}$/.test(c.date || '')) continue;
    const key = c.yearly ? c.date.slice(5) : c.date;
    custom.set(key, [...(custom.get(key) || []), c]);
  }
  const out = [];
  for (const d of daysBetween(from, to)) {
    const md = d.slice(5);
    for (const f of fixed.get(md) || []) out.push({ date: d, kind: 'day', title: f.title, idea: f.idea, fmt: f.fmt });
    if (o.days) for (const e of EVENTS) if (d >= e.start && d <= e.end) out.push({ date: d, kind: 'event', title: e.title, idea: e.idea, fmt: e.fmt, start: e.start, end: e.end, first: d === e.start });
    for (const c of [...(custom.get(md) || []).filter((x) => x.yearly), ...(custom.get(d) || []).filter((x) => !x.yearly)]) out.push({ date: d, kind: 'custom', id: c.id, title: c.title, idea: c.note || '', fmt: 'Altro' });
  }
  return out;
}
