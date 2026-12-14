#!/usr/bin/env python3
"""Soru denetimi yardımcısı (CLAUDE.md › "Soru denetimi yol haritası").

  hazirla <ders> [--kurul k2] [--out /tmp/denetim/<slug>] [--max 130]
      Dersin testlerini (o kurulun testleri + dersin çıkmışları) ve o kurulun slayt
      destelerinin metnini çözüp scratchpad'e yazar; soruları desteye göre en çok
      --max soruluk gruplara böler (grup-A.json ...). Şifresiz çıktı yalnız scratchpad'de
      durur; depoya asla kopyalama.
  uygula <dizin>
      <dizin>/duzelt-*.json işlemlerini (sil / degistir) <dizin>/guncel/<test>.json
      kopyalarına uygular, sonucu <dizin>/uygulandi/<test>.json'a yazar ve biçimi denetler.
      Yükleme ayrı: python3 tools/medlock.py test-load <test> <dizin>/uygulandi/<test>.json
"""
import argparse, glob, json, os, re, sys, unicodedata

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))


def slug(s):
    s = unicodedata.normalize("NFKD", s.replace("ı", "i")).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def deck_of(s, names):
    s = (s or "").strip()
    best = ""
    for n in names:
        if s.startswith(n) and len(n) > len(best):
            best = n
    return best


def hazirla(a):
    import medlock as M
    V = M.Vault()
    items = V.cat["items"]
    out = a.out or f"/tmp/denetim/{slug(a.ders)}"
    os.makedirs(f"{out}/kaynak", exist_ok=True)
    os.makedirs(f"{out}/guncel", exist_ok=True)
    decks = [i for i in items if i["c"] == a.ders and i["k"] == "slayt" and (not a.kurul or i.get("g") == a.kurul)]
    names = {}
    for d in decks:
        tx = V.get_json(f"d/{d['x']}/t")
        with open(f"{out}/kaynak/{d['id']}.txt", "w") as f:
            f.write(f"# {d.get('t')} (deste id {d['id']}, kurul {d.get('g')}, hoca {d.get('h')})\n")
            for i, p in enumerate(tx, 1):
                f.write(f"\n=== slayt {i} ===\n{p}\n")
            for h in d.get("hv") or []:
                f.write(f"\n[HV] s.{h.get('p')} q={h.get('q')} {h.get('n')}\n")
        for n in [d.get("t")] + list(d.get("al") or []):
            if n:
                names[n] = d["id"]
    tests = [i for i in items if i["c"] == a.ders and (i["k"] == "test" or (i["k"] == "soru" and not os.path.isdir(os.path.join(V.repo, "d", i.get("x", "")))))
             and ((not a.kurul or i.get("g") == a.kurul) or i.get("cx"))]
    by = {}
    for t in tests:
        b = V.get_json(f"d/{t['x']}")
        json.dump({"cfg": b["cfg"], "data": b["data"]}, open(f"{out}/guncel/{t['id']}.json", "w"), ensure_ascii=False, indent=1)
        for q in b["data"]:
            if q.get("drop"):
                continue
            dn = deck_of(q.get("s"), names)
            if not dn:
                continue  # başka kurulun destesine bağlı (ör. çıkmışın başka kurul soruları)
            q = dict(q, _test=t["id"], _cx=bool(t.get("cx")))
            by.setdefault(names[dn], []).append(q)
        print("TEST", t["id"], t.get("g"), len(b["data"]), "cx" if t.get("cx") else "")
    groups, cur = [], []
    for did in sorted(by, key=lambda k: -len(by[k])):
        if cur and sum(len(by[x]) for x in cur) + len(by[did]) > a.max:
            groups.append(cur); cur = []
        cur.append(did)
    if cur:
        groups.append(cur)
    for gi, g in enumerate(groups):
        L = "ABCDEFGHIJ"[gi]
        qs = [q for did in g for q in by[did]]
        json.dump({"desteler": g, "sorular": qs}, open(f"{out}/grup-{L}.json", "w"), ensure_ascii=False, indent=1)
        print(f"GRUP {L}", len(qs), g)
    print("dizin", out)


def uygula(a):
    d = a.dizin
    ops = {}
    for f in sorted(glob.glob(f"{d}/duzelt-*.json")):
        x = json.load(open(f))
        for s in x.get("sil", []):
            ops.setdefault(s["test"], {})[s["id"]] = None
        for s in x.get("degistir", []):
            ops.setdefault(s["test"], {})[s["id"]] = s["soru"]
    tags = {}  # etiketler-*.json: {test: {id: {etiket: [...], aci: "..."}}}; sonraki dosya öncekini ezer (doğrulama en son)
    for f in sorted(glob.glob(f"{d}/etiketler-*.json")) + sorted(glob.glob(f"{d}/etiketler.json")):
        for t, qs in json.load(open(f)).items():
            tags.setdefault(t, {}).update(qs)
    os.makedirs(f"{d}/uygulandi", exist_ok=True)
    for t in tags:
        ops.setdefault(t, {})
    for t, o in ops.items():
        if not os.path.exists(f"{d}/guncel/{t}.json"):
            continue
        b = json.load(open(f"{d}/guncel/{t}.json"))
        if t.endswith("-cikmis"):
            if o:
                print(f"{t}: çıkmış, {len(o)} işlem build_cx.py --dump/--src ile elle uygulanmalı:", list(o))
            continue
        o = dict(o); out = []
        for q in b["data"]:
            if q["id"] in o:
                n = o.pop(q["id"])
                if n is None:
                    continue
                q = {k: v for k, v in n.items() if not k.startswith("_")}
            out.append(q)
        if o:
            sys.exit(f"{t}: bulunamayan id {list(o)}")
        for q in out:  # bilgi etiketi: bt = etiketler, ba = açı (Karma'da aynı bilgiyi soranları ayırmak için)
            g = tags.get(t, {}).get(q["id"])
            if g:
                q["bt"], q["ba"] = list(g.get("etiket") or []), g.get("aci") or ""
        ids = [q["id"] for q in out]
        assert len(ids) == len(set(ids)), f"{t}: yinelenen id"
        for q in out:
            if q.get("drop"):
                continue
            assert len(q["o"]) == 5 and len(set(q["o"])) == 5 and isinstance(q["a"], int) and 0 <= q["a"] < 5, (t, q["id"])
            assert q.get("s") and q.get("t"), (t, q["id"])
        b["data"] = out
        json.dump(b, open(f"{d}/uygulandi/{t}.json", "w"), ensure_ascii=False, indent=1)
        print(t, len(out), "soru (lede'deki sayıyı elle düzelt):", b["cfg"].get("lede", "")[:80])


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    sp = ap.add_subparsers(dest="cmd", required=True)
    h = sp.add_parser("hazirla"); h.add_argument("ders"); h.add_argument("--kurul"); h.add_argument("--out"); h.add_argument("--max", type=int, default=130)
    u = sp.add_parser("uygula"); u.add_argument("dizin")
    a = ap.parse_args()
    {"hazirla": hazirla, "uygula": uygula}[a.cmd](a)
