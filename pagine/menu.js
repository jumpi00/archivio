/*
  Menù: per le pagine con più piatti (es. Natale 2026).
  - Ogni voce di <ul class="ingredients"> si può spuntare. Le spunte restano salvate in questo browser
    e seguono il testo della voce, non la posizione: si possono aggiungere piatti senza perderle.
  - <div id="spesa"></div> si riempie da sola: somma gli ingredienti di tutti i piatti per il numero di persone scelto.
    Su ogni ingrediente:  data-s="Panna fresca"  nome nella spesa (senza: non va in spesa)
                          data-c="Latticini e uova"  reparto (l'ordine è in REPARTI)
                          data-sq="500" data-su="g"  quanto per una dose; senza data-sq esce "q.b."
                          data-conf="750|bottiglia|bottiglie"  facoltativo: quante confezioni
  Per usarlo: in fondo alla pagina, dopo versioni.js e PRIMA di porzioni.js (al posto di spesa.js).
*/
(() => {
  const REPARTI = ["Da definire", "Frutta e verdura", "Carne e salumi", "Latticini e uova", "Dispensa", "Surgelati", "Senza glutine", "Dolci", "Bevande"];
  const KEY = "hub.menu." + location.pathname;
  let done;
  try { done = new Set(JSON.parse(localStorage.getItem(KEY)) || []); } catch { done = new Set(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...done])); } catch {} };
  const slug = s => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  // trasforma le voci di una lista in caselle; "gruppo" separa le spunte (spesa, attrezzatura, piatti…)
  function tick(ul, gruppo) {
    ul.classList.add("check");
    ul.querySelectorAll(":scope > li").forEach(li => {
      const [name, qty] = li.children;
      const id = gruppo + "/" + slug((li.dataset.id || name.firstChild.textContent) + " " + (li.dataset.ver || ""));
      const box = Object.assign(document.createElement("input"), { type: "checkbox", id, checked: done.has(id) });
      const label = document.createElement("label");
      label.htmlFor = id;
      label.append(...name.childNodes);
      if (qty) qty.classList.add("q");
      li.replaceChildren(box, label, ...(qty ? [qty] : []));
      li.classList.toggle("done", box.checked);
      box.addEventListener("change", () => {
        box.checked ? done.add(id) : done.delete(id);
        li.classList.toggle("done", box.checked);
        save();
      });
    });
  }
  document.querySelectorAll(".piatto").forEach(p => p.querySelectorAll("ul.ingredients").forEach((ul, i) => tick(ul, p.id + i)));
  document.querySelectorAll("[data-lista] ul.ingredients").forEach(ul => tick(ul, ul.closest("[data-lista]").dataset.lista));

  const num = v => String(Math.round(v * 100) / 100).replace(".", ",");
  function quanto(v, u, conf) {
    let t;
    if (u === "g" || u === "ml") {
      const r = v < 50 ? Math.ceil(v) : Math.ceil(v / 10) * 10;
      t = r >= 1000 ? num(r / 1000) + (u === "g" ? " kg" : " l") : r + " " + u;
    } else {
      const r = Math.ceil(v - 0.01), [one, many = one] = u.split("|");
      t = r + (one ? " " + (r > 1 ? many : one) : "");
    }
    if (conf) { const [q, one, many] = conf.split("|"), c = Math.ceil(v / q - 0.01); t += ` (${c} ${c > 1 ? many : one})`; }
    return t;
  }

  const spesa = document.getElementById("spesa");
  let testo = "";
  function render() {
    const voci = new Map();
    document.querySelectorAll(".piatto li[data-s]").forEach(li => {
      if (li.closest("[hidden]")) return;                       // versione non scelta
      const { s, c, sq, su = "", conf } = li.dataset;
      const v = voci.get(s) || { s, c, su, conf, tot: 0, qb: false, per: new Set() };
      if (sq) v.tot += +sq * window.hubFattore(li); else v.qb = true;
      v.su = v.su || su; v.conf = v.conf || conf;
      v.per.add(li.closest(".piatto").dataset.breve);
      voci.set(s, v);
    });
    spesa.replaceChildren();
    testo = "";
    REPARTI.forEach(rep => {
      const l = [...voci.values()].filter(v => v.c === rep).sort((a, b) => a.s.localeCompare(b.s, "it"));
      if (!l.length) return;
      const g = Object.assign(document.createElement("p"), { className: "group", textContent: rep });
      const ul = Object.assign(document.createElement("ul"), { className: "ingredients" });
      testo += (testo ? "\n" : "") + rep + "\n";
      l.forEach(v => {
        const q = v.tot ? quanto(v.tot, v.su, v.conf) + (v.qb ? " + q.b." : "") : rep === "Da definire" ? "da definire" : "q.b.";
        const li = document.createElement("li"), a = document.createElement("span"), b = document.createElement("span");
        a.append(v.s, Object.assign(document.createElement("small"), { textContent: [...v.per].join(", ") }));
        b.textContent = q;
        li.append(a, b);
        ul.append(li);
        testo += "- " + v.s + ": " + q + "\n";
      });
      spesa.append(g, ul);
      tick(ul, "spesa");
    });
  }
  document.addEventListener("porzioni", render);
  document.querySelectorAll(".versioni button").forEach(b => b.addEventListener("click", render));

  document.querySelectorAll("[data-azione]").forEach(b => b.addEventListener("click", async () => {
    if (b.dataset.azione === "copia") {
      const prima = b.textContent;
      try { await navigator.clipboard.writeText(testo); b.textContent = "Lista copiata"; }
      catch { b.textContent = "Copia non riuscita"; }
      setTimeout(() => b.textContent = prima, 2000);
      return;
    }
    const box = b.closest("[data-lista]"), pre = box.dataset.lista + "/";
    [...done].filter(x => x.startsWith(pre)).forEach(x => done.delete(x));
    save();
    box.querySelectorAll("li.done").forEach(li => { li.classList.remove("done"); li.querySelector("input").checked = false; });
  }));

  // in stampa si aprono tutte le ricette
  let chiusi = [];
  addEventListener("beforeprint", () => { chiusi = [...document.querySelectorAll(".piatto details:not([open])")]; chiusi.forEach(d => d.open = true); });
  addEventListener("afterprint", () => { chiusi.forEach(d => d.open = false); });
})();
