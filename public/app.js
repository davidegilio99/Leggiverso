/* Leggiverso — app del piano editoriale */
'use strict';
(() => {
  // ---------- utilità ----------
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseD = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return ymd(d); };
  const today = () => ymd(new Date());
  const nowKey = () => { const d = new Date(); return `${today()}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const keyOf = (date, time) => `${date}T${time || '00:00'}`;
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  const GIORNI = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
  const GG = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'];
  const WEEK = [1, 2, 3, 4, 5, 6, 0];
  const fmtLong = (s) => { const d = parseD(s); return `${cap(GIORNI[d.getDay()])} ${d.getDate()} ${MESI[d.getMonth()]}`; };
  const fmtShort = (s) => { const d = parseD(s); return `${GG[d.getDay()]} ${d.getDate()} ${MESI[d.getMonth()].slice(0, 3)}`; };
  const relDay = (s) => (s === today() ? 'Oggi' : s === addDays(today(), 1) ? 'Domani' : s === addDays(today(), -1) ? 'Ieri' : fmtShort(s));
  const mondayOf = (s) => { const d = parseD(s).getDay(); return addDays(s, d === 0 ? -6 : 1 - d); };
  const debounce = (fn, ms) => { let t; const f = (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; f.now = () => { clearTimeout(t); fn(); }; f.cancel = () => clearTimeout(t); return f; };
  const safeCover = (u) => (typeof u === 'string' && (/^https:\/\//.test(u) || /^data:image\/(jpeg|png|webp);base64,/.test(u)) ? u : '');
  const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };

  const ICON = {
    check: '<svg viewBox="0 0 24 24"><path d="M5 12l5 5L20 7"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    cal: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    camera: '<svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
    send: '<svg viewBox="0 0 24 24"><path d="M5 12l14-7-5 15-3-6z"/></svg>',
    trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    copy: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    wand: '<svg viewBox="0 0 24 24"><path d="M15 4V2M15 10V8M11 6h2M17 6h2M4 20L14 10"/><path d="M19 13v2M18 14h2"/></svg>',
    barcode: '<svg viewBox="0 0 24 24"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 8v8M10 8v8M13 8v8M16 8v8"/></svg>',
    star: '<svg class="star" viewBox="0 0 24 24"><path d="M12 1 14 10 23 12 14 14 12 23 10 14 1 12 10 10Z"/></svg>',
    list: '<svg viewBox="0 0 24 24"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/></svg>',
    upload: '<svg viewBox="0 0 24 24"><path d="M12 16V4M7 9l5-5 5 5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>',
    sort: '<svg viewBox="0 0 24 24"><path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4"/></svg>',
  };

  const FORMATS = [
    { k: 'Recensione', for: 'book', shots: ['Copertina su sfondo pulito, luce naturale laterale', 'Pagina preferita con sottolineature o post-it', 'Flat lay: libro, tazza e segnalibro', 'Dorso sullo scaffale tra altri libri'] },
    { k: 'Citazione', for: 'book', shots: ['Primo piano della pagina con la frase evidenziata', 'Libro aperto tenuto in mano, sfondo sfocato'] },
    { k: 'Flat lay', for: 'book', shots: ['Vista dall’alto con oggetti che richiamano la storia', 'Variante verticale 4:5 per il feed'] },
    { k: 'Reel 3 motivi', for: 'book', shots: ['Apertura: la mano prende il libro dallo scaffale', 'Tre inquadrature, una per motivo', 'Chiusura: copertina con il testo sovrapposto'] },
    { k: 'Libro vs film', for: 'book', shots: ['Libro accanto a un elemento del film (biglietto, locandina stampata)', 'Carosello con le differenze principali'] },
    { k: 'Approfondimento', for: 'topic', shots: ['Copertina del carosello con un titolo forte', 'Foto di contesto: libri, scrivania, appunti'] },
    { k: 'Consigli a tema', for: 'any', shots: ['Pila dei libri consigliati con i dorsi leggibili', 'Una foto per ogni titolo'] },
    { k: 'Domanda', for: 'any', shots: ['Foto semplice con spazio per il testo della domanda'] },
    { k: 'Book haul', for: 'any', shots: ['Pila dei nuovi arrivi', 'Unboxing in sequenza'] },
    { k: 'Dietro le quinte', for: 'any', shots: ['Angolo lettura con luce calda', 'Mani che sfogliano, dettaglio degli appunti'] },
    { k: 'Altro', for: 'any', shots: [] },
  ];
  const FORMAT = Object.fromEntries(FORMATS.map((f) => [f.k, f]));
  const DEFAULTS = {
    days: [2, 4, 6], time: '18:30', goal: 3, prepDays: 1, prepTime: '10:00',
    steps: ['Scatta le foto', 'Grafica e ritocco', 'Scrivi la caption', 'Hashtag'],
    alerts: { prep: true, pub: true, pubBefore: 30, week: true, lit: true, litBefore: 3, custom: true },
    rub: {}, formats: Object.fromEntries(FORMATS.map((f) => [f.k, true])),
    hashtags: '#bookstagramitalia #libri #consiglidilettura #leggere',
    accent: '#343826', theme: 'auto', splash: true,
  };
  const ACCENTS = [['#343826', 'Verde bosco'], ['#a85a42', 'Terracotta'], ['#6e7556', 'Salvia'], ['#2a2a22', 'Inchiostro']];
  const COVER_COLORS = ['#5f7a8a', '#8e9a70', '#b5664d', '#343826', '#7a6a8a', '#a07850', '#6e7556'];

  // ---------- stato ----------
  const S = {
    config: {}, user: null, features: { ai: false }, calendar: '', lit: null,
    book: {}, topic: {}, post: {}, settings: {},
    tab: 'dashboard', cal: { month: null, sel: today(), mode: 'month' }, lib: { tab: 'books', q: '' },
  };
  const set = () => {
    const s = { ...DEFAULTS, ...S.settings };
    s.alerts = { ...DEFAULTS.alerts, ...(S.settings.alerts || {}) };
    s.formats = { ...DEFAULTS.formats, ...(S.settings.formats || {}) };
    s.rub = { ...(S.settings.rub || {}) };
    if (!Array.isArray(s.steps) || !s.steps.length) s.steps = DEFAULTS.steps;
    if (!Array.isArray(s.days)) s.days = DEFAULTS.days;
    return s;
  };
  const posts = () => Object.values(S.post);
  // date letterarie
  const litSet = () => ({ on: true, days: true, custom: [], ...(S.settings.lit || {}) });
  function litRange(from, to) {
    const L = litSet();
    if (!S.lit || !L.on) return [];
    try { return S.lit.litForRange(from, to, L); } catch { return []; }
  }
  const litByDay = (from, to) => { const m = {}; for (const it of litRange(from, to)) (m[it.date] ||= []).push(it); return m; };
  const shortRange = (a, b) => { const A = parseD(a), B = parseD(b); return A.getMonth() === B.getMonth() ? `${A.getDate()}–${B.getDate()} ${MESI[B.getMonth()]}` : `${A.getDate()} ${MESI[A.getMonth()]} – ${B.getDate()} ${MESI[B.getMonth()]}`; };
  function litRow(it) {
    const k = it.kind === 'event' ? `Fiera · ${shortRange(it.start, it.end)}` : it.kind === 'custom' ? 'La tua data' : 'Giornata';
    return `<div class="lit"><span class="lit-k">${ICON.star} ${esc(k)}</span><b>${esc(it.title)}</b>${it.idea ? `<p class="small muted">${esc(it.idea)}</p>` : ''}
      <button class="btn small soft" type="button" data-action="lit-post" data-date="${esc(it.date)}" data-title="${esc(it.title)}" data-fmt="${esc(it.fmt || 'Altro')}" data-idea="${esc(it.idea || '')}" style="align-self:flex-start">${ICON.plus} Crea un post</button></div>`;
  }
  const enabledFormats = () => FORMATS.filter((f) => set().formats[f.k] !== false);
  const ready = (p) => set().steps.every((s) => (p.checks || {})[s]);
  const progress = (p) => { const st = set().steps; return { n: st.filter((s) => (p.checks || {})[s]).length, total: st.length }; };
  const sourceOf = (p) => (p.sourceType === 'book' ? S.book[p.sourceId] : p.sourceType === 'topic' ? S.topic[p.sourceId] : null);
  const sourceName = (p) => (sourceOf(p) || {}).title || '';
  const pubKey = (p) => keyOf(p.pubDate, p.pubTime || set().time);
  function status(p) {
    if (p.done) return { k: 'done', t: 'Pubblicato' };
    if (!p.pubDate) return { k: 'idea', t: 'Idea' };
    if (pubKey(p) < nowKey()) return { k: 'late', t: 'In ritardo' };
    if (ready(p)) return { k: 'ready', t: 'Pronto' };
    return { k: 'plan', t: 'Programmato' };
  }
  const postsOf = (kind, id) => posts().filter((p) => p.sourceType === kind && p.sourceId === id);
  function countLabel(list) {
    if (!list.length) return '';
    const d = list.filter((p) => p.done).length, pl = list.filter((p) => !p.done && p.pubDate).length, i = list.filter((p) => !p.done && !p.pubDate).length;
    return [d && `${d} pubblicat${d === 1 ? 'o' : 'i'}`, pl && `${pl} programmat${pl === 1 ? 'o' : 'i'}`, i && `${i} ide${i === 1 ? 'a' : 'e'}`].filter(Boolean).join(' · ');
  }

  // ---------- rete e salvataggio ----------
  async function api(path, opts = {}) {
    const o = { method: opts.method || 'GET', headers: { 'x-requested-with': 'leggiverso' }, credentials: 'same-origin' };
    if (opts.body !== undefined) { o.headers['content-type'] = 'application/json'; o.body = JSON.stringify(opts.body); }
    let r;
    try { r = await fetch(path, o); } catch { const e = new Error('Connessione assente'); e.status = 0; throw e; }
    let d = null;
    try { d = await r.json(); } catch {}
    if (!r.ok) { const e = new Error((d && d.error) || `Errore ${r.status}`); e.status = r.status; throw e; }
    return d;
  }

  const queue = new Map();
  let flushing = false, retryT = null, syncT = null;
  function showSync(text, isErr, hideAfter) {
    const el = $('#sync');
    el.textContent = text; el.classList.toggle('err', !!isErr); el.hidden = false;
    clearTimeout(syncT);
    if (hideAfter) syncT = setTimeout(() => { el.hidden = true; }, hideAfter);
  }
  function persist(kind, obj) { queue.set(`${kind}/${obj.id}`, { kind, id: obj.id, data: obj }); flush(); }
  function persistDelete(kind, id) { queue.set(`${kind}/${id}`, { kind, id, del: true }); flush(); }
  async function flush() {
    if (flushing) return;
    flushing = true;
    clearTimeout(retryT);
    showSync('Salvataggio…');
    while (queue.size) {
      const [k, job] = queue.entries().next().value;
      try {
        if (job.del) await api(`/api/items/${job.kind}/${job.id}`, { method: 'DELETE' });
        else await api(`/api/items/${job.kind}/${job.id}`, { method: 'PUT', body: job.data });
        if (queue.get(k) === job) queue.delete(k);
      } catch (e) {
        if (e.status === 401) { flushing = false; return sessionExpired(); }
        if (e.status >= 400 && e.status < 500 && e.status !== 429) { queue.delete(k); toast(`Non salvato: ${e.message}`); continue; }
        break;
      }
    }
    flushing = false;
    if (queue.size) { showSync('Non salvato · riprovo', true); retryT = setTimeout(flush, 5000); }
    else showSync('Salvato', false, 1200);
  }
  window.addEventListener('online', flush);
  window.addEventListener('beforeunload', (e) => { if (queue.size) { e.preventDefault(); e.returnValue = ''; } });

  function savePost(p) { const o = { ...p, updated: Date.now() }; S.post[o.id] = o; persist('post', o); refresh(); return o; }
  function saveBook(b) { const o = { ...b, updated: Date.now() }; S.book[o.id] = o; persist('book', o); refresh(); return o; }
  function saveTopic(t) { const o = { ...t, updated: Date.now() }; S.topic[o.id] = o; persist('topic', o); refresh(); return o; }
  function saveSettings(patch) { S.settings = { ...S.settings, ...patch }; persist('settings', { ...S.settings, id: 'main' }); applyLook(); refresh(); }
  function removeItem(kind, id) { const old = S[kind][id]; delete S[kind][id]; persistDelete(kind, id); refresh(); return old; }
  const restore = (kind, obj) => ({ post: savePost, book: saveBook, topic: saveTopic }[kind](obj));

  // ---------- avvisi ----------
  let toastT;
  function toast(msg, action, label = 'Annulla', ms = 5000) {
    const el = $('#toast');
    el.innerHTML = `<span>${esc(msg)}</span>${action ? `<button type="button">${esc(label)}</button>` : ''}`;
    el.hidden = false;
    if (action) el.querySelector('button').onclick = () => { el.hidden = true; action(); };
    clearTimeout(toastT);
    toastT = setTimeout(() => { el.hidden = true; }, ms);
  }
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); toast('Copiato negli appunti'); }
    catch {
      const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); toast('Copiato negli appunti'); } catch { toast('Copia non riuscita'); }
      t.remove();
    }
  }

  // ---------- aspetto ----------
  function applyLook() {
    const s = set();
    store.set('lv_theme', s.theme); store.set('lv_splash', s.splash ? '1' : '0');
    const dark = s.theme === 'dark' || (s.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
    const root = document.documentElement;
    root.dataset.theme = dark ? 'dark' : 'light';
    const darkAccent = ['#343826', '#2a2a22', '#6e7556'].includes(s.accent);
    const accent = dark && darkAccent ? '#c9d3ac' : s.accent;
    root.style.setProperty('--accent', accent);
    root.style.setProperty('--on-accent', dark && darkAccent ? '#1b1d15' : '#fbf6ee');
    store.set('lv_accent', accent);
    const meta = $('meta[name="theme-color"]'); if (meta) meta.content = dark ? '#1b1d15' : '#f2e8da';
  }
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => { if (set().theme === 'auto') applyLook(); });

  function coverHtml(b, cls = '') {
    const url = safeCover(b && b.cover);
    if (url) return `<img class="cover ${cls}" src="${esc(url)}" alt="" loading="lazy" referrerpolicy="no-referrer" data-title="${esc(b.title || '')}">`;
    return drawnCover(b ? b.title : '', cls);
  }
  function drawnCover(title, cls = '') {
    let h = 0; for (const c of String(title || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return `<span class="cover drawn ${cls}" style="background:${COVER_COLORS[h % COVER_COLORS.length]}" aria-hidden="true">${esc(String(title || '').slice(0, 40))}</span>`;
  }
  document.addEventListener('error', (e) => {
    const img = e.target;
    if (img instanceof HTMLImageElement && img.classList.contains('cover')) {
      const cls = [...img.classList].filter((c) => c !== 'cover').join(' ');
      img.outerHTML = drawnCover(img.dataset.title, cls);
    }
  }, true);

  // ---------- apertura ----------
  const splash = $('#splash');
  let splashDone = null;
  function playSplash(minMs = 2400) {
    splash.hidden = false; splash.classList.remove('out');
    for (const el of $$('.lv-logo,.lv-word,.lv-sub,.lv-line,.lv-hint', splash)) { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; }
    return new Promise((res) => {
      let ok = false;
      const end = () => { if (ok) return; ok = true; splash.classList.add('out'); setTimeout(() => { splash.hidden = true; res(); }, 450); };
      splashDone = end;
      setTimeout(end, minMs);
    });
  }
  splash.addEventListener('click', () => splashDone && splashDone());

  // ---------- accesso ----------
  function sessionExpired() {
    S.user = null; queue.clear();
    $('#app').hidden = true; closeAllSheets();
    renderAuth('login', 'La sessione è scaduta: accedi di nuovo.');
  }
  function renderAuth(mode = 'login', message = '') {
    const el = $('#auth');
    el.hidden = false;
    const reg = mode === 'register';
    el.innerHTML = `
      <img class="auth-logo" src="/logo.webp" alt="Logo Leggiverso" width="120" height="120">
      <div class="stack" style="align-items:center;gap:14px"><h1>LEGGIVERSO</h1><p class="tag">Il piano editoriale</p></div>
      <form class="auth-box" id="auth-form" novalidate>
        <div class="seg" role="group" aria-label="Accesso">
          <button type="button" data-mode="login" aria-pressed="${!reg}">Accedi</button>
          <button type="button" data-mode="register" aria-pressed="${reg}">Crea account</button>
        </div>
        ${reg ? '<label class="field"><span>Nome</span><input class="input" name="name" autocomplete="name" required maxlength="60"></label>' : ''}
        <label class="field"><span>Email</span><input class="input" name="email" type="email" autocomplete="email" inputmode="email" required></label>
        <label class="field"><span>Password${reg ? ' (almeno 8 caratteri)' : ''}</span><input class="input" name="password" type="password" autocomplete="${reg ? 'new-password' : 'current-password'}" required minlength="${reg ? 8 : 1}"></label>
        ${reg && S.config.invite ? '<label class="field"><span>Codice invito</span><input class="input" name="invite" autocomplete="off" required></label>' : ''}
        <p class="form-error" id="auth-error">${esc(message)}</p>
        <button class="btn dark block" type="submit">${reg ? 'Crea account' : 'Accedi'}</button>
        <p class="small muted" style="text-align:center">I tuoi libri e il tuo piano vengono salvati nel tuo account, su qualsiasi dispositivo.</p>
      </form>`;
    $$('[data-mode]', el).forEach((b) => (b.onclick = () => renderAuth(b.dataset.mode)));
    $('#auth-form').onsubmit = async (e) => {
      e.preventDefault();
      const f = e.target, data = Object.fromEntries(new FormData(f));
      const btn = f.querySelector('[type=submit]');
      btn.disabled = true;
      try {
        await api(reg ? '/api/register' : '/api/login', { method: 'POST', body: data });
        await enterApp();
      } catch (err) {
        $('#auth-error').textContent = err.message;
        btn.disabled = false;
      }
    };
    setTimeout(() => el.querySelector('input')?.focus(), 50);
  }

  async function loadData() {
    const d = await api('/api/data');
    S.book = d.book || {}; S.topic = d.topic || {}; S.post = d.post || {}; S.settings = d.settings || {};
    applyLook();
  }
  async function enterApp() {
    const me = await api('/api/me');
    S.user = me.user; S.features = me.features || {}; S.calendar = me.calendar || '';
    const litP = import('/litdates.js').then((m) => { S.lit = m; }).catch(() => { S.lit = null; });
    await Promise.all([loadData(), litP]);
    $('#auth').hidden = true; $('#app').hidden = false;
    route();
  }

  async function boot() {
    if (history.state && history.state.lvSheet) history.replaceState(null, '');
    const wantSplash = store.get('lv_splash') !== '0';
    const splashP = wantSplash ? playSplash(2400) : Promise.resolve();
    let next;
    try {
      S.config = await api('/api/config');
      try { await enterApp(); next = null; }
      catch (e) { if (e.status === 401) next = () => renderAuth('login'); else throw e; }
    } catch (e) {
      next = () => { $('#auth').hidden = false; $('#auth').innerHTML = `<img class="auth-logo" src="/logo.webp" alt=""><p class="form-error" style="text-align:center">Impossibile raggiungere il server: ${esc(e.message)}</p><button class="btn dark" type="button" onclick="location.reload()">Riprova</button>`; };
    }
    await splashP;
    if (next) next();
  }

  // ---------- navigazione ----------
  const TABS = ['dashboard', 'piano', 'libri', 'impostazioni'];
  function route() {
    const h = location.hash.slice(1);
    S.tab = TABS.includes(h) ? h : 'dashboard';
    for (const t of TABS) $(`#v-${t}`).hidden = t !== S.tab;
    for (const a of $$('.tabbar a')) { if (a.dataset.tab === S.tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }
    refresh();
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  function refresh() {
    if (!S.user) return;
    ({ dashboard: renderDashboard, piano: renderPiano, libri: renderLibri, impostazioni: renderSettings }[S.tab])();
  }

  // ---------- dashboard ----------
  function countdown(p) {
    const [y, m, d] = p.pubDate.split('-').map(Number);
    const [h, mi] = (p.pubTime || set().time).split(':').map(Number);
    const diff = new Date(y, m - 1, d, h, mi) - new Date();
    if (diff < 0) return 'in ritardo';
    if (diff < 3600e3) return `tra ${Math.max(1, Math.round(diff / 60e3))} min`;
    if (diff < 24 * 3600e3) return `tra ${Math.round(diff / 3600e3)} ore`;
    const days = Math.round((parseD(p.pubDate) - parseD(today())) / 864e5);
    return days === 1 ? 'domani' : `tra ${days} giorni`;
  }
  function tasks() {
    const s = set(), now = nowKey(), horizon = addDays(today(), 3), out = [];
    for (const p of posts()) {
      if (p.done || !p.pubDate) continue;
      if (p.prepDate && !ready(p) && p.prepDate <= horizon) {
        const k = keyOf(p.prepDate, p.prepTime || s.prepTime);
        const missing = s.steps.filter((x) => !(p.checks || {})[x]);
        out.push({ type: 'prep', p, k, late: k < now, when: `${relDay(p.prepDate)} ${p.prepTime || s.prepTime}`, what: missing.join(', ') });
      }
      if (p.pubDate <= horizon) {
        const k = pubKey(p);
        out.push({ type: 'pub', p, k, late: k < now, when: `${relDay(p.pubDate)} ${p.pubTime || s.time}`, what: 'Pubblica' });
      }
    }
    return out.sort((a, b) => a.k.localeCompare(b.k)).slice(0, 6);
  }
  function renderDashboard() {
    const s = set(), t = today(), month = t.slice(0, 7);
    const upcoming = posts().filter((p) => !p.done && p.pubDate && pubKey(p) >= nowKey()).sort((a, b) => pubKey(a).localeCompare(pubKey(b)));
    const next = upcoming[0];
    const td = tasks();
    const inMonth = posts().filter((p) => p.pubDate && p.pubDate.startsWith(month));
    const doneM = inMonth.filter((p) => p.done).length;
    const ideas = posts().filter((p) => !p.done && !p.pubDate).length;
    const pct = inMonth.length ? Math.round((doneM / inMonth.length) * 100) : 0;
    // settimane del mese
    const [y, m] = month.split('-').map(Number);
    const last = new Date(y, m, 0).getDate();
    const weeks = [];
    let start = `${month}-01`;
    while (start.slice(0, 7) === month) {
      const sun = addDays(mondayOf(start), 6);
      const end = sun.slice(0, 7) === month ? sun : `${month}-${pad(last)}`;
      const list = inMonth.filter((p) => p.pubDate >= start && p.pubDate <= end);
      weeks.push({ label: `${Number(start.slice(8))}–${Number(end.slice(8))}`, plan: list.length, done: list.filter((p) => p.done).length, now: t >= start && t <= end });
      start = addDays(end, 1);
    }
    const maxPlan = Math.max(s.goal, ...weeks.map((w) => w.plan), 1);
    const name = (S.user.name || '').split(' ')[0];

    let hero;
    if (next) {
      const pr = progress(next);
      hero = `<button class="hero" type="button" data-action="open-post" data-id="${esc(next.id)}">
        <span class="between" style="align-items:center"><span class="k">Prossima pubblicazione</span><span class="pill">${esc(countdown(next))}</span></span>
        <span><span class="when">${esc(fmtLong(next.pubDate))} · ${esc(next.pubTime || s.time)} · ${esc(next.format || '')}</span><h2>${esc(next.title || 'Senza titolo')}</h2></span>
        <span class="steps">${s.steps.map((x) => `<span class="${(next.checks || {})[x] ? 'ok' : ''}">${(next.checks || {})[x] ? '✓' : '○'} ${esc(x)}</span>`).join('')}</span>
        <span class="row"><span class="bar" style="flex:1"><i style="width:${pr.total ? (pr.n / pr.total) * 100 : 0}%"></i></span><span class="small" style="color:var(--hero-soft);font-weight:600">${pr.n} di ${pr.total} pronti</span></span>
      </button>`;
    } else {
      hero = `<div class="hero"><span class="k">Prossima pubblicazione</span><h2>Nessun post in programma</h2>
        <span class="small" style="color:var(--hero-soft)">${ideas ? `Hai ${ideas} ${ideas === 1 ? 'idea' : 'idee'} da mettere in calendario.` : 'Aggiungi un libro o un’idea per iniziare.'}</span>
        <span class="row" style="flex-wrap:wrap">${ideas ? '<button class="btn small" type="button" data-action="autoplan">Auto-pianifica</button>' : '<button class="btn small" type="button" data-action="add-book">Aggiungi un libro</button>'}</span></div>`;
    }

    $('#v-dashboard').innerHTML = `
      <header class="view-head">
        <div><p class="brand">LEGGIVERSO</p><h1 class="h1">Dashboard</h1><p class="small muted" style="font-weight:600;margin-top:4px">${esc(fmtLong(t))}${name ? ` · ciao ${esc(name)}` : ''}</p></div>
        <button class="dash-logo" type="button" data-action="replay-splash" aria-label="Rivedi l'apertura"><img src="/logo.webp" alt="Logo Leggiverso" width="72" height="72"></button>
      </header>
      ${hero}
      <section class="stack" aria-labelledby="todo-h">
        <div class="between"><h2 class="section-title" id="todo-h">Da fare</h2><span class="small muted">più urgenti prima</span></div>
        ${td.length ? td.map(taskRow).join('') : '<p class="empty">Niente di urgente nei prossimi giorni.</p>'}
      </section>
      ${upcomingLitHtml()}
      <section class="panel stack" aria-labelledby="trend-h">
        <div class="between"><h2 class="section-title" id="trend-h">Andamento di ${MESI[m - 1]}</h2><b style="color:var(--terra-ink)">${doneM} / ${inMonth.length}</b></div>
        <div class="progress" role="img" aria-label="${doneM} pubblicati su ${inMonth.length} pianificati"><i style="width:${pct}%"></i></div>
        <div class="stats"><span><b>${doneM}</b> pubblicati</span><span><b>${upcoming.filter((p) => p.pubDate.startsWith(month)).length}</b> in programma</span><span><b>${ideas}</b> idee</span><span>obiettivo <b>${s.goal}</b>/settimana</span></div>
        <div class="weeks" style="--n:${weeks.length}">${weeks.map((w) => `<div class="w"><div class="col"><div class="plan" style="height:${Math.max(4, (w.plan / maxPlan) * 48)}px"><div class="done" style="height:${w.plan ? (w.done / w.plan) * 100 : 0}%"></div></div></div><span style="${w.now ? 'color:var(--terra-ink);font-weight:700' : ''}">${w.label}</span></div>`).join('')}</div>
      </section>
      <form class="quick" id="quick-form" autocomplete="off">
        <input class="input" name="q" placeholder="Annota un’idea al volo…" aria-label="Nuova idea" maxlength="140">
        <button class="btn dark" type="submit">Salva</button>
      </form>`;
    $('#quick-form').onsubmit = (e) => {
      e.preventDefault();
      const v = e.target.q.value.trim();
      if (!v) return;
      const p = savePost(newPost({ title: v, format: 'Altro' }));
      toast('Idea salvata nel Piano', () => openPost(p.id), 'Apri');
    };
  }
  function upcomingLitHtml() {
    const t = today(), list = [], seen = new Set();
    for (const it of litRange(t, addDays(t, 21))) {
      const key = `${it.kind}|${it.title}`;
      if (seen.has(key)) continue;
      seen.add(key); list.push(it);
    }
    if (!list.length) return '';
    const when = (it) => { const n = Math.round((parseD(it.date) - parseD(t)) / 864e5); return it.kind === 'event' && it.date === t && !it.first ? 'in corso' : n === 0 ? 'oggi' : n === 1 ? 'domani' : `tra ${n} giorni`; };
    return `<section class="stack" aria-labelledby="lit-h">
      <div class="between"><h2 class="section-title" id="lit-h">Date letterarie in arrivo</h2><a class="small" href="#piano" style="font-weight:700">Piano</a></div>
      ${list.slice(0, 3).map((it) => `<div class="list-row"><span class="lit-day"><b>${parseD(it.date).getDate()}</b><small>${MESI[parseD(it.date).getMonth()].slice(0, 3)}</small></span>
        <span class="main"><span class="t">${esc(it.title)}</span><span class="s">${esc(when(it))}${it.kind === 'event' ? ` · ${esc(shortRange(it.start, it.end))}` : it.kind === 'custom' ? ' · la tua data' : ''}</span></span>
        <button class="btn soft small" type="button" data-action="lit-post" data-date="${esc(it.date)}" data-title="${esc(it.title)}" data-fmt="${esc(it.fmt || 'Altro')}" data-idea="${esc(it.idea || '')}">+ Post</button></div>`).join('')}
    </section>`;
  }
  function taskRow(t) {
    const tag = t.late ? '<span class="chip late">In ritardo</span>' : t.type === 'prep' ? '<span class="chip prep">Prepara</span>' : '<span class="chip pub">Pubblica</span>';
    const label = t.type === 'prep' ? 'Segna tutto come pronto' : 'Segna come pubblicato';
    return `<div class="list-row">
      <button class="check-btn" type="button" data-action="task-done" data-type="${t.type}" data-id="${esc(t.p.id)}" aria-label="${label}: ${esc(t.p.title)}"><span class="check">${ICON.check}</span></button>
      <button class="main" type="button" data-action="open-post" data-id="${esc(t.p.id)}"><span class="t">${esc(t.p.title || 'Senza titolo')}</span><span class="s">${esc(t.when)} · ${esc(t.what)}</span></button>
      ${tag}</div>`;
  }

  // ---------- piano ----------
  function byDay() {
    const pub = {}, prep = {};
    for (const p of posts()) {
      if (p.pubDate) (pub[p.pubDate] ||= []).push(p);
      if (p.prepDate && !p.done && p.pubDate) (prep[p.prepDate] ||= []).push(p);
    }
    return { pub, prep };
  }
  function dayEvents(d, maps) {
    const s = set();
    const ev = [
      ...(maps.prep[d] || []).map((p) => ({ p, kind: 'prep', time: p.prepTime || s.prepTime })),
      ...(maps.pub[d] || []).map((p) => ({ p, kind: 'pub', time: p.pubTime || s.time })),
    ];
    return ev.sort((a, b) => a.time.localeCompare(b.time));
  }
  function evRow(e) {
    const done = e.kind === 'pub' && e.p.done;
    const style = e.kind === 'prep' ? 'background:var(--sage-soft);color:var(--sage-ink)' : done ? 'background:var(--soft);color:var(--muted)' : 'background:var(--terra-soft);color:var(--terra-ink)';
    const k = e.kind === 'prep' ? `Prepara · ${progress(e.p).n}/${progress(e.p).total}` : done ? 'Pubblicato' : 'Pubblica';
    return `<button class="ev" type="button" data-action="open-post" data-id="${esc(e.p.id)}"><span class="time" style="${style}">${esc(e.time)}</span><span class="txt"><small>${k}</small><b>${esc(e.p.title || 'Senza titolo')}</b></span>${ICON.next}</button>`;
  }
  function renderPiano() {
    const c = S.cal;
    if (!c.month) c.month = today().slice(0, 7);
    const [y, m] = c.month.split('-').map(Number);
    const maps = byDay();
    const litOn = !!S.lit && litSet().on;
    let body;
    if (c.mode === 'month') {
      const first = `${c.month}-01`;
      const offset = (parseD(first).getDay() + 6) % 7;
      const daysIn = new Date(y, m, 0).getDate();
      const start = addDays(first, -offset);
      const cells = Math.ceil((offset + daysIn) / 7) * 7;
      const lit = litByDay(start, addDays(start, cells - 1));
      let html = '';
      for (let i = 0; i < cells; i++) {
        const d = addDays(start, i);
        const pubs = maps.pub[d] || [], preps = maps.prep[d] || [], lits = lit[d] || [];
        const cls = ['day', d.slice(0, 7) !== c.month && 'out', d === today() && 'today', d === c.sel && 'sel'].filter(Boolean).join(' ');
        const label = `${fmtLong(d)}${pubs.length ? `, ${pubs.length} da pubblicare` : ''}${preps.length ? `, ${preps.length} da preparare` : ''}${lits.length ? `, ${lits.map((x) => x.title).join(', ')}` : ''}`;
        html += `<button class="${cls}" type="button" data-action="cal-pick" data-date="${d}" aria-label="${esc(label)}" aria-pressed="${d === c.sel}" data-drop="${d}">${Number(d.slice(8))}<span class="dots">${pubs.slice(0, 3).map((p) => `<i class="${p.done ? 'dot-done' : 'dot-pub'}"></i>`).join('')}${preps.length ? '<i class="dot-prep"></i>' : ''}${lits.length ? '<i class="dot-lit"></i>' : ''}</span></button>`;
      }
      body = `<div><div class="cal-head" aria-hidden="true">${['L', 'M', 'M', 'G', 'V', 'S', 'D'].map((x) => `<span>${x}</span>`).join('')}</div><div class="cal" style="margin-top:6px">${html}</div></div>`;
    } else {
      const mon = mondayOf(c.sel);
      const lit = litByDay(mon, addDays(mon, 6));
      body = `<div class="stack">${Array.from({ length: 7 }, (_, i) => {
        const d = addDays(mon, i), ev = dayEvents(d, maps);
        return `<div class="week-day ${d === today() ? 'today' : ''}"><h3>${esc(fmtLong(d))}</h3>${(lit[d] || []).map(litRow).join('')}${ev.length ? ev.map(evRow).join('') : (lit[d] || []).length ? '' : `<button class="btn ghost small" type="button" data-action="new-post-on" data-date="${d}" style="align-self:flex-start">${ICON.plus} Aggiungi</button>`}</div>`;
      }).join('')}</div>`;
    }
    const sel = c.sel, ev = dayEvents(sel, maps), selLit = c.mode === 'month' ? litRange(sel, sel) : [];
    const ideas = posts().filter((p) => !p.done && !p.pubDate).sort((a, b) => (b.created || 0) - (a.created || 0));
    const title = c.mode === 'month' ? `${cap(MESI[m - 1])} ${y}` : `Settimana del ${Number(mondayOf(sel).slice(8))} ${MESI[parseD(mondayOf(sel)).getMonth()]}`;
    $('#v-piano').innerHTML = `
      <header class="view-head"><h1 class="h1">Piano</h1><button class="btn primary" type="button" data-action="autoplan">${ICON.wand} Auto-pianifica</button></header>
      <div class="between" style="align-items:center">
        <div class="row" style="gap:4px"><button class="icon-btn" type="button" data-action="cal-prev" aria-label="Precedente">${ICON.back}</button><h2 style="font-size:17px;font-weight:700;margin:0 4px">${esc(title)}</h2><button class="icon-btn" type="button" data-action="cal-next" aria-label="Successivo">${ICON.next}</button></div>
        <div class="seg" role="group" aria-label="Vista" style="flex:none"><button type="button" data-action="cal-mode" data-mode="month" aria-pressed="${c.mode === 'month'}">Mese</button><button type="button" data-action="cal-mode" data-mode="week" aria-pressed="${c.mode === 'week'}">Sett.</button></div>
      </div>
      <div class="legend"><span><i class="dot-pub"></i>Pubblica</span><span><i class="dot-prep"></i>Prepara</span><span><i class="dot-done"></i>Pubblicato</span>${S.lit ? `<button class="lit-toggle" type="button" data-action="toggle-lit" aria-pressed="${litOn}"><i class="dot-lit"></i>Date letterarie</button>` : ''}<button class="btn ghost small" type="button" data-action="cal-today" style="margin-left:auto;min-height:28px">Oggi</button></div>
      ${body}
      ${c.mode === 'month' ? `<section class="panel stack" aria-live="polite">
        <div class="between"><h2 class="section-title" style="font-size:16px">${esc(fmtLong(sel))}</h2><span class="small muted">${!ev.length ? 'nessun post' : ev.length === 1 ? '1 attività' : `${ev.length} attività`}</span></div>
        ${selLit.map(litRow).join('')}
        ${ev.map(evRow).join('')}
        <button class="btn small" type="button" data-action="new-post-on" data-date="${sel}" style="align-self:flex-start">${ICON.plus} Nuovo post in questo giorno</button>
      </section>` : ''}
      <section class="stack">
        <div class="between"><h2 class="section-title" style="font-size:16px">Idee da pianificare</h2><span class="small muted">${ideas.length ? 'tocca per mettere in calendario' : ''}</span></div>
        ${ideas.length ? `<div class="hscroll">${ideas.map((p) => `<button class="idea-card" type="button" data-action="schedule-idea" data-id="${esc(p.id)}" draggable="true" data-drag="${esc(p.id)}"><span class="chip">${esc(p.format || 'Idea')}</span><b>${esc(p.title || 'Senza titolo')}</b></button>`).join('')}</div>`
          : `<p class="empty">Nessuna idea in attesa. <button class="btn ghost small" type="button" data-action="generate">Genera idee dai libri</button></p>`}
      </section>`;
  }
  // trascina un'idea su un giorno (computer e tablet)
  document.addEventListener('dragstart', (e) => { const el = e.target.closest?.('[data-drag]'); if (el) e.dataTransfer.setData('text/plain', el.dataset.drag); });
  document.addEventListener('dragover', (e) => { const d = e.target.closest?.('[data-drop]'); if (d) { e.preventDefault(); d.classList.add('drop'); } });
  document.addEventListener('dragleave', (e) => { const d = e.target.closest?.('[data-drop]'); if (d) d.classList.remove('drop'); });
  document.addEventListener('drop', (e) => {
    const d = e.target.closest?.('[data-drop]'); if (!d) return;
    e.preventDefault();
    const p = S.post[e.dataTransfer.getData('text/plain')];
    if (p) { scheduleOn(p, d.dataset.drop, set().time); S.cal.sel = d.dataset.drop; refresh(); }
  });
  function scheduleOn(p, date, time) {
    const s = set();
    return savePost({ ...p, pubDate: date, pubTime: time || s.time, prepDate: addDays(date, -s.prepDays), prepTime: s.prepTime });
  }
  function autoPlan() {
    const s = set();
    const days = s.days.length ? s.days : DEFAULTS.days;
    const pool = posts().filter((p) => !p.pubDate && !p.done).sort((a, b) => (a.created || 0) - (b.created || 0));
    if (!pool.length) return toast('Nessuna idea da pianificare: aggiungine qualcuna');
    const used = new Set(posts().filter((p) => p.pubDate && !p.done).map((p) => p.pubDate));
    const perWeek = {};
    for (const p of posts()) if (p.pubDate) perWeek[mondayOf(p.pubDate)] = (perWeek[mondayOf(p.pubDate)] || 0) + 1;
    const before = [];
    let d = addDays(today(), 1), last = null, n = 0, guard = 0;
    while (pool.length && guard++ < 500) {
      const wd = parseD(d).getDay(), wk = mondayOf(d);
      if (days.includes(wd) && !used.has(d) && (perWeek[wk] || 0) < s.goal) {
        const rub = s.rub[wd];
        let i = rub ? pool.findIndex((p) => p.format === rub) : -1;
        if (i < 0) i = pool.findIndex((p) => p.sourceType !== last);
        if (i < 0) i = 0;
        const p = pool.splice(i, 1)[0];
        before.push({ ...p });
        last = p.sourceType;
        scheduleOn(p, d, s.time);
        used.add(d); perWeek[wk] = (perWeek[wk] || 0) + 1; n++;
      }
      d = addDays(d, 1);
    }
    toast(`${n} ${n === 1 ? 'idea messa' : 'idee messe'} in calendario`, () => { before.forEach((p) => savePost(p)); toast('Annullato'); });
  }

  // ---------- ordinamento della libreria ----------
  const BOOK_SORTS = [['list', 'Come nella lista'], ['year', 'Per anno'], ['title', 'Per titolo'], ['author', 'Per autore'], ['status', 'Per stato'], ['recent', 'Più recenti']];
  const TOPIC_SORTS = [['list', 'Come inseriti'], ['title', 'Per titolo'], ['recent', 'Più recenti']];
  const byText = (k) => (a, b) => (a[k] || '').localeCompare(b[k] || '', 'it', { sensitivity: 'base' });
  const byCreated = (a, b) => (a.created || 0) - (b.created || 0) || String(a.id).localeCompare(String(b.id));
  const yearOf = (b) => { const m = String(b.year || '').match(/\d{3,4}/); return m ? Number(m[0]) : Infinity; };
  const surname = (b) => norm(String(b.author || '').split(',')[0]).split(' ').pop() || '\uffff';
  const STATUS_ORDER = { 'In lettura': 0, 'Da leggere': 1, 'Letto': 2 };
  function sortItems(list, mode) {
    const l = [...list];
    switch (mode) {
      case 'title': return l.sort((a, b) => byText('title')(a, b) || byCreated(a, b));
      case 'author': return l.sort((a, b) => surname(a).localeCompare(surname(b), 'it') || byCreated(a, b));
      case 'year': return l.sort((a, b) => yearOf(a) - yearOf(b) || byCreated(a, b));
      case 'status': return l.sort((a, b) => (STATUS_ORDER[a.status] ?? 1) - (STATUS_ORDER[b.status] ?? 1) || byCreated(a, b));
      case 'recent': return l.sort((a, b) => byCreated(b, a));
      default: return l.sort(byCreated);
    }
  }
  const bookSort = () => (BOOK_SORTS.some(([k]) => k === S.settings.libSort) ? S.settings.libSort : 'list');
  const topicSort = () => (TOPIC_SORTS.some(([k]) => k === S.settings.topicSort) ? S.settings.topicSort : 'list');
  const sortedBooks = () => sortItems(Object.values(S.book), bookSort());
  const sortedTopics = () => sortItems(Object.values(S.topic), topicSort());

  // ---------- libreria ----------
  function renderLibri() {
    const books = S.lib.tab === 'books';
    $('#v-libri').innerHTML = `
      <header class="view-head"><h1 class="h1">Libreria</h1><div class="row" style="gap:6px">${books ? `<button class="btn small" type="button" data-action="import-list">${ICON.list} Importa</button>` : ''}<button class="btn small" type="button" data-action="${books ? 'add-book' : 'add-topic'}" style="color:var(--terra-ink)">${ICON.plus} ${books ? 'Libro' : 'Argomento'}</button></div></header>
      <div class="seg" role="tablist" aria-label="Contenuti">
        <button type="button" role="tab" data-action="lib-tab" data-tab="books" aria-pressed="${books}" aria-selected="${books}">Libri · ${Object.keys(S.book).length}</button>
        <button type="button" role="tab" data-action="lib-tab" data-tab="topics" aria-pressed="${!books}" aria-selected="${!books}">Argomenti · ${Object.keys(S.topic).length}</button>
      </div>
      <div class="row" style="gap:8px">
        <label class="search" style="flex:1">${ICON.search}<input id="lib-q" type="search" value="${esc(S.lib.q)}" placeholder="${books ? 'Cerca titolo o autore' : 'Cerca un argomento'}" aria-label="Cerca"></label>
        <label class="sort-pick">${ICON.sort}<select id="lib-sort" aria-label="Ordina">${(books ? BOOK_SORTS : TOPIC_SORTS).map(([k, n]) => `<option value="${k}" ${k === (books ? bookSort() : topicSort()) ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      </div>
      <div class="stack" id="lib-list"></div>
      <section class="cta">
        <h2>Trasforma la libreria in post</h2>
        <p>Scegli i formati e crea tutte le idee in un tocco${S.features.ai ? ', oppure chiedi a Claude proposte, caption e lista scatti' : ''}.</p>
        <div class="row" style="flex-wrap:wrap"><button class="btn light" type="button" data-action="generate">Genera post</button>${S.features.ai ? '<button class="btn outline" type="button" data-action="ai-ideas">Idee con Claude</button>' : ''}</div>
      </section>`;
    $('#lib-q').oninput = (e) => { S.lib.q = e.target.value; renderLibList(); };
    $('#lib-sort').onchange = (e) => saveSettings({ [books ? 'libSort' : 'topicSort']: e.target.value });
    renderLibList();
  }
  function renderLibList() {
    const q = S.lib.q.trim().toLowerCase();
    const el = $('#lib-list');
    if (S.lib.tab === 'books') {
      const mode = bookSort();
      const list = sortedBooks().filter((b) => !q || `${b.title} ${b.author}`.toLowerCase().includes(q));
      el.innerHTML = list.length ? list.map((b) => {
        const c = countLabel(postsOf('book', b.id));
        const sub = [b.author, mode === 'year' && b.year, mode === 'status' && (b.status || 'Da leggere')].filter(Boolean).join(' · ');
        return `<div class="list-row" style="padding:8px 8px 8px 10px">${coverHtml(b)}
          <button class="main" type="button" data-action="open-book" data-id="${esc(b.id)}"><span class="t">${esc(b.title)}</span><span class="s">${esc(sub)}</span><span class="small" style="font-weight:700;margin-top:2px;color:${c ? 'var(--terra)' : '#9c3b2a'}">${c || 'Ancora nessun post'}</span></button>
          <button class="btn soft small" type="button" data-action="new-post-from" data-kind="book" data-id="${esc(b.id)}">+ Post</button></div>`;
      }).join('') : `<div class="empty">${q ? 'Nessun libro trovato.' : 'La libreria è vuota. Aggiungi il primo libro: copertina e dettagli arrivano da soli.'}<br><span class="row" style="justify-content:center;flex-wrap:wrap;margin-top:10px"><button class="btn dark small" type="button" data-action="add-book">${ICON.plus} Aggiungi un libro</button><button class="btn small" type="button" data-action="import-list">${ICON.list} Importa una lista</button></span></div>`;
    } else {
      const list = sortedTopics().filter((t) => !q || (t.title || '').toLowerCase().includes(q));
      el.innerHTML = list.length ? list.map((t) => `<div class="list-row">
          <button class="main" type="button" data-action="open-topic" data-id="${esc(t.id)}"><span class="t">${esc(t.title)}</span><span class="s">${esc(countLabel(postsOf('topic', t.id)) || 'Ancora nessun post')}</span></button>
          <button class="btn soft small" type="button" data-action="new-post-from" data-kind="topic" data-id="${esc(t.id)}">+ Post</button></div>`).join('')
        : `<div class="empty">${q ? 'Nessun argomento trovato.' : 'Aggiungi gli argomenti di cui vuoi parlare: consigli, rubriche, curiosità.'}<br><button class="btn dark small" type="button" data-action="add-topic" style="margin-top:10px">${ICON.plus} Aggiungi un argomento</button></div>`;
    }
  }

  // ---------- impostazioni ----------
  function switchRow(action, on, title, sub, extra = '') {
    return `<button class="switch-row" type="button" role="switch" aria-checked="${!!on}" data-action="${action}" ${extra}><span class="txt"><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span><span class="switch"></span></button>`;
  }
  function litSettingsHtml() {
    const L = litSet();
    const custom = [...(L.custom || [])].sort((a, b) => (a.yearly ? a.date.slice(5) : a.date).localeCompare(b.yearly ? b.date.slice(5) : b.date));
    return `<section class="card stack" style="gap:2px">
      <h2 class="section-title" style="font-size:17px;margin-bottom:6px">Date letterarie</h2>
      ${switchRow('toggle-lit', L.on, 'Calendario date letterarie', 'Giornate del libro, fiere e le tue date nel Piano')}
      ${L.on ? `${switchRow('lit-opt', L.days, 'Giornate e fiere', 'Giornata mondiale del libro, della poesia, Salone di Torino…', 'data-key="days"')}
      <span class="small muted" style="font-weight:600;margin-top:10px">Le tue date</span>
      ${custom.length ? custom.map((c) => `<div class="set-row"><span><b style="font-weight:600">${esc(c.title)}</b><br><span class="small muted">${c.yearly ? `ogni anno, ${parseD(c.date).getDate()} ${MESI[parseD(c.date).getMonth()]}` : esc(fmtLong(c.date))}</span></span><button class="icon-btn" type="button" data-action="lit-remove" data-id="${esc(c.id)}" aria-label="Togli ${esc(c.title)}" style="width:38px;height:38px">${ICON.x}</button></div>`).join('') : '<p class="small muted">Aggiungi uscite attese, presentazioni, festival o anniversari che ti interessano.</p>'}
      <form class="stack" id="lit-form" autocomplete="off" style="gap:8px;margin-top:8px">
        <input class="input" name="title" placeholder="Es. Festivaletteratura, uscita del nuovo libro di…" maxlength="80" aria-label="Nome della data" required>
        <div class="row" style="gap:8px;flex-wrap:wrap"><input class="input" type="date" name="date" aria-label="Giorno" required style="flex:1;min-width:150px"><label class="row small" style="gap:6px;font-weight:600"><input type="checkbox" name="yearly" style="width:20px;height:20px"> Ogni anno</label><button class="btn" type="submit">Aggiungi</button></div>
      </form>` : ''}
    </section>`;
  }
  function renderSettings() {
    const s = set(), u = S.user;
    const initials = (u.name || u.email).split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
    const activeDays = WEEK.filter((d) => s.days.includes(d));
    $('#v-impostazioni').innerHTML = `
      <header><h1 class="h1">Impostazioni</h1><p class="muted" style="margin-top:4px;font-size:14px">Decidi ritmo, promemoria e aspetto dell’app.</p></header>

      <section class="card stack">
        <div class="account"><span class="avatar" aria-hidden="true">${esc(initials)}</span><div style="flex:1;min-width:0"><b style="display:block">${esc(u.name)}</b><span class="small muted" style="overflow-wrap:anywhere">${esc(u.email)}</span></div></div>
        <div class="row" style="flex-wrap:wrap"><button class="btn small" type="button" data-action="edit-name">Modifica nome</button><button class="btn small" type="button" data-action="change-password">Cambia password</button><button class="btn small danger" type="button" data-action="logout">Esci</button></div>
      </section>

      <section class="card stack">
        <h2 class="section-title" style="font-size:17px">Pubblicazione</h2>
        <span class="small muted" style="font-weight:600">Giorni in cui pubblichi</span>
        <div class="days7">${WEEK.map((d) => `<button type="button" data-action="toggle-day" data-day="${d}" aria-pressed="${s.days.includes(d)}" aria-label="${GIORNI[d]}">${GG[d][0]}</button>`).join('')}</div>
        <label class="set-row"><span>Orario di pubblicazione</span><input class="input" type="time" data-set="time" value="${esc(s.time)}"></label>
        <div class="set-row"><span>Obiettivo settimanale</span><div class="stepper"><button type="button" data-action="step" data-key="goal" data-d="-1" aria-label="Meno">−</button><b>${s.goal} post</b><button type="button" data-action="step" data-key="goal" data-d="1" aria-label="Più">+</button></div></div>
      </section>

      <section class="card stack">
        <h2 class="section-title" style="font-size:17px">Preparazione</h2>
        <div class="set-row"><span>Prepara il post</span><div class="stepper"><button type="button" data-action="step" data-key="prepDays" data-d="-1" aria-label="Meno">−</button><b>${s.prepDays === 0 ? 'lo stesso giorno' : `${s.prepDays} ${s.prepDays === 1 ? 'giorno' : 'giorni'} prima`}</b><button type="button" data-action="step" data-key="prepDays" data-d="1" aria-label="Più">+</button></div></div>
        <label class="set-row"><span>Ora della preparazione</span><input class="input" type="time" data-set="prepTime" value="${esc(s.prepTime)}"></label>
        <span class="small muted" style="font-weight:600">Passaggi di ogni post</span>
        <div class="chips">${s.steps.map((x, i) => `<span class="x">${esc(x)}${s.steps.length > 1 ? `<button type="button" data-action="remove-step" data-i="${i}" aria-label="Togli ${esc(x)}">${ICON.x}</button>` : ''}</span>`).join('')}</div>
        <form class="quick" id="step-form" autocomplete="off"><input class="input" name="step" placeholder="Nuovo passaggio (es. Storie)" maxlength="40" aria-label="Nuovo passaggio"><button class="btn" type="submit">Aggiungi</button></form>
      </section>

      <section class="card stack" style="gap:2px">
        <h2 class="section-title" style="font-size:17px;margin-bottom:2px">Notifiche</h2>
        <p class="small muted" style="margin-bottom:6px">Scegli quali avvisi ricevere sul telefono. Arrivano dal calendario del telefono, anche con l’app chiusa.</p>
        <span class="small muted" style="font-weight:700;margin-top:6px">Post</span>
        ${switchRow('toggle-alert', s.alerts.prep, 'Quando preparare', `Il giorno della preparazione alle ${s.prepTime}: foto e caption`, 'data-key="prep"')}
        ${switchRow('toggle-alert', s.alerts.pub, 'Quando pubblicare', 'All’ora esatta della pubblicazione', 'data-key="pub"')}
        ${s.alerts.pub ? `<label class="set-row" style="border-top:0;min-height:40px"><span class="small muted">Avviso in anticipo</span><select class="select" data-set-alert="pubBefore">${[0, 15, 30, 60, 120].map((v) => `<option value="${v}" ${Number(s.alerts.pubBefore) === v ? 'selected' : ''}>${v ? (v < 60 ? `${v} minuti prima` : `${v / 60} ${v === 60 ? 'ora' : 'ore'} prima`) : 'nessuno'}</option>`).join('')}</select></label>` : ''}
        ${switchRow('toggle-alert', s.alerts.week, 'Riepilogo del lunedì', 'Alle 9:00, il piano della settimana', 'data-key="week"')}
        ${S.lit ? `<span class="small muted" style="font-weight:700;margin-top:10px">Date letterarie</span>
        ${switchRow('toggle-alert', s.alerts.lit, 'Giornate e fiere', litSet().on ? 'Giornata mondiale del libro, della poesia, Salone di Torino…' : 'Attiva il calendario date letterarie qui sotto', 'data-key="lit"')}
        ${switchRow('toggle-alert', s.alerts.custom, 'Le tue date', 'Uscite, presentazioni e festival che hai aggiunto tu', 'data-key="custom"')}
        ${s.alerts.lit || s.alerts.custom ? `<label class="set-row" style="border-top:0;min-height:40px"><span class="small muted">Quando avvisarti</span><select class="select" data-set-alert="litBefore">${[[0, 'il giorno stesso'], [1, '1 giorno prima'], [3, '3 giorni prima'], [7, 'una settimana prima']].map(([v, n]) => `<option value="${v}" ${Number(s.alerts.litBefore) === v ? 'selected' : ''}>${n}, alle 9:00</option>`).join('')}</select></label>` : ''}` : ''}
        <button class="btn primary block" type="button" data-action="calendar" style="margin-top:10px">${ICON.cal} Collega al calendario del telefono</button>
        <p class="small muted" style="margin-top:8px">Basta collegarlo una volta: quando cambi queste scelte, il calendario del telefono si aggiorna da solo.</p>
      </section>

      ${S.lit ? litSettingsHtml() : ''}

      <section class="card stack">
        <h2 class="section-title" style="font-size:17px">Rubriche fisse</h2>
        <p class="small muted">Un formato per ogni giorno di pubblicazione: l’Auto-pianifica le rispetta.</p>
        ${activeDays.length ? activeDays.map((d) => `<label class="set-row"><b style="font-weight:600">${cap(GIORNI[d])}</b><select class="select" data-set-rub="${d}"><option value="">Qualsiasi formato</option>${enabledFormats().map((f) => `<option ${s.rub[d] === f.k ? 'selected' : ''}>${esc(f.k)}</option>`).join('')}</select></label>`).join('') : '<p class="small muted">Scegli prima i giorni di pubblicazione.</p>'}
      </section>

      <section class="card stack">
        <h2 class="section-title" style="font-size:17px">Formati e hashtag</h2>
        <div class="chips">${FORMATS.map((f) => `<button type="button" data-action="toggle-format" data-f="${esc(f.k)}" aria-pressed="${s.formats[f.k] !== false}">${esc(f.k)}</button>`).join('')}</div>
        <label class="field"><span>Hashtag aggiunti ai nuovi post</span><textarea class="textarea" data-set="hashtags" rows="2" style="min-height:64px">${esc(s.hashtags)}</textarea></label>
      </section>

      <section class="card stack">
        <h2 class="section-title" style="font-size:17px">Aspetto</h2>
        ${switchRow('toggle-splash', s.splash, 'Animazione di apertura', 'Logo Leggiverso in dissolvenza all’avvio')}
        <span class="small muted" style="font-weight:600">Colore principale</span>
        <div class="swatches">${ACCENTS.map(([c, n]) => `<button type="button" data-action="accent" data-c="${c}" aria-pressed="${s.accent === c}" aria-label="${n}" style="background:${c}"></button>`).join('')}</div>
        <span class="small muted" style="font-weight:600">Tema</span>
        <div class="seg" role="group" aria-label="Tema">${[['light', 'Chiaro'], ['dark', 'Scuro'], ['auto', 'Automatico']].map(([k, n]) => `<button type="button" data-action="theme" data-t="${k}" aria-pressed="${s.theme === k}">${n}</button>`).join('')}</div>
      </section>

      <section class="card stack">
        <h2 class="section-title" style="font-size:17px">Dati</h2>
        <div class="row" style="flex-wrap:wrap"><button class="btn small" type="button" data-action="export">Esporta backup</button><button class="btn small" type="button" data-action="import">Importa backup</button><button class="btn small danger" type="button" data-action="delete-account">Elimina account</button></div>
        <p class="small muted">Tutto è salvato nel database del tuo account: accedi da qualsiasi telefono o computer e ritrovi i tuoi dati.</p>
      </section>
      <p class="small muted" style="text-align:center">Leggiverso 1.0</p>`;
    const lf = $('#lit-form');
    if (lf) lf.onsubmit = (e) => {
      e.preventDefault();
      const f = e.target, title = f.title.value.trim(), date = f.date.value;
      if (!title || !date) return toast('Scrivi il nome e scegli il giorno');
      const L = litSet();
      saveSettings({ lit: { ...L, custom: [...(L.custom || []), { id: uid(), title, date, yearly: f.yearly.checked }] } });
      toast('Data aggiunta al calendario');
    };
    $('#step-form').onsubmit = (e) => {
      e.preventDefault();
      const v = e.target.step.value.trim();
      if (!v || s.steps.includes(v)) return;
      saveSettings({ steps: [...s.steps, v] });
    };
  }
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.set) {
      const v = t.value;
      if ((t.dataset.set === 'time' || t.dataset.set === 'prepTime') && !/^\d\d:\d\d$/.test(v)) return;
      saveSettings({ [t.dataset.set]: v });
    } else if (t.dataset.setAlert) saveSettings({ alerts: { ...set().alerts, [t.dataset.setAlert]: Number(t.value) } });
    else if (t.dataset.setRub !== undefined) {
      const rub = { ...set().rub }; if (t.value) rub[t.dataset.setRub] = t.value; else delete rub[t.dataset.setRub];
      saveSettings({ rub });
    }
  });

  // ---------- pagine a schermo intero ----------
  const sheet = { stack: [], after: null };
  const sheetEl = $('#sheet'), pageEl = $('.sheet-page');
  function showSheet() {
    const top = sheet.stack[sheet.stack.length - 1];
    sheetEl.hidden = false;
    document.body.style.overflow = 'hidden';
    pageEl.innerHTML = '';
    top.leave = null;
    top.render(pageEl, top);
    sheetEl.scrollTop = 0;
  }
  function openSheet(render) {
    sheet.stack.push({ render });
    history.pushState({ lvSheet: sheet.stack.length }, '');
    showSheet();
  }
  function replaceSheet(render) {
    const top = sheet.stack[sheet.stack.length - 1];
    top.leave && top.leave();
    top.render = render;
    showSheet();
  }
  const closeSheet = () => history.back();
  function closeAllSheets(after) {
    if (!sheet.stack.length) { after && after(); return; }
    sheet.after = after || null;
    history.go(-sheet.stack.length);
  }
  window.addEventListener('popstate', (e) => {
    const target = (e.state && e.state.lvSheet) || 0;
    if (sheet.stack.length <= target) return;
    while (sheet.stack.length > target) { const top = sheet.stack.pop(); top.leave && top.leave(); }
    if (sheet.stack.length) showSheet();
    else {
      sheetEl.hidden = true; pageEl.innerHTML = ''; document.body.style.overflow = '';
      refresh();
      const f = sheet.after; sheet.after = null; f && f();
    }
  });
  const topBar = (backLabel = 'Indietro', right = '') => `<div class="sheet-top"><button class="btn ghost" type="button" data-action="close-sheet">${ICON.back} ${esc(backLabel)}</button><div class="row" style="gap:8px">${right}</div></div>`;
  function twoTap(btn, label, fn) {
    if (btn.dataset.armed) { fn(); return; }
    btn.dataset.armed = '1';
    const old = btn.innerHTML;
    btn.innerHTML = esc(label);
    setTimeout(() => { if (btn.isConnected) { delete btn.dataset.armed; btn.innerHTML = old; } }, 3500);
  }

  // ---------- post ----------
  function newPost(preset = {}) {
    const s = set();
    const p = {
      id: uid(), title: preset.title || '', format: preset.format || 'Recensione',
      sourceType: preset.sourceType || '', sourceId: preset.sourceId || '',
      pubDate: preset.pubDate || '', pubTime: preset.pubDate ? s.time : '',
      prepDate: preset.pubDate ? addDays(preset.pubDate, -s.prepDays) : '', prepTime: preset.pubDate ? s.prepTime : '',
      checks: {}, done: false, shots: preset.shots || '', caption: '', hashtags: s.hashtags, notes: preset.notes || '',
      alertPrep: true, alertPub: true, created: Date.now(),
    };
    if (!p.title && p.sourceType) p.title = `${p.format}: ${sourceName(p)}`;
    return p;
  }
  function openPost(id, preset) {
    const isNew = !id || !S.post[id];
    const p = isNew ? newPost(preset) : JSON.parse(JSON.stringify(S.post[id]));
    openSheet((page, entry) => renderPostEditor(page, entry, p, isNew));
  }
  function sourceSelect(p) {
    const books = sortedBooks();
    const topics = sortedTopics();
    const v = p.sourceType ? `${p.sourceType}:${p.sourceId}` : '';
    return `<select class="select" id="e-source" aria-label="Fonte del post"><option value="">Nessun libro o argomento</option>
      ${books.length ? `<optgroup label="Libri">${books.map((b) => `<option value="book:${esc(b.id)}" ${v === `book:${b.id}` ? 'selected' : ''}>${esc(b.title)}</option>`).join('')}</optgroup>` : ''}
      ${topics.length ? `<optgroup label="Argomenti">${topics.map((t) => `<option value="topic:${esc(t.id)}" ${v === `topic:${t.id}` ? 'selected' : ''}>${esc(t.title)}</option>`).join('')}</optgroup>` : ''}</select>`;
  }
  function renderPostEditor(page, entry, p, isNew) {
    const s = set();
    let saved = !isNew, dirty = false, titleTouched = !isNew || !!p.title && !p.sourceType;
    const commit = () => {
      if (!dirty) return;
      if (!p.title.trim()) { if (saved || p.caption || p.notes) p.title = 'Senza titolo'; else return; }
      savePost(p); saved = true; dirty = false;
    };
    const autosave = debounce(commit, 700);
    entry.leave = () => autosave.now();
    const touch = () => { dirty = true; autosave(); paintStatus(); };
    const st = () => status(p);

    page.innerHTML = `
      ${topBar('Chiudi', `<button class="icon-btn" type="button" id="e-dup" aria-label="Duplica">${ICON.copy}</button>${saved ? `<button class="icon-btn" type="button" id="e-del" aria-label="Elimina" style="color:#9c3b2a">${ICON.trash}</button>` : ''}`)}
      <div class="grid2"><select class="select" id="e-format" aria-label="Formato">${FORMATS.map((f) => `<option ${p.format === f.k ? 'selected' : ''}>${esc(f.k)}</option>`).join('')}</select>${sourceSelect(p)}</div>
      <div><textarea class="title-input" id="e-title" rows="1" placeholder="Titolo del post" aria-label="Titolo del post" maxlength="140">${esc(p.title)}</textarea><p class="small muted" id="e-status" style="margin-top:4px"></p></div>
      <section class="date-card" aria-label="Date">
        <div class="date-row"><span class="ico prep">${ICON.camera}</span><span class="lbl"><small>Prepara (foto e caption)</small><span class="row"><input type="date" id="e-prepDate" value="${esc(p.prepDate)}" aria-label="Data preparazione"><input type="time" id="e-prepTime" value="${esc(p.prepTime || s.prepTime)}" aria-label="Ora preparazione"></span></span></div>
        <div class="date-row"><span class="ico pub">${ICON.send}</span><span class="lbl"><small>Pubblica</small><span class="row"><input type="date" id="e-pubDate" value="${esc(p.pubDate)}" aria-label="Data pubblicazione"><input type="time" id="e-pubTime" value="${esc(p.pubTime || s.time)}" aria-label="Ora pubblicazione"></span></span></div>
      </section>
      <button class="btn ghost small" type="button" id="e-unschedule" style="align-self:flex-start;margin-top:-8px" ${p.pubDate ? '' : 'hidden'}>Togli dal calendario</button>
      <section class="stack" style="gap:2px"><h2 class="section-title" style="font-size:17px">Promemoria</h2>
        ${switchRow('', p.alertPrep !== false, 'Quando preparare', 'Notifica il giorno della preparazione', 'id="e-alertPrep"')}
        ${switchRow('', p.alertPub !== false, 'Quando pubblicare', s.alerts.pubBefore ? `${s.alerts.pubBefore} minuti prima e all’ora esatta` : 'All’ora esatta', 'id="e-alertPub"')}
      </section>
      <section class="stack"><div class="between"><h2 class="section-title" style="font-size:17px">Passaggi</h2><b class="small" id="e-prog" style="color:var(--terra-ink)"></b></div><div id="e-steps" class="stack" style="gap:8px"></div></section>
      <section class="panel stack"><div class="between" style="align-items:center"><h2 class="section-title" style="font-size:17px">Lista scatti</h2><span class="row" style="gap:6px">${S.features.ai ? '<button class="btn small" type="button" id="e-ai-shots">Suggerisci</button>' : ''}<button class="btn small" type="button" id="e-def-shots">Dal formato</button></span></div>
        <textarea class="textarea" id="e-shots" placeholder="Uno scatto per riga" aria-label="Lista scatti">${esc(p.shots)}</textarea></section>
      <section class="stack"><div class="between" style="align-items:center"><h2 class="section-title" style="font-size:17px">Caption</h2><span class="row" style="gap:6px">${S.features.ai ? '<button class="btn small primary" type="button" id="e-ai-cap">Scrivi con Claude</button>' : ''}<button class="icon-btn" type="button" id="e-copy" aria-label="Copia caption e hashtag" style="width:36px;height:36px">${ICON.copy}</button></span></div>
        <textarea class="textarea" id="e-caption" rows="6" placeholder="Scrivi la caption del post…" aria-label="Caption">${esc(p.caption)}</textarea>
        <input class="input" id="e-hashtags" value="${esc(p.hashtags || '')}" placeholder="#hashtag" aria-label="Hashtag" style="color:var(--terra-ink);font-weight:600"></section>
      <section class="stack"><h2 class="section-title" style="font-size:17px">Note</h2><textarea class="textarea" id="e-notes" placeholder="Pagine da citare, idee, tag da inserire…" aria-label="Note">${esc(p.notes)}</textarea></section>
      <div class="sheet-foot"><button class="btn grow" type="button" id="e-done"></button></div>`;

    const paintStatus = () => {
      const x = st(), pr = progress(p);
      $('#e-status', page).textContent = `${x.t}${p.pubDate ? ` · ${fmtLong(p.pubDate)}` : ''}${sourceName(p) ? ` · ${sourceName(p)}` : ''}`;
      $('#e-prog', page).textContent = `${pr.n} di ${pr.total}`;
      const done = $('#e-done', page);
      done.className = `btn grow ${p.done ? 'soft' : 'dark'}`;
      done.innerHTML = p.done ? `${ICON.check} Pubblicato · annulla` : 'Segna come pubblicato';
      $('#e-unschedule', page).hidden = !p.pubDate;
    };
    const paintSteps = () => {
      $('#e-steps', page).innerHTML = s.steps.map((x) => `<button class="step-btn ${(p.checks || {})[x] ? 'on' : ''}" type="button" role="checkbox" aria-checked="${!!(p.checks || {})[x]}" data-step="${esc(x)}"><span class="check ${(p.checks || {})[x] ? 'on' : ''}">${ICON.check}</span><span>${esc(x)}</span></button>`).join('');
    };
    paintSteps(); paintStatus();
    const titleEl = $('#e-title', page);
    const grow = () => { titleEl.style.height = 'auto'; titleEl.style.height = `${titleEl.scrollHeight}px`; };
    titleEl.addEventListener('input', grow);
    titleEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); titleEl.blur(); } });
    requestAnimationFrame(grow);

    const bindText = (id, field, after) => { $(id, page).addEventListener('input', (e) => { p[field] = e.target.value; after && after(); touch(); }); };
    bindText('#e-title', 'title', () => { titleTouched = true; });
    bindText('#e-shots', 'shots'); bindText('#e-caption', 'caption'); bindText('#e-hashtags', 'hashtags'); bindText('#e-notes', 'notes');
    const autoTitle = () => { if (!titleTouched && p.sourceType) { p.title = `${p.format}: ${sourceName(p)}`; $('#e-title', page).value = p.title; $('#e-title', page).dispatchEvent(new Event('input')); titleTouched = false; } };
    $('#e-format', page).onchange = (e) => { p.format = e.target.value; autoTitle(); touch(); };
    $('#e-source', page).onchange = (e) => { const [k, id] = e.target.value.split(':'); p.sourceType = k || ''; p.sourceId = id || ''; autoTitle(); touch(); };
    $('#e-pubDate', page).onchange = (e) => {
      p.pubDate = e.target.value;
      if (p.pubDate) {
        if (!p.pubTime) p.pubTime = $('#e-pubTime', page).value || s.time;
        if (!p.prepDate || p.prepAuto !== false) { p.prepDate = addDays(p.pubDate, -s.prepDays); $('#e-prepDate', page).value = p.prepDate; p.prepTime = p.prepTime || s.prepTime; }
      }
      touch();
    };
    $('#e-pubTime', page).onchange = (e) => { p.pubTime = e.target.value; touch(); };
    $('#e-prepDate', page).onchange = (e) => { p.prepDate = e.target.value; p.prepAuto = false; touch(); };
    $('#e-prepTime', page).onchange = (e) => { p.prepTime = e.target.value; touch(); };
    $('#e-unschedule', page).onclick = () => { p.pubDate = ''; p.prepDate = ''; $('#e-pubDate', page).value = ''; $('#e-prepDate', page).value = ''; touch(); };
    for (const k of ['alertPrep', 'alertPub']) $(`#e-${k}`, page).onclick = (e) => { p[k] = p[k] === false; e.currentTarget.setAttribute('aria-checked', String(p[k] !== false)); touch(); };
    $('#e-steps', page).onclick = (e) => { const b = e.target.closest('[data-step]'); if (!b) return; p.checks = { ...(p.checks || {}), [b.dataset.step]: !(p.checks || {})[b.dataset.step] }; paintSteps(); touch(); };
    $('#e-done', page).onclick = () => { p.done = !p.done; p.doneAt = p.done ? Date.now() : null; if (p.done && !p.pubDate) { p.pubDate = today(); p.pubTime = s.time; } dirty = true; commit(); paintStatus(); if (p.done) toast('Post pubblicato. Ottimo lavoro!'); };
    $('#e-def-shots', page).onclick = () => { const def = (FORMAT[p.format] || {}).shots || []; if (!def.length) return toast('Nessuno scatto predefinito per questo formato'); const ta = $('#e-shots', page); p.shots = [ta.value.trim(), ...def].filter(Boolean).join('\n'); ta.value = p.shots; touch(); };
    $('#e-copy', page).onclick = () => copyText([p.caption.trim(), (p.hashtags || '').trim()].filter(Boolean).join('\n\n'));
    $('#e-dup', page).onclick = () => { commit(); const c = { ...JSON.parse(JSON.stringify(p)), id: uid(), title: `${p.title} (copia)`, done: false, doneAt: null, pubDate: '', prepDate: '', created: Date.now() }; savePost(c); replaceSheet((pg, en) => renderPostEditor(pg, en, c, false)); toast('Post duplicato come idea'); };
    const del = $('#e-del', page);
    if (del) del.onclick = () => twoTap(del, 'Elimina?', () => { autosave.cancel(); dirty = false; entry.leave = null; const old = removeItem('post', p.id); closeSheet(); toast('Post eliminato', () => restore('post', old)); });
    const aiBtn = async (btn, task, field) => {
      if (btn.disabled) return;
      const src = sourceOf(p);
      btn.disabled = true; const old = btn.innerHTML; btn.innerHTML = '<span class="spinner"></span>';
      try {
        const r = await api('/api/ai', { method: 'POST', body: { task, context: { titolo: p.title, formato: p.format, fonte: src ? { tipo: p.sourceType === 'book' ? 'libro' : 'argomento', titolo: src.title, autore: src.author || '', trama: (src.description || '').slice(0, 1200), note: src.notes || '' } : null, scatti: p.shots, note: p.notes } } });
        const ta = $(`#e-${field}`, page);
        p[field] = field === 'shots' && ta.value.trim() ? `${ta.value.trim()}\n${r.text}` : r.text;
        ta.value = p[field]; touch();
      } catch (e) { toast(e.message); }
      btn.disabled = false; btn.innerHTML = old;
    };
    const ac = $('#e-ai-cap', page); if (ac) ac.onclick = () => aiBtn(ac, 'caption', 'caption');
    const as = $('#e-ai-shots', page); if (as) as.onclick = () => aiBtn(as, 'shots', 'shots');
    if (isNew && p.sourceType) { dirty = true; }
    if (isNew && !p.title) setTimeout(() => $('#e-title', page).focus(), 60);
  }

  function openScheduleIdea(id) {
    const p = S.post[id]; if (!p) return;
    const s = set();
    const def = S.cal.sel > today() ? S.cal.sel : addDays(today(), 1);
    openSheet((page) => {
      page.innerHTML = `${topBar('Piano')}
        <h1 class="h1" style="font-size:32px">${esc(p.title || 'Senza titolo')}</h1>
        <p class="muted">${esc(p.format || '')}${sourceName(p) ? ` · ${esc(sourceName(p))}` : ''}</p>
        <div class="grid2"><label class="field"><span>Giorno di pubblicazione</span><input class="input" type="date" id="si-d" value="${def}"></label><label class="field"><span>Ora</span><input class="input" type="time" id="si-t" value="${esc(s.time)}"></label></div>
        <p class="small muted">La preparazione viene messa ${s.prepDays ? `${s.prepDays} ${s.prepDays === 1 ? 'giorno' : 'giorni'} prima` : 'lo stesso giorno'} alle ${esc(s.prepTime)}.</p>
        <div class="sheet-foot"><button class="btn" type="button" id="si-open">Apri dettagli</button><button class="btn primary grow" type="button" id="si-ok">${ICON.cal} Metti in calendario</button></div>`;
      $('#si-ok', page).onclick = () => { const d = $('#si-d', page).value; if (!d) return toast('Scegli un giorno'); scheduleOn(p, d, $('#si-t', page).value); S.cal.sel = d; S.cal.month = d.slice(0, 7); closeSheet(); toast(`Programmato per ${fmtLong(d).toLowerCase()}`); };
      $('#si-open', page).onclick = () => replaceSheet((pg, en) => renderPostEditor(pg, en, JSON.parse(JSON.stringify(S.post[id])), false));
    });
  }

  // ---------- libri: ricerca e scheda ----------
  async function photoToJpeg(file, max = 1024, q = 0.85) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
      const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL('image/jpeg', q);
    } finally { URL.revokeObjectURL(url); }
  }
  function pickFile(id) {
    return new Promise((res) => {
      const inp = $(id); inp.value = '';
      inp.onchange = () => res(inp.files[0] || null);
      inp.click();
    });
  }
  const canBarcode = () => 'BarcodeDetector' in window;

  function openAddBook(initialQ = '') {
    openSheet((page) => renderBookSearch(page, initialQ));
  }
  function renderBookSearch(page, initialQ) {
    let results = [], seq = 0;
    page.innerHTML = `${topBar('Libreria')}
      <div><h1 class="h1" style="font-size:38px">Aggiungi un libro</h1><p class="muted" style="margin-top:6px;font-size:14px">Scrivi titolo, autore o ISBN: copertina e dettagli arrivano da soli.</p></div>
      <label class="search big">${ICON.search}<input id="bs-q" type="search" enterkeyhint="search" value="${esc(initialQ)}" placeholder="Es. Le otto montagne" aria-label="Cerca un libro" autocomplete="off"><button class="icon-btn" type="button" id="bs-clear" aria-label="Cancella" style="width:40px;height:40px;border:0;background:var(--soft)">${ICON.x}</button></label>
      <div class="grid2">
        ${canBarcode() || S.features.ai ? `<button class="btn" type="button" id="bs-isbn">${ICON.barcode} Scansiona ISBN</button>` : ''}
        ${S.features.ai ? `<button class="btn" type="button" id="bs-photo">${ICON.camera} Foto copertina</button>` : ''}
      </div>
      <p class="small muted row" id="bs-status" style="gap:8px;min-height:22px"></p>
      <div class="stack" id="bs-results"></div>
      <p class="small muted" style="text-align:center">Non lo trovi? <button class="btn ghost small" type="button" id="bs-manual">Inseriscilo a mano</button></p>`;
    const q = $('#bs-q', page), status = $('#bs-status', page), list = $('#bs-results', page);
    const setStatus = (html) => { status.innerHTML = html; };
    const run = async (text) => {
      const my = ++seq;
      if (text.trim().length < 2) { list.innerHTML = ''; setStatus(''); return; }
      setStatus('<span class="spinner"></span> Cerco nei cataloghi online…');
      try {
        const r = await api(`/api/books/search?q=${encodeURIComponent(text.trim())}`);
        if (my !== seq) return;
        results = r.results || [];
        setStatus(results.length ? `${ICON.star}<span><b style="color:var(--ink)">${results.length} risultati</b> da Open Library e Google Books</span>` : 'Nessun risultato: prova con titolo e autore, oppure inseriscilo a mano.');
        list.innerHTML = results.map((b, i) => `<div class="result">${coverHtml(b, 'mid')}<div class="info"><b>${esc(b.title)}${b.subtitle ? `. ${esc(b.subtitle)}` : ''}</b><span>${esc(b.author || 'Autore sconosciuto')}</span><span>${esc([b.publisher, b.year].filter(Boolean).join(', '))}${b.pages ? ` · ${esc(b.pages)} pagine` : ''}</span><button class="btn small primary" type="button" data-i="${i}">Scegli</button></div></div>`).join('');
      } catch (e) { if (my === seq) setStatus(esc(e.message)); }
    };
    const debounced = debounce(() => run(q.value), 450);
    q.addEventListener('input', debounced);
    q.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); debounced.now(); q.blur(); } });
    $('#bs-clear', page).onclick = () => { q.value = ''; list.innerHTML = ''; setStatus(''); q.focus(); };
    list.onclick = (e) => {
      const b = e.target.closest('[data-i]'); if (!b) return;
      const r = results[Number(b.dataset.i)];
      const book = { id: uid(), title: r.title + (r.subtitle && r.title.length < 40 ? `. ${r.subtitle}` : ''), author: r.author, publisher: r.publisher, year: r.year, pages: r.pages, isbn: r.isbn, genre: r.genre, language: r.language, cover: safeCover(r.cover), description: r.description, status: 'Da leggere', notes: '', source: r.source, created: Date.now() };
      openSheet((pg, en) => renderBookCard(pg, en, book, true, r.key));
    };
    $('#bs-manual', page).onclick = () => openSheet((pg, en) => renderBookCard(pg, en, { id: uid(), title: q.value.trim(), author: '', status: 'Da leggere', created: Date.now() }, true));
    const photoFlow = async (mode) => {
      const file = await pickFile('#file-photo'); if (!file) return;
      setStatus(`<span class="spinner"></span> ${mode === 'isbn' ? 'Leggo il codice a barre…' : 'Riconosco il libro…'}`);
      try {
        if (mode === 'isbn' && canBarcode()) {
          const det = new BarcodeDetector({ formats: ['ean_13'] });
          const codes = await det.detect(await createImageBitmap(file));
          const code = codes.map((c) => c.rawValue).find((v) => /^97[89]\d{10}$/.test(v));
          if (code) { q.value = code; return run(code); }
        }
        if (!S.features.ai) { setStatus('Codice non leggibile: riprova con più luce o scrivi l’ISBN.'); return; }
        const img = (await photoToJpeg(file)).split(',')[1];
        const r = await api('/api/ai', { method: 'POST', body: { task: 'identify', image: img } });
        const text = r.isbn && /^[0-9Xx-]{10,17}$/.test(r.isbn) ? r.isbn : [r.title, r.author].filter(Boolean).join(' ');
        if (!text) { setStatus('Non riesco a riconoscerlo: scrivi il titolo.'); return; }
        q.value = text; run(text);
      } catch (e) { setStatus(esc(e.message || 'Riconoscimento non riuscito')); }
    };
    const bi = $('#bs-isbn', page); if (bi) bi.onclick = () => photoFlow('isbn');
    const bp = $('#bs-photo', page); if (bp) bp.onclick = () => photoFlow('cover');
    if (initialQ) run(initialQ); else setTimeout(() => q.focus(), 80);
  }

  function renderBookCard(page, entry, b, isNew, workKey) {
    const auto = isNew && !!b.source;
    const linked = isNew ? [] : postsOf('book', b.id).sort((x, y) => (x.pubDate || '9').localeCompare(y.pubDate || '9'));
    page.innerHTML = `
      <div class="book-hero">
        <div class="sheet-top"><button class="btn ghost" type="button" data-action="close-sheet">${ICON.back} ${isNew ? 'Ricerca' : 'Libreria'}</button>${auto ? `<span class="auto-badge">${ICON.star} Compilato in automatico</span>` : ''}</div>
        <div class="row" style="gap:18px;align-items:flex-end">
          <button type="button" id="bk-cover" aria-label="Cambia copertina" style="border:0;padding:0;background:none;position:relative">${coverHtml(b, 'big')}<span class="chip" style="position:absolute;left:50%;bottom:-10px;transform:translateX(-50%);background:var(--card)">${ICON.camera.replace('<svg', '<svg style="width:14px;height:14px"')} Cambia</span></button>
          <div class="stack" style="gap:6px;flex:1"><h1 id="bk-h">${esc(b.title || 'Nuovo libro')}</h1><span style="color:var(--hero-soft)" id="bk-a">${esc(b.author || '')}</span></div>
        </div>
        ${b.source ? `<p class="small" style="color:var(--hero-soft)">Dati da ${esc(b.source)}: controlla che l’edizione sia giusta.</p>` : ''}
      </div>
      <section class="stack"><h2 class="section-title" style="font-size:17px">Stato di lettura</h2>
        <div class="seg" role="group" aria-label="Stato di lettura" id="bk-status">${['Da leggere', 'In lettura', 'Letto'].map((x) => `<button type="button" data-s="${x}" aria-pressed="${(b.status || 'Da leggere') === x}">${x}</button>`).join('')}</div></section>
      <div class="kv">${[['title', 'Titolo'], ['author', 'Autore'], ['publisher', 'Editore'], ['year', 'Anno'], ['pages', 'Pagine'], ['isbn', 'ISBN'], ['genre', 'Genere'], ['language', 'Lingua']].map(([k, l]) => `<label><span>${l}</span><input data-k="${k}" value="${esc(b[k] || '')}" ${k === 'year' || k === 'pages' ? 'inputmode="numeric"' : ''}></label>`).join('')}</div>
      <section class="stack"><div class="between"><h2 class="section-title" style="font-size:17px">Trama</h2><span class="small muted" id="bk-desc-st">${b.description && auto ? 'dalla scheda online' : ''}</span></div><textarea class="textarea" data-k="description" rows="5" placeholder="La trama in poche righe">${esc(b.description || '')}</textarea></section>
      <section class="stack"><h2 class="section-title" style="font-size:17px">Le mie note</h2><textarea class="textarea" data-k="notes" placeholder="Impressioni, pagine da citare, spunti per le foto…">${esc(b.notes || '')}</textarea></section>
      ${isNew ? '' : `<section class="panel stack"><div class="between"><h2 class="section-title" style="font-size:16px">Post su questo libro</h2><span class="small muted">${esc(countLabel(linked) || 'nessuno')}</span></div>
        ${linked.map((p) => `<button class="ev" type="button" data-action="open-post" data-id="${esc(p.id)}"><span class="time" style="background:var(--terra-soft);color:var(--terra-ink)">${p.pubDate ? esc(fmtShort(p.pubDate)) : 'Idea'}</span><span class="txt"><b>${esc(p.title)}</b></span>${ICON.next}</button>`).join('')}
        <button class="btn small" type="button" data-action="new-post-from" data-kind="book" data-id="${esc(b.id)}" style="align-self:flex-start">${ICON.plus} Nuovo post</button></section>
        <button class="btn danger" type="button" id="bk-del" style="align-self:center">${ICON.trash} Elimina libro</button>`}
      <div class="sheet-foot"><button class="btn" type="button" id="bk-save">Salva</button><button class="btn primary grow" type="button" id="bk-gen">${ICON.star.replace('class="star"', 'class="star" style="fill:#fbf6ee"')} Salva e crea i post</button></div>`;

    const read = () => {
      for (const el of $$('[data-k]', page)) b[el.dataset.k] = el.value.trim();
      return b;
    };
    $$('[data-k]', page).forEach((el) => el.addEventListener('input', () => {
      if (el.dataset.k === 'title') $('#bk-h', page).textContent = el.value || 'Nuovo libro';
      if (el.dataset.k === 'author') $('#bk-a', page).textContent = el.value;
    }));
    $('#bk-status', page).onclick = (e) => { const x = e.target.closest('[data-s]'); if (!x) return; b.status = x.dataset.s; $$('[data-s]', page).forEach((y) => y.setAttribute('aria-pressed', String(y === x))); };
    $('#bk-cover', page).onclick = async () => {
      const f = await pickFile('#file-cover'); if (!f) return;
      try { read(); b.cover = await photoToJpeg(f, 420, 0.8); replaceSheet((pg, en) => renderBookCard(pg, en, b, isNew, workKey)); } catch { toast('Foto non valida'); }
    };
    const save = () => {
      read();
      if (!b.title) { toast('Il titolo è obbligatorio'); return null; }
      b.cover = safeCover(b.cover);
      return saveBook(b);
    };
    $('#bk-save', page).onclick = () => { if (save()) closeAllSheets(() => { S.lib.tab = 'books'; toast(isNew ? 'Libro aggiunto alla libreria' : 'Libro salvato'); }); };
    $('#bk-gen', page).onclick = () => { const saved = save(); if (saved) closeAllSheets(() => openGenerate({ books: [saved.id], topics: [] })); };
    const del = $('#bk-del', page);
    if (del) del.onclick = () => twoTap(del, 'Tocca ancora per eliminare', () => { const old = removeItem('book', b.id); closeAllSheets(() => toast('Libro eliminato (i post restano)', () => restore('book', old))); });
    // trama mancante: la chiede a Open Library
    if (isNew && !b.description && workKey) {
      api(`/api/books/work?key=${encodeURIComponent(workKey)}`).then((r) => {
        const ta = $('[data-k="description"]', page);
        if (r.description && ta && !ta.value.trim()) { ta.value = r.description; b.description = r.description; $('#bk-desc-st', page).textContent = 'dalla scheda online'; }
      }).catch(() => {});
    }
  }

  function openTopic(id) {
    const t = id && S.topic[id] ? { ...S.topic[id] } : { id: uid(), title: '', notes: '', created: Date.now() };
    const isNew = !id || !S.topic[id];
    openSheet((page) => {
      const linked = isNew ? [] : postsOf('topic', t.id);
      page.innerHTML = `${topBar('Libreria')}
        <input class="title-input" id="tp-title" value="${esc(t.title)}" placeholder="Nome dell’argomento" aria-label="Nome dell’argomento" maxlength="120">
        <label class="field"><span>Note e spunti</span><textarea class="textarea" id="tp-notes" rows="6" placeholder="Cosa vuoi raccontare, fonti, libri collegati…">${esc(t.notes || '')}</textarea></label>
        ${isNew ? '' : `<section class="panel stack"><div class="between"><h2 class="section-title" style="font-size:16px">Post su questo argomento</h2><span class="small muted">${esc(countLabel(linked) || 'nessuno')}</span></div>
          ${linked.map((p) => `<button class="ev" type="button" data-action="open-post" data-id="${esc(p.id)}"><span class="time" style="background:var(--terra-soft);color:var(--terra-ink)">${p.pubDate ? esc(fmtShort(p.pubDate)) : 'Idea'}</span><span class="txt"><b>${esc(p.title)}</b></span>${ICON.next}</button>`).join('')}
          <button class="btn small" type="button" data-action="new-post-from" data-kind="topic" data-id="${esc(t.id)}" style="align-self:flex-start">${ICON.plus} Nuovo post</button></section>
          <button class="btn danger" type="button" id="tp-del" style="align-self:center">${ICON.trash} Elimina argomento</button>`}
        <div class="sheet-foot"><button class="btn primary grow" type="button" id="tp-save">Salva</button></div>`;
      $('#tp-save', page).onclick = () => {
        t.title = $('#tp-title', page).value.trim(); t.notes = $('#tp-notes', page).value.trim();
        if (!t.title) return toast('Scrivi il nome dell’argomento');
        saveTopic(t); S.lib.tab = 'topics'; closeSheet();
      };
      const del = $('#tp-del', page);
      if (del) del.onclick = () => twoTap(del, 'Tocca ancora per eliminare', () => { const old = removeItem('topic', t.id); closeSheet(); toast('Argomento eliminato', () => restore('topic', old)); });
      if (isNew) setTimeout(() => $('#tp-title', page).focus(), 60);
    });
  }

  // ---------- importa una lista di libri ----------
  const STOP = new Set(['il', 'lo', 'la', 'i', 'gli', 'le', 'un', 'uno', 'una', 'di', 'del', 'della', 'dei', 'delle', 'e', 'ed', 'a', 'in', 'the', 'of', 'and', 'an']);
  const norm = (x) => String(x || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const words = (x) => new Set(norm(x).split(' ').filter((w) => w.length > 1 && !STOP.has(w)));
  const onlyIsbn = (x) => String(x || '').replace(/[^0-9Xx]/g, '').toUpperCase();
  const looksName = (x) => /^[A-ZÀ-Ý][\p{L}'’.-]*(\s+(de|di|da|del|van|von|la|le)?\s*[A-ZÀ-Ý][\p{L}'’.-]*){0,3}$/u.test(x.trim());
  const unquote = (x) => x.trim().replace(/^[«"“'‘]+|[»"”'’]+$/g, '').trim();

  function parseCSV(text, sep) {
    const rows = []; let row = [], f = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch; }
      else if (ch === '"') q = true;
      else if (ch === sep) { row.push(f); f = ''; }
      else if (ch === '\n') { row.push(f); rows.push(row); row = []; f = ''; }
      else if (ch !== '\r') f += ch;
    }
    if (f || row.length) { row.push(f); rows.push(row); }
    return rows;
  }
  function splitLine(line) {
    const isbn = onlyIsbn(line);
    if (/^[\d\s\-xX]{10,17}$/.test(line) && /^(97[89]\d{10}|\d{9}[\dX])$/.test(isbn)) return { title: '', author: '', isbn };
    // colonne separate da trattini o barre (anche tabelle lette da un PDF): via numeri, anni e pagine
    const seg = line.split(/\s+[-–—|\/]\s+/).map((x) => unquote(x)).filter((x) => x && !/^\d{1,5}(\s*(pp?\.?|pagine))?$/i.test(x));
    if (seg.length >= 2) {
      // «Titolo - Autore» oppure «Autore - Titolo»
      const [a, b] = seg;
      return looksName(a) && !looksName(b) ? { title: b, author: a } : { title: a, author: b };
    }
    if (seg.length === 1 && seg[0] !== line) line = seg[0];
    const m = line.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
    if (m && looksName(m[2])) return { title: unquote(m[1]), author: m[2].trim() };
    // «Titolo di Nome Cognome» (almeno due parole, per non spezzare «La coscienza di Zeno») e «Titolo, Autore»
    for (const [sep, minWords] of [[/\s+(?:di|by)\s+/gi, 2], [/,\s+/g, 1]]) {
      const parts = [...line.matchAll(sep)];
      const last = parts[parts.length - 1];
      if (last) {
        const t = line.slice(0, last.index), a = line.slice(last.index + last[0].length);
        if (t.trim().length > 1 && looksName(a) && a.trim().split(/\s+/).length >= minWords) return { title: unquote(t), author: a.trim() };
      }
    }
    return { title: unquote(line), author: '' };
  }
  function parseList(text) {
    text = String(text || '').replace(/\r/g, '').trim();
    if (!text) return [];
    const first = text.split('\n')[0];
    const sep = [',', ';', '\t'].map((c) => [c, first.split(c).length]).sort((a, b) => b[1] - a[1])[0][0];
    const head = first.split(sep).map((x) => norm(x));
    let out;
    if (head.includes('title') || head.includes('titolo')) {
      // file CSV (anche esportazioni di Goodreads o Anobii)
      const rows = parseCSV(text, sep);
      const h = rows[0].map((x) => norm(x));
      const ti = h.findIndex((x) => x === 'title' || x === 'titolo');
      const ai = h.findIndex((x) => ['author', 'autore', 'autori', 'authors', 'author l f'].includes(x));
      const ii = [h.indexOf('isbn13'), h.indexOf('isbn 13'), h.indexOf('ean'), h.indexOf('isbn')].find((x) => x >= 0) ?? -1;
      out = rows.slice(1).map((r) => ({ title: unquote(r[ti] || ''), author: ai >= 0 ? (r[ai] || '').trim() : '', isbn: ii >= 0 ? onlyIsbn(r[ii]) : '' })).filter((x) => x.title || x.isbn);
    } else {
      out = text.split('\n')
        .map((l) => l.replace(/^\s*(?:[-*•·–—>]+|\d{1,3}\s*[.)\]:]|\d{1,3}\s+[-–—|]|\[[ xX]?\])\s*/, '').trim())
        .filter((l) => l.length > 1 && !/^#/.test(l) && !/^\d{1,4}$/.test(l) && !/^(pag(ina)?\.?|page)\s*\d+/i.test(l) && !/^(n\.?\s*[-–—|]?\s*)?(titolo|title)\b[\s\S]*\b(autore|author)/i.test(l))
        .map(splitLine);
    }
    const seen = new Set();
    return out.filter((x) => { const k = x.isbn || norm(x.title); if (!k || seen.has(k)) return false; seen.add(k); return true; }).slice(0, 200);
  }
  function matchScore(e, c) {
    if (e.isbn && c.isbn === e.isbn) return 2;
    if (!e.title) return 0;
    const a = words(e.title), b = words(c.title);
    if (!a.size) return 0;
    let inter = 0; a.forEach((w) => { if (b.has(w)) inter++; });
    let sc = norm(c.title) === norm(e.title) ? 1 : inter / Math.max(a.size, Math.min(b.size, a.size + 2));
    if (sc < 0.9 && norm(c.title).startsWith(norm(e.title)) && norm(e.title).length > 5) sc = 0.9;
    if (e.author) { const sur = norm(e.author).split(' ').pop(); sc += norm(c.author).includes(sur) ? 0.3 : -0.3; }
    if (c.cover) sc += 0.05;
    if (c.language === 'Italiano') sc += 0.03;
    return sc;
  }
  const inLibrary = (title, author) => Object.values(S.book).find((b) => norm(b.title) === norm(title) && (!author || !b.author || norm(b.author).includes(norm(author).split(' ').pop())));

  // PDF: testo estratto sul dispositivo con PDF.js (caricato solo quando serve)
  let pdfLib = null;
  async function openPdf(file) {
    if (!pdfLib) {
      pdfLib = await import('/vendor/pdfjs/pdf.min.mjs');
      pdfLib.GlobalWorkerOptions.workerSrc = '/vendor/pdfjs/pdf.worker.min.mjs';
    }
    return pdfLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  }
  async function pdfToText(doc, onPage) {
    const n = Math.min(doc.numPages, 80), out = [];
    for (let i = 1; i <= n; i++) {
      onPage && onPage(i, n);
      const page = await doc.getPage(i);
      const tc = await page.getTextContent();
      const rows = [];
      for (const it of tc.items) {
        if (!it.str || !it.str.trim()) continue;
        const x = it.transform[4], y = it.transform[5], h = Math.abs(it.transform[3]) || it.height || 10;
        let row = rows.find((r) => Math.abs(r.y - y) < h * 0.5);
        if (!row) { row = { y, items: [] }; rows.push(row); }
        row.items.push({ x, w: it.width, h, str: it.str });
      }
      rows.sort((a, b) => b.y - a.y);
      for (const r of rows) {
        r.items.sort((a, b) => a.x - b.x);
        let line = '', end = null;
        for (const it of r.items) {
          if (end !== null) {
            const gap = it.x - end;
            if (gap > it.h * 1.5) line += ' - ';
            else if (gap > it.h * 0.15 && !/\s$/.test(line) && !/^\s/.test(it.str)) line += ' ';
          }
          line += it.str;
          end = it.x + it.w;
        }
        out.push(line.replace(/\s+/g, ' ').trim());
      }
      page.cleanup();
    }
    return out.join('\n');
  }
  async function pdfPagesToJpeg(doc, max = 4) {
    const imgs = [];
    for (let i = 1; i <= Math.min(max, doc.numPages); i++) {
      const page = await doc.getPage(i);
      const v1 = page.getViewport({ scale: 1 });
      const vp = page.getViewport({ scale: Math.min(2.5, 1600 / Math.max(v1.width, v1.height)) });
      const c = document.createElement('canvas');
      c.width = Math.round(vp.width); c.height = Math.round(vp.height);
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
      imgs.push(c.toDataURL('image/jpeg', 0.85).split(',')[1]);
    }
    return imgs;
  }

  function openImportList() { openSheet(renderImportInput); }
  function renderImportInput(page) {
    page.innerHTML = `${topBar('Libreria')}
      <div><h1 class="h1" style="font-size:38px">Importa una lista</h1><p class="muted" style="margin-top:6px;font-size:14px">Incolla i libri, uno per riga. Puoi scrivere solo il titolo, «Titolo - Autore» oppure l’ISBN. Puoi anche caricare un PDF, un file .txt o un .csv, come l’esportazione di Goodreads o Anobii.</p></div>
      <textarea class="textarea" id="il-text" rows="10" aria-label="Lista dei libri" placeholder="Le otto montagne - Paolo Cognetti&#10;Lessico famigliare, Natalia Ginzburg&#10;1. Il barone rampante&#10;9788806226725"></textarea>
      <div class="row" style="flex-wrap:wrap"><button class="btn" type="button" id="il-file">${ICON.upload} Carica file</button>${S.features.ai ? `<button class="btn" type="button" id="il-photo">${ICON.camera} Foto della lista</button>` : ''}</div>
      <p class="small muted row" id="il-st" style="gap:8px;min-height:22px"></p>
      <div class="sheet-foot"><button class="btn primary grow" type="button" id="il-go" disabled>Analizza la lista</button></div>`;
    const ta = $('#il-text', page), go = $('#il-go', page), st = $('#il-st', page);
    const update = () => { const n = parseList(ta.value).length; go.disabled = !n; go.textContent = n ? `Analizza ${n} ${n === 1 ? 'libro' : 'libri'}` : 'Analizza la lista'; };
    ta.addEventListener('input', update);
    const append = (text) => { ta.value = [ta.value.trim(), text.trim()].filter(Boolean).join('\n'); update(); };
    $('#il-file', page).onclick = async () => {
      const f = await pickFile('#file-list'); if (!f) return;
      const isPdf = f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
      if (!isPdf) {
        if (f.size > 2e6) return toast('File troppo grande');
        append(await f.text());
        st.textContent = `Ho letto ${f.name}: controlla la lista e tocca Analizza.`;
        return;
      }
      if (f.size > 30e6) return toast('PDF troppo grande (massimo 30 MB)');
      const btn = $('#il-file', page); btn.disabled = true;
      st.innerHTML = '<span class="spinner"></span> Apro il PDF…';
      try {
        const doc = await openPdf(f);
        const text = await pdfToText(doc, (i, n) => { st.innerHTML = `<span class="spinner"></span> Leggo il PDF… pagina ${i} di ${n}`; });
        const found = parseList(text).length;
        if (found) {
          append(text);
          st.textContent = `Dal PDF ho ricavato ${found} righe${doc.numPages > 80 ? ' (prime 80 pagine)' : ''}: togli quelle che non sono libri, poi tocca Analizza.`;
        } else if (S.features.ai) {
          // PDF scansionato: Claude legge le pagine come immagini
          st.innerHTML = '<span class="spinner"></span> Il PDF è una scansione: lo faccio leggere a Claude…';
          const imgs = await pdfPagesToJpeg(doc, 4);
          const lines = [];
          for (const img of imgs) {
            const r = await api('/api/ai', { method: 'POST', body: { task: 'readlist', image: img } });
            for (const b of r.books || []) { const l = [b.title, b.author].filter(Boolean).join(' - '); if (l) lines.push(l); }
          }
          append(lines.join('\n'));
          st.textContent = lines.length ? `Claude ha letto ${lines.length} libri${doc.numPages > 4 ? ' dalle prime 4 pagine' : ''}: controlla e correggi se serve.` : 'Non ho trovato libri nel PDF.';
        } else {
          st.textContent = 'Questo PDF è una scansione senza testo: copia i titoli a mano oppure attiva Claude per leggerlo.';
        }
        try { await (doc.destroy ? doc.destroy() : doc.cleanup()); } catch {}
      } catch (e) {
        st.textContent = `Non riesco a leggere questo PDF: ${e.message || 'file non valido'}`;
      }
      btn.disabled = false;
    };
    const ph = $('#il-photo', page);
    if (ph) ph.onclick = async () => {
      const f = await pickFile('#file-photo'); if (!f) return;
      st.innerHTML = '<span class="spinner"></span> Leggo la lista nella foto…'; ph.disabled = true;
      try {
        const img = (await photoToJpeg(f, 1600, 0.85)).split(',')[1];
        const r = await api('/api/ai', { method: 'POST', body: { task: 'readlist', image: img } });
        const lines = (r.books || []).map((b) => [b.title, b.author].filter(Boolean).join(' - ')).filter(Boolean);
        ta.value = [ta.value.trim(), ...lines].filter(Boolean).join('\n');
        st.textContent = lines.length ? `Ho letto ${lines.length} libri: controlla e correggi se serve.` : 'Non ho trovato libri nella foto.';
        update();
      } catch (e) { st.textContent = e.message; }
      ph.disabled = false;
    };
    go.onclick = () => { const list = parseList(ta.value); if (list.length) replaceSheet((pg, en) => renderImportReview(pg, en, list)); };
    setTimeout(() => ta.focus(), 80);
  }

  function renderImportReview(page, entry, list) {
    let alive = true;
    entry.leave = () => { alive = false; };
    const items = list.map((e) => {
      const dup = inLibrary(e.title, e.author);
      return { e, cands: [], pick: -1, state: dup ? 'dup' : 'wait', on: !dup };
    });
    page.innerHTML = `${topBar('Lista')}
      <div><h1 class="h1" style="font-size:38px">Controlla i libri</h1><p class="muted" style="margin-top:6px;font-size:14px" id="ir-sum">Cerco ogni libro nei cataloghi online…</p></div>
      <div class="progress" style="background:var(--soft)"><i id="ir-bar" style="width:0%"></i></div>
      <div class="stack" id="ir-list"></div>
      <div class="sheet-foot"><button class="btn primary grow" type="button" id="ir-go" disabled>Attendi…</button></div>`;
    const listEl = $('#ir-list', page);
    const chosen = (it) => (it.pick >= 0 ? it.cands[it.pick] : null);
    const rowHtml = (it, i) => {
      const c = chosen(it);
      const shown = c || { title: it.e.title || it.e.isbn, author: it.e.author };
      const chip = { wait: '<span class="chip"><span class="spinner" style="width:12px;height:12px;border-width:2px"></span> Cerco</span>', ok: '<span class="chip prep">Trovato</span>', check: '<span class="chip pub">Da controllare</span>', none: '<span class="chip">Non trovato</span>', dup: '<span class="chip done">Già in libreria</span>' }[it.state];
      const opts = it.cands.length ? `<select class="select" data-pick="${i}" aria-label="Edizione" style="min-height:38px;padding:6px 10px;font-size:13px">${it.cands.map((x, k) => `<option value="${k}" ${k === it.pick ? 'selected' : ''}>${esc(x.title)}${x.author ? ` · ${esc(x.author.split(',')[0])}` : ''}${x.year ? ` (${esc(x.year)})` : ''}${x.publisher ? ` · ${esc(x.publisher)}` : ''}</option>`).join('')}<option value="-1" ${it.pick < 0 ? 'selected' : ''}>Usa il testo così com’è</option></select>` : '';
      return `<div class="result" style="gap:12px;border-color:${it.on ? 'var(--line)' : 'transparent'};opacity:${it.on ? 1 : 0.6}">
        <button class="check-btn" type="button" data-on="${i}" role="checkbox" aria-checked="${it.on}" aria-label="Includi ${esc(shown.title)}" style="margin:0 -6px 0 -8px;align-self:center"><span class="check ${it.on ? 'on' : ''}">${ICON.check}</span></button>
        ${c ? coverHtml(c, 'mid') : drawnCover(shown.title, 'mid')}
        <div class="info"><b>${esc(shown.title)}</b><span>${esc(shown.author || 'Autore da completare')}</span>${c ? `<span>${esc([c.publisher, c.year].filter(Boolean).join(', '))}${c.pages ? ` · ${esc(c.pages)} pagine` : ''}</span>` : ''}
          <span class="row" style="gap:6px;margin-top:4px;flex-wrap:wrap">${chip}</span>${opts}
          ${c && norm(c.title) !== norm(it.e.title) && it.e.title ? `<span class="small">Nella lista: «${esc(it.e.title)}»</span>` : ''}</div></div>`;
    };
    const paintRow = (i) => { const el = listEl.children[i]; if (el) el.outerHTML = rowHtml(items[i], i); };
    const paintFoot = () => {
      const done = items.filter((x) => x.state !== 'wait').length;
      $('#ir-bar', page).style.width = `${(done / items.length) * 100}%`;
      const n = items.filter((x) => x.on).length;
      const go = $('#ir-go', page);
      if (done < items.length) { go.disabled = true; go.textContent = `Cerco… ${done} di ${items.length}`; return; }
      const ok = items.filter((x) => x.state === 'ok').length, chk = items.filter((x) => x.state === 'check').length, none = items.filter((x) => x.state === 'none').length, dup = items.filter((x) => x.state === 'dup').length;
      $('#ir-sum', page).textContent = [`${ok} trovati`, chk && `${chk} da controllare`, none && `${none} non trovati`, dup && `${dup} già in libreria`].filter(Boolean).join(' · ') + '. Togli la spunta a quelli che non vuoi.';
      go.disabled = !n; go.textContent = n ? `Aggiungi ${n} ${n === 1 ? 'libro' : 'libri'}` : 'Nessun libro selezionato';
    };
    listEl.innerHTML = items.map(rowHtml).join('');
    paintFoot();
    listEl.addEventListener('click', (e) => { const b = e.target.closest('[data-on]'); if (!b) return; const it = items[Number(b.dataset.on)]; it.on = !it.on; paintRow(Number(b.dataset.on)); paintFoot(); });
    listEl.addEventListener('change', (e) => { const s = e.target.closest('[data-pick]'); if (!s) return; const it = items[Number(s.dataset.pick)]; it.pick = Number(s.value); paintRow(Number(s.dataset.pick)); });

    let next = 0;
    const work = async () => {
      while (alive && next < items.length) {
        const i = next++, it = items[i];
        if (it.state === 'dup') { paintFoot(); continue; }
        const q = it.e.isbn || [it.e.title, it.e.author].filter(Boolean).join(' ');
        try {
          const r = await api(`/api/books/search?q=${encodeURIComponent(q)}`);
          const ranked = (r.results || []).map((c) => ({ c, s: matchScore(it.e, c) })).sort((a, b) => b.s - a.s);
          it.cands = ranked.slice(0, 5).map((x) => x.c);
          const best = ranked[0] ? ranked[0].s : 0;
          it.pick = best >= 0.45 ? 0 : -1;
          it.state = best >= 0.85 ? 'ok' : best >= 0.45 ? 'check' : 'none';
          const c = chosen(it);
          if (c && !it.e.isbn && inLibrary(c.title, c.author)) { it.state = 'dup'; it.on = false; }
        } catch (err) {
          if (err.status === 401) { alive = false; return sessionExpired(); }
          it.state = 'none';
        }
        if (!alive) return;
        paintRow(i); paintFoot();
      }
    };
    Promise.all([work(), work(), work()]);

    $('#ir-go', page).onclick = () => {
      const chosenItems = items.filter((x) => x.on && x.state !== 'wait');
      let t = Date.now();
      const saved = chosenItems.map((it) => {
        const c = chosen(it);
        const b = c
          ? { id: uid(), title: c.title + (c.subtitle && c.title.length < 40 ? `. ${c.subtitle}` : ''), author: c.author, publisher: c.publisher, year: c.year, pages: c.pages, isbn: c.isbn, genre: c.genre, language: c.language, cover: safeCover(c.cover), description: c.description, source: c.source, status: 'Da leggere', notes: '', created: t++ }
          : { id: uid(), title: it.e.title || it.e.isbn, author: it.e.author || '', isbn: it.e.isbn || '', status: 'Da leggere', notes: '', created: t++ };
        return { b: saveBook(b), key: c && c.key };
      });
      // trame mancanti: le chiede a Open Library in sottofondo
      const todo = saved.filter((x) => !x.b.description && x.key);
      (async () => {
        for (const x of todo) {
          try {
            const r = await api(`/api/books/work?key=${encodeURIComponent(x.key)}`);
            const cur = S.book[x.b.id];
            if (r.description && cur && !cur.description) saveBook({ ...cur, description: r.description });
          } catch {}
        }
      })();
      const ids = saved.map((x) => x.b.id);
      closeAllSheets(() => { S.lib.tab = 'books'; location.hash = '#libri'; refresh(); toast(`${ids.length} ${ids.length === 1 ? 'libro aggiunto' : 'libri aggiunti'} alla libreria`, () => openGenerate({ books: ids, topics: [] }), 'Crea i post', 8000); });
    };
  }

  // ---------- genera post ----------
  function openGenerate(pre) {
    const books = sortedBooks();
    const topics = sortedTopics();
    if (!books.length && !topics.length) { toast('Aggiungi prima un libro o un argomento'); return; }
    const selB = new Set(pre ? pre.books : books.filter((b) => !postsOf('book', b.id).length).map((b) => b.id));
    const selT = new Set(pre ? pre.topics : topics.filter((t) => !postsOf('topic', t.id).length).map((t) => t.id));
    const fmts = enabledFormats();
    const fB = new Set(fmts.filter((f) => ['Recensione', 'Citazione', 'Flat lay'].includes(f.k)).map((f) => f.k));
    const fT = new Set(fmts.filter((f) => ['Approfondimento', 'Consigli a tema'].includes(f.k)).map((f) => f.k));
    const exists = (kind, id, f) => posts().some((p) => p.sourceType === kind && p.sourceId === id && p.format === f);
    const plan = () => {
      const out = [];
      for (const b of books) if (selB.has(b.id)) for (const f of fB) if (!exists('book', b.id, f)) out.push(['book', b.id, f]);
      for (const t of topics) if (selT.has(t.id)) for (const f of fT) if (!exists('topic', t.id, f)) out.push(['topic', t.id, f]);
      return out;
    };
    openSheet((page) => {
      const pickRow = (kind, x, on) => `<button class="pick" type="button" data-pick="${kind}" data-id="${esc(x.id)}" role="checkbox" aria-checked="${on}"><span class="check ${on ? 'on' : ''}">${ICON.check}</span><span class="t">${esc(x.title)}</span><span class="small muted">${esc(countLabel(postsOf(kind, x.id)))}</span></button>`;
      const chips = (set, scope) => `<div class="chips">${fmts.filter((f) => scope === 'book' ? f.for !== 'topic' : f.for !== 'book').map((f) => `<button type="button" data-fmt="${scope}" data-f="${esc(f.k)}" aria-pressed="${set.has(f.k)}">${esc(f.k)}</button>`).join('')}</div>`;
      const draw = () => {
        const n = plan().length;
        page.innerHTML = `${topBar('Chiudi')}
          <div><h1 class="h1" style="font-size:38px">Genera post</h1><p class="muted" style="margin-top:6px;font-size:14px">Per ogni libro e argomento scelto creo un’idea per ciascun formato, con la lista scatti già pronta. Salto le combinazioni che esistono già.</p></div>
          ${books.length ? `<section class="stack"><div class="between"><h2 class="section-title" style="font-size:17px">Libri</h2><button class="btn ghost small" type="button" data-all="book">${selB.size === books.length ? 'Nessuno' : 'Tutti'}</button></div><div class="pick-list">${books.map((b) => pickRow('book', b, selB.has(b.id))).join('')}</div><span class="small muted" style="font-weight:600">Formati per i libri</span>${chips(fB, 'book')}</section>` : ''}
          ${topics.length ? `<section class="stack"><div class="between"><h2 class="section-title" style="font-size:17px">Argomenti</h2><button class="btn ghost small" type="button" data-all="topic">${selT.size === topics.length ? 'Nessuno' : 'Tutti'}</button></div><div class="pick-list">${topics.map((t) => pickRow('topic', t, selT.has(t.id))).join('')}</div><span class="small muted" style="font-weight:600">Formati per gli argomenti</span>${chips(fT, 'topic')}</section>` : ''}
          <div class="sheet-foot"><button class="btn primary grow" type="button" id="gen-go" ${n ? '' : 'disabled'}>${n ? `Crea ${n} ${n === 1 ? 'idea' : 'idee'}` : 'Niente di nuovo da creare'}</button></div>`;
      };
      draw();
      page.onclick = (e) => {
        const pk = e.target.closest('[data-pick]'), fm = e.target.closest('[data-fmt]'), all = e.target.closest('[data-all]');
        if (pk) { const s = pk.dataset.pick === 'book' ? selB : selT; s.has(pk.dataset.id) ? s.delete(pk.dataset.id) : s.add(pk.dataset.id); draw(); }
        else if (fm) { const s = fm.dataset.fmt === 'book' ? fB : fT; s.has(fm.dataset.f) ? s.delete(fm.dataset.f) : s.add(fm.dataset.f); draw(); }
        else if (all) { const [s, list] = all.dataset.all === 'book' ? [selB, books] : [selT, topics]; if (s.size === list.length) s.clear(); else list.forEach((x) => s.add(x.id)); draw(); }
        else if (e.target.closest('#gen-go')) {
          const items = plan(); let t = Date.now();
          for (const [kind, id, f] of items) savePost({ ...newPost({ sourceType: kind, sourceId: id, format: f, shots: (FORMAT[f] || {}).shots?.join('\n') || '' }), created: t++ });
          closeAllSheets(() => { location.hash = '#piano'; toast(`${items.length} ${items.length === 1 ? 'idea creata' : 'idee create'}`, autoPlan, 'Auto-pianifica', 7000); });
        }
      };
    });
  }

  // ---------- idee con Claude ----------
  function openAiIdeas() {
    openSheet((page) => {
      let ideas = [];
      page.innerHTML = `${topBar('Chiudi')}
        <div><h1 class="h1" style="font-size:38px">Idee con Claude</h1><p class="muted" style="margin-top:6px;font-size:14px">Claude legge la tua libreria e gli argomenti e propone post nuovi, con la lista scatti.</p></div>
        <div class="grid2"><label class="field"><span>Quante idee</span><select class="select" id="ai-n"><option>4</option><option selected>6</option><option>10</option></select></label><span></span></div>
        <label class="field"><span>Indicazioni (facoltative)</span><textarea class="textarea" id="ai-note" rows="3" placeholder="Es. idee per Natale, tono più ironico, più reel…"></textarea></label>
        <button class="btn primary" type="button" id="ai-go">${ICON.wand} Chiedi idee</button>
        <div class="stack" id="ai-out"></div>`;
      const out = $('#ai-out', page);
      $('#ai-go', page).onclick = async (e) => {
        const btn = e.currentTarget; btn.disabled = true;
        out.innerHTML = '<p class="row muted"><span class="spinner"></span> Claude sta pensando…</p>';
        try {
          const r = await api('/api/ai', { method: 'POST', body: { task: 'ideas', count: Number($('#ai-n', page).value), formats: enabledFormats().map((f) => f.k), context: { libri: Object.values(S.book).slice(0, 60).map((b) => ({ titolo: b.title, autore: b.author, genere: b.genre, stato: b.status })), argomenti: Object.values(S.topic).map((t) => t.title), post_esistenti: posts().slice(-40).map((p) => p.title), indicazioni: $('#ai-note', page).value } } });
          ideas = Array.isArray(r.ideas) ? r.ideas : [];
          out.innerHTML = ideas.length ? ideas.map((x, i) => `<div class="card stack" style="gap:6px"><span class="chip">${esc(x.format || 'Altro')}</span><b>${esc(x.title)}</b>${x.source ? `<span class="small muted">${esc(x.source)}</span>` : ''}<p class="small">${esc(x.description || '')}</p><button class="btn small soft" type="button" data-add="${i}" style="align-self:flex-start">${ICON.plus} Aggiungi alle idee</button></div>`).join('') : '<p class="empty">Nessuna idea ricevuta, riprova.</p>';
        } catch (err) { out.innerHTML = `<p class="empty">${esc(err.message)}</p>`; }
        btn.disabled = false;
      };
      out.onclick = (e) => {
        const b = e.target.closest('[data-add]'); if (!b || b.disabled) return;
        const x = ideas[Number(b.dataset.add)];
        const name = String(x.source || '').toLowerCase().trim();
        const book = Object.values(S.book).find((y) => (y.title || '').toLowerCase() === name);
        const topic = !book && Object.values(S.topic).find((y) => (y.title || '').toLowerCase() === name);
        savePost(newPost({ title: String(x.title || 'Idea').slice(0, 140), format: FORMAT[x.format] ? x.format : 'Altro', sourceType: book ? 'book' : topic ? 'topic' : '', sourceId: book ? book.id : topic ? topic.id : '', shots: String(x.shots || ''), notes: String(x.description || '') }));
        b.disabled = true; b.innerHTML = `${ICON.check} Aggiunta`;
      };
    });
  }

  // ---------- calendario del telefono ----------
  const openCalendar = () => openSheet(renderCalendarSheet);
  function renderCalendarSheet(page) {
    const url = S.calendar, webcal = url.replace(/^https?:/, 'webcal:');
    page.innerHTML = `${topBar('Impostazioni')}
      <div><h1 class="h1" style="font-size:36px">Promemoria sul telefono</h1><p class="muted" style="margin-top:6px;font-size:14px">Iscriviti una volta al calendario di Leggiverso: ogni post, preparazione e riepilogo arriva come evento con notifica, e si aggiorna da solo quando cambi il piano.</p></div>
      <a class="btn primary block" href="${esc(webcal)}">${ICON.cal} Iscriviti dal telefono</a>
      <section class="card stack"><h2 class="section-title" style="font-size:16px">iPhone</h2><p class="small">Tocca «Iscriviti dal telefono» e conferma. Poi in Impostazioni › App › Calendario › Account › Calendari sottoscritti › Leggiverso scegli l’aggiornamento più frequente e lascia attivi gli avvisi.</p></section>
      <section class="card stack"><h2 class="section-title" style="font-size:16px">Android / Google Calendar</h2><p class="small">Copia il link qui sotto, apri calendar.google.com da computer › Altri calendari › Da URL, e incollalo. Google aggiorna i calendari iscritti ogni qualche ora.</p>
        <p class="code">${esc(url)}</p>
        <div class="row" style="flex-wrap:wrap"><button class="btn small" type="button" id="cal-copy">${ICON.copy} Copia link</button><a class="btn small" href="${esc(url)}?download=1">Scarica file .ics</a></div></section>
      <section class="card stack"><p class="small muted">Il link è personale: chi lo ha vede i titoli dei tuoi post. Se l’hai condiviso per errore, rigeneralo.</p><button class="btn small danger" type="button" id="cal-rot" style="align-self:flex-start">Rigenera link</button></section>`;
    $('#cal-copy', page).onclick = () => copyText(S.calendar);
    const rot = $('#cal-rot', page);
    rot.onclick = () => twoTap(rot, 'Tocca ancora: il vecchio link smetterà di funzionare', async () => {
      try {
        const r = await api('/api/cal/rotate', { method: 'POST', body: {} });
        S.calendar = r.calendar;
        replaceSheet(renderCalendarSheet);
        toast('Nuovo link creato: iscriviti di nuovo dal telefono');
      } catch (e) { toast(e.message); }
    });
  }

  // ---------- account ----------
  function openFormSheet(title, fields, submitLabel, onSubmit, danger) {
    openSheet((page) => {
      page.innerHTML = `${topBar('Impostazioni')}<h1 class="h1" style="font-size:34px">${esc(title)}</h1>
        <form class="stack" id="fs-form" novalidate>${fields.map((f) => `<label class="field"><span>${esc(f.label)}</span><input class="input" name="${f.name}" type="${f.type || 'text'}" value="${esc(f.value || '')}" autocomplete="${f.ac || 'off'}"></label>`).join('')}
        ${danger ? `<p class="small">${esc(danger)}</p>` : ''}<p class="form-error" id="fs-err"></p>
        <button class="btn ${danger ? 'primary' : 'dark'} block" type="submit">${esc(submitLabel)}</button></form>`;
      $('#fs-form', page).onsubmit = async (e) => {
        e.preventDefault();
        const btn = e.target.querySelector('[type=submit]'); btn.disabled = true;
        try { await onSubmit(Object.fromEntries(new FormData(e.target))); }
        catch (err) { $('#fs-err', page).textContent = err.message; btn.disabled = false; }
      };
    });
  }

  // ---------- backup ----------
  function exportBackup() {
    const data = { app: 'leggiverso', version: 1, exported: new Date().toISOString(), books: S.book, topics: S.topic, posts: S.post, settings: S.settings };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    a.download = `leggiverso-backup-${today()}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  async function importBackup() {
    const f = await pickFile('#file-backup'); if (!f) return;
    try {
      const d = JSON.parse(await f.text());
      if (!d || (!d.books && !d.posts && !d.topics)) throw new Error('File non riconosciuto');
      showSync('Importazione…');
      const r = await api('/api/import', { method: 'POST', body: d });
      await loadData(); refresh();
      toast(`Importati ${r.count} elementi`);
    } catch (e) { toast(`Importazione non riuscita: ${e.message}`); }
  }

  // ---------- azioni ----------
  const ACTIONS = {
    'close-sheet': () => closeSheet(),
    'new-post': () => openPost(null, S.tab === 'piano' && S.cal.sel >= today() ? { pubDate: S.cal.sel } : {}),
    'new-post-on': (el) => openPost(null, { pubDate: el.dataset.date }),
    'new-post-from': (el) => { const kind = el.dataset.kind; const f = kind === 'book' ? 'Recensione' : 'Approfondimento'; openPost(null, { sourceType: kind, sourceId: el.dataset.id, format: set().formats[f] !== false ? f : 'Altro', shots: (FORMAT[f]?.shots || []).join('\n') }); },
    'open-post': (el) => openPost(el.dataset.id),
    'open-book': (el) => { const b = S.book[el.dataset.id]; if (b) openSheet((pg, en) => renderBookCard(pg, en, { ...b }, false)); },
    'open-topic': (el) => openTopic(el.dataset.id),
    'add-book': () => openAddBook(),
    'import-list': () => openImportList(),
    'add-topic': () => openTopic(null),
    'task-done': (el) => {
      const p = S.post[el.dataset.id]; if (!p) return;
      const before = { ...p, checks: { ...(p.checks || {}) } };
      if (el.dataset.type === 'prep') { savePost({ ...p, checks: Object.fromEntries(set().steps.map((s) => [s, true])) }); toast('Preparazione completata', () => savePost(before)); }
      else { savePost({ ...p, done: true, doneAt: Date.now() }); toast('Post pubblicato. Ottimo lavoro!', () => savePost(before)); }
    },
    autoplan: () => autoPlan(),
    'toggle-lit': () => { const L = litSet(); saveSettings({ lit: { ...L, on: !L.on } }); },
    'lit-opt': (el) => { const L = litSet(); saveSettings({ lit: { ...L, [el.dataset.key]: !L[el.dataset.key] } }); },
    'lit-remove': (el) => { const L = litSet(); saveSettings({ lit: { ...L, custom: (L.custom || []).filter((c) => c.id !== el.dataset.id) } }); },
    'lit-post': (el) => { const d = el.dataset.date; openPost(null, { title: el.dataset.title, format: FORMAT[el.dataset.fmt] ? el.dataset.fmt : 'Altro', notes: el.dataset.idea, shots: (FORMAT[el.dataset.fmt]?.shots || []).join('\n'), pubDate: d >= today() ? d : '' }); },
    generate: () => openGenerate(),
    'ai-ideas': () => openAiIdeas(),
    'schedule-idea': (el) => openScheduleIdea(el.dataset.id),
    'replay-splash': () => playSplash(2600),
    'cal-pick': (el) => { S.cal.sel = el.dataset.date; if (el.dataset.date.slice(0, 7) !== S.cal.month) S.cal.month = el.dataset.date.slice(0, 7); renderPiano(); },
    'cal-prev': () => { const c = S.cal; if (c.mode === 'month') { const d = parseD(`${c.month}-01`); d.setMonth(d.getMonth() - 1); c.month = ymd(d).slice(0, 7); } else { c.sel = addDays(c.sel, -7); c.month = c.sel.slice(0, 7); } renderPiano(); },
    'cal-next': () => { const c = S.cal; if (c.mode === 'month') { const d = parseD(`${c.month}-01`); d.setMonth(d.getMonth() + 1); c.month = ymd(d).slice(0, 7); } else { c.sel = addDays(c.sel, 7); c.month = c.sel.slice(0, 7); } renderPiano(); },
    'cal-mode': (el) => { S.cal.mode = el.dataset.mode; renderPiano(); },
    'cal-today': () => { S.cal.sel = today(); S.cal.month = today().slice(0, 7); renderPiano(); },
    'lib-tab': (el) => { S.lib.tab = el.dataset.tab; S.lib.q = ''; renderLibri(); },
    'toggle-day': (el) => { const d = Number(el.dataset.day); const days = set().days.includes(d) ? set().days.filter((x) => x !== d) : [...set().days, d]; saveSettings({ days }); },
    step: (el) => { const k = el.dataset.key, s = set(); const lim = k === 'goal' ? [1, 14] : [0, 7]; saveSettings({ [k]: Math.min(lim[1], Math.max(lim[0], Number(s[k]) + Number(el.dataset.d))) }); },
    'remove-step': (el) => { const s = set(); saveSettings({ steps: s.steps.filter((_, i) => i !== Number(el.dataset.i)) }); },
    'toggle-alert': (el) => { const a = set().alerts; saveSettings({ alerts: { ...a, [el.dataset.key]: !a[el.dataset.key] } }); },
    'toggle-format': (el) => { const f = set().formats; saveSettings({ formats: { ...f, [el.dataset.f]: f[el.dataset.f] === false } }); },
    'toggle-splash': () => saveSettings({ splash: !set().splash }),
    accent: (el) => saveSettings({ accent: el.dataset.c }),
    theme: (el) => saveSettings({ theme: el.dataset.t }),
    calendar: () => openCalendar(),
    export: () => exportBackup(),
    import: () => importBackup(),
    logout: async () => { await flush(); try { await api('/api/logout', { method: 'POST', body: {} }); } catch {} S.user = null; $('#app').hidden = true; renderAuth('login'); },
    'edit-name': () => openFormSheet('Il tuo nome', [{ name: 'name', label: 'Nome', value: S.user.name, ac: 'name' }], 'Salva', async (d) => { const r = await api('/api/profile', { method: 'POST', body: d }); S.user = r.user; closeSheet(); toast('Nome aggiornato'); }),
    'change-password': () => openFormSheet('Cambia password', [{ name: 'current', label: 'Password attuale', type: 'password', ac: 'current-password' }, { name: 'next', label: 'Nuova password (almeno 8 caratteri)', type: 'password', ac: 'new-password' }], 'Cambia password', async (d) => { await api('/api/password', { method: 'POST', body: d }); closeSheet(); toast('Password cambiata: gli altri dispositivi sono stati disconnessi'); }),
    'delete-account': () => openFormSheet('Elimina account', [{ name: 'password', label: 'Password', type: 'password', ac: 'current-password' }], 'Elimina definitivamente', async (d) => { await api('/api/account/delete', { method: 'POST', body: d }); S.user = null; closeAllSheets(() => { $('#app').hidden = true; renderAuth('register', 'Account eliminato.'); }); }, 'Libri, argomenti, post e impostazioni vengono cancellati per sempre. Scarica prima un backup se vuoi conservarli.'),
  };
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el || !el.dataset.action) return;
    const fn = ACTIONS[el.dataset.action];
    if (!fn) return;
    e.preventDefault();
    fn(el, e);
  });

  boot();
})();
