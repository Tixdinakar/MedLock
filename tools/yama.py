"""Kaynağı (HTML) olmayan eski not ve özetlerde sayfa görseli üstünde küçük düzeltme (22 Ara 2026).
Kaynağı olanlarda bunu kullanma: `medlock.py ozet <id> --al x.html`, düzelt, `medlock.py ozet <id> x.html`.

    import sys; sys.path.insert(0, "tools"); import medlock as M, yama as Y
    V = M.Vault(); S = Y.Sayfa(V, "transkripsiyon-tekrar", 2)
    S.satirlar(125, 1670, 250, 500)                       # mürekkepli y aralıkları: değişecek bandı bul
    p = Y.ciz([{"id": "a", "html": '<div class="bx kr"><h6>KARIŞTIRMA</h6>…</div>'}])["a"]
    S.degis(287, 468, p, x=129)                           # bandı parçayla değiştirir, altını boy farkı kadar kaydırır
    S.metin("eski cümle", "yeni cümle")                   # arama ve denetim metni
    S.bak("/tmp/…/bak.png")                               # eski | yeni yan yana: MUTLAKA gözle bak
    S.yaz(); M.build_index(V); V.save()
Sayfa eni 1800 px. INTER: tekrar özetleri; EK: aynı kalıp, 20 Ara'da eklenen sayfalar (biraz büyük yazı); FIRA: sınav sabahı notu ve vurgulu yerler."""
import json, os, shutil, subprocess, sys, tempfile
from PIL import Image, ImageDraw
import medlock as M

INTER = """
#k{font:400 31.95px/47.8px Inter;color:#161b22;font-kerning:normal}
b{font-weight:700;color:#11161d}.r{font-size:26.4px;color:#4a4e55}
.bx{border-left:10px solid;border-radius:13px;padding:22px 25px 18px 26px}
.bx h6{margin:0 0 11px;font:700 25.5px/31px Inter;letter-spacing:.058em}
.hv{background:#fdefef;border-color:#cf3a55}.hv h6{color:#a8213c}
.kr{background:#fff4e6;border-color:#e08a08}.kr h6{color:#a5690c}
.cx{background:#f4effe;border-color:#7750cd}.cx h6{color:#5a34a8}
.fr{background:#f1f7f0;border-color:#438a3e}.fr h6{color:#2c6a2c}
ul{margin:0;padding:0;list-style:none}li{position:relative;padding-left:45px;margin:0 0 5px}
li:before{content:"";position:absolute;left:9.5px;top:20px;width:11px;height:11px;border-radius:50%;background:#1b2028}
sub{font-size:.75em;line-height:0}
"""
EK = INTER.replace("31.95px/47.8px", "32.8px/51.4px").replace("25.5px/31px", "26.6px/33px").replace(".r{font-size:26.4px", ".r{font-size:27px")
FIRA = """
#k{font:400 28.5px/37px "Fira Sans";color:#1a1a1a}
b{font-weight:600}.r{font-size:23.4px;color:#888}
ul{margin:0;padding:0;list-style:none}li{position:relative;padding-left:35px;margin:0 0 4px}
li:before{content:"";position:absolute;left:0;top:16px;width:9.5px;height:9.5px;border-radius:50%;background:#1c1c1c}
"""


def ciz(L, css=INTER, w=1542):
    """[{id, html, css?, w?}] -> {id: şeffaf zeminli görsel}"""
    tmp = tempfile.mkdtemp()
    try:
        json.dump([dict({"css": css, "w": w}, **x) for x in L], open(tmp + "/l.json", "w"), ensure_ascii=False)
        np = subprocess.run(["npm", "root", "-g"], capture_output=True, text=True).stdout.strip()
        subprocess.run(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "ozet.js"), "--parca", tmp + "/l.json", tmp],
                       check=True, env={**os.environ, "NODE_PATH": np})
        return {x["id"]: Image.open(f"{tmp}/{x['id']}.png").convert("RGBA").copy() for x in L}
    finally:
        shutil.rmtree(tmp)


class Sayfa:
    def __init__(self, V, ident, n):
        import io
        self.V, self.id, self.n = V, ident, n
        it = V.item(ident) or sys.exit("yok: " + ident)
        if os.path.exists(os.path.join(V.repo, "d", it["x"], "h")):
            sys.exit("bu öğenin HTML kaynağı var; medlock.py ozet ile düzelt")
        self.im = Image.open(io.BytesIO(V.get(f"d/{it['x']}/{n}"))).convert("RGB")
        self.eski = self.im.copy()
        self.t = " ".join(V.get_json(f"d/{it['x']}/t")[n - 1].split())

    def satirlar(self, x0, x1, y0=0, y1=None, fark=40):
        px, out, st = self.im.load(), [], None
        for y in range(y0, y1 or self.im.height):
            s = [sum(px[x, y]) for x in range(x0, x1)]
            dolu = max(s) - min(s) > fark * 3
            if dolu and st is None:
                st = y
            if not dolu and st is not None:
                out.append((st, y)); st = None
        return out + ([(st, y1 or self.im.height)] if st is not None else [])

    def degis(self, y0, y1, parca, x=129, bosluk=0, son=2440, x0=0, x1=None, kay=None, zemin="#ffffff"):
        """kay=0: altı kaydırma. İki sütunlu sayfada x0/x1 sütunun sınırları. Döner: yeni alt sınır (altlık ~2470'te)."""
        im, x1 = self.im, x1 or self.im.width
        dy = (parca.height + bosluk) - (y1 - y0) if kay is None else kay
        alt = im.crop((x0, y1, x1, son)).copy()
        ImageDraw.Draw(im).rectangle((x0, y0, x1 - 1, son - 1), fill=zemin)
        bb = alt.convert("L").point(lambda v: 255 if v < 235 else 0).getbbox()
        if bb:
            im.paste(alt.crop((0, 0, alt.width, min(alt.height, bb[3] + 3))), (x0, y1 + dy))
        im.paste(parca, (x, y0), parca)
        return y1 + dy + (bb[3] if bb else 0)

    def metin(self, eski, yeni):
        if self.t.count(eski) != 1:
            sys.exit(f"metinde {self.t.count(eski)} kez geçiyor: {eski[:70]}")
        self.t = self.t.replace(eski, yeni)

    def bak(self, dosya, w=1300):
        W, H = self.im.size
        im = Image.new("RGB", (W * 2 + 20, H), "#d00000")
        im.paste(self.eski, (0, 0)); im.paste(self.im, (W + 20, 0))
        im.resize((w * 2, H * w * 2 // (W * 2 + 20)), Image.LANCZOS).save(dosya)

    def yaz(self):
        return M.replace_pages(self.V, self.id, {self.n: self.im}, {self.n: self.t})
