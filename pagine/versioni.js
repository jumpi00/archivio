/*
  Versioni: due (o più) pulsanti che cambiano la versione della ricetta, es. lievitazione corta o lunga.
  La scelta resta salvata in questo browser (per pagina).

  Per usarlo:
    <div class="versioni">
      <button type="button" data-v="corta">Corta</button>
      <button type="button" data-v="lunga">Lunga</button>
    </div>
    data-default="lunga" sul div sceglie la versione iniziale (di base la prima)
    data-ver="corta" su qualunque elemento (ingrediente, passaggio, testo): si vede solo in quella versione
    data-ver="corta media" (più versioni separate da spazio): si vede in ognuna di quelle
    Due scelte indipendenti (es. stampo e impasto): due <div class="versioni">, il secondo gruppo con data-key="stampo"
    per salvarlo a parte e con nomi data-v diversi dall'altro gruppo. Un elemento si vede se va d'accordo con tutti i gruppi che nomina:
    data-ver="alto mano" = stampo alto E impasto a mano
  e in fondo alla pagina <script src="../versioni.js?v=1"></script>.
*/
(() => {
  const groups = [...document.querySelectorAll(".versioni")].map(box => {
    const btns = [...box.querySelectorAll("button[data-v]")];
    const g = {
      btns, names: btns.map(b => b.dataset.v),
      key: "hub.versione." + location.pathname + (box.dataset.key ? "#" + box.dataset.key : ""),
      v: box.dataset.default || btns[0].dataset.v
    };
    try { const s = localStorage.getItem(g.key); if (g.names.includes(s)) g.v = s; } catch {}
    return g;
  });
  if (!groups.length) return;

  function render() {
    groups.forEach(g => {
      g.btns.forEach(b => {
        b.classList.toggle("active", b.dataset.v === g.v);
        b.setAttribute("aria-pressed", b.dataset.v === g.v);
      });
      try { localStorage.setItem(g.key, g.v); } catch {}
    });
    document.querySelectorAll("[data-ver]").forEach(el => {
      const want = el.dataset.ver.split(/\s+/);
      const named = groups.filter(g => g.names.some(n => want.includes(n)));
      el.hidden = !named.length || !named.every(g => want.includes(g.v));
    });
  }
  groups.forEach(g => g.btns.forEach(b => b.addEventListener("click", () => { g.v = b.dataset.v; render(); })));
  render();
})();
