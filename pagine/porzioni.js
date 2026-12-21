/*
  Porzioni: con − e + cambi il numero di porzioni e tutte le dosi della pagina si ricalcolano,
  sia negli ingredienti sia nei passaggi. La scelta resta salvata in questo browser (per pagina).

  Per usarlo:
    <div class="porzioni" data-base="4"></div>        dove vuoi i pulsanti (data-base = porzioni della ricetta)
    data-label="Teglie"                                facoltativo: cosa si conta (di base "Porzioni")
    data-preciso                                       facoltativo: grammi al grammo, senza arrotondare a 5 o 10 (impasti)
    <span data-q="500" data-u="g">500 g</span>         ogni dose da ricalcolare
    data-q="4-5"                                       un intervallo: diventa "4–5 g"
    data-u="spicchio|spicchi"                          singolare|plurale per i pezzi
    data-int                                           solo numeri interi, minimo 1 (es. foglie, spicchi)
    <span data-porzioni>4</span>                       mostra il numero di porzioni scelto
    data-passo="10" data-min="50"                      facoltativo: si conta in grammi (es. lo yogurt che hai), a passi di 10,
                                                       e il numero si può anche scrivere a mano; data-base = grammi della ricetta
    <span data-conta="0.04">10</span>                  un numero derivato (es. pancake = grammi × 0,04), intero e minimo 1
    data-max="40"                                      facoltativo: numero massimo (di base 20)
    data-scelte="14:a tavola|18:spesa"          facoltativo: pulsanti rapidi accanto al contatore
  Menù (più ricette nella stessa pagina, ognuna con le sue porzioni):
    <div data-per="8"> … </div>                        le dosi qui dentro sono quelle della fonte, per 8 persone
    data-per="7" data-intero                           solo dosi intere (es. uno stampo ogni 7 persone)
    data-fisso                                         dosi che non cambiano con le persone
    <span data-dosi></span>                            quante dosi intere servono
  A ogni cambio parte l'evento "porzioni" su document (lo usa menu.js).
  e in fondo alla pagina <script src="../porzioni.js?v=1"></script>, dopo spesa.js.
*/
(() => {
  const box = document.querySelector(".porzioni[data-base]");
  if (!box) return;
  const base = +box.dataset.base;
  const precise = "preciso" in box.dataset;
  const key = "hub.porzioni." + location.pathname;
  const passo = +box.dataset.passo || 0;           // modalità grammi
  const min = passo ? +box.dataset.min || passo : 1, max = +box.dataset.max || (passo ? base * 10 : 20);
  let n = base;
  try { n = +localStorage.getItem(key) || base; } catch {}

  const frac = v => {
    const i = Math.floor(v), h = v - i >= 0.5;
    return i ? i + (h ? "½" : "") : "½";
  };
  function fmt(el, f) {
    const [one, many = one] = el.dataset.u.split("|");
    const nums = el.dataset.q.split("-").map(q => +q * f);
    if (one === "g" || one === "ml") {
      const r = v => {
        if (v < 10) return String(Math.max(0.1, Math.round(v * 10) / 10)).replace(".", document.documentElement.lang === "en" ? "." : ",");  // es. lievito 0,8 g
        const step = precise || v < 50 ? 1 : v < 200 ? 5 : 10;
        return Math.round(v / step) * step;
      };
      return nums.map(r).join("–") + " " + one;
    }
    const r = nums.map(v => "int" in el.dataset ? Math.max(1, Math.round(v)) : Math.max(0.5, Math.round(v * 2) / 2));
    const last = r[r.length - 1];
    return r.map(frac).join("–") + (one ? " " + (last > 1 ? many : one) : "");
  }

  // di quanto moltiplicare una dose
  function factor(el) {
    if (el.closest("[data-fisso]")) return 1;
    const z = el.closest("[data-per]");
    if (!z) return n / base;
    const f = n / +z.dataset.per;
    return "intero" in z.dataset ? Math.ceil(f - 0.01) : f;
  }
  window.hubFattore = factor;

  const T = d => (window.t || (x => x.it))(d);
  const label = box.dataset.label || T({ it: "Porzioni", en: "Servings", es: "Raciones" });
  box.innerHTML = `<span class="field-label">${label}</span>
    <div class="stepper"><button type="button" aria-label="${T({ it: "Meno", en: "Fewer", es: "Menos" })}">−</button>${passo ? `<label class="campo"><input type="number" inputmode="numeric" min="${min}" max="${max}" step="${passo}" aria-label="${label}"><span class="unita">g</span></label>` : "<output></output>"}<button type="button" aria-label="${T({ it: "Più", en: "More", es: "Más" })}">+</button></div>`;
  const [minus, plus] = box.querySelectorAll("button");
  const rapidi = (box.dataset.scelte || "").split("|").filter(Boolean).map(s => {
    const [v, testo] = s.split(":"), b = document.createElement("button");
    b.type = "button"; b.className = "rapido"; b.textContent = v + " " + testo;
    b.addEventListener("click", () => { n = +v; render(); });
    box.append(b);
    return [+v, b];
  });
  const out = box.querySelector("output, input");

  // il campo grammi è largo quanto il numero, così numero + "g" restano centrati
  const fit = () => out.style.width = Math.max(1, String(out.value).length) + "ch";
  function render(typing) {
    if (!typing) out[passo ? "value" : "textContent"] = n;
    if (passo) fit();
    minus.disabled = n <= min;
    plus.disabled = n >= max;
    document.querySelectorAll("[data-porzioni]").forEach(el => el.textContent = n);
    document.querySelectorAll("[data-conta]").forEach(el => el.textContent = Math.max(1, Math.round(n * +el.dataset.conta)));
    document.querySelectorAll("[data-q]").forEach(el => el.textContent = fmt(el, factor(el)));
    document.querySelectorAll("[data-dosi]").forEach(el => el.textContent = factor(el));
    rapidi.forEach(([v, b]) => b.setAttribute("aria-pressed", v === n));
    try { n === base ? localStorage.removeItem(key) : localStorage.setItem(key, n); } catch {}
    document.dispatchEvent(new Event("porzioni"));
  }
  const step = passo || 1;
  // con i grammi, − e + portano al multiplo di 10 più vicino (173 → 170 / 180)
  minus.addEventListener("click", () => { n = Math.max(min, Math.ceil(n / step) * step - step); render(); });
  plus.addEventListener("click", () => { n = Math.min(max, Math.floor(n / step) * step + step); render(); });
  if (passo) {
    out.addEventListener("input", () => { fit(); const v = Math.round(+out.value); if (v >= min && v <= max) { n = v; render(true); } });
    out.addEventListener("change", () => render());
  }
  render();
})();
