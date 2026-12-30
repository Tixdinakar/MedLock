"""Çıkmış sorularını MedLock'ta çözülebilir teste çevirir (test öğesi, cx=1, kurul sayfasında "Çıkmışlar" altında).

Soruların kaynağı şifreli olarak d/cx/<kod> içinde durur (bk = Biyokimya, tb = Tıbbi Biyoloji, bf = Biyofizik).
Soru alanları: pg (çıkmış PDF'indeki sayfa), t (konu = slayt destesinin adı), q, o (5 şık), a (doğru şık 0-4),
isteğe bağlı l (I-II-III öncülleri), q2, e (açıklama), sd + sp (kaynak deste id'si ve slayt no), quote (slayttan alıntı),
drop (1 = içeriği kaynaklarda yok, teste girmez; slaytı gelince drop'u kaldırıp sd/sp/quote ekle).
sd/sp yoksa en benzer slayt otomatik bulunur (konunun destesinde), zayıfsa kaynak çıkmışın kendi sayfası olur.

kullanım:
  build_cx.py <kod> [--dry]                 d/cx/<kod>'dan testi yeniden kurar
  build_cx.py <kod> --src sorular.json      json'u d/cx/<kod>'a şifreli yazar, sonra kurar
  build_cx.py <kod> --dump sorular.json     d/cx/<kod>'u düzenlemek için json olarak dışarı yazar (commit etme!)
"""
import sys, os, json, re, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import medlock as M

SPEC = {
    "bk": dict(file="bk.json", id="bk-k1-cikmis", course="Biyokimya", code="bk", hoca="Nesrin Özcanlı",
               src="biyokimya-kurul-1-cikmislar", title="Kurul 1 Çıkmış Soruları"),
    "tb": dict(file="tb.json", id="tb-k1-cikmis", course="Tıbbi Biyoloji ve Genetik", code="tb", hoca="Zeynep Akbulut",
               src="tibbi-biyoloji-kurul-1-cikmislar", title="Kurul 1 Çıkmış Soruları"),
    "bf": dict(file="bf.json", id="bf-k1-cikmis", course="Biyofizik", code="bf", hoca="Esra M. Aydoğmuş",
               src="biyofizik-kurul-1-cikmislar", title="Kurul 1 Çıkmış Soruları"),
    # Kurul 2 (7 Ara 2026): kaynak PDF'ler Komite 2 çıkmışlarından derse göre ayrıldı; yalnız K2 desteleriyle eşleşir
    "bk2": dict(file="bk2.json", id="bk-k2-cikmis", course="Biyokimya", code="bk", hoca="Nesrin Özcanlı", kurul="k2", elendi=63,
                src="biyokimya-kurul-2-cikmislar", title="Kurul 2 Çıkmış Soruları"),
    "tb2": dict(file="tb2.json", id="tb-k2-cikmis", course="Tıbbi Biyoloji ve Genetik", code="tb", hoca="Zeynep Akbulut", kurul="k2", elendi=7,
                src="tibbi-biyoloji-kurul-2-cikmislar", title="Kurul 2 Çıkmış Soruları"),
    "bf2": dict(file="bf2.json", id="bf-k2-cikmis", course="Biyofizik", code="bf", hoca="Esra M. Aydoğmuş", kurul="k2", elendi=26,
                src="biyofizik-kurul-2-cikmislar", title="Kurul 2 Çıkmış Soruları"),
    "db2": dict(file="db2.json", id="db-k2-cikmis", course="Davranış Bilimleri", code="db", hoca="Buğra Çetin", kurul="k2", elendi=7,
                src="davranis-bilimleri-kurul-2-cikmislar", title="Kurul 2 Çıkmış Soruları"),
    # Bu yılın gerçek sınavı ayrı test: cfg anahtarı (key) tb2 ile çakışmasın, sorular sırasıyla kalsın
    "tb26": dict(file="tb26.json", id="tb-k2-2026-sinavi", course="Tıbbi Biyoloji ve Genetik", code="tb", hoca="Zeynep Akbulut", kurul="k2", date="2026-12-30T11:00",
                 src="tibbi-biyoloji-kurul-2-sinavi-2026", title="Kurul 2 Sınavı 2026–27", key="cx:tb:k2:2026",
                 lede="Bu yılın gerçek Kurul 2 sınavı; sorular sınavdaki sırasıyla. Hocanın iptal ettiği soru ile iki şıkkı okunamayan soru teste alınmadı."),
    # Kurul 3 (29 Ara 2026): K1 çıkmış PDF'indeki, konusu bu yıl K3'te işlenen sorular; yeni K3 destesi gelince buraya ekle
    "bk3": dict(file="bk3.json", id="bk-k3-cikmis", course="Biyokimya", code="bk", hoca="Nesrin Özcanlı", kurul="k3", date="2026-12-29T18:00",
                src="biyokimya-kurul-1-cikmislar", title="Kurul 3 Çıkmış Soruları"),
}
KN = {"k1": "I", "k2": "II", "k3": "III", "k4": "IV"}
L = ["A", "B", "C", "D", "E"]
code = sys.argv[1]
sp = SPEC[code]
V = M.Vault(M.REPO)
if "--src" in sys.argv:
    V.put_json(f"d/cx/{code}", json.load(open(sys.argv[sys.argv.index("--src") + 1], encoding="utf8")))
qs = V.get_json(f"d/cx/{code}")
if "--dump" in sys.argv:
    json.dump(qs, open(sys.argv[sys.argv.index("--dump") + 1], "w", encoding="utf8"), ensure_ascii=False, indent=1)
    sys.exit(0)
src = V.item(sp["src"])
KUR = sp.get("kurul", "k1")
decks = [it for it in V.cat["items"] if it["c"] == sp["course"] and it["k"] in ("slayt", "not", "ozet")
         and (KUR == "k1" or it["g"] == KUR)]
have = {d["id"] for d in decks}       # sorunun kaynağı aynı kurulun başka dersindeki desteyse (sd) onu da al
decks += [it for it in V.cat["items"] if it["id"] in {q.get("sd") for q in qs} - have and it["g"] == KUR]
pages = []
for d in decks:
    for i, t in enumerate(V.get_json(f"d/{d['x']}/t"), 1):
        pages.append((d, i, t))
sim = M.Sim([p[2] for p in pages])
DF = collections.Counter()
for p in pages:
    DF.update(set(w.lower() for w in re.findall(r"[A-Za-zÇĞİÖŞÜçğıöşüâî]{3,}", p[2])))


def clean_ratio(s):
    ws = [w.lower() for w in re.findall(r"[A-Za-zÇĞİÖŞÜçğıöşüâî]{3,}", s)]
    return sum(DF[w] >= 2 for w in ws) / len(ws) if ws else 0


def topic_idx(t):
    t = M.tr_lower(t or "")
    ix = [i for i, p in enumerate(pages) if t and (M.tr_lower(p[0]["t"]) == t or M.tr_lower(p[0]["t"]).startswith(t))]
    return ix


def strip(s):
    return re.sub(r"</?[A-Za-z!][^>]*>", "", s)


def best_sentence(text, query):
    qt = set(M.toks(query))
    sents = [s.strip() for s in re.split(r"(?<=[.!?…:])\s+|\s{2,}|[•➢▪●■◆]|\s(?=\d+\.\s)", text) if 25 < len(s.strip()) < 400]
    sents = [s for s in sents if clean_ratio(s) >= 0.8]
    if not sents:
        return ""
    sc = [(len(qt & set(M.toks(s))), -abs(len(s) - 140), s) for s in sents]
    sc.sort(reverse=True)
    return sc[0][2] if sc[0][0] >= 2 else ""


data, report = [], collections.Counter()
dropped = 0
for n, q in enumerate(qs, 1):
    if q.get("drop"):
        dropped += 1
        continue
    adim = bool(q.get("cz"))          # hesap sorusu: adımlı açıklama (medlock.coz), slayt alıntısı konmaz
    q = M.coz(dict(q))
    good = q["o"][q["a"]]
    query = " ".join([strip(q["q"]), strip(" ".join(q.get("l", []))), strip(good), strip(good)])
    order, sc = sim.rank(query)
    tix = [i for i, p in enumerate(pages) if p[0]["id"] == q["sd"]] if q.get("sd") else topic_idx(q["t"])
    if tix:
        order = sorted(tix, key=lambda i: -sc[i])
    if q.get("sp") and tix:
        best = next(i for i in tix if pages[i][1] == q["sp"])
    else:
        best = order[0]
    d, pg, text = pages[best]
    alinti = q.get("quote")          # "-": alıntı yok
    quote = "" if alinti == "-" and not adim else (alinti if alinti != "-" else "") or best_sentence(text, query)
    ok = not q.get("nos") and ((bool(quote) and (sc[best] >= 0.15 or bool(q.get("sp")))) or (KUR != "k1" and bool(q.get("sd"))))
    if adim:
        quote = ""                   # hesap sorusunda alıntı yalnız kaynağın bulunup bulunmadığını anlamak için
    if ok:
        unit = "slayt" if d["k"] == "slayt" else "sayfa"
        s = f"{d['t']}, {unit} {pg}"
        report["slayt"] += 1
    else:
        s = f"{src['t']}, sayfa {q['pg']}"
        quote = ""
        report["eşleşme yok"] += 1
    e = q.get("e") or ""
    if not e:
        e = "Doğru cevap: " + good + "."
    if quote:
        e += " Slaytta: “" + quote.replace("<", "&lt;") + "”"
    elif not ok:
        e += " <i>Bu sorunun karşılığı ders slaytlarında bulunamadı; konu henüz işlenmemiş olabilir.</i>"
    if q.get("yer"):
        e += ("" if adim else "<br>") + f"<small>Çıkmış: {q['yer']}" + (f" · çıkmışlarda {q['kez']} kez soruldu" if q.get("kez", 1) > 1 else "") + "</small>"
    e += ("" if adim and not q.get("yer") else "<br>") + f"<small class=\"cxas\">Çıkmışın aslı: {src['t']}, sayfa {q['pg']}" + (f" · {q['loc']}" if q.get("loc") else "") + "</small>"  # loc: sayfadaki yeri (hoca, soru no)
    item = {"id": f"{code}cx-{n:03d}", "c": sp["code"], "t": q["t"], "q": q["q"], "p": q.get("p"), "l": q.get("l"),
            "e": e, "s": s, "o": q["o"], "a": q["a"]}
    if q.get("q2"):
        item["q2"] = q["q2"]
    data.append(item)
    if "--dry" in sys.argv:
        print(f"{n:3d} {sc[best]:.2f} {L[q['a']]} {s[:55]:55s} | {quote[:70]}")

dropped += sp.get("elendi", 0)  # derleme sırasında ayıklananlar (kaynak dışı, kopya, iki şık doğru)
topics = []
for q in data:
    if q["t"] not in topics:
        topics.append(q["t"])
cfg = {"key": sp.get("key", f"cx:{sp['code']}:{KUR}:v1"), "title": f"{sp['course']} · {sp['title']}", "sub": f"{len(data)} soru",
       "eyebrow": f"Kurul {KN[KUR]} · çıkmış sorular", "lede": sp["lede"] if sp.get("lede") else ("Önceki yılların sınav ve telafi sorularından derlendi; aynı soru birden çok yılda geçtiyse tek soru olarak kondu, açıklamada kaç kez sorulduğu yazar." if KUR != "k1" else "Önceki yılların sınav ve telafi sorularından derlendi.") + " Her açıklamada ilgili slayt ve çıkmışın asıl sayfası var." + (("" if not dropped else f" Karşılığı bu yılın slaytlarında olmayan {dropped} soru geçersiz sayılıp çıkarıldı.") if KUR == "k1" else (" Bu yılın slaytlarında karşılığı olmayan, iki şıkkı savunulabilen, şekli ya da rakamı okunmayan ve birebir tekrar eden sorular alınmadı." if dropped else "")),
       "courses": [{"code": sp["code"], "short": sp["course"], "long": sp["course"]}], "perQuestion": 1}
print(report, "çıkarılan", dropped)
if "--dry" not in sys.argv:
    it = M.add_test(V, cfg, data, id=sp["id"], kurul=KUR, course=sp["course"], hoca=sp["hoca"], title=sp["title"],
                    date=sp.get("date", "2026-10-23T08:30" if KUR == "k1" else "2026-12-07T16:00"), sub="çözülebilir")
    it["cx"] = 1
    it["dq"] = 1
    print(M.compute_refs(V))
    print(M.build_index(V))
    V.save()
    print("eklendi", it["id"], it["n"])
