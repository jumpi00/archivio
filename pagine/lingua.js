/*
  Lingua: ogni ricetta esiste in italiano (nome.html), inglese (nome.en.html) e spagnolo (nome.es.html).
  - La prima volta si apre nella lingua del dispositivo (se è it/en/es, altrimenti in inglese).
  - Nel footer si cambia lingua; la scelta resta salvata su questo dispositivo.
  - Il menu apre un popup con altre lingue, tradotte in automatico da Google.
    Lo script di Google si carica solo dopo che ne hai scelta una; poi la scelta vale anche
    nelle altre pagine finché non torni a una delle tre lingue nostre.
  Per usarlo: <html lang="it" data-langs="it en es"> e <script src="../lingua.js?v=4"></script>
  dentro <head>, come primo script.
  L'hub (index.html) è un solo file per tutte le lingue: lì <html data-lang-dynamic> fa sì che
  la lingua si imposti sulla pagina stessa invece di aprire un altro file.
*/
(() => {
  const LANGS = ["it", "en", "es"];
  const root = document.documentElement;
  const dynamic = root.hasAttribute("data-lang-dynamic");
  let here = root.lang || "it";
  const have = (root.dataset.langs || here).split(/\s+/);
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} }
  };

  const saved = store.get("hub.lang");
  const device = (navigator.languages || [navigator.language || "en"]).map(l => l.slice(0, 2).toLowerCase()).find(l => LANGS.includes(l)) || "en";
  const want = LANGS.includes(saved) ? saved : device;

  // indirizzo della stessa ricetta in un'altra lingua
  const base = location.pathname.replace(/(\.(en|es))?\.html$/, "");
  const urlFor = l => base + (l === "it" ? "" : "." + l) + ".html" + location.hash;

  if (dynamic) { if (have.includes(want)) root.lang = here = want; }
  else if (want !== here && have.includes(want)) { location.replace(urlFor(want)); return; }

  // testi dell'interfaccia: t({ it: "…", en: "…", es: "…" })
  window.hubLang = here;
  window.t = d => d[here] ?? d.it;

  const NAMES = { it: "Italiano", en: "English", es: "Español" };
  // Altre lingue (Google), col nome scritto nella lingua stessa
  const MORE = [
    ["ar", "العربية"], ["cs", "Čeština"], ["da", "Dansk"], ["de", "Deutsch"], ["el", "Ελληνικά"],
    ["fi", "Suomi"], ["fr", "Français"], ["he", "עברית"], ["hi", "हिन्दी"], ["hr", "Hrvatski"],
    ["hu", "Magyar"], ["ja", "日本語"], ["ko", "한국어"], ["nl", "Nederlands"], ["no", "Norsk"],
    ["pl", "Polski"], ["pt", "Português"], ["ro", "Română"], ["ru", "Русский"], ["sq", "Shqip"],
    ["sv", "Svenska"], ["tr", "Türkçe"], ["uk", "Українська"], ["zh-CN", "中文 (简体)"]
  ].sort((a, b) => a[0].localeCompare(b[0]));
  const L = {
    label: { it: "Lingua", en: "Language", es: "Idioma" },
    note: { it: "Qui sotto: traduzione automatica di Google, può contenere errori.",
            en: "Below: automatic translation by Google, it may contain mistakes.",
            es: "Abajo: traducción automática de Google, puede contener errores." },
  };

  // lingua Google scelta (dal cookie che usa Google: /it/de)
  const gCookie = () => (document.cookie.match(/(?:^|;\s*)googtrans=\/[^/]*\/([^;]+)/) || [])[1] || null;
  const clearGoogle = () => {
    const past = "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
    document.cookie = "googtrans" + past;
    document.cookie = "googtrans" + past + "; domain=" + location.hostname;
    document.cookie = "googtrans" + past + "; domain=." + location.hostname;
  };
  const nameOf = code => (MORE.find(m => m[0] === code) || [, code])[1];

  let gReady = null;
  function loadGoogle() {
    if (gReady) return gReady;
    gReady = new Promise(resolve => {
      const box = document.createElement("div");
      box.id = "gtranslate";
      box.className = "notranslate";
      document.body.append(box);
      window.hubGoogleTranslate = () => {
        new google.translate.TranslateElement({ pageLanguage: here, autoDisplay: false }, "gtranslate");
        const wait = setInterval(() => {
          const combo = box.querySelector("select.goog-te-combo");
          if (combo && combo.options.length > 1) { clearInterval(wait); resolve(combo); }
        }, 100);
      };
      const s = document.createElement("script");
      s.src = "https://translate.google.com/translate_a/element.js?cb=hubGoogleTranslate";
      document.head.append(s);
    });
    return gReady;
  }
  async function translateTo(code) {
    const combo = await loadGoogle();
    combo.value = code;
    combo.dispatchEvent(new Event("change"));
  }

  document.addEventListener("DOMContentLoaded", () => {
    const page = document.querySelector(".page, .shell");
    if (!page) return;

    // se avevi scelto una lingua Google in un'altra pagina, continua a tradurre
    const active = gCookie();
    if (active && active !== here) translateTo(active);

    const foot = document.createElement("footer");
    foot.className = "lingua notranslate";
    page.append(foot);
    const current = () => { const g = gCookie(); return g && g !== here ? g : here; };
    const code = c => c.split("-")[0].toUpperCase();
    const item = (c, own) => `<li><button type="button" ${own ? `data-lang="${c}"` : `data-g="${c}"`} lang="${c}" title="${own ? NAMES[c] : nameOf(c)}">${code(c)}</button></li>`;

    foot.innerHTML = `<button type="button" class="lingua-btn" aria-haspopup="dialog" aria-label="${t(L.label)}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg>
        <span></span><svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg></button>
      <dialog class="lingua-popup">
        <ul class="lp-list">${LANGS.filter(l => have.includes(l)).map(l => item(l, true)).join("")}</ul>
        <p class="lp-note">${t(L.note)}</p>
        <ul class="lp-list">${MORE.map(([c]) => item(c, false)).join("")}</ul>
      </dialog>`;
    const btn = foot.querySelector(".lingua-btn");
    const dlg = foot.querySelector("dialog");
    const mobile = matchMedia("(max-width: 600px)");
    const refresh = () => {
      const c = current();
      btn.querySelector("span").textContent = code(c);
      dlg.querySelectorAll("button").forEach(b => b.toggleAttribute("aria-current", (b.dataset.lang || b.dataset.g) === c));
    };
    refresh();

    btn.addEventListener("click", () => {
      if (dlg.open) return dlg.close();
      mobile.matches ? dlg.showModal() : dlg.show();
    });
    document.addEventListener("click", e => { if (dlg.open && !mobile.matches && !foot.contains(e.target)) dlg.close(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && dlg.open) dlg.close(); });
    dlg.addEventListener("click", async e => {
      if (e.target === dlg) return dlg.close();  // tocco fuori dal pannello (telefono)
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.lang) {
        store.set("hub.lang", b.dataset.lang);
        const wasGoogle = gCookie();
        clearGoogle();
        if (b.dataset.lang !== here) dynamic ? location.reload() : location.href = urlFor(b.dataset.lang);
        else if (wasGoogle) location.reload();
        else dlg.close();
        return;
      }
      btn.classList.add("busy");
      dlg.close();
      await translateTo(b.dataset.g);
      btn.classList.remove("busy");
      refresh();
    });
  });
})();
