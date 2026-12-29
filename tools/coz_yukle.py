#!/usr/bin/env python3
"""Hesap sorularına adım adım çözüm yükler (biçim: medlock.coz). Aynı soru birden çok testte olsa da hepsine yazar.

  MEDLOCK_PASS=... python3 tools/coz_yukle.py cozumler.json [--dry]

cozumler.json (scratchpad'de; commit etme): {"<soru id>": {"cz": [["Formül", "d = {c × t | 2}"], …], "ct": {"1": "…"},
"cn": "…", "ck": "…", "v": [5, …]}}. v isteğe bağlı: elle/kodla hesaplanan sonuçlar; doğru şıkta geçmiyorsa uyarır.
Tuzak bir sayıyla başlıyorsa ("10 çıktıysa …") o sayı şıkta aranır. Çıkmış soruları d/cx/<kod>'a yazılıp test yeniden kurulur.
"""
import json, os, re, subprocess, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import medlock as M

ALAN = ("cz", "ct", "cn", "ck")
KOD = {"bkcx": "bk", "tbcx": "tb", "bfcx": "bf", "bk2cx": "bk2", "tb2cx": "tb2", "bf2cx": "bf2", "db2cx": "db2", "bk3cx": "bk3"}


def sayilar(s):
    s = M.strip_html(re.sub(r"<svg.*?</svg>", " ", s or "", flags=re.S)).replace("−", "-")
    return [float(x.replace(".", "").replace(",", ".")) if "," in x else float(x) for x in re.findall(r"\d+(?:,\d+)?", s)]


def koy(q, d):
    for k in ALAN:
        q.pop(k, None)
        if d.get(k):
            q[k] = {str(a): b for a, b in d[k].items()} if k == "ct" else d[k]


def main():
    D = json.load(open(sys.argv[1], encoding="utf8"))
    V = M.Vault()
    S, yer = {}, {}
    for it in V.cat["items"]:
        if it["k"] == "test":
            for q in V.get_json(f"d/{it['x']}")["data"]:
                S.setdefault(q["id"], q)
                yer.setdefault(q["id"], []).append(it["id"])
    for k, d in D.items():
        if k not in S:
            sys.exit("soru yok: " + k)
        q = S[k]
        for v in d.get("v", []):
            if not any(abs(v - x) < 1e-6 for x in sayilar(q["o"][q["a"]])):
                print("denetle:", k, "sonuç", v, "doğru şıkta yok:", M.strip_html(q["o"][q["a"]])[:60])
        for i, t in (d.get("ct") or {}).items():
            m = re.match(r"%?[−-]?(\d+(?:,\d+)?) çıktıysa", M.strip_html(t))
            if m and float(m[1].replace(",", ".")) not in sayilar(q["o"][int(i)]):
                print("denetle:", k, "tuzak", i, M.strip_html(t)[:50], "| şık:", M.strip_html(q["o"][int(i)])[:40])
        M.coz({**q, **{x: d[x] for x in ALAN if d.get(x)}})      # biçim hatası varsa burada durur
    if "--dry" in sys.argv:
        return print(len(D), "soru denetlendi")
    cx = {}
    for k in D:
        c = KOD.get(k.split("-")[0])
        if c:
            cx.setdefault(c, []).append(k)
    for c, ks in cx.items():
        src = V.get_json(f"d/cx/{c}")
        for k in ks:
            q = src[int(k.split("-")[1]) - 1]
            koy(q, D[k])
            q["e"] = ""
        with tempfile.TemporaryDirectory() as td:
            f = os.path.join(td, "x.json")
            json.dump(src, open(f, "w", encoding="utf8"), ensure_ascii=False)
            subprocess.run([sys.executable, os.path.join(M.REPO, "tools", "build_cx.py"), c, "--src", f], check=True, stdout=subprocess.DEVNULL)
        print(c, len(ks), "çıkmış")
    V = M.Vault()
    for it in V.cat["items"]:
        if it["k"] != "test" or it.get("cx"):
            continue
        b, n = V.get_json(f"d/{it['x']}"), 0
        for q in b["data"]:
            if q["id"] in D and KOD.get(q["id"].split("-")[0]) is None:
                koy(q, D[q["id"]])
                n += 1
        if n:
            M.write_test(V, it, b)
            print(it["id"], n)
    M.compute_refs(V)          # hazır denemelerdeki kopyaları da eşitler
    M.build_index(V)
    V.save()
    print(len(D), "soru yazıldı")


if __name__ == "__main__":
    main()
