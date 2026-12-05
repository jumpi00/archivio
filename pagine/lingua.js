/*
  Lingua: ogni ricetta esiste in italiano (nome.html), inglese (nome.en.html) e spagnolo (nome.es.html).
  - La prima volta si apre nella lingua del dispositivo (se è it/en/es, altrimenti in inglese).
  - Nel footer si cambia lingua; la scelta resta salvata su questo dispositivo.
  - "Altre lingue" carica la traduzione automatica di Google, solo quando la tocchi.
  Per usarlo: <html lang="it" data-langs="it en es"> e <script src="../lingua.js?v=1"></script>
  dentro <head>, come primo script.
*/
(() => {
  const LANGS = ["it", "en", "es"];
  const root = document.documentElement;
  const here = root.lang || "it";
  const have = (root.dataset.langs || here).split(/\s+/);

  let saved = null;
  try { saved = localStorage.getItem("hub.lang"); } catch {}
  const device = (navigator.languages || [navigator.language || "en"]).map(l => l.slice(0, 2).toLowerCase()).find(l => LANGS.includes(l)) || "en";
  const want = LANGS.includes(saved) ? saved : device;

  // indirizzo della stessa ricetta in un'altra lingua
  const base = location.pathname.replace(/(\.(en|es))?\.html$/, "");
  const urlFor = l => base + (l === "it" ? "" : "." + l) + ".html" + location.hash;

  if (want !== here && have.includes(want)) { location.replace(urlFor(want)); return; }

  // testi dell'interfaccia: t({ it: "…", en: "…", es: "…" })
  window.hubLang = here;
  window.t = d => d[here] ?? d.it;

  const NAMES = { it: "Italiano", en: "English", es: "Español" };
  const L = {
    label: { it: "Lingua", en: "Language", es: "Idioma" },
    more: { it: "Altre lingue", en: "Other languages", es: "Otros idiomas" },
    auto: { it: "Traduzione automatica di Google", en: "Automatic translation by Google", es: "Traducción automática de Google" }
  };

  document.addEventListener("DOMContentLoaded", () => {
    const page = document.querySelector(".page");
    if (!page) return;
    const foot = document.createElement("footer");
    foot.className = "lingua";
    foot.innerHTML = `<span class="lingua-label">${t(L.label)}</span>
      <nav>${LANGS.filter(l => have.includes(l)).map(l =>
        l === here ? `<b aria-current="true">${NAMES[l]}</b>` : `<a href="${urlFor(l)}" data-lang="${l}" lang="${l}">${NAMES[l]}</a>`).join("")}
      <button type="button" class="lingua-more">${t(L.more)}</button></nav>
      <div id="gtranslate" hidden></div>`;
    page.append(foot);

    foot.addEventListener("click", e => {
      const a = e.target.closest("a[data-lang]");
      if (a) { try { localStorage.setItem("hub.lang", a.dataset.lang); } catch {} return; }
      if (!e.target.closest(".lingua-more")) return;
      const box = foot.querySelector("#gtranslate");
      box.hidden = false;
      e.target.closest(".lingua-more").remove();
      if (window.google?.translate) return;
      box.innerHTML = `<small>${t(L.auto)}</small>`;
      window.hubGoogleTranslate = () => new google.translate.TranslateElement({ pageLanguage: here, autoDisplay: false }, "gtranslate");
      const s = document.createElement("script");
      s.src = "https://translate.google.com/translate_a/element.js?cb=hubGoogleTranslate";
      document.head.append(s);
    });
  });
})();
