(() => {
  // lingua: la sceglie pagine/lingua.js (dispositivo o scelta salvata); testi delle voci in traduzioni.js
  const LANG = window.hubLang || "it";
  const T = d => d[LANG] ?? d.it;
  const LOCALE = { it: "it-IT", en: "en-GB", es: "es-ES" }[LANG] || "it-IT";
  const TR = (window.HUB_TR || {})[LANG];
  const trItem = i => {
    const x = TR && TR.items[i.id];
    if (!x) return i;
    const url = !i.soloIt && /^pagine\/ricette\/[^/]+\.html$/.test(i.url || "") ? i.url.replace(/\.html$/, `.${LANG}.html`) : i.url;
    return { ...i, ...x, url, category: TR.categories[i.category] || i.category, tags: (i.tags || []).map(t => TR.tags[t] || t) };
  };
  const { title } = window.HUB;
  const items = window.HUB.items.map(trItem);
  const categories = [...new Set(items.map(i => i.category))].sort((a, b) => a.localeCompare(b, LOCALE));
  const byId = Object.fromEntries(items.map(i => [i.id, i]));
  const $ = s => document.querySelector(s);

  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };

  // ordine temporale: a parità di data vince la voce scritta più in basso in data.js
  const order = Object.fromEntries(items.map((i, n) => [i.id, n]));
  const byDate = (a, b) => (a.date || "").localeCompare(b.date || "") || order[a.id] - order[b.id];
  const SORTS = [
    { key: "new", label: T({ it: "Più recenti", en: "Newest", es: "Más recientes" }), fn: (a, b) => byDate(b, a) },
    { key: "old", label: T({ it: "Meno recenti", en: "Oldest", es: "Más antiguas" }), fn: byDate }
  ];
  const ALPHA = (a, b) => a.title.localeCompare(b.title, LOCALE);
  const currentSort = () => SORTS.find(s => s.key === state.sort) || SORTS[0];

  const state = {
    view: store.get("hub.view", "cards"),
    q: "",
    cats: new Set(),
    tags: new Set(),
    sort: store.get("hub.order", "new"),
    saved: new Set(store.get("hub.saved", [])),
    archived: { ...store.get("hub.archivedCache", {}), ...store.get("hub.archived", {}) },  // id → { note, date }
    archiving: null,  // id della voce con il modulo "Archivia" aperto
    restoring: null   // id della voce che chiede il PIN per il ripristino
  };

  // ---------- schede archiviate, condivise tra i dispositivi (Supabase, stesso PIN dei commenti) ----------
  const SUPABASE_URL = "https://uwkwhuxhsqtyeqejqapv.supabase.co";
  const SUPABASE_KEY = "sb_publishable_Iu5sGXn2BwxZWjse-sJ8Yw_ZoovbbQh";
  async function api(path, body) {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
      method: body ? "POST" : "GET",
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, "Content-Type": "application/json" },
      body: body && JSON.stringify(body)
    });
    const text = await r.text();
    const data = text ? JSON.parse(text) : null;
    if (r.status === 404) throw new Error(T({ it: "Manca la tabella su Supabase: lancia sql/002-archiviate.sql", en: "Missing Supabase table: run sql/002-archiviate.sql", es: "Falta la tabla en Supabase: ejecuta sql/002-archiviate.sql" }));
    if (!r.ok) throw new Error((data && data.message) || `${T({ it: "Errore", en: "Error", es: "Error" })} ${r.status}`);
    return data;
  }
  const pinStore = {
    get() { try { return sessionStorage.getItem("hub.commentPin"); } catch { return null; } },
    set(v) { try { v ? sessionStorage.setItem("hub.commentPin", v) : sessionStorage.removeItem("hub.commentPin"); } catch {} }
  };
  // archiviate solo in questo browser prima della sincronizzazione: si caricano al primo PIN giusto
  const legacy = () => store.get("hub.archived", {});

  async function loadArchived() {
    const rows = await api("archivio_archived?select=item_id,note,archived_at");
    const server = Object.fromEntries(rows.map(r => [r.item_id, { note: r.note, date: r.archived_at.slice(0, 10) }]));
    store.set("hub.archivedCache", server);
    state.archived = { ...server, ...legacy() };
  }

  async function withPin(pin, fn) {
    const ok = await fn(pin);
    if (!ok) { pinStore.set(null); throw new Error(T({ it: "PIN sbagliato", en: "Wrong PIN", es: "PIN incorrecto" })); }
    pinStore.set(pin);
    const old = legacy();
    for (const [id, a] of Object.entries(old)) await api("rpc/archivio_archive", { p_id: id, p_note: a.note, p_pin: pin, p_date: a.date });
    if (Object.keys(old).length) { try { localStorage.removeItem("hub.archived"); } catch {} }
    await loadArchived();
  }
  const isArchived = id => Object.hasOwn(state.archived, id);
  const fmtDate = d => new Date(d).toLocaleDateString(LOCALE, { day: "numeric", month: "short", year: "numeric" });

  const ICON = {
    bookmark: '<svg viewBox="0 0 24 24"><path d="M6.5 3.5h11v17L12 16l-5.5 4.5z"/></svg>',
    link: '<svg viewBox="0 0 24 24"><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8 15.8 7.2M8.2 13.2l7.6 3.6"/></svg>',
    arrow: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    open: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    archive: '<svg viewBox="0 0 24 24"><path d="M3.5 4.5h17v4h-17zM5 8.5v11h14v-11M10 12.5h4"/></svg>',
    restore: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5"/></svg>'
  };

  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const color = () => "var(--ink)"; // per ora niente colori per categoria
  const norm = s => String(s ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const isExternal = url => /^https?:\/\//.test(url);

  document.title = title;
  $("#brand").textContent = title;

  // testi fissi di index.html
  const STATIC = {
    "#archivedBtn": ["aria-label", { it: "Schede archiviate", en: "Archived cards", es: "Fichas archivadas" }],
    "#infoBtn": ["aria-label", { it: "Come aggiungere una pagina", en: "How to add a page", es: "Cómo añadir una página" }],
    "#sortBtn": ["aria-label", { it: "Ordina", en: "Sort", es: "Ordenar" }],
    "#sheetClose": ["aria-label", { it: "Chiudi", en: "Close", es: "Cerrar" }],
    "#q": ["placeholder", { it: "Cerca…", en: "Search…", es: "Buscar…" }],
    '#tabs [data-view="cards"]': ["text", { it: "Card", en: "Cards", es: "Fichas" }],
    '#tabs [data-view="index"]': ["text", { it: "Indice", en: "Index", es: "Índice" }],
    '#tabs [data-view="saved"]': ["text", { it: "Preferiti", en: "Saved", es: "Favoritos" }]
  };
  for (const [sel, [attr, d]] of Object.entries(STATIC)) {
    const el = $(sel);
    if (el) attr === "text" ? el.textContent = T(d) : el.setAttribute(attr, T(d));
  }
  $("#filtersBtn").firstChild.textContent = T({ it: "Filtri", en: "Filters", es: "Filtros" }) + " ";

  // ---------- filtering ----------
  function visible() {
    const q = norm(state.q.trim());
    const sort = currentSort();
    return items.filter(i => {
      if ((state.view === "archived") !== isArchived(i.id)) return false;
      if (state.view === "saved" && !state.saved.has(i.id)) return false;
      if (state.cats.size && !state.cats.has(i.category)) return false;
      if (state.tags.size && ![...state.tags].every(t => (i.tags || []).includes(t))) return false;
      if (q && !norm([i.title, i.subtitle, i.category, i.description, ...(i.tags || [])].join(" ")).includes(q)) return false;
      return true;
    }).sort(sort.fn);
  }

  // ---------- render ----------
  function saveBtn(i, cls = "save") {
    const on = state.saved.has(i.id);
    return `<button class="${cls}" data-save="${esc(i.id)}" aria-pressed="${on}" aria-label="${on ? T({ it: "Rimuovi dai preferiti", en: "Remove from saved", es: "Quitar de favoritos" }) : T({ it: "Aggiungi ai preferiti", en: "Add to saved", es: "Añadir a favoritos" })}">${ICON.bookmark}${cls === "save" ? "" : `<span>${on ? T({ it: "Salvato", en: "Saved", es: "Guardado" }) : T({ it: "Salva", en: "Save", es: "Guardar" })}</span>`}</button>`;
  }

  function card(i) {
    const tags = i.tags || [];
    const shown = tags.slice(0, 5);
    const rel = (i.related || []).filter(id => byId[id]).length;
    return `<article class="card" tabindex="0" data-open="${esc(i.id)}" style="--c:${color(i)}">
      <div class="card-head">
        <h3 class="card-title">${esc(i.title)}</h3>
        <span class="badge">${esc(i.category)}</span>
        ${saveBtn(i)}
      </div>
      ${i.subtitle ? `<p class="card-sub">${esc(i.subtitle)}</p>` : ""}
      ${isArchived(i.id) ? archivedNote(i.id) : ""}
      ${rel ? `<p class="card-meta">${ICON.link}${rel} ${rel === 1 ? T({ it: "collegamento", en: "link", es: "enlace" }) : T({ it: "collegamenti", en: "links", es: "enlaces" })}</p>` : ""}
      ${!i.url ? `<span class="soon">— ${T({ it: "pagina da creare", en: "page to be created", es: "página por crear" })}</span>` : ""}
      <div class="tags">${shown.map(t => `<span class="tag">${esc(t)}</span>`).join("")}${tags.length > shown.length ? `<span class="tag more">+${tags.length - shown.length}</span>` : ""}</div>
    </article>`;
  }

  function archivedNote(id) {
    const a = state.archived[id];
    return `<p class="archived-note"><span>${T({ it: "Archiviata il", en: "Archived on", es: "Archivada el" })} ${esc(fmtDate(a.date))}</span>${a.note ? esc(a.note) : `<i>${T({ it: "Nessun commento", en: "No comment", es: "Sin comentario" })}</i>`}</p>`;
  }

  function indexView(list) {
    const groups = {};
    [...list].sort(ALPHA).forEach(i => {
      const l = norm(i.title)[0]?.toUpperCase() || "#";
      (groups[l] ||= []).push(i);
    });
    return `<div class="index">${Object.keys(groups).sort().map(l => `
      <section><h3 class="letter">${l}</h3>
        ${groups[l].map(i => `<button class="row" data-open="${esc(i.id)}" style="--c:${color(i)}">
          <span class="row-title">${esc(i.title)}</span><span class="row-cat">${esc(i.category)}</span>
          ${i.subtitle ? `<span class="row-sub">${esc(i.subtitle)}</span>` : ""}
        </button>`).join("")}
      </section>`).join("")}</div>`;
  }

  function render() {
    document.querySelectorAll("#tabs button").forEach(b => b.classList.toggle("active", b.dataset.view === state.view));
    $("#archivedBtn").setAttribute("aria-pressed", state.view === "archived");
    const list = visible();
    const n = state.cats.size + state.tags.size;
    $("#filterCount").textContent = n || "";
    const sort = currentSort();
    $("#status").textContent = state.view === "archived"
      ? `${list.length} ${list.length === 1 ? T({ it: "archiviata", en: "archived", es: "archivada" }) : T({ it: "archiviate", en: "archived", es: "archivadas" })} · ${sort.label}`
      : `${list.length} ${list.length === 1 ? T({ it: "voce", en: "item", es: "entrada" }) : T({ it: "voci", en: "items", es: "entradas" })} · ${state.view === "index" ? "A → Z" : sort.label}`;

    let html;
    if (!list.length) {
      html = state.view === "saved" && !state.saved.size
        ? `<div class="empty"><strong>${T({ it: "Nessun preferito", en: "Nothing saved", es: "Ningún favorito" })}</strong>${T({ it: "Tocca il segnalibro su una card per salvarla qui.", en: "Tap the bookmark on a card to save it here.", es: "Toca el marcador de una ficha para guardarla aquí." })}</div>`
        : state.view === "archived" && !Object.keys(state.archived).length
        ? `<div class="empty"><strong>${T({ it: "Nessuna scheda archiviata", en: "No archived cards", es: "Ninguna ficha archivada" })}</strong>${T({ it: "Apri una scheda e tocca «Archivia» per toglierla dalla lista.", en: "Open a card and tap “Archive” to take it off the list.", es: "Abre una ficha y toca «Archivar» para quitarla de la lista." })}</div>`
        : `<div class="empty"><strong>${T({ it: "Niente da mostrare", en: "Nothing to show", es: "Nada que mostrar" })}</strong>${T({ it: "Prova a cambiare la ricerca o i filtri.", en: "Try changing the search or the filters.", es: "Prueba a cambiar la búsqueda o los filtros." })}</div>`;
    } else if (state.view === "index") {
      html = indexView(list);
    } else {
      html = `<div class="grid">${list.map(card).join("")}</div>`;
    }
    if (state.view === "archived") html = `<button class="archive-link" data-view="cards">← ${T({ it: "Torna alle schede", en: "Back to the cards", es: "Volver a las fichas" })}</button>` + html;
    $("#main").innerHTML = html;
    if (!$("#filtersPop").hidden) renderFilters();
  }

  function renderFilters() {
    const allTags = [...new Set(items.flatMap(i => i.tags || []))].sort((a, b) => a.localeCompare(b, LOCALE));
    $("#filtersPop").innerHTML = `
      <h4>${T({ it: "Categoria", en: "Category", es: "Categoría" })}</h4>
      <div class="chips">${categories.map(c =>
        `<button class="chip" data-cat="${esc(c)}" aria-pressed="${state.cats.has(c)}">${esc(c)}</button>`).join("")}</div>
      <h4>${T({ it: "Tag", en: "Tags", es: "Etiquetas" })}</h4>
      <div class="chips">${allTags.map(t =>
        `<button class="chip" data-tag="${esc(t)}" aria-pressed="${state.tags.has(t)}">${esc(t)}</button>`).join("")}</div>
      <div class="pop-foot"><button class="link-btn" data-clear>${T({ it: "Azzera filtri", en: "Clear filters", es: "Quitar filtros" })}</button></div>`;
  }

  // ---------- sheet ----------
  function openSheet(html) {
    $("#sheetBody").innerHTML = html;
    document.body.classList.add("sheet-open");
    $("#sheet").setAttribute("aria-hidden", "false");
    $("#sheet").scrollTop = 0;
  }
  function closeSheet() {
    document.body.classList.remove("sheet-open");
    $("#sheet").setAttribute("aria-hidden", "true");
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    document.title = title;
  }

  function showItem(id) {
    const i = byId[id];
    if (state.archiving && state.archiving !== id) state.archiving = null;
    if (state.restoring && state.restoring !== id) state.restoring = null;
    if (!i) return closeSheet();
    document.title = `${i.title} — ${title}`;
    const meta = [i.category, i.subtitle, i.date && new Date(i.date).toLocaleDateString(LOCALE, { day: "numeric", month: "short", year: "numeric" })].filter(Boolean).join(" · ");
    const rel = (i.related || []).map(r => byId[r]).filter(Boolean);
    const ext = isExternal(i.url);
    openSheet(`
      <h2 style="color:${color(i)}">${esc(i.title)}</h2>
      <div class="meta">${esc(meta)}</div>
      ${isArchived(i.id) ? "" : saveBtn(i, "pill-btn")}
      ${archiveBlock(i)}
      ${i.description ? `<p class="desc">${esc(i.description)}</p>` : ""}
      <a class="pill-btn primary" ${i.url ? `href="${esc(i.url)}"${ext ? ' target="_blank" rel="noopener"' : ""}` : 'aria-disabled="true"'}>
        ${ext ? ICON.open : ICON.arrow}${i.url ? (ext ? T({ it: "Apri link", en: "Open link", es: "Abrir enlace" }) : T({ it: "Apri pagina", en: "Open page", es: "Abrir página" })) : T({ it: "Pagina non ancora creata", en: "Page not created yet", es: "Página aún no creada" })}
      </a>
      ${i.senzaGlutine ? `<a class="pill-btn primary" href="${esc(i.senzaGlutine)}">${ICON.arrow}${T({ it: "Apri pagina senza glutine", en: "Open gluten-free page", es: "Abrir página sin gluten" })}</a>` : ""}
      ${passaggiBlock(i)}
      ${rel.length ? `<h5>${T({ it: "Collegati", en: "Related", es: "Relacionadas" })}</h5>${rel.map(r => `
        <button class="rel" data-open="${esc(r.id)}">${ICON.arrow}<span>${esc(r.title)}<small>${esc([r.category, r.subtitle].filter(Boolean).join(" · "))}</small></span></button>`).join("")}` : ""}
      ${(i.tags || []).length ? `<h5>${T({ it: "Tag", en: "Tags", es: "Etiquetas" })}</h5><div class="tags" style="--c:${color(i)}">${i.tags.map(t => `<button class="tag" data-filter-tag="${esc(t)}">${esc(t)}</button>`).join("")}</div>` : ""}
    `);
  }

  // Passaggi per cucinare, da spuntare: stesse spunte della pagina del menù (pagine/menu.js, lista "fare")
  const passKey = i => "hub.menu." + new URL(i.url, location.href).pathname;
  const passDone = i => { try { return new Set(JSON.parse(localStorage.getItem(passKey(i))) || []); } catch { return new Set(); } };
  const passId = s => "fare/" + s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  function passaggiBlock(i) {
    if (!i.passaggi) return "";
    const done = passDone(i);
    let n = 0;
    return `<section class="passaggi" data-passaggi="${esc(i.id)}"><h5>${T({ it: "Passaggi per cucinare", en: "Cooking steps", es: "Pasos para cocinar" })}</h5>${i.passaggi.map(g => `
      <h6>${esc(g.quando)}</h6>
      <ol>${g.voci.map(([a, b]) => `<li><label><input type="checkbox" value="${passId(a)}"${done.has(passId(a)) ? " checked" : ""}><span class="n">${String(++n).padStart(2, "0")}</span><span><b>${esc(a)}</b>${b ? `<small>${esc(b)}</small>` : ""}</span></label></li>`).join("")}</ol>`).join("")}</section>`;
  }
  document.addEventListener("change", e => {
    const box = e.target.closest("[data-passaggi]");
    if (!box) return;
    const i = byId[box.dataset.passaggi], done = passDone(i);
    e.target.checked ? done.add(e.target.value) : done.delete(e.target.value);
    try { localStorage.setItem(passKey(i), JSON.stringify([...done])); } catch {}
  });

  const pinField = () => pinStore.get() ? "" : `<label for="archivePin">PIN</label>
      <input id="archivePin" type="password" inputmode="numeric" autocomplete="off" required>`;

  function archiveBlock(i) {
    if (isArchived(i.id)) {
      if (state.restoring === i.id) return `<div class="archived-box">${archivedNote(i.id)}
        <form class="archive-form" data-restore-form="${esc(i.id)}">${pinField()}
          <p class="archive-msg" id="archiveMsg"></p>
          <div class="archive-actions"><button type="button" class="link-btn" data-archive-cancel>${T({ it: "Annulla", en: "Cancel", es: "Cancelar" })}</button><button type="submit" class="pill-btn primary">${ICON.restore}${T({ it: "Ripristina", en: "Restore", es: "Restaurar" })}</button></div>
        </form></div>`;
      return `<div class="archived-box">${archivedNote(i.id)}
        <button class="pill-btn" data-restore="${esc(i.id)}">${ICON.restore}${T({ it: "Ripristina", en: "Restore", es: "Restaurar" })}</button></div>`;
    }
    if (state.archiving === i.id) return `<form class="archive-form" data-archive-form="${esc(i.id)}">
      <label for="archiveNote">${T({ it: "Perché la archivi?", en: "Why are you archiving it?", es: "¿Por qué la archivas?" })}</label>
      <textarea id="archiveNote" rows="3" maxlength="300" placeholder="${T({ it: "Es. provata, non ci è piaciuta", en: "E.g. tried it, we didn't like it", es: "Ej. probada, no nos gustó" })}"></textarea>
      ${pinField()}
      <p class="archive-msg" id="archiveMsg"></p>
      <div class="archive-actions"><button type="button" class="link-btn" data-archive-cancel>${T({ it: "Annulla", en: "Cancel", es: "Cancelar" })}</button><button type="submit" class="pill-btn primary">${ICON.archive}${T({ it: "Archivia", en: "Archive", es: "Archivar" })}</button></div>
    </form>`;
    return `<button class="pill-btn" data-archive="${esc(i.id)}">${ICON.archive}${T({ it: "Archivia", en: "Archive", es: "Archivar" })}</button>`;
  }

  function showHelp() {
    openSheet(`
      <h2>${T({ it: "Come aggiungere una pagina", en: "How to add a page", es: "Cómo añadir una página" })}</h2>
      <div class="meta">${T({ it: "Niente login: tutto vive nei file del sito.", en: "No login: everything lives in the site's files.", es: "Sin login: todo vive en los archivos del sitio." })}</div>
      <div class="help">
        <ol>
          <li>${T({ it: "Duplica <code>pagine/_modello.html</code> e mettilo in una cartella, es. <code>pagine/ricette/</code>.", en: "Duplicate <code>pagine/_modello.html</code> and put it in a folder, e.g. <code>pagine/ricette/</code>.", es: "Duplica <code>pagine/_modello.html</code> y ponlo en una carpeta, p. ej. <code>pagine/ricette/</code>." })}</li>
          <li>${T({ it: "Apri <code>data.js</code> e aggiungi una voce a <code>items</code>:", en: "Open <code>data.js</code> and add an entry to <code>items</code>:", es: "Abre <code>data.js</code> y añade una entrada a <code>items</code>:" })}</li>
        </ol>
        <pre>{
  id: "risotto",
  title: "Risotto ai funghi",
  category: "Ricetta",
  subtitle: "Primo · 35 min",
  date: "2026-10-30",
  url: "pagine/ricette/risotto.html",
  description: "Testo del pannello.",
  tags: ["Riso", "Autunno"],
  related: ["burfi-cocco-pistacchio"]
}</pre>
        <ol start="3">
          <li>${T({ it: "Le card si ordinano per <code>date</code>: le più recenti in alto. Le categorie compaiono da sole nei filtri. Le traduzioni inglese e spagnola delle voci stanno in <code>traduzioni.js</code>.", en: "Cards are sorted by <code>date</code>: newest at the top. Categories show up in the filters by themselves. English and Spanish translations of the entries live in <code>traduzioni.js</code>.", es: "Las fichas se ordenan por <code>date</code>: las más recientes arriba. Las categorías aparecen solas en los filtros. Las traducciones al inglés y al español están en <code>traduzioni.js</code>." })}</li>
          <li>${T({ it: "I preferiti restano salvati solo in questo browser. Le schede archiviate invece valgono su tutti i dispositivi: per archiviare o ripristinare serve il PIN dei commenti.", en: "Saved items stay only in this browser. Archived cards apply on every device instead: archiving or restoring needs the comments PIN.", es: "Los favoritos se guardan solo en este navegador. Las fichas archivadas, en cambio, valen en todos los dispositivos: para archivar o restaurar hace falta el PIN de los comentarios." })}</li>
        </ol>
      </div>`);
  }

  function route() {
    const m = location.hash.match(/^#voce=(.+)$/);
    if (m) showItem(decodeURIComponent(m[1]));
    else if (document.body.classList.contains("sheet-open")) closeSheet();
  }

  // ---------- events ----------
  document.addEventListener("click", e => {
    const t = e.target.closest("button, [data-open], a");
    if (!t) {
      if (!e.target.closest(".pop")) togglePop(false);
      return;
    }
    if (t.dataset.save) {
      e.stopPropagation();
      const id = t.dataset.save;
      state.saved.has(id) ? state.saved.delete(id) : state.saved.add(id);
      store.set("hub.saved", [...state.saved]);
      render();
      if (document.body.classList.contains("sheet-open") && location.hash === `#voce=${encodeURIComponent(id)}`) showItem(id);
      return;
    }
    if (t.dataset.archive) { state.archiving = t.dataset.archive; showItem(t.dataset.archive); $("#archiveNote").focus(); return; }
    if ("archiveCancel" in t.dataset) { const id = state.archiving || state.restoring; state.archiving = state.restoring = null; showItem(id); return; }
    if (t.dataset.restore) {
      const id = t.dataset.restore;
      state.restoring = id;
      showItem(id);
      if (pinStore.get()) $("[data-restore-form]").requestSubmit();
      else $("#archivePin").focus();
      return;
    }
    if (t.dataset.open) { location.hash = `voce=${encodeURIComponent(t.dataset.open)}`; return; }
    if (t.dataset.view) { state.view = t.dataset.view; store.set("hub.view", state.view); render(); return; }
    if (t.dataset.cat) { toggle(state.cats, t.dataset.cat); render(); return; }
    if (t.dataset.tag) { toggle(state.tags, t.dataset.tag); render(); return; }
    if (t.dataset.filterTag) {
      state.tags = new Set([t.dataset.filterTag]); state.cats.clear();
      if (state.view === "saved") state.view = "cards";
      closeSheet(); render(); return;
    }
    if ("clear" in t.dataset) { state.cats.clear(); state.tags.clear(); render(); return; }
    if (!t.closest(".pop") && t.id !== "filtersBtn") togglePop(false);
  });

  function toggle(set, v) { set.has(v) ? set.delete(v) : set.add(v); }

  function togglePop(force) {
    const pop = $("#filtersPop");
    const open = force ?? pop.hidden;
    if (open) renderFilters();
    pop.hidden = !open;
    $("#filtersBtn").setAttribute("aria-expanded", open);
  }

  document.addEventListener("submit", async e => {
    const f = e.target.closest("[data-archive-form], [data-restore-form]");
    if (!f) return;
    e.preventDefault();
    const restore = "restoreForm" in f.dataset;
    const id = restore ? f.dataset.restoreForm : f.dataset.archiveForm;
    const note = restore ? "" : $("#archiveNote").value.trim();
    const pin = pinStore.get() || $("#archivePin").value;
    const btn = f.querySelector("[type=submit]");
    btn.disabled = true;
    try {
      await withPin(pin, p => restore
        ? api("rpc/archivio_unarchive", { p_id: id, p_pin: p }).then(ok => {
            const old = legacy();  // se era archiviata solo qui, toglila prima che venga caricata
            if (ok && old[id]) { delete old[id]; store.set("hub.archived", old); }
            return ok;
          })
        : api("rpc/archivio_archive", { p_id: id, p_note: note, p_pin: p }));
      state.archiving = state.restoring = null;
      render(); showItem(id);
    } catch (err) {
      showItem(id);  // ridisegna il modulo (con il campo PIN se quello salvato era sbagliato)
      if (!restore && $("#archiveNote")) $("#archiveNote").value = note;
      $("#archiveMsg").textContent = err.message;
    }
  });

  $("#filtersBtn").addEventListener("click", () => togglePop());
  $("#sortBtn").addEventListener("click", () => {
    const idx = SORTS.indexOf(currentSort());
    state.sort = SORTS[(idx + 1) % SORTS.length].key;
    store.set("hub.order", state.sort);
    render();
  });
  $("#q").addEventListener("input", e => { state.q = e.target.value; render(); });
  $("#sheetClose").addEventListener("click", closeSheet);
  $("#scrim").addEventListener("click", closeSheet);
  $("#infoBtn").addEventListener("click", showHelp);
  $("#brand").addEventListener("click", e => {
    e.preventDefault();
    state.q = ""; $("#q").value = ""; state.cats.clear(); state.tags.clear(); state.view = "cards";
    closeSheet(); render();
  });
  $("#main").addEventListener("keydown", e => {
    if (e.key === "Enter" && e.target.dataset.open) location.hash = `voce=${encodeURIComponent(e.target.dataset.open)}`;
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") { togglePop(false); closeSheet(); }
    if (e.key === "/" && document.activeElement.tagName !== "INPUT") { e.preventDefault(); $("#q").focus(); }
  });

  window.addEventListener("hashchange", route);
  render();
  route();
  loadArchived().then(() => { render(); route(); }).catch(() => {});
})();
