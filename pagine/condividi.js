/*
  Condividi: la ricetta si può mandare da sola.
  - Il link "← Archivio" si vede solo a chi ha già aperto l'Archivio su quel dispositivo (cioè tu)
    o a chi ci arriva dall'Archivio. Chi riceve il link della ricetta vede solo la ricetta.
  - Aggiunge un pulsante "Condividi" accanto ai link in cima: sul telefono apre la condivisione
    (WhatsApp, Messaggi…), sul computer copia il link.
  - Aggiunge un pulsante "Stampa": chiede se stampare su una o due colonne (due = meno carta), poi stampa
    la ricetta con le porzioni e la versione scelte (lo stile di stampa è in fondo a pagina.css).
    L'ultima scelta resta salvata: vale anche se stampi dal menu del browser (Cmd+P), che non può chiedere.
  Per usarlo: <script src="../condividi.js?v=6"></script> dentro <head>, prima di pagina.css.
*/
(() => {
  let owner = false;
  try { owner = localStorage.getItem("hub.owner") === "1"; } catch {}
  const hub = location.origin + location.pathname.split("/pagine/")[0] + "/";
  const from = document.referrer.split(/[?#]/)[0];
  if (from === hub || from === hub + "index.html") owner = true;
  if (owner) document.documentElement.classList.add("owner");

  document.addEventListener("DOMContentLoaded", () => {
    const tr = window.t || (d => d.it);
    const SHARE = tr({ it: "Condividi", en: "Share", es: "Compartir" });
    const header = document.querySelector(".page > header");
    if (!header) return;
    let links = header.querySelector(".links");
    if (!links) { links = document.createElement("div"); links.className = "links"; header.append(links); }
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "share";
    btn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg><span>${SHARE}</span>`;
    const label = btn.querySelector("span");
    const print = document.createElement("button");
    print.type = "button";
    print.className = "share print";
    print.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v7H7z"/></svg><span>${tr({ it: "Stampa", en: "Print", es: "Imprimir" })}</span>`;
    links.append(btn, print);

    // Per la stampa a due colonne: i passaggi a destra, tutto il resto (ingredienti, note) a sinistra.
    // Sullo schermo questi contenitori non si vedono (display: contents). Niente "columns" CSS: Safari in stampa le ignora.
    const page = header.parentElement;
    const body = document.createElement("div");
    body.className = "stampa-corpo";
    const first = [...page.children].find(el => el.tagName === "H2");
    if (first && !document.querySelector(".stampa-corpo")) { // le pagine menù li hanno già, uno per piatto
      const secs = [];
      for (let el = first; el && el.id !== "commenti" && !el.matches(".source, .archivia"); el = el.nextElementSibling) {
        if (el.tagName === "H2" && el.nextElementSibling?.matches(".tags")) break;
        if (el.tagName === "H2" || !secs.length) secs.push([]);
        secs[secs.length - 1].push(el);
      }
      first.before(body);
      let side = "", col;
      secs.forEach(els => {
        const s = els.some(el => el.matches("ol.steps") || el.querySelector("ol.steps")) ? "dx" : "sx";
        if (s !== side) { col = document.createElement("div"); col.className = "stampa-" + (side = s); body.append(col); }
        col.append(...els);
      });
    }

    // una o due colonne
    const COLS = "hub.stampa";
    let cols = "1";
    try { if (localStorage.getItem(COLS) === "2") cols = "2"; } catch {}
    const margini = document.createElement("style");  // due colonne: margini del foglio più stretti
    document.head.append(margini);
    const setCols = c => {
      cols = c;
      document.documentElement.classList.toggle("stampa-2", c === "2");
      margini.textContent = c === "2" ? "@media print { @page { margin: 10mm; } }" : "";
      dlg.querySelectorAll("[data-cols]").forEach(b => b.setAttribute("aria-pressed", b.dataset.cols === c));
      try { localStorage.setItem(COLS, c); } catch {}
    };
    const sheet = lines => `<svg viewBox="0 0 48 60" aria-hidden="true"><path d="M1 1h46v58H1z"/><path d="M8 10h32${lines}"/></svg>`;
    const dlg = document.createElement("dialog");
    dlg.className = "stampa-popup";
    dlg.setAttribute("aria-labelledby", "stampa-titolo");
    dlg.innerHTML = `<p id="stampa-titolo">${tr({ it: "Come vuoi stampare?", en: "How do you want to print?", es: "¿Cómo quieres imprimir?" })}</p>
      <div class="stampa-scelte">
        <button type="button" data-cols="1">${sheet("M8 20h32M8 28h32M8 36h32M8 44h32M8 52h20")}<span>${tr({ it: "Una colonna", en: "One column", es: "Una columna" })}<small>${tr({ it: "testo più grande", en: "larger text", es: "texto más grande" })}</small></span></button>
        <button type="button" data-cols="2">${sheet("M8 20h13M8 28h13M8 36h13M8 44h13M8 52h13M27 20h13M27 28h13M27 36h13M27 44h8")}<span>${tr({ it: "Due colonne", en: "Two columns", es: "Dos columnas" })}<small>${tr({ it: "meno carta", en: "less paper", es: "menos papel" })}</small></span></button>
      </div>
      <button type="button" class="stampa-annulla">${tr({ it: "Annulla", en: "Cancel", es: "Cancelar" })}</button>`;
    document.body.append(dlg);
    setCols(cols);
    print.addEventListener("click", () => { dlg.showModal(); dlg.querySelector(`[data-cols="${cols}"]`).focus(); });
    dlg.addEventListener("click", e => {
      const b = e.target.closest("[data-cols]");
      if (b) { setCols(b.dataset.cols); dlg.close(); window.print(); }
      else if (e.target === dlg || e.target.closest(".stampa-annulla")) dlg.close();
    });

    const url = location.origin + location.pathname;
    const title = document.title.replace(/ — Archivio$/, "");
    btn.addEventListener("click", async () => {
      if (navigator.share) {
        try { await navigator.share({ title, url }); } catch {}
        return;
      }
      try {
        await navigator.clipboard.writeText(url);
        label.textContent = tr({ it: "Link copiato", en: "Link copied", es: "Enlace copiado" });
      } catch {
        prompt(tr({ it: "Copia il link:", en: "Copy the link:", es: "Copia el enlace:" }), url);
      }
      setTimeout(() => label.textContent = SHARE, 2000);
    });
  });
})();
