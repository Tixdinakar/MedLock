#!/usr/bin/env python3
"""Kurul boyunca biriken "Ne çıkar" destesi ve haftalık karma deneme (Buğra 22 Ara 2026'da onayladı; kural: CLAUDE.md "Kurul boyunca biriken hazırlık").

  python3 tools/kurul.py yildiz <deste-id> <sayfa> "<ne var>" [--rm]     hocanın slayta elle koyduğu yıldız (katalogda yz)
  python3 tools/kurul.py cikar k3 [--dry x.pdf]                          <kurul>-vurgulu-yerler destesini kurar/yeniler
  python3 tools/kurul.py formul k3 gövde.html | --al x.html              <kurul>-formuller (tools/ozet.js kalıbı, kaynağı saklanır)
  python3 tools/kurul.py hafta k3 [--bugun YYYY-MM-DD] [--n 20] [--dry]  o haftanın 20 soruluk hazır denemesi (nb:1)
MEDLOCK_PASS ortam değişkeni gerekir. Kurduktan sonra: medlock.py check, commit, push."""
import sys, os, re, io, json, html, random, hashlib, tempfile, shutil, argparse, datetime, subprocess, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import medlock as M

E = html.escape
LAB = {"soru": ("Hoca: soru olarak gelir", "#b42318", "#fdecea"), "yildiz": ("★ Slaytta yıldızlı", "#8a6100", "#fff6d6"),
       "onemli": ("Hoca vurguladı", "#b54708", "#fff1e6"), "cikmis": ("Çıkmışta soruldu", "#1d4ed8", "#eaf1ff")}
duz = lambda s: " ".join(re.sub(r"<[^>]+>", " ", s or "").split())


def kisa(s, n):
    s = duz(s)
    return s if len(s) <= n else s[:n - 1].rsplit(" ", 1)[0] + "…"


def desteler(V, g):
    return [i for i in V.cat["items"] if i["g"] == g and i["k"] == "slayt"]


def testler(V, yalniz_asil=True):
    return [i for i in V.cat["items"] if i["k"] == "test" and i["g"] != "ortak" and not (yalniz_asil and i.get("nb"))]


def toplanan(V, g):
    """{deste: {sayfa: [(tür, not)]}}, {ders: [sormaz]}"""
    D = {i["id"]: i for i in desteler(V, g)}
    P, S = collections.defaultdict(lambda: collections.defaultdict(list)), collections.defaultdict(list)
    for d in D.values():
        for h in d.get("hv") or []:
            if h.get("q") == -1:
                S[d["c"]].append(f"{d['t']}, slayt {h['p']}: {h.get('n', '')}")
            else:
                P[d["id"]][h["p"]].append(("soru" if h.get("q") == 1 else "onemli", h.get("n", "")))
        for y in d.get("yz") or []:
            P[d["id"]][y["p"]].append(("yildiz", y.get("n", "")))
    for t in testler(V):
        if not t.get("cx"):
            continue
        b = V.get_json("d/" + t["x"])
        for q in b["data"]:
            r = b["refs"].get(q["id"])
            if r and r[0] in D and len(r) < 3 and not q.get("drop"):          # yalnız numarası kesin olanlar
                P[r[0]][r[1][0]].append(("cikmis", (duz(q["q"]) + " " + duz(q.get("q2") or ""), duz(q["o"][q["a"]]), q.get("l") or [])))
    return D, P, S


def cikar(V, g, dry=None):
    D, P, S = toplanan(V, g)
    if not P:
        print(f"{g}: henüz vurgu, yıldız ya da çıkmış sayfası yok; deste kurulmadı"); return None
    K = next(k for k in V.cat["kurullar"] if k["id"] == g)
    ident, tmp = g + "-vurgulu-yerler", tempfile.mkdtemp()
    dag = K.get("dag") or {}
    DS = sorted({D[d]["c"] for d in P} | set(S), key=lambda c: (-dag.get(c, 0), -(K.get("saat") or {}).get(c, 0), c))
    pages, link, tur = [], {}, collections.Counter()                          # link: (sayfa no, sıra) -> hedef sayfa
    no = 2
    for c in DS:                                                             # önce sayfa numaraları
        link["c:" + c] = no; no += 1
        for d in sorted((x for x in P if D[x]["c"] == c), key=lambda x: (D[x]["d"], D[x]["t"])):
            link["d:" + d] = no; no += len(P[d])
    a = lambda k, t: f'<a data-to="{link[k]}">{t}</a>'
    for c in DS:
        ds = sorted((x for x in P if D[x]["c"] == c), key=lambda x: (D[x]["d"], D[x]["t"]))
        soru = [f'<li>{E(D[d]["t"])}: slayt {", ".join(str(p) for p in sorted(P[d]) if any(k == "soru" for k, _ in P[d][p]))}</li>' for d in ds if any(k == "soru" for p in P[d] for k, _ in P[d][p])]
        pages.append(f'<section class="div"><div class="k">Kurul {K["no"]}{" · sınavda " + str(dag[c]) + " soru" if dag.get(c) else ""}</div><h1>{E(c)}</h1><ul class="dl">'
                     + "".join(f'<li>{a("d:" + d, E(D[d]["t"]))} <span class="m">· {len(P[d])} sayfa</span></li>' for d in ds) + "</ul>"
                     + (f'<h3>“Soru olarak gelir” dedikleri</h3><ul class="sm">{"".join(soru)}</ul>' if soru else "")
                     + (f'<h3 class="ye">Hoca “sormam” dedi</h3><ul class="sm">{"".join("<li>" + E(s) + "</li>" for s in dict.fromkeys(S[c]))}</ul>' if S.get(c) else "") + "</section>")
        for d in ds:
            for p in sorted(P[d]):
                ns = []
                for tk in ("soru", "yildiz", "onemli", "cikmis"):
                    L = [n for k, n in P[d][p] if k == tk]
                    if not L:
                        continue
                    lab, fg, bg = LAB[tk]
                    tur[tk] += 1
                    if tk == "cikmis":
                        gv = "".join(f'<div>• {E(kisa(q, 170))}{"".join(f"<div class=on>{M.roman(i)}. {E(kisa(o, 90))}</div>" for i, o in enumerate(l, 1)) if hasattr(M, "roman") else (" (" + "; ".join(E(kisa(o, 60)) for o in l) + ")" if l else "")} <b>→ {E(kisa(o_, 80))}</b></div>' for q, o_, l in L[:3])
                        if len(L) > 3:
                            gv += f"<div>… ve {len(L) - 3} soru daha</div>"
                        lab += f" ({len(L)})"
                    else:
                        gv = "".join(f"<div>{E(kisa(n, 280))}</div>" for n in dict.fromkeys(L) if n)
                    ns.append(f'<div class="n" style="border-color:{fg};background:{bg}"><b style="color:{fg}">{lab}</b>{gv}</div>')
                f = f"{tmp}/{D[d]['x']}-{p}.webp"
                open(f, "wb").write(V.get(f"d/{D[d]['x']}/{p}"))
                pages.append(f'<section class="pg"><header><span>{E(c)} › <b>{E(D[d]["t"])}</b></span><span class="s">slayt {p}</span></header><div class="im"><img src="file://{f}"></div><div class="ns">{"".join(ns)}</div></section>')
    ad = f"Kurul {K['no'].replace('III', '3').replace('II', '2').replace('IV', '4').replace('I', '1')} — Vurgulu, Önemli ve Çıkacak Yerler"
    bugun = datetime.date.today().strftime("%d.%m.%Y")
    kapak = (f'<section class="div"><div class="k">MedLock · {bugun} itibarıyla</div><h1>{E(ad)}</h1><p>Hocanın “soru olarak gelir” dediği, slayta elle yıldız koyduğu, derste vurguladığı ve çıkmışlarda sorulan slaytlar. '
             f'Kurul ilerledikçe büyür. Ders adına dokununca o bölüme gider.</p><ul class="dl">' + "".join(f'<li>{a("c:" + c, E(c))}</li>' for c in DS) + "</ul></section>")
    css = """@page{size:297mm 210mm;margin:0}*{box-sizing:border-box}body{margin:0;font-family:Inter,"DejaVu Sans",sans-serif;color:#1c1917}
section{width:297mm;height:210mm;page-break-after:always;overflow:hidden;display:flex;flex-direction:column;padding:7mm 9mm}
header{font-size:13pt;color:#57534e;display:flex;justify-content:space-between;align-items:baseline;margin-bottom:3mm}header b{color:#1c1917}.s{background:#1c1917;color:#fff;border-radius:2mm;padding:.6mm 3mm;font-weight:600}
.im{flex:1;min-height:0;display:flex;justify-content:center}.im img{max-width:100%;max-height:100%;object-fit:contain;border:1px solid #d6d3d1;border-radius:1.5mm}
.ns{margin-top:3mm;display:flex;flex-direction:column;gap:2mm}.n{border-left:2mm solid;border-radius:1.5mm;padding:1.6mm 3mm;font-size:11.8pt;line-height:1.32}.on{padding-left:5mm}
.div{justify-content:center;padding:16mm 24mm}h1{font-size:31pt;line-height:1.15;margin:2mm 0 6mm}.k{color:#78716c;font-size:14pt;font-weight:600}p{font-size:14pt;line-height:1.45;margin:0 0 6mm}
.dl{font-size:14.5pt;line-height:1.6;columns:2;margin:0}a{color:#1d4ed8;font-weight:600}.m{color:#78716c}h3{margin:6mm 0 2mm;color:#b42318;font-size:13pt}h3.ye{color:#2c6a2c}.sm{font-size:11.5pt;line-height:1.4;margin:0}"""
    hf, pf = tmp + "/l.html", tmp + "/l.pdf"
    open(hf, "w", encoding="utf8").write(f'<!doctype html><html lang="tr"><meta charset="utf-8"><style>{css}</style><body>{kapak}{"".join(pages)}</body></html>')
    js = """const{chromium}=require("playwright");(async()=>{const b=await chromium.launch({args:["--allow-file-access-from-files"]}),p=await b.newPage();await p.goto("file://"+process.argv[2]);await p.evaluate(()=>document.fonts.ready);
const r=await p.evaluate(()=>{const S=[...document.querySelectorAll("section")],L={},T=[];S.forEach((s,i)=>{const R=s.getBoundingClientRect();if(s.scrollHeight>s.clientHeight+2)T.push(i+1);s.querySelectorAll("a[data-to]").forEach(a=>{const r=a.getBoundingClientRect(),y=v=>Math.round(v*1e4)/100;(L[i+1]=L[i+1]||[]).push([y((r.left-R.left)/R.width),y((r.top-R.top)/R.height),y(r.width/R.width),y(r.height/R.height),+a.dataset.to])})});return{L,T,n:S.length}});
await p.pdf({path:process.argv[3],width:"297mm",height:"210mm",printBackground:true});await b.close();console.log(JSON.stringify(r))})()"""
    open(tmp + "/c.js", "w").write(js)
    npr = subprocess.run(["npm", "root", "-g"], capture_output=True, text=True).stdout.strip()
    try:
        out = subprocess.run(["node", tmp + "/c.js", hf, pf], capture_output=True, text=True, env={**os.environ, "NODE_PATH": npr})
        if out.returncode:
            sys.exit(out.stderr[-600:])
        r = json.loads(out.stdout.strip().splitlines()[-1])
        print(f"{ident}: {r['n']} sayfa ·", ", ".join(f"{LAB[k][0]} {n}" for k, n in tur.items()), "· taşan sayfa:", r["T"] or "yok")
        if dry:
            shutil.copy(pf, dry); return None
        it = M.add_doc(V, pf, kind="ozet", kurul=g, course="Tüm Dersler", hoca="", title=ad, id=ident, date=datetime.datetime.now().strftime("%Y-%m-%dT%H:%M"))
        it.update(dz=1, kn=[], ln=r["L"]); V.upsert(it)
        return it
    finally:
        shutil.rmtree(tmp)


def formul(V, g, src=None, al=None):
    ident = g + "-formuller"
    K = next(k for k in V.cat["kurullar"] if k["id"] == g)
    if not V.item(ident):
        if al:
            sys.exit("henüz yok: " + ident)
        V.upsert({"id": ident, "k": "ozet", "g": g, "c": "Tüm Dersler", "h": "", "t": f"Kurul {g[1:]} Formüller ve Sembolleri", "d": datetime.datetime.now().strftime("%Y-%m-%dT%H:%M"), "n": 0, "x": V.hid("doc:" + ident)})
    it = M.ozet(V, ident, src, al)
    if not al:
        it.update(dz=1, kn=[]); V.upsert(it)
    return it


# Haftalık denemede iki kat ağırlık: Buğra'nın haftalık oturuşlarında çalıştığı büyük dersler (CLAUDE.md "Kurul 3 çalışma düzeni")
AGIR = {"k3": {"Anatomi", "Biyokimya", "Tıbbi Biyoloji ve Genetik"}}


def islendi(V, g, K, bugun):
    """{deste: en son işlendiği gün, henüz işlenmediyse ""}. Gün okul takviminden: hoca slaytları toplu gönderebiliyor
    (Fizyoloji, 29 Ara), dosya tarihi yanıltır. Takvimde karşılığı olmayan destede dosya tarihi."""
    es, L, anl = V.cat.get("takvim_es", {}), desteler(V, g), collections.defaultdict(list)
    for e in V.cat.get("takvim") or []:
        if e.get("chk") and K["start"] <= e["d"] <= K["end"]:
            m = M._tk_match(e, [i for i in L if i["c"] == e["c"]], es)
            if isinstance(m, dict):
                anl[m["id"]].append(e["d"])
    son = lambda x: max([d for d in x if d <= bugun], default="")
    return {i["id"]: son(anl.get(i["id"]) or [i["d"][:10]]) for i in L}


def hafta(V, g, bugun=None, n=20, dry=False):
    """Çoğu (en az 3/4) son 7 günde işlenen destelerden, kalanı önceki haftalardan. Sorular mevcut testlerden (yeni soru yazılmaz)."""
    bg = datetime.date.fromisoformat(bugun) if bugun else datetime.date.today()
    K = next(k for k in V.cat["kurullar"] if k["id"] == g)
    no = (bg - datetime.date.fromisoformat(K["start"])).days // 7 + 1
    ident, bas = f"{g}-hafta-{no:02d}", (bg - datetime.timedelta(days=6)).isoformat()
    gun = islendi(V, g, K, bg.isoformat())
    D = {i["id"]: i for i in desteler(V, g) if gun[i["id"]]}
    yeni = {d for d in D if gun[d] >= bas}
    onceki = {q["id"] for i in V.cat["items"] if re.fullmatch(g + r"-hafta-\d+", i["id"]) and i["id"] != ident for q in V.get_json("d/" + i["x"])["data"]}
    sib, HV = V.cat.get("sib") or {}, {}
    for d, i in D.items():
        w = HV[d] = collections.defaultdict(lambda: 1)
        for h in i.get("hv") or []:
            w[h["p"]] = max(w[h["p"]], 5 if h.get("q") == 1 else 0 if h.get("q") == -1 else 3)
        for y in i.get("yz") or []:
            w[y["p"]] = max(w[y["p"]], 3)
    H = []                                                                    # (anahtar, deste, soru, ders)
    rnd = random.Random(int(hashlib.sha256(ident.encode()).hexdigest(), 16))
    for t in testler(V):
        b = V.get_json("d/" + t["x"])
        ad = {c["code"]: c for c in b["cfg"].get("courses", [])}
        for q in b["data"]:
            r = b["refs"].get(q["id"])
            if not r or r[0] not in D or q["id"] in onceki or q.get("drop"):
                continue
            w = max((HV[r[0]][p] for p in r[1]), default=1) + (2 if t.get("cx") else 0)
            H.append((rnd.random() ** (1 / max(w, .2)), r[0], q, t["id"], ad.get(q["c"], {}).get("code", q["c"])))
    H.sort(key=lambda x: -x[0])
    sec, kume, say = [], set(), collections.Counter()

    def al(havuz, kac):
        """desteler arası sırayla: tek deste denemeyi doldurmasın"""
        hed = len(sec) + kac
        while len(sec) < hed:
            kalan = [x for x in H if x[1] in havuz and x[2]["id"] not in kume and sib.get(x[3] + "|" + x[2]["id"]) not in kume]
            if not kalan:
                return
            x = min(kalan, key=lambda y: (say[y[1]] / (1 + D[y[1]]["n"] / 60) / (2 if D[y[1]]["c"] in AGIR.get(g, ()) else 1), -y[0]))
            sec.append(x); say[x[1]] += 1; kume.add(x[2]["id"])
            s = sib.get(x[3] + "|" + x[2]["id"])
            if s:
                kume.add(s)
    eski = set(D) - yeni
    if not yeni:
        print(f"{ident}: son 7 günde işlenen deste yok (tatil?), deneme kurulmadı"); return None
    al(yeni, n - (n // 4 if eski else 0)); al(eski, n - len(sec)); al(yeni, n - len(sec))
    yn = sum(x[1] in yeni for x in sec)
    print(f"{ident}: {len(sec)} soru ({yn} bu haftadan, {len(sec) - yn} önceki haftalardan) ·", ", ".join(f"{D[d]['t']} {k}" for d, k in say.most_common()))
    if len(sec) < 8:
        print("8'den az soru var; destelerin soruları yazılınca kur"); return None
    if dry:
        return None
    rnd.shuffle(sec)
    DC = sorted({D[x[1]]["c"] for x in sec})
    kod = {c: "h%d" % i for i, c in enumerate(DC)}
    data = [dict(x[2], c=kod[D[x[1]]["c"]]) for x in sec]
    ad = f"{no}. Hafta Karması"
    cfg = {"key": f"ml:{ident}:v1", "title": f"Kurul {g[1:]} — {ad}", "sub": f"Kurul {K['no']} · Tüm Dersler", "eyebrow": f"{K['name']} · {ad}",
           "lede": f"{len(sec)} soru: {yn} tanesi bu haftanın konularından" + (f", {len(sec) - yn} tanesi önceki haftalardan" if yn < len(sec) else "") + ". Hepsi MedLock'taki sorulardan seçildi.",
           "courses": [{"code": kod[c], "short": c, "long": c} for c in DC]}
    it = M.add_test(V, cfg, data, kurul=g, course="Tüm Dersler", hoca="", title=cfg["title"], id=ident)
    it["nb"] = 1; V.upsert(it)
    return it


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); sp = ap.add_subparsers(dest="cmd", required=True)
    y = sp.add_parser("yildiz"); y.add_argument("deste"); y.add_argument("sayfa", type=int); y.add_argument("not_", nargs="?", default=""); y.add_argument("--rm", action="store_true")
    c = sp.add_parser("cikar"); c.add_argument("kurul"); c.add_argument("--dry")
    f = sp.add_parser("formul"); f.add_argument("kurul"); f.add_argument("html", nargs="?"); f.add_argument("--al")
    h = sp.add_parser("hafta"); h.add_argument("kurul"); h.add_argument("--bugun"); h.add_argument("--n", type=int, default=20); h.add_argument("--dry", action="store_true")
    a = ap.parse_args(); V = M.Vault()
    if a.cmd == "yildiz":
        it = V.item(a.deste) or sys.exit("yok: " + a.deste)
        if not 1 <= a.sayfa <= it["n"]:
            sys.exit(f"sayfa 1–{it['n']} olmalı")
        L = [x for x in it.get("yz") or [] if x["p"] != a.sayfa]
        if not a.rm:
            L.append({"p": a.sayfa, "n": a.not_})
        it["yz"] = sorted(L, key=lambda x: x["p"])
        if not it["yz"]:
            it.pop("yz")
        V.upsert(it); V.save(); print(it["t"], [x["p"] for x in it.get("yz") or []])
    else:
        it = cikar(V, a.kurul, a.dry) if a.cmd == "cikar" else formul(V, a.kurul, a.html, a.al) if a.cmd == "formul" else hafta(V, a.kurul, a.bugun, a.n, a.dry)
        if it and not getattr(a, "al", None):
            M.compute_refs(V); M.build_index(V); V.save(); print("eklendi", it["id"], it["n"])
