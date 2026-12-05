"""
Traduzioni delle ricette (IT -> EN/ES) senza riscrivere l'HTML a mano.

  python3 tools/traduci.py estrai nome      -> stampa le righe da tradurre (id<TAB>testo), con {1},{2}… al posto delle dosi
  python3 tools/traduci.py applica nome     -> legge tools/tr/nome.txt e scrive nome.en.html e nome.es.html

tools/tr/nome.txt: una sezione per lingua, righe "id<TAB>testo tradotto" (stessi id e segnaposto di estrai)
  @en
  5\t<title>…</title>
  @es
  5\t<title>…</title>
tools/tr/_unita.json = {"en": {"patata|patate": "potato|potatoes", …}, "es": {…}}  (data-u e data-label comuni)
"""
import json, re, sys, html
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RIC = ROOT / "pagine" / "ricette"
TR = Path(__file__).resolve().parent / "tr"
# elementi con le dosi: span con data-q (o data-i del burfi), senza span annidati
QTY = re.compile(r'<span(?=[^>]*\sdata-(?:q|i)=)[^>]*>[^<]*</span>')

def lines_of(name):
    return (RIC / f"{name}.html").read_text().split("\n")

def body_range(lines):
    a = next(i for i, l in enumerate(lines) if '<div class="page">' in l)
    b = next(i for i, l in enumerate(lines) if i > a and l.startswith("</div>"))
    return a, b

def template(line):
    qs = []
    def sub(m):
        qs.append(m.group(0)); return "{%d}" % len(qs)
    return QTY.sub(sub, line), qs

def translatable(t):
    vis = re.sub(r"<[^>]+>", " ", re.sub(r"\{\d+\}", "", t))
    attrs = re.findall(r'\s(?:alt|title|placeholder|aria-label)="([^"]*)"', t)
    return bool(re.search(r"[A-Za-zÀ-ÿ]", vis + " ".join(attrs)))

def rows(name):
    lines = lines_of(name)
    a, b = body_range(lines)
    out = []
    for i in range(len(lines)):
        if i == 0 or (a < i < b) or "<title>" in lines[i]:
            t, qs = template(lines[i])
            if (a < i < b and translatable(t)) or "<title>" in lines[i]:
                out.append((i, t, qs))
    return lines, out

def estrai(name):
    _, out = rows(name)
    for i, t, _ in out:
        print(f"{i}\t{t.strip()}")

def tr_units(s, umap):
    def unit_attr(m):
        v = html.unescape(m.group(2))
        return f'{m.group(1)}="{html.escape(umap.get(v, v), quote=True)}"'
    return re.sub(r'(data-u|data-label)="([^"]*)"', unit_attr, s)

def fix_qty(q, umap):
    m = re.search(r'data-u="([^"]*)"', q)
    q2 = tr_units(q, umap)
    if m and "|" in m.group(1) and m.group(1) in umap:
        src = m.group(1).split("|"); dst = umap[m.group(1)].split("|")
        inner = re.search(r">([^<]*)<", q2).group(1)
        for s, d in sorted(zip(src, dst), key=lambda p: -len(p[0])):
            inner = re.sub(r"\b%s\b" % re.escape(s), d, inner)
        q2 = re.sub(r">[^<]*<", ">" + inner + "<", q2, count=1)
    elif m and m.group(1) in umap:
        inner = re.search(r">([^<]*)<", q2).group(1).replace(m.group(1), umap[m.group(1)])
        q2 = re.sub(r">[^<]*<", ">" + inner + "<", q2, count=1)
    return q2

def applica(name):
    data, cur = {}, None
    for l in (TR / f"{name}.txt").read_text().split("\n"):
        if l.startswith("@"): cur = data.setdefault(l[1:].strip(), {}); continue
        if "\t" in l: k, v = l.split("\t", 1); cur[k.strip()] = v
    units = json.loads((TR / "_unita.json").read_text())
    for lang in ("en", "es"):
        lines, out = rows(name)
        tr = data[lang]; umap = units[lang]
        lines = list(lines)
        missing = []
        for i, t, qs in out:
            key = str(i)
            if key not in tr:
                missing.append(key); continue
            new = tr[key]
            indent = re.match(r"\s*", t).group(0)
            got = sorted(set(int(x) for x in re.findall(r"\{(\d+)\}", new)))
            if got != list(range(1, len(qs) + 1)):
                sys.exit(f"{name}.{lang} riga {i}: segnaposto {got}, attesi {len(qs)}")
            new = re.sub(r"\{(\d+)\}", lambda m: fix_qty(qs[int(m.group(1)) - 1], umap), new)
            lines[i] = indent + new.strip()
        if missing:
            sys.exit(f"{name}.{lang}: mancano le righe {missing}")
        text = "\n".join(lines)
        text = tr_units(text, umap)  # data-label / data-u rimasti su righe senza testo
        text = re.sub(r'<html lang="it"[^>]*>', f'<html lang="{lang}" data-langs="it en es">', text, count=1)
        (RIC / f"{name}.{lang}.html").write_text(text)
        print("scritto", f"{name}.{lang}.html")

if __name__ == "__main__":
    {"estrai": estrai, "applica": applica}[sys.argv[1]](sys.argv[2])
