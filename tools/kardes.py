"""Karma/prova/soru bankasında aynı bilgiyi soran soruların aynı denemeye düşmemesi için kardeş kümeleri.
Bir dersin bütün testlerindeki sorular (kök + öncüller + doğru şık) TF-IDF kosinüsüyle karşılaştırılır; eşik üstündeki
çiftler aynı kümeye girer. Katalogda `sib` = {"<test id>|<soru id>": "<küme>"}; uygulama `sibTake` ile kümeden birini alır.
python3 tools/kardes.py [--esik 0.55] [--dry] [--goster N]"""
import argparse, collections, math, os, re, sys, unicodedata
sys.path.insert(0, os.path.dirname(__file__))
import medlock as M

STOP = set("ve ile bir bu şu o da de mi mı mu mü için gibi olan olarak hangisi hangisidir aşağıdakilerden aşağıdaki yanlıştır doğrudur değildir en çok daha veya ya ise ki ne nedir hangi olur olması olduğu olduğunu göre tarafından üzerinde arasında ilgili sonucu durumda değil ifade ifadelerden".split())
def norm(s):
    s = re.sub(r"</?[A-Za-z!][^>]*>", " ", s or "").replace("İ", "i").replace("I", "ı").lower()
    return [w[:7] for w in re.findall(r"[a-zçğıöşü0-9]+", s) if len(w) > 2 and w not in STOP]

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--esik", type=float, default=0.55); ap.add_argument("--dry", action="store_true"); ap.add_argument("--goster", type=int, default=0)
    a = ap.parse_args()
    V = M.Vault(); items = V.cat["items"]
    by_c = collections.defaultdict(list)
    for t in items:
        if t.get("k") != "test" or t.get("g") == "ortak" or t.get("nb"): continue
        b = V.get_json(f"d/{t['x']}")
        for q in b.get("data", []):
            o = q.get("o") or []; ans = o[q["a"]] if isinstance(q.get("a"), int) and q["a"] < len(o) else ""
            txt = " ".join([q.get("q", ""), " ".join(q.get("l") or []), q.get("q2") or "", ans, ans])
            tags = q.get("bt") or []
            by_c[t["c"]].append((t["id"] + "|" + q["id"], norm(txt) + [("#" + x.lower()) for x in tags], t.get("cx")))
    sib, shown = {}, []
    for c, L in by_c.items():
        df = collections.Counter(w for _, ws, _ in L for w in set(ws)); N = len(L)
        vec = []
        for k, ws, cx in L:
            tf = collections.Counter(ws); v = {w: (1 + math.log(n)) * math.log(1 + N / df[w]) for w, n in tf.items()}
            nm = math.sqrt(sum(x * x for x in v.values())) or 1; vec.append({w: x / nm for w, x in v.items()})
        inv = collections.defaultdict(list)
        for i, v in enumerate(vec):
            for w in v: inv[w].append(i)
        par = list(range(N))
        def f(i):
            while par[i] != i: par[i] = par[par[i]]; i = par[i]
            return i
        for i, v in enumerate(vec):
            cand = set(j for w in v for j in inv[w] if j > i)
            for j in cand:
                s = sum(x * vec[j].get(w, 0) for w, x in v.items())
                if s >= a.esik:
                    par[f(i)] = f(j); shown.append((s, c, L[i][0], L[j][0]))
        grp = collections.defaultdict(list)
        for i in range(N): grp[f(i)].append(i)
        for r, mem in grp.items():
            if len(mem) > 1:
                key = f"{c[:3]}{r}"
                for i in mem: sib[L[i][0]] = key
    print("küme üyesi soru", len(sib), "küme", len(set(sib.values())))
    for s, c, x, y in sorted(shown, reverse=True)[: a.goster] if a.goster else []:
        print(f"{s:.2f} {c[:10]} {x} ~ {y}")
    if not a.dry:
        V.cat["sib"] = sib; V.save(); print("yazıldı")
    return shown

if __name__ == "__main__":
    main()
