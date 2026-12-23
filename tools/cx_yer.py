"""Çıkmış sorusunun taranmış sayfadaki yeri: "Çıkmışın aslı" sayfayı o sorunun üstünde, okunur boyda açar.
Katalogda çıkmış PDF'inin öğesinde qb: {soru id: [sol, üst, en, boy, satır boyu, yok?]} (sayfanın yüzdesi; satır boyu sayfa enine göre).
Bulunamayan soruda sayfadaki yazının alanı ve sonda 1 vardır: sayfa okunur boyda açılır, soru işaretlenmez.
Kullanım: MEDLOCK_PASS=... python3 tools/cx_yer.py [--bak klasör]   (--bak: gözle denetim için kutulu sayfalar; commit etme)
Çıkmış testine soru eklenince ya da çıkmış PDF'i yenilenince yeniden çalıştır.
"""
import os, re, sys, math, io, json, subprocess, tempfile, difflib, collections
from concurrent.futures import ThreadPoolExecutor
os.environ.setdefault("OMP_THREAD_LIMIT", "1")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import medlock as M
from PIL import Image, ImageDraw

TR = str.maketrans("çğıöşüâîİ", "cgiosuaii")
norm = lambda s: re.findall(r"[a-z0-9]{2,}", re.sub(r"<[^>]+>", " ", str(s or "")).replace("İ", "i").lower().translate(TR))


def ocr(png):
    """[(kelimeler, x0, y0, x1, y1)] satır satır, piksel"""
    with tempfile.TemporaryDirectory() as t:
        p = os.path.join(t, "a.png")
        im = Image.open(io.BytesIO(png)).convert("L")
        k = 1.4 if im.width < 2200 else 1
        im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).save(p)
        out = subprocess.run(["tesseract", p, "-", "-l", "tur", "--psm", "3", "tsv"], capture_output=True, text=True).stdout
    L = collections.OrderedDict()
    for r in out.splitlines()[1:]:
        c = r.split("\t")
        if len(c) < 12 or c[0] != "5" or not c[11].strip():
            continue
        x, y, w, h = (int(v) / k for v in c[6:10])
        L.setdefault(tuple(c[2:5]), []).append((c[11], x, y, x + w, y + h))
    rows = []
    for ws in L.values():
        t = norm(" ".join(w[0] for w in ws))
        if t:
            rows.append((t, min(w[1] for w in ws), min(w[2] for w in ws), max(w[3] for w in ws), max(w[4] for w in ws)))
    if rows:                                          # kenardaki dik yazı (CamScanner) ve lekeler
        med = sorted(r[4] - r[2] for r in rows)[len(rows) // 2]
        rows = [r for r in rows if r[4] - r[2] < 3 * med]
    rows.sort(key=lambda r: r[2])
    return rows, im.size


def bul(rows, q):
    """Sorunun kökü ve şıklarının geçtiği satır aralığı"""
    kok = norm(q["q"]) + norm(q.get("q2")) + norm(" ".join(map(str, q.get("l") or [])))
    hep = kok + norm(" ".join(map(str, q["o"])))
    df = collections.Counter(w for r in rows for w in set(r[0]))
    ag = lambda w: math.log((len(rows) + 1) / (df[w] + 0.5)) + 0.2
    S = set(hep)
    var = {w: w in S or (len(w) > 4 and bool(difflib.get_close_matches(w, S, 1, 0.8))) for r in rows for w in r[0]}
    sk = []
    for r in rows:
        t = sum(ag(w) for w in r[0])
        sk.append(sum(ag(w) * (1 if var[w] else -0.75) for w in r[0]) if t else 0)
    # en yüksek toplamlı bitişik satırlar; iki sütunlu sayfada başka sütunun satırı kopmasın diye sütun ayrı
    best = (0, 0, 0, None)
    orta = (min(r[1] for r in rows) + max(r[3] for r in rows)) / 2
    gen = max(r[3] for r in rows) - min(r[1] for r in rows)
    sut = [[i for i, r in enumerate(rows)]]
    dar = [i for i, r in enumerate(rows) if r[3] - r[1] < 0.55 * gen]
    if len(dar) > 0.8 * len(rows):
        sut = [[i for i in range(len(rows)) if rows[i][1] < orta - 0.05 * gen], [i for i in range(len(rows)) if rows[i][1] >= orta - 0.05 * gen]]
    for col in sut:
        cur, a = 0, 0
        for j, i in enumerate(col):
            if cur <= 0:
                cur, a = 0, j
            cur += sk[i]
            if cur > best[0]:
                best = (cur, a, j, col)
    if not best[3]:
        return None
    ix = best[3][best[1]:best[2] + 1]
    gor = set(w for i in ix for w in rows[i][0])
    top = sum(ag(w) for w in set(hep))
    kap = sum(ag(w) for w in set(hep) if w in gor or (len(w) > 4 and difflib.get_close_matches(w, gor, 1, 0.8))) / (top or 1)
    return kap, [min(rows[i][1] for i in ix), rows[ix[0]][2], max(rows[i][3] for i in ix), max(rows[i][4] for i in ix)], len(ix)


def main():
    V = M.Vault(M.REPO)
    bak = sys.argv[sys.argv.index("--bak") + 1] if "--bak" in sys.argv else None
    tests = {i["id"]: i for i in V.cat["items"]}
    pool = ThreadPoolExecutor(os.cpu_count() or 2)
    for it in V.cat["items"]:
        if it["k"] != "test" or not it.get("cx"):
            continue
        Q, src = collections.defaultdict(list), None
        for q in V.get_json(f"d/{it['x']}")["data"]:
            m = re.search(r"Çıkmışın aslı: (.+?), sayfa (\d+)", q["e"])
            if not m:
                continue
            src = next((i for i in tests.values() if i["k"] == "cikmis" and i["t"] == m[1]), src)
            Q[int(m[2])].append(q)
        if not src:
            print("kaynak yok:", it["id"]); continue
        png = {p: V.get(f"d/{src['x']}/{p}") for p in Q}
        O = dict(zip(Q, pool.map(lambda p: ocr(png[p]), Q)))
        qb, yok = {}, []
        for p, qs in Q.items():
            rows, (W, H) = O[p]
            im = Image.open(io.BytesIO(png[p])).convert("RGB") if bak else None
            if rows:
                yz = [r for r in rows if len(r[0]) > 1] or rows
                lh = sorted(r[4] - r[2] for r in yz)[len(yz) // 2]
                hep = [min(r[1] for r in yz), yz[0][2], max(r[3] for r in yz), max(r[4] for r in yz)]
            pct = lambda x0, y0, x1, y1: [round(100 * v, 1) for v in (x0 / W, y0 / H, (x1 - x0) / W, (y1 - y0) / H)] + [round(100 * lh / W, 2)]
            for q in qs:
                r = bul(rows, q) if rows else None
                if not r or r[0] < 0.5 or r[2] > 22:
                    if rows:
                        qb[q["id"]] = pct(*hep) + [1]
                    yok.append((q["id"], p, r and (round(r[0], 2), r[2]))); continue
                x0, y0, x1, y1 = r[1]
                qb[q["id"]] = pct(x0, y0, x1, y1)
                if im:
                    d = ImageDraw.Draw(im); d.rectangle([x0 - 4, y0 - 4, x1 + 4, y1 + 4], outline=(230, 30, 60), width=5); d.text((x1 - 90, y0), q["id"], fill=(0, 0, 230), font_size=26)
            if im:
                os.makedirs(bak, exist_ok=True); im.save(f"{bak}/{it['id']}-{p:02d}.jpg", quality=70)
        print(it["id"], "bulundu", sum(len(b) == 5 for b in qb.values()), "yok", len(yok), yok)
        if qb:
            src["qb"] = qb
    if "--dry" not in sys.argv:
        V.save()


if __name__ == "__main__":
    main()
