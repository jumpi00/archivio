/*
  Condividi: la ricetta si può mandare da sola.
  - Il link "← Archivio" si vede solo a chi ha già aperto l'Archivio su quel dispositivo (cioè tu)
    o a chi ci arriva dall'Archivio. Chi riceve il link della ricetta vede solo la ricetta.
  - Aggiunge un pulsante "Condividi" accanto ai link in cima: sul telefono apre la condivisione
    (WhatsApp, Messaggi…), sul computer copia il link.
  - Aggiunge un pulsante "Stampa": stampa la ricetta con le porzioni e la versione scelte
    (lo stile di stampa è in fondo a pagina.css).
  Per usarlo: <script src="../condividi.js?v=3"></script> dentro <head>, prima di pagina.css.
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
    print.addEventListener("click", () => window.print());
    links.append(btn, print);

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
