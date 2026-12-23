#!/usr/bin/env python3
"""Bir test HTML'inden (Astronomican test motoru) MedLock'un ortak engine.html şablonunu üretir.

  python3 tools/make_engine.py test.html

Testin CFG/DATA kısmı çıkarılır, yerine /*ML_DATA*/ konur; MedLock köprüsü (Slayta git,
yanlış listesi, tekrar kaydı) için birkaç küçük yama yapılır. Şablon içerik taşımaz, açık durabilir.
"""
import json, os, re, sys

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def rep(s, a, b):
    assert s.count(a) == 1, (a[:60], s.count(a))
    return s.replace(a, b)


BRIDGE_CSS = """<style>
.ml-go{display:flex;align-items:center;gap:8px;margin-top:10px;width:100%;text-align:left;font:600 13px/1.35 var(--f-ui,system-ui);
  color:var(--form,#0f5c63);background:var(--surface,#fff);border:1px solid var(--line,#ddd);border-radius:10px;padding:9px 12px;cursor:pointer}
.ml-go:hover{border-color:var(--form,#0f5c63)}
.ml-go .ml-ic{flex:none;width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.ml-go .ml-t{flex:1;min-width:0}
.ml-go .ml-t small{display:block;font-weight:500;color:var(--muted,#666);font-size:12px}
.ml-go .ml-arrow{flex:none;font-weight:700}
.ml-decks{display:grid;gap:10px}
.ml-deck{border:1px solid var(--line,#ddd);border-radius:10px;padding:10px 12px}
.ml-deck b{display:block;font-size:14px;margin-bottom:6px}
.ml-deck .ml-n{font-weight:500;color:var(--muted,#666);font-size:12.5px;margin-left:6px}
.ml-chips{display:flex;flex-wrap:wrap;gap:6px}
.ml-chip{font:600 12.5px var(--f-mono,monospace);border:1px solid var(--line,#ddd);background:var(--surface,#fff);color:var(--ink,#111);
  border-radius:999px;padding:5px 10px;cursor:pointer}
.ml-chip:hover{border-color:var(--form,#0f5c63);color:var(--form,#0f5c63)}
.ml-chip.est{border-style:dashed}
.ml-note{font-size:12.5px;color:var(--muted,#666);margin:8px 0 0}
</style>"""


# MedLock'a özgü motor değişiklikleri. build() bunları uygular; mevcut engine.html'e uygulamak için:
#   python3 tools/make_engine.py --apply
ML_CSS = """<style>
/* MedLock içinde: başlık uygulamanın üst çubuğunda; motorun büyük başlığı gizli, araç satırı ince */
html.ml .cover h1{display:none}
html.ml .cover{padding-top:14px}
html.ml .eyebrow{margin-bottom:4px}
html.ml .top{padding-block:8px;margin-bottom:12px;flex-wrap:nowrap}
html.ml .top .brand{display:none}
html.ml .top .tools{flex:1;flex-wrap:nowrap;gap:6px;min-width:0}
html.ml .top .tools .sp{flex:1}
html.ml .top .tools .btn{padding:6px 11px;font-size:13px}
html.ml .top .chip{padding:3px 9px;font-size:12px}
/* başlat düğmesi ekranın altında sabit */
.gobar{position:fixed;left:0;right:0;bottom:0;z-index:20;display:flex;justify-content:center;padding:10px 16px calc(10px + env(safe-area-inset-bottom,0px));background:color-mix(in srgb,var(--bg) 90%,transparent);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border-top:1px solid var(--line)}
.gobar .go{width:100%;max-width:520px;justify-content:center;padding:12px 16px;font-size:15px}
body.has-gobar{padding-bottom:84px}
.ml-rep{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;gap:6px;margin-top:10px;font:600 12.5px var(--f-ui,system-ui);color:var(--muted,#666);padding:4px 2px}
.ml-rep:hover{color:var(--bad,#b00)}
.ml-gss{margin-left:14px;color:var(--form,#0f5c63)}
.ml-gsd{margin-left:14px;cursor:default;color:var(--ok,#1b7f3b)}
.ml-ozet{all:unset;box-sizing:border-box;cursor:pointer;margin-left:6px;font:600 12px var(--f-ui,system-ui);color:var(--form,#0f5c63);text-decoration:underline;text-underline-offset:2px}
.ml-cx .ml-ic{color:#b7791f}
</style>"""
PATCHES = [
    # yatay tablet ve PC: soru sütunu geniş, yazı büyük (tabletin genişliği boşa gitmesin)
    ("/* --- ortak motor eklemeleri --- */",
     "/* --- ortak motor eklemeleri --- */\n@media (min-width:1000px){html .quiz{max-width:1000px}html .stem{font-size:21px;max-width:none}html .roman{font-size:19px;max-width:none}html .opt{font-size:18.5px;padding:12px 14px;grid-template-columns:34px minmax(0,1fr)}html .bub{width:34px;height:34px}html .passage{font-size:18px}html .fb{font-size:16.5px;max-width:none}html .fb h4{font-size:16.5px}html .qnum{font-size:42px}html .topic,html .count{font-size:14.5px}}"),
    # Buğra'nın sınavlarında net yok (yanlış doğruyu götürmez): sonuçta net gösterilmez
    ("'B · net ' + num(s.net) + '</span></div>'", "'B</span></div>'"),
    ("+ '<div class=\"n\"><b>' + num(st.net) + '</b><span>Net (4 yanlış 1 doğruyu götürür)</span></div><div><b>' + pct(st.ok, st.total) + '</b><span>Başarı</span></div></div></div>'",
     "+ '<div class=\"n\"><b>' + pct(st.ok, st.total) + '</b><span>Başarı</span></div></div></div>'"),
    # MedLock içinde mi? (başlık gizleme vb. için)
    ("<script>window.ML=(function(){try{return parent.MLBridge(window)}catch(e){return null}})();</script>",
     "<script>window.ML=(function(){try{return parent.MLBridge(window)}catch(e){return null}})();if(window.ML)document.documentElement.classList.add(\"ml\");</script>\n" + ML_CSS),
    # tek başlık: araç satırı kısa mod adıyla, düğmeler sağda
    ("h += '<div class=\"tools\"><span class=\"chip\">' + MODE_NAME[r.mode] + '</span>'",
     "h += '<div class=\"tools\"><span class=\"chip\">' + (window.ML ? MODE_SHORT : MODE_NAME)[r.mode] + '</span>'"),
    ("+ '<button class=\"btn ghost\" type=\"button\" data-act=\"home\">Kapak</button>'\n      + (r.finished",
     "+ '<span class=\"sp\"></span><button class=\"btn ghost\" type=\"button\" data-act=\"home\">Kapak</button>'\n      + (r.finished"),
    ("h += '<div class=\"tools\"><button class=\"btn ghost\" type=\"button\" data-act=\"home\">Kapak</button></div>';",
     "h += '<div class=\"tools\"><span class=\"sp\"></span><button class=\"btn ghost\" type=\"button\" data-act=\"home\">Kapak</button></div>';"),
    ("const MODE_NAME = { study:\"Çalışma modu\", exam:\"Sınav modu\", timed:\"Zamana karşı\" };",
     "const MODE_NAME = { study:\"Çalışma modu\", exam:\"Sınav modu\", timed:\"Zamana karşı\" };\nconst MODE_SHORT = { study:\"Çalışma\", exam:\"Sınav\", timed:\"Zamana karşı\" };"),
    # başlat düğmesi: ekranın altında sabit çubuk, seçili soru sayısıyla
    ("    + '<button class=\"btn primary go\" type=\"submit\">Denemeye başla</button>'\n    + resume\n    + '</form>'",
     "    + resume\n    + '</form>'\n    + '<div class=\"gobar\"><button class=\"btn primary go\" type=\"submit\" form=\"setup\">Başla · <span id=\"go-n\">' + nSel + '</span> soru</button></div>'"),
    ("  top.hidden = S.view === \"start\";",
     "  top.hidden = S.view === \"start\";\n  document.body.classList.toggle(\"has-gobar\", S.view === \"start\");"),
    ("  [\"all\",\"custom\"].concat(CFG.courses.map(c => c.code)).forEach(k => { const el = document.getElementById(\"n-\" + k); if(el) el.textContent = setIds(k).length; });",
     "  [\"all\",\"custom\"].concat(CFG.courses.map(c => c.code)).forEach(k => { const el = document.getElementById(\"n-\" + k); if(el) el.textContent = setIds(k).length; });\n  const gn = document.getElementById(\"go-n\"); if(gn) gn.textContent = setIds(S.set).length;"),
    # optik form: başka sorunun satırına dokunmak önce o soruya götürür; işaret yalnız açık sorunun satırında değişir
    ("return '<div class=\"row ' + CC(q.c) + (k === r.cur ? \" cur\" : \"\") + '\">",
     "return '<div class=\"row ' + CC(q.c) + (k === r.cur ? \" cur\" : \"\") + '\" data-act=\"jump\" data-k=\"' + k + '\">"),
    ("      const k = +el.dataset.k, i = +el.dataset.i; r.cur = k; r.confirm = false;\n      if(r.mode !== \"study\" && !r.finished){ const id = r.ids[k]; if(r.ans[id] === i) delete r.ans[id]; else r.ans[id] = i; }\n      save(); render(); if(r.mode === \"study\" || r.finished) bringCardIntoView();\n      break;",
     "      const k = +el.dataset.k, i = +el.dataset.i;\n      if(k !== r.cur){ r.cur = k; r.confirm = false; save(); render(); bringCardIntoView(); break; }\n      choose(i);\n      break;"),
    ("+ '<small>Numaraya dokun, o soruya git</small></button>'",
     "+ '<small>Satıra dokun, o soruya git; şıkkı orada işaretle</small></button>'"),
    # hata bildir; doğru ama tahminle bildiysen tekrar listesine ekle
    ("+ '</div>' + (window.ML ? ML.btn(q.id) : '') + '</div>';",
     "+ '</div>' + (window.ML ? ML.btn(q.id) : '') + (window.ML && ML.rep ? ML.rep(q.id) : '') + (window.ML && ML.guess && st === \"ok\" ? ML.guess(q.id) : '') + '</div>';"),
    # her cevap bir kez sayılsın (MedLock tekrar ve günlük sayaç)
    ("S.run = { mlid: Date.now(), label, ids:list,", "S.run = { mlid: Date.now(), mlc: [], label, ids:list,"),
    # karma deneme kendiliğinden başlar (mod MedLock'un karma ekranında seçilir; ikinci bir kapak açılmaz)
    ("function boot(data){\n  if(data && data.S && data.S.v === 2) S = data.S;\n  render();\n}",
     "function boot(data){\n  if(data && data.S && data.S.v === 2) S = data.S;\n  if(CFG.autostart && !S.run){ const A = CFG.autostart; S.mode = A.mode || \"study\"; startRun(DATA.map(q => q.id), A.label || (DATA.length + \" soru\"), S.mode, A.minutes || DATA.length); return; }\n  render();\n}"),
    # zayıf konu: en az 3 cevaplı soru; yarıda bitirilen denemede boşlar sayılmaz
    ("  const topics = order.map(key => { const s = stats(r, groups[key]); return { key, c:key.split(\"|\")[0], t:key.split(\"|\")[1], s, p: s.ok / s.total }; })\n    .sort((x, y) => x.p - y.p || y.s.total - x.s.total);\n  const weakN = topics.filter(o => o.p < 0.6).length;\n  const trows = topics.map(o => '<tr class=\"' + (o.p < 0.6 ? \"weak\" : \"\") + '\"><td><span class=\"tname\">' + (multi ? '<span class=\"cchip ' + CC(o.c) + '\">' + esc(COURSES[o.c].short) + '</span>' : '') + esc(o.t) + (o.p < 0.6 ? ' <span class=\"wtag\">zayıf</span>' : '') + '</span></td>'",
     "  const full = answered(r) >= 0.8 * r.ids.length;\n  const topics = order.map(key => { const s = stats(r, groups[key]), base = full ? s.total : s.ok + s.bad; return { key, c:key.split(\"|\")[0], t:key.split(\"|\")[1], s, p: base ? s.ok / base : 1, w: base >= 3 && s.ok / base < 0.6 }; })\n    .sort((x, y) => (y.w ? 1 : 0) - (x.w ? 1 : 0) || x.p - y.p || y.s.total - x.s.total);\n  const weakN = topics.filter(o => o.w).length;\n  const trows = topics.map(o => '<tr class=\"' + (o.w ? \"weak\" : \"\") + '\"><td><span class=\"tname\">' + (multi ? '<span class=\"cchip ' + CC(o.c) + '\">' + esc(COURSES[o.c].short) + '</span>' : '') + esc(o.t) + (o.w ? ' <span class=\"wtag\">zayıf</span>' + (window.ML && ML.ozet ? ML.ozet(groups[o.key], o.t) : '') : '') + '</span></td>'"),
    ("(weakN ? '<p class=\"note\">%60\\'ın altındaki ' + weakN + ' konu zayıf olarak işaretli.</p>' : '')",
     "'<p class=\"note\">' + (weakN ? 'En az 3 sorusunu cevapladığın ve %60’ın altında kalan ' + weakN + ' konu zayıf olarak işaretli.' : 'Zayıf konu yok.') + (full ? '' : ' Denemeyi yarıda bitirdiğin için boşlar zayıf sayılmadı.') + '</p>'"),
    ("+ (window.ML ? ML.panel(wrong.map(o => o.id)) : '')",
     "+ (window.ML ? ML.panel(wrong.filter(o => full || status(r, o.id) === \"bad\").map(o => o.id)) : '')"),
]


# 1.3 (8 Kasım): emin değilim işareti, boş/emin değilim süzgeci, bitirirken "boşlara dön", optik form sol kenarda
# sekme ve "yana sabitle" (sol/sağ sütun), tam ekranda araç satırı yer açar, test sonu yorumu.
PATCHES += [
    # süzgeç: boşlar / emin olmadıklarım (açık soru hep görünür kalır, cevaplayınca gezinme bozulmasın)
    (r"""  if(!(r.finished && r.onlyWrong)) return all;
  return all.filter(i => status(r, r.ids[i]) !== "ok");
}""",
     r"""  if(r.finished && r.onlyWrong) return all.filter(i => status(r, r.ids[i]) !== "ok");
  if(r.filter === "empty") return all.filter(i => r.ans[r.ids[i]] === undefined || i === r.cur);
  if(r.filter === "uns") return all.filter(i => (r.uns && r.uns[r.ids[i]]) || i === r.cur);
  return all;
}
const nEmpty = r => r.ids.filter(id => r.ans[id] === undefined).length;
const nUns = r => r.ids.filter(id => r.uns && r.uns[id]).length;
function setFilter(f){
  const r = S.run; r.filter = f || ""; r.onlyWrong = false; r.confirm = false;
  if(r.filter){
    const ok = r.filter === "empty" ? (i => r.ans[r.ids[i]] === undefined) : (i => !!(r.uns && r.uns[r.ids[i]]));
    const f2 = r.ids.map((_, i) => i).find(ok);
    if(f2 !== undefined) r.cur = f2;
  }
  save(); render(); bringCardIntoView();
}
const DOCKK = "ml.optdock";
function dockSide(){ try{ return localStorage.getItem(DOCKK) || ""; }catch(e){ return ""; } }
function lastDock(){ try{ return localStorage.getItem(DOCKK + ".last") || "l"; }catch(e){ return "l"; } }
function setDock(d){ try{ if(d){ localStorage.setItem(DOCKK, d); localStorage.setItem(DOCKK + ".last", d); } else localStorage.removeItem(DOCKK); }catch(e){} }"""),
    # soru kartı: "?" (emin değilim) ve süzgeç satırı
    (r"""function quizHTML(){""",
     r"""function unsHTML(r, id){
  const on = !!(r.uns && r.uns[id]);
  if(r.finished) return on ? '<span class="unsb on" title="Emin olmadığını işaretlemiştin">?</span>' : '';
  return '<button type="button" class="unsb' + (on ? ' on' : '') + '" data-act="unsure" aria-pressed="' + on + '" title="Bu sorudan emin değilim">?</button>';
}
function filterHTML(r){
  const u = nUns(r), ch = (f, t) => '<button type="button" class="fchip' + ((r.filter || "") === f && !r.onlyWrong ? ' on' : '') + '" data-act="filt" data-f="' + f + '">' + t + '</button>';
  if(r.finished) return u ? '<div class="qfilt">' + ch("", "Hepsi") + ch("uns", "Emin olmadıklarım · " + u) + '</div>' : '';
  const e = nEmpty(r);
  if(!r.filter && !u && e === r.ids.length) return '';
  return '<div class="qfilt">' + ch("", "Hepsi · " + r.ids.length) + ch("empty", "Boş · " + e) + ch("uns", "Emin değilim · " + u) + '</div>';
}
function quizHTML(){"""),
    (r"""<span class="count">Soru ' + (k + 1) + ' / ' + r.ids.length + '</span></div>'""",
     r"""<span class="count">Soru ' + (k + 1) + ' / ' + r.ids.length + '</span>' + unsHTML(r, id) + '</div>'"""),
    (r"""    + review
    + '<div class="qhead">'""",
     r"""    + review + filterHTML(r)
    + '<div class="qhead">'"""),
    # optik form: emin olmadığın sorular renkli; sol kenarda sekme; yana sabitleme
    (r"""(k === r.cur ? " cur" : "") + '" data-act="jump" data-k=""",
     r"""(k === r.cur ? " cur" : "") + (r.uns && r.uns[id] ? " uns" : "") + '" data-act="jump" data-k="""),
    (r"""<span><i class="k"></i>doğru şık</span>'""",
     r"""<span><i class="k"></i>doğru şık</span><span><i class="u"></i>emin değildim</span>'"""),
    (r"""'<span><i class="s"></i>işaretli</span><span><i></i>boş</span>';""",
     r"""'<span><i class="s"></i>işaretli</span><span><i></i>boş</span><span><i class="u"></i>emin değilim</span>';"""),
    (r"""  return '<aside class="sheet' + (sheetOpen ? " open" : "") + '" aria-label="Optik form">'
    + '<button type="button" class="sheet-head" data-act="sheet" aria-expanded="' + sheetOpen + '"><b>CEVAP KÂĞIDI <span>' + answered(r) + '/' + r.ids.length + ' <span class="arrow">' + (sheetOpen ? "▴" : "▾") + '</span></span></b>'""",
     r"""  const dk = dockSide(), open = sheetOpen || !!dk;
  const tools = dk ? '<button type="button" class="stb" data-act="dock" data-d="">Sabitlemeyi kaldır</button><span class="seg"><button type="button" class="stb' + (dk === "l" ? " on" : "") + '" data-act="dock" data-d="l">Solda</button><button type="button" class="stb' + (dk === "r" ? " on" : "") + '" data-act="dock" data-d="r">Sağda</button></span>'
    : '<button type="button" class="stb" data-act="dock" data-d="' + lastDock() + '">Yana sabitle</button><span class="snote">Optik ekranın bir yanında sütun olur, soru kalan alana sığar</span>';
  return '<aside class="sheet' + (open ? " open" : "") + (dk ? " docked" : "") + '" aria-label="Optik form">'
    + '<button type="button" class="sheet-head" data-act="sheet" aria-expanded="' + open + '"><b><span class="sh-t">CEVAP KÂĞIDI</span> <span>' + answered(r) + '/' + r.ids.length + ' <span class="arrow">' + (dk ? "✕" : open ? "✕" : "▸") + '</span></span></b>'"""),
    (r"""    + '<div class="sheet-body">' + blocks + '<div class="legend">' + leg + '</div></div></aside>';""",
     r"""    + '<div class="sheet-tools">' + tools + '</div>'
    + '<div class="sheet-body">' + blocks + '<div class="legend">' + leg + '</div></div></aside>';"""),
    (r"""  document.body.classList.toggle("has-gobar", S.view === "start");""",
     r"""  document.body.classList.toggle("has-gobar", S.view === "start");
  const dk = S.view === "quiz" ? dockSide() : "";
  document.body.classList.toggle("dock-l", dk === "l"); document.body.classList.toggle("dock-r", dk === "r");"""),
    (r"""    case "sheet": sheetOpen = !sheetOpen; render(); break;""",
     r"""    case "sheet": if(dockSide()){ setDock(""); sheetOpen = false; } else sheetOpen = !sheetOpen; render(); break;
    case "dock": setDock(el.dataset.d); sheetOpen = false; render(); break;
    case "unsure": if(r && !r.finished){ const id = r.ids[r.cur]; r.uns = r.uns || {}; if(r.uns[id]) delete r.uns[id]; else r.uns[id] = 1; save(); render(); } break;
    case "filt": if(r) setFilter(el.dataset.f); break;"""),
    # bitirirken: boşlara / emin olmadıklarına dön
    (r"""(empty ? empty + " soru boş." : "Bütün soruları cevapladın.") + '</p>'""",
     r"""(empty ? empty + " soru boş." : "Bütün soruları cevapladın.") + (nUns(r) ? " " + nUns(r) + " soruda emin değilim dedin." : "") + '</p>'"""),
    (r"""<button class="btn" type="button" data-act="finish-cancel">Devam et</button></div>';""",
     r"""<button class="btn" type="button" data-act="finish-cancel">Hayır, devam et</button>'
      + (empty ? '<button class="btn" type="button" data-act="filt" data-f="empty">Boşlara dön (' + empty + ')</button>' : '')
      + (nUns(r) ? '<button class="btn" type="button" data-act="filt" data-f="uns">Emin olmadıklarıma dön (' + nUns(r) + ')</button>' : '')
      + '</div>';"""),
    (r"""function finish(timeUp){ const r = S.run; r.finished = true; r.timeUp = !!timeUp; r.confirm = false; r.onlyWrong = false;""",
     r"""function finish(timeUp){ const r = S.run; r.finished = true; r.timeUp = !!timeUp; r.confirm = false; r.onlyWrong = false; r.filter = "";"""),
    (r"""      r.onlyWrong = el.dataset.only === "1";
      r.cur = Math.min(+el.dataset.k || 0, r.ids.length - 1);""",
     r"""      r.onlyWrong = el.dataset.only === "1"; r.filter = el.dataset.f || "";
      r.cur = Math.min(+el.dataset.k || 0, r.ids.length - 1);
      if(r.filter === "uns"){ const f = r.ids.findIndex(id => r.uns && r.uns[id]); if(f >= 0) r.cur = f; }"""),
    (r"""      r.onlyWrong = !r.onlyWrong;""", r"""      r.onlyWrong = !r.onlyWrong; r.filter = "";"""),
    # sonuç: emin olmadıklarını incele, yanlış listesinde işaret, test yorumu
    (r"""+ '<button class="btn" type="button" data-act="review" data-k="0" data-only="0">Bütün cevapları incele</button>'""",
     r"""+ '<button class="btn" type="button" data-act="review" data-k="0" data-only="0">Bütün cevapları incele</button>'
    + (nUns(r) ? '<button class="btn" type="button" data-act="review" data-k="0" data-only="0" data-f="uns">Emin olmadıklarını incele (' + nUns(r) + ')</button>' : '')"""),
    (r"""+ '<button class="btn ghost" type="button" data-act="home">Yeni deneme</button></div>'
    + split""",
     r"""+ '<button class="btn ghost" type="button" data-act="home">Yeni deneme</button></div>'
    + (window.ML && ML.fb ? ML.fb(r.mlid, st.ok, st.total) : '')
    + split"""),
    (r"""+ esc(q.t) + '</span><p>' + esc(plain(q.q))""",
     r"""+ esc(q.t) + (r.uns && r.uns[o.id] ? ' <span class="wtag u">emin değildin</span>' : '') + '</span><p>' + esc(plain(q.q))"""),
    # görünüm
    (r""".sheet.open .sheet-body{display:block;max-height:min(62vh, 560px)}""",
     r""".sheet.open .sheet-body{display:block;max-height:min(62vh, 560px)}
/* 1.3 optik: kapalıyken sol kenarda ortalı dikey sekme (Sonraki düğmesini örtmez); açıkken soldan panel; "Yana sabitle" ile sütun */
.sheet{left:0;right:auto;top:50%;bottom:auto;transform:translateY(-50%);border-radius:0 12px 12px 0;border-left:0}
.sheet:not(.open){box-shadow:0 3px 12px rgba(0,0,0,.2)}
.sheet:not(.open) .sheet-head{padding:12px 6px}
.sheet:not(.open) .sheet-head b{writing-mode:vertical-rl;transform:rotate(180deg);display:flex;align-items:center;gap:8px;font-size:11.5px;letter-spacing:.14em}
.sheet:not(.open) .sheet-head b span{font-size:10.5px}
.sheet:not(.open) .sheet-head .arrow{display:none}
.sheet:not(.open) .sheet-tools{display:none}
.sheet.open{width:min(420px, calc(100vw - 24px));max-height:calc(100vh - 24px)}
.sheet-tools{display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center;padding:9px 12px 2px}
.stb{all:unset;box-sizing:border-box;cursor:pointer;font:600 12.5px var(--f-ui,system-ui);border:1px solid var(--line);border-radius:999px;padding:4px 11px;color:var(--ink);background:var(--surface)}
.stb.on{background:var(--form);border-color:var(--form);color:var(--surface)}
.sheet-tools .seg{display:inline-flex;gap:4px}
.snote{font-size:11px;color:var(--muted);flex:1 1 150px}
body{--dw:clamp(176px, 30vw, 300px)}
.sheet.docked{top:0;bottom:0;transform:none;border-radius:0;width:var(--dw);max-width:none;max-height:none;box-shadow:none;display:flex;flex-direction:column}
.sheet.docked .sheet-head small{display:none}
.sheet.docked .sheet-body{max-height:none;flex:1;min-height:0}
.sheet.docked .blk{grid-template-columns:1fr}
.sheet.docked .sheet-tools .seg{margin-left:0}
body.dock-l .sheet.docked{left:0;right:auto;border:0;border-right:1px solid var(--line)}
body.dock-r .sheet.docked{right:0;left:auto;border:0;border-left:1px solid var(--line)}
body.dock-l .app{padding-left:var(--dw)}
body.dock-r .app{padding-right:var(--dw)}
.row.uns .no{background:#f5b301;color:#3a2a00;border-radius:4px}
.legend i.u{background:#f5b301;border-color:#f5b301;border-radius:3px}
.unsb{all:unset;box-sizing:border-box;cursor:pointer;flex:none;width:30px;height:30px;margin-left:8px;border-radius:50%;border:1.5px solid var(--line);display:inline-grid;place-items:center;font:700 15px var(--f-ui,system-ui);color:var(--muted);background:var(--surface)}
.unsb.on{background:#f5b301;border-color:#f5b301;color:#3a2a00}
.qfilt{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}
.fchip{all:unset;box-sizing:border-box;cursor:pointer;font:600 12.5px var(--f-ui,system-ui);border:1px solid var(--line);border-radius:999px;padding:4px 11px;color:var(--muted);background:var(--surface)}
.fchip.on{border-color:var(--form);color:var(--form);background:var(--form-soft)}
.wtag.u{color:#7a5600;background:#fff1c2}
/* MedLock tam ekranındayken sağ üstteki çıkış düğmesine yer */
html.mlfs .top{padding-right:56px}
html.mlfs body.dock-r .sheet.docked .sheet-head{padding-right:56px}
.ml-fb .ml-fq{display:grid;gap:6px;margin:0 0 10px}
.ml-fb .ml-fq>span{font-size:12.5px;font-weight:600;color:var(--muted)}
.ml-fb .ml-chip.on{background:var(--form);border-color:var(--form);color:var(--surface)}
.ml-fb textarea{width:100%;box-sizing:border-box;font:inherit;font-size:14px;border:1px solid var(--line);border-radius:10px;padding:8px 10px;background:var(--surface);color:var(--ink);resize:vertical}
.ml-fb .ml-fsave{margin-top:8px}
.ml-fb .ml-done{font-size:13px;color:var(--ok);font-weight:600;margin:8px 0 0}"""),
]


# 1.3.1 işlem alanı
PATCHES += [
    (r"""function unsHTML(r, id){""",
     r"""/* 1.3.1 işlem alanı: kalem yazar, parmak sayfayı kaydırır (isteğe bağlı parmakla da yazılır); silgi, geri al, temizle */
const SCRK = KEY + ".scr";
let SCR = {}; try{ SCR = JSON.parse(sessionStorage.getItem(SCRK) || "{}") || {}; }catch(e){ SCR = {}; }
const scrUI = { open:{}, finger:false, tool:"pen", big:false };
try{ scrUI.finger = localStorage.getItem("ml.scrf") === "1"; }catch(e){}
let scrRO = null;
function scrSave(){ try{ sessionStorage.setItem(SCRK, JSON.stringify(SCR)); }catch(e){} }
function isCalc(q){
  const t = plain((q.p || "") + " " + q.q + " " + (q.q2 || "") + " " + (q.l || []).join(" ") + " " + (q.o || []).join(" "));
  return /\d/.test(t) && /hesapla|kaçtır|kaç olur|kaç olarak|kaç bulunur|değeri nedir|değeri kaç|ortalama|standart sapma|varyans|medyan|ortanca|yüzde/i.test(t) && (t.match(/\d+(?:[.,]\d+)?/g) || []).length >= 2;
}
function scrHTML(id){
  const q = byId[id], has = SCR[id] && SCR[id].s && SCR[id].s.length;
  const open = scrUI.open[id] !== undefined ? scrUI.open[id] : (has || isCalc(q));
  if(!open) return '<button type="button" class="scr-open" data-act="scr" data-t="open">✎ İşlem alanı</button>';
  const b = (t, l, on) => '<button type="button" class="stb' + (on ? " on" : "") + '" data-act="scr" data-t="' + t + '">' + l + '</button>';
  return '<div class="scr" id="scr"><div class="scr-bar"><b>İşlem alanı</b>'
    + b("pen", "Kalem", scrUI.tool === "pen") + b("er", "Silgi", scrUI.tool === "er") + b("undo", "Geri al") + b("clr", "Temizle")
    + b("fin", "Parmakla da yaz", scrUI.finger) + b("big", scrUI.big ? "Küçült" : "Büyüt") + b("close", "Kapat") + '</div>'
    + '<canvas id="scrc"' + (scrUI.big ? ' class="big"' : '') + ' aria-label="İşlem alanı"></canvas>'
    + '<p class="scr-n">' + (scrUI.finger ? "Parmak da yazıyor; sayfayı alanın dışından kaydır." : "Kalem yazar, parmak sayfayı kaydırır. Kalemin silgi tuşu da siler.") + ' Çizimler bu test açıkken her soruda ayrı durur.</p></div>';
}
function scrMount(){
  try{ scrMount1(); }
  catch(err){   // 2.5.5: bozuk kayıt alanı kilitlemesin: o sorunun çizimini sıfırla, bir kez daha kur
    scrLog("kurulamadı: " + (err && err.message));
    try{ if(S.run) delete SCR[S.run.ids[S.run.cur]]; scrMount1(); }catch(_){}
  }
}
let scrLg = 0;
function scrLog(m){ try{ if(scrLg++ > 2) return; const L = JSON.parse(localStorage.getItem("ml.errs") || "[]"); L.push({ at:Date.now(), m:"İşlem alanı " + m, h:"test", v:"2.5.5" }); localStorage.setItem("ml.errs", JSON.stringify(L.slice(-25))); }catch(_){} }
function scrMount1(){
  if(scrRO){ scrRO.disconnect(); scrRO = null; }
  const cv = document.getElementById("scrc"); if(!cv || !S.run) return;
  const id = S.run.ids[S.run.cur];
  let d = SCR[id]; if(!d || !Array.isArray(d.s)) d = SCR[id] = { w:0, s:[] };
  d.s = d.s.filter(st => Array.isArray(st) && st.length && st.every(q => q && isFinite(q[0]) && isFinite(q[1])));
  if(!(d.w > 50)) d.w = 0;
  // willReadFrequently: yüzey ekran kartında değil bellekte durur; tablette ekran kartı yüzeyi düşünce çizgi görünmez kalıyordu
  const ctx = cv.getContext("2d", { willReadFrequently:true }) || cv.getContext("2d");
  let W = 0, H = 0, cur = null, erasing = false, pid = null, penBtn = false, typ = "", kop = null;
  const k = () => W / (d.w || W || 1);
  const ink = () => getComputedStyle(cv).color;
  const line = (st, from) => {
    const f = k(); ctx.strokeStyle = ink(); ctx.fillStyle = ctx.strokeStyle; ctx.lineCap = "round"; ctx.lineJoin = "round";
    if(st.length === 1){ ctx.beginPath(); ctx.arc(st[0][0] * f, st[0][1] * f, 1.5, 0, 7); ctx.fill(); return; }
    for(let i = Math.max(1, from || 1); i < st.length; i++){
      const a = st[i - 1], b = st[i];
      ctx.lineWidth = (1.3 + 2.4 * b[2] / 100) * Math.max(.6, f);
      ctx.beginPath(); ctx.moveTo(a[0] * f, a[1] * f); ctx.lineTo(b[0] * f, b[1] * f); ctx.stroke();
    }
  };
  const draw = () => { ctx.clearRect(0, 0, W, H); d.s.forEach(st => line(st)); };
  const size = () => {
    const rc = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    W = rc.width; H = rc.height; if(!W) return;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if(!d.w) d.w = W;
    draw();
  };
  const pos = e => { const rc = cv.getBoundingClientRect(), f = k(), pr = e.pressure > 0 ? e.pressure : e.force > 0 ? e.force : .5; return [Math.round((e.clientX - rc.left) / f * 10) / 10, Math.round((e.clientY - rc.top) / f * 10) / 10, Math.round(Math.min(1, pr) * 100)]; };
  const canDraw = e => e.pointerType === "pen" || e.pointerType === "mouse" || scrUI.finger;
  const setTA = e => { const v = (e.pointerType === "pen" || scrUI.finger) ? "none" : "pan-y"; if(cv.style.touchAction !== v) cv.style.touchAction = v; };
  const eraseAt = p => { const R = 12 / k(), n = d.s.length; d.s = d.s.filter(st => !st.some(q => Math.abs(q[0] - p[0]) < R && Math.abs(q[1] - p[1]) < R)); if(d.s.length !== n) draw(); };
  const koy = p => { if(erasing) eraseAt(p); else if(cur){ cur.push(p); line(cur, cur.length - 1); } };
  const penHover = e => { if(e.pointerType === "pen" && pid === null) penBtn = !e.pressure && (e.buttons & 1) === 1; };
  cv.style.touchAction = scrUI.finger ? "none" : "pan-y";
  cv.addEventListener("pointerover", e => { setTA(e); penHover(e); });
  cv.addEventListener("contextmenu", e => e.preventDefault());
  cv.addEventListener("contextrestored", () => size());
  cv.addEventListener("pointerdown", e => {
    typ = e.pointerType; setTA(e);
    if(!canDraw(e)) return;
    if(pid !== null && e.pointerId !== pid && !e.isPrimary) return;   // ikinci parmak; takılı kalmış eski dokunuş ise yenisi devralır
    if(!W) size();
    e.preventDefault(); pid = e.pointerId; kop = null; try{ cv.setPointerCapture(pid); }catch(_){}
    erasing = scrUI.tool === "er" || (e.pointerType === "pen" && (penBtn || (e.buttons & 34) !== 0 || e.button === 2)) || e.button === 5; penBtn = false;
    const p = pos(e);
    if(erasing) eraseAt(p); else { cur = [p]; d.s.push(cur); line(cur); }
  });
  cv.addEventListener("pointermove", e => {
    if(e.pointerId !== pid){ if(pid === null){ setTA(e); penHover(e); } return; }
    e.preventDefault();
    if(!erasing && e.pointerType === "pen" && (e.buttons & 34)){ erasing = true; if(cur && cur.length < 3){ d.s.splice(d.s.indexOf(cur), 1); draw(); } cur = null; }
    const evs = (e.getCoalescedEvents && e.getCoalescedEvents()) || [];
    (evs.length ? evs : [e]).forEach(ev => koy(pos(ev)));
  });
  const end = () => { pid = null; kop = null; scrSave(); cur = null; erasing = false; };
  cv.addEventListener("pointerup", e => { if(e.pointerId === pid) end(); });
  // tarayıcı dokunuşu kaydırmaya çevirip işaretçiyi keserse çizgi silinmez, dokunma olaylarıyla sürer
  cv.addEventListener("pointercancel", e => { if(e.pointerId !== pid) return; pid = null; kop = 1; scrSave(); scrLog("dokunuş kesildi (" + e.pointerType + ")"); });
  const tut = e => { if((typ === "pen" || scrUI.finger) && e.cancelable) e.preventDefault(); };
  cv.addEventListener("touchstart", tut, { passive:false });
  cv.addEventListener("touchmove", e => { tut(e); if(kop && e.touches[0]) koy(pos(e.touches[0])); }, { passive:false });
  ["touchend", "touchcancel"].forEach(t => cv.addEventListener(t, () => { if(kop) end(); }));
  cv._scr = 1;
  size();
  if(window.ResizeObserver){ scrRO = new ResizeObserver(() => { if(!cv.isConnected) return; const rc = cv.getBoundingClientRect(); if(Math.abs(rc.width - W) > 1 || Math.abs(rc.height - H) > 1) size(); }); scrRO.observe(cv); }
}
// alan bir şekilde kurulmadan kaldıysa ilk dokunuşta (ya da kalem yaklaşınca) kur
["pointerover", "pointerdown"].forEach(t => document.addEventListener(t, e => { if(e.target && e.target.id === "scrc" && !e.target._scr) scrMount(); }, true));
function unsHTML(r, id){"""),
    (r"""+ fb + '</div></article>'
    + nav + confirm""",
     r"""+ fb + '</div></article>'
    + scrHTML(id) + nav + confirm"""),
    (r"""if(S.view === "quiz" && S.run) v.innerHTML = quizHTML();""",
     r"""if(S.view === "quiz" && S.run){ v.innerHTML = quizHTML(); scrMount(); }"""),
    (r"""    case "finish": finish(false); break;""",
     r"""    case "scr": {
      if(!r) break;
      const id = r.ids[r.cur], t = el.dataset.t;
      if(t === "open"){ scrUI.open[id] = true; render(); const s = document.getElementById("scr"); if(s) s.scrollIntoView({ block:"nearest", behavior:"smooth" }); }
      else if(t === "close"){ scrUI.open[id] = false; render(); }
      else if(t === "pen" || t === "er"){ scrUI.tool = t; render(); }
      else if(t === "undo"){ const d = SCR[id]; if(d && d.s.length){ d.s.pop(); scrSave(); render(); } }
      else if(t === "clr"){ if(SCR[id]){ SCR[id].s = []; scrSave(); render(); } }
      else if(t === "fin"){ scrUI.finger = !scrUI.finger; try{ localStorage.setItem("ml.scrf", scrUI.finger ? "1" : "0"); }catch(e){} render(); }
      else if(t === "big"){ scrUI.big = !scrUI.big; render(); }
      break;
    }
    case "finish": finish(false); break;"""),
    (r""".ml-fb .ml-done{font-size:13px;color:var(--ok);font-weight:600;margin:8px 0 0}""",
     r""".ml-fb .ml-done{font-size:13px;color:var(--ok);font-weight:600;margin:8px 0 0}
/* 1.3.1 işlem alanı */
.scr-open{all:unset;box-sizing:border-box;cursor:pointer;display:block;margin:10px 0 0;padding:9px 14px;border:1px dashed var(--line);border-radius:10px;font:600 13px var(--f-ui,system-ui);color:var(--muted);text-align:center}
.scr{margin:10px 0 0}
.scr-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 6px}
.scr-bar b{font:700 12.5px var(--f-ui,system-ui);color:var(--muted);margin-right:4px}
.scr canvas{display:block;width:100%;height:240px;box-sizing:border-box;border:1px dashed var(--line);border-radius:10px;background:var(--surface) radial-gradient(circle, var(--line) 1px, transparent 1.3px) 0 0/24px 24px;color:var(--ink);cursor:crosshair;touch-action:pan-y}
.scr canvas.big{height:min(70vh, 560px)}
.scr-n{font-size:11.5px;color:var(--muted);margin:5px 2px 0}
.ml-chip.ml-all{font-family:var(--f-ui,system-ui)}"""),
    # 2.0: "Ara ver": süre durur, soru gizlenir (Buğra'nın isteği); MedLock'ta ara süresi çalışma süresine sayılmaz
    ("'\" id=\"timer\">' + timerText(r) + '</span></span>'",
     "'\" id=\"timer\">' + timerText(r) + '</span></span>' + (r.finished ? '' : '<button class=\"btn ghost ml-pz\" type=\"button\" data-act=\"pause\" title=\"Ara ver\" aria-label=\"Ara ver\">Ara ver</button>')"),
    ("  if(S.view === \"quiz\" && r && !r.finished && document.visibilityState === \"visible\"){",
     "  if(S.view === \"quiz\" && r && !r.finished && !r.paused && document.visibilityState === \"visible\"){"),
    ("    case \"finish-ask\":",
     """    case "pause": { const r = S.run; if(!r || r.finished) break; r.paused = true; save(); try{ window.ML && ML.pause && ML.pause(true); }catch(e){} pauseShow(); break; }
    case "unpause": { const r = S.run; if(r) r.paused = false; save(); try{ window.ML && ML.pause && ML.pause(false); }catch(e){} const o = document.getElementById("pauseov"); if(o) o.remove(); break; }
    case \"finish-ask\":"""),
    ("document.addEventListener(\"keydown\", e => {",
     """function pauseShow(){
  const r = S.run; if(!r || !r.paused || S.view !== "quiz" || document.getElementById("pauseov")) return;
  const o = document.createElement("div"); o.id = "pauseov"; o.className = "pauseov";
  o.innerHTML = '<div class="pausebox"><div class="pz-i">⏸</div><h2>Ara verildi</h2><p>' + answered(r) + ' / ' + r.ids.length + ' cevaplı · ' + (r.mode === "timed" ? "kalan " + fmtTime(remaining(r)) : "süre " + fmtTime(r.elapsed)) + '</p><p class="pz-n">Süre durdu; soru gizli.</p><button class="btn primary" type="button" data-act="unpause">Devam et</button></div>';
  document.body.appendChild(o);
}
document.addEventListener("keydown", e => {
  if(document.getElementById("pauseov")){ if(e.key === "Enter" || e.key === " "){ e.preventDefault(); const b = document.querySelector('#pauseov [data-act="unpause"]'); if(b) b.click(); } return; }"""),
    (".ml-chip.ml-all{font-family:var(--f-ui,system-ui)}",
     """.ml-chip.ml-all{font-family:var(--f-ui,system-ui)}
/* 2.0 ara ver */
.pauseov{position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;background:var(--bg);padding:20px}
.pausebox{text-align:center;max-width:340px}
.pausebox .pz-i{font-size:44px;line-height:1;color:var(--muted)}
.pausebox h2{margin:12px 0 6px;font:700 24px var(--f-head,var(--f-ui,system-ui))}
.pausebox p{margin:0 0 6px;color:var(--muted)}
.pausebox .pz-n{font-size:13px;margin-bottom:18px}
.pausebox .btn{min-width:180px;justify-content:center;text-align:center}"""),
    ("  top.innerHTML = S.view === \"start\" ? \"\" : headerHTML();\n  if(toTop) window.scrollTo(0, 0);",
     "  top.innerHTML = S.view === \"start\" ? \"\" : headerHTML();\n  if(toTop) window.scrollTo(0, 0);\n  if(S.view === \"quiz\" && S.run && S.run.paused) pauseShow(); else { const po = document.getElementById(\"pauseov\"); if(po) po.remove(); }"),
]


# 2.1 (1 Ara, Buğra): şık kutuları küçüldü; her şıkkın yanında "bu şıktan emin değilim" (?) ve eleme (✕) kutusu (r.om)
PATCHES += [
    ('    return \'<li><button type="button" class="opt\' + (c ? " " + c : "") + dim + \'" data-act="choose" data-i="\' + i + \'"\' + (rev ? " disabled" : "") + \' aria-pressed="\' + (a === i) + \'">\'\n      + \'<span class="bub" aria-hidden="true">\' + L[i] + \'</span><span><span class="sr">\' + L[i] + \' şıkkı: </span>\' + t + \'</span></button></li>\';',
     '    const om = (r.om && r.om[id] && r.om[id][i]) || "";\n    const tl = rev ? "" : \'<button type="button" class="otool u\' + (om === "u" ? " on" : "") + \'" data-act="otool" data-i="\' + i + \'" data-m="u" aria-label="\' + L[i] + \' şıkkından emin değilim">?</button>\'\n      + \'<button type="button" class="otool x\' + (om === "x" ? " on" : "") + \'" data-act="otool" data-i="\' + i + \'" data-m="x" aria-label="\' + L[i] + \' şıkkını ele">✕</button>\';\n    return \'<li class="optrow"><button type="button" class="opt\' + (c ? " " + c : "") + dim + (om === "x" ? " elim" : om === "u" ? " ounsure" : "") + \'" data-act="choose" data-i="\' + i + \'"\' + (rev ? " disabled" : "") + \' aria-pressed="\' + (a === i) + \'">\'\n      + \'<span class="bub" aria-hidden="true">\' + L[i] + \'</span><span><span class="sr">\' + L[i] + \' şıkkı: </span>\' + t + \'</span></button>\' + tl + \'</li>\';'),
    ('.pausebox .btn{min-width:180px;justify-content:center;text-align:center}',
     '.pausebox .btn{min-width:180px;justify-content:center;text-align:center}\n/* 2.1: şık başına emin değilim (?) ve eleme (✕); 2.1.1: şıklar eski boyutunda, araç kutuları küçük */\n.optrow{display:flex;gap:4px;align-items:center}\n.optrow .opt{flex:1;min-width:0}\n.otool{all:unset;box-sizing:border-box;cursor:pointer;flex:none;width:42px;height:42px;border:1px solid var(--line);border-radius:9px;display:grid;place-items:center;font:700 17px var(--f-ui,system-ui);color:var(--muted);background:var(--surface);-webkit-tap-highlight-color:transparent}\n.otool.u.on{background:#f5b301;border-color:#f5b301;color:#3a2a00}\n.otool.x.on{background:var(--bad-soft);border-color:var(--bad);color:var(--bad)}\n.opt.elim>span:last-child{text-decoration:line-through;opacity:.45}\n.opt.elim .bub{opacity:.45}\n.opt.ounsure{border-color:#f5b301}'),
    ('    case "choose": choose(+el.dataset.i); break;',
     '    case "choose": choose(+el.dataset.i); break;\n    case "otool": { const r2 = S.run; if(!r2 || r2.finished) break; const id2 = r2.ids[r2.cur], i2 = +el.dataset.i, m2 = el.dataset.m; r2.om = r2.om || {}; const o2 = r2.om[id2] = r2.om[id2] || {}; if(o2[i2] === m2) delete o2[i2]; else o2[i2] = m2; save(); render(); break; }'),
]


# 2.2 (9 Ara, Buğra): şıktaki "?" de soruyu "kısmen emin değilim" yapar: süzgeçte, optikte (sarı çerçeve), sorunun ? düğmesinde
# (yarım sarı), sonuçta ve tekrarda (doğru cevaplansa da ertesi gün tekrar) emin olunmayan soru gibi sayılır.
PATCHES += [
    ('const nUns = r => r.ids.filter(id => r.uns && r.uns[id]).length;',
     'const pUns = (r, id) => !!(r.om && r.om[id] && Object.values(r.om[id]).includes("u"));\nconst isUns = (r, id) => !!(r.uns && r.uns[id]) || pUns(r, id);\nconst nUns = r => r.ids.filter(id => isUns(r, id)).length;'),
    ('  if(r.filter === "uns") return all.filter(i => (r.uns && r.uns[r.ids[i]]) || i === r.cur);',
     '  if(r.filter === "uns") return all.filter(i => isUns(r, r.ids[i]) || i === r.cur);'),
    ('(i => !!(r.uns && r.uns[r.ids[i]]));', '(i => isUns(r, r.ids[i]));'),
    ('      if(r.filter === "uns"){ const f = r.ids.findIndex(id => r.uns && r.uns[id]); if(f >= 0) r.cur = f; }',
     '      if(r.filter === "uns"){ const f = r.ids.findIndex(id => isUns(r, id)); if(f >= 0) r.cur = f; }'),
    ('(r.uns && r.uns[id] ? " uns" : "")', '(r.uns && r.uns[id] ? " uns" : pUns(r, id) ? " puns" : "")'),
    ("""  const on = !!(r.uns && r.uns[id]);
  if(r.finished) return on ? '<span class="unsb on" title="Emin olmadığını işaretlemiştin">?</span>' : '';
  return '<button type="button" class="unsb' + (on ? ' on' : '') + '" data-act="unsure" aria-pressed="' + on + '" title="Bu sorudan emin değilim">?</button>';""",
     """  const on = !!(r.uns && r.uns[id]), half = !on && pUns(r, id);
  if(r.finished) return on ? '<span class="unsb on" title="Emin olmadığını işaretlemiştin">?</span>' : half ? '<span class="unsb half" title="Bir şıktan emin olmadığını işaretlemiştin">?</span>' : '';
  return '<button type="button" class="unsb' + (on ? ' on' : half ? ' half' : '') + '" data-act="unsure" aria-pressed="' + on + '" title="' + (half ? 'Bir şıktan emin değilsin; dokunursan bütün soru işaretlenir' : 'Bu sorudan emin değilim') + '">?</button>';"""),
    ("""(r.uns && r.uns[o.id] ? ' <span class="wtag u">emin değildin</span>' : '')""",
     """(r.uns && r.uns[o.id] ? ' <span class="wtag u">emin değildin</span>' : pUns(r, o.id) ? ' <span class="wtag u">bir şıktan emin değildin</span>' : '')"""),
    ('.opt.ounsure{border-color:#f5b301}',
     '.opt.ounsure{border-color:#f5b301}\n/* 2.2: kısmen emin değilim (şıkta ?) */\n.row.puns .no{box-shadow:inset 0 0 0 2px #f5b301;border-radius:4px}\n.unsb.half{border-color:#f5b301;color:#7a5800;background:linear-gradient(90deg,#f5b30166 50%,var(--surface) 50%)}'),
]


# 2.5 (14 Ara, Buğra): 6+ öncülde numara "undefined" çıkıyordu; ✕ ile elenen şık işaretlenemez (işaretliyken elenirse işaret kalkar)
PATCHES += [
    ("['I','II','III','IV','V'][i]", "['I','II','III','IV','V','VI','VII','VIII','IX','X'][i]"),
    ('    case "choose": choose(+el.dataset.i); break;',
     '    case "choose": { const r3 = S.run, i3 = +el.dataset.i; if(r3 && r3.om && r3.om[r3.ids[r3.cur]] && r3.om[r3.ids[r3.cur]][i3] === "x") break; choose(i3); break; }'),
    ("if(o2[i2] === m2) delete o2[i2]; else o2[i2] = m2; save(); render(); break; }",
     "if(o2[i2] === m2) delete o2[i2]; else o2[i2] = m2; if(m2 === \"x\" && o2[i2] === \"x\" && r2.ans && r2.ans[id2] === i2 && !revealed(r2, id2)) { delete r2.ans[id2]; } save(); render(); break; }"),
]


# 2.3 (14 Ara, Buğra onayladı): ? ve ✕ şıkkın içinde sağ kenarda; A−/A+ yazı boyutu (cihazda ml.fz, tekrar ekranıyla ortak)
PATCHES += [
    ("""      + '<button type="button" class="otool x' + (om === "x" ? " on" : "") + '" data-act="otool" data-i="' + i + '" data-m="x" aria-label="' + L[i] + ' şıkkını ele">✕</button>';
    return '<li class="optrow">""",
     """      + '<button type="button" class="otool x' + (om === "x" ? " on" : "") + '" data-act="otool" data-i="' + i + '" data-m="x" aria-label="' + L[i] + ' şıkkını ele">✕</button>';
    return '<li class="optrow' + (tl ? ' hast' : '') + '">"""),
    ("""' şıkkı: </span>' + t + '</span></button>' + tl + '</li>';""",
     """' şıkkı: </span>' + t + '</span></button>' + (tl ? '<span class="otools">' + tl + '</span>' : '') + '</li>';"""),
    ("""'<button class="btn ghost ml-pz" type="button" data-act="pause" title="Ara ver" aria-label="Ara ver">Ara ver</button>')""",
     """'<button class="btn ghost ml-pz" type="button" data-act="pause" title="Ara ver" aria-label="Ara ver">Ara ver</button>') + '<span class="fzb"><button class="btn ghost" type="button" data-act="fz" data-d="-1" aria-label="Yazıyı küçült">A−</button><button class="btn ghost" type="button" data-act="fz" data-d="1" aria-label="Yazıyı büyüt">A+</button></span>'"""),
    ('    case "pause": {',
     '    case "fz": { fzSet(fzGet() + (+el.dataset.d)); break; }\n    case "pause": {'),
    ("function save(){ try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} try{ window.ML && ML.save(S); }catch(e){} }",
     "function save(){ try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} try{ window.ML && ML.save(S); }catch(e){} }\nfunction fzGet(){ try{ return Math.max(-3, Math.min(5, +(localStorage.getItem('ml.fz') || 0))); }catch(e){ return 0; } }\nfunction fzSet(v){ v = Math.max(-3, Math.min(5, v)); try{ localStorage.setItem('ml.fz', String(v)); }catch(e){} document.documentElement.style.setProperty('--fzk', String(1 + v * 0.07)); }\nfzSet(fzGet());"),
    ('.opt.ounsure{border-color:#f5b301}',
     '.opt.ounsure{border-color:#f5b301}\n.optrow.hast{display:block;position:relative}.optrow.hast .opt{padding-right:96px}\n.otools{position:absolute;right:8px;top:50%;transform:translateY(-50%);display:flex;gap:6px}\n.otools .otool{width:38px;height:38px;font-size:15px}\n.booklet{zoom:var(--fzk,1)}\n.fzb{display:inline-flex;gap:2px;margin-left:4px}.fzb .btn{padding:4px 9px;font-size:13px}'),
]


# 2.5.8 (22 Ara): "ΔH < 0 ve ΔS > 0" etiket sanılıp listelerde siliniyordu
PATCHES += [
    ("const plain = s => String(s).replace(/<[^>]+>/g, \"\");",
     "const plain = s => String(s).replace(/<\\/?[a-z!][^>]*>/gi, \"\");"),
    # telefonda üst satır taşıyordu: Bitir ekranın dışında kalıyordu (A−/A+ eklenince, 2.3)
    ("html.ml .top .tools .btn{padding:6px 11px;font-size:13px}\n",
     "html.ml .top .tools .btn{padding:6px 11px;font-size:13px;white-space:nowrap}\n"
     "@media (max-width:600px){html.ml .top .tools{gap:4px}html.ml .top .tools>.chip:first-child{display:none}html.ml .top .tools .btn{padding:6px 8px}html.ml .top .tools .fzb{margin-left:0}html.ml .top .tools .fzb .btn{padding:4px 7px}}@media (max-width:400px){html.ml .top .tools>.chip:has(.timer){font-size:0}html.ml .top .tools .timer{font-size:12.5px}}\n"),
]


# 2.6 (22 Ara, Buğra: "işlem sorularında açıklamayı okumayı denemek yoruyor"): hesap adımları alt alta (.cz, medlock.coz üretir),
# şıkka özel tuzak (.ct data-o) yalnız o yanlış şık işaretlendiyse görünür. app.css ve app.js'te aynısı var (tekrar ekranı).
COZ_CSS = """
/* 2.6: hesap sorusunda adım adım çözüm */
.cz{display:grid;grid-template-columns:fit-content(34%) minmax(0,1fr);margin:8px 0 10px;padding:2px 14px;background:var(--surface);border:1px solid var(--line);border-radius:10px}
.cr{display:contents}
.cr>i,.cr>b{padding:9px 0;border-top:1px solid var(--line);font-style:normal}
.cr:first-child>i,.cr:first-child>b{border-top:0}
.cr>i{padding-right:16px;color:var(--muted);font-size:.86em;line-height:1.35;display:flex;align-items:center}
.cr>b{font-weight:500;line-height:1.6}
.cr.son>b{font-weight:700;color:var(--ok)}
.cz br,.cn br,.ct br,.ck br,.kr u{display:none}
.cn,.ct,.ck{display:block}
.ct{margin-bottom:8px;padding-left:10px;border-left:3px solid var(--bad)}
.ck{margin-top:8px;font-size:.84em;color:var(--muted)}
.kr{display:inline-grid;vertical-align:middle;text-align:center;line-height:1.3;margin:2px .2em}
.kr>span:first-child{border-bottom:1.5px solid currentColor;padding:0 .35em .1em}
.kr>span:last-child{padding:.1em .35em 0}
/* 2.6.1: çıkmış bilgisi soluk; "Çıkmışın aslı" satırı aynı bilgiyi taşıyan düğme varken gizli */
.fb p small{color:var(--muted)}
.fb:has(.ml-cx) .cxas{display:none}"""
PATCHES += [
    ("\n.fb p{margin:0}", "\n.fb p{margin:0}" + COZ_CSS),
    ("const plain = s => String(s).replace(/<\\/?[a-z!][^>]*>/gi, \"\");",
     "const plain = s => String(s).replace(/<\\/?[a-z!][^>]*>/gi, \"\");\n"
     "// 2.6: açıklamadaki şıkka özel tuzaklardan (.ct) yalnız işaretlenen yanlış şıkkınki kalır; boş bırakıldıysa ilki, doğruysa hiçbiri\n"
     "function exE(e, o, ok){ let n = 0; return String(e || \"\").replace(/<span class=\"ct\" data-o=\"(\\d)\">[\\s\\S]*?<\\/span>/g, (m, i) => ok ? \"\" : o == null || o < 0 ? (n++ ? \"\" : m) : +i === +o ? m : \"\"); }"),
    ("""'</h4><p>' + q.e + '</p>""", """'</h4><p>' + exE(q.e, a, st === "ok") + '</p>"""),
]


# 2.7 (23 Ara, Buğra: "yanlışları yeniden çözünce ilk sonucum yok oldu"): biten/yarım deneme yeni denemeyle silinmez, S.old'da durur
PATCHES += [
    ("function blank(){", """// 2.7: eski denemeler (S.old, en çok 6): yeni deneme ya da "yanlışları yeniden çöz" öncekini silmez, listeye koyar
const RE_LBL = /^Yanlış ve boş tekrarı/;
function archRun(r){
  if(!r || !answered(r)) return;
  S.old = (S.old || []).filter(x => x.mlid !== r.mlid);
  r.onlyWrong = false; r.filter = ""; r.confirm = false; r.paused = false; if(r.finished) r.srsd = 1;
  S.old.push(r); S.old.sort((a, b) => a.mlid - b.mlid);
  while(S.old.length > 6){ const i = S.old.findIndex(x => x.re); S.old.splice(i < 0 ? 0 : i, 1); }
}
function openRun(id){
  const x = (S.old || []).find(o => String(o.mlid) === String(id)); if(!x) return;
  const cur = S.run; S.old = S.old.filter(o => o !== x); archRun(cur);
  S.run = x; S.view = x.finished ? "result" : "quiz"; sheetOpen = false; save(); render(true);
}
const runScore = r => { const s = stats(r); return s.ok + "/" + s.total + " · " + pct(s.ok, s.total); };
function oldHTML(){
  const A = (S.old || []).slice().reverse(); if(!A.length) return "";
  return '<div class="panel oldp"><h2>Diğer denemelerin</h2><ul class="wl old">' + A.map(r => {
    const u = nUns(r);
    return '<li><button type="button" data-act="old" data-r="' + r.mlid + '"><span class="t"><span class="meta">' + new Date(r.mlid).toLocaleString("tr-TR", { day:"numeric", month:"long", hour:"2-digit", minute:"2-digit" }) + ' · ' + MODE_NAME[r.mode] + '</span><p>' + esc(r.label) + '</p>' + (u ? '<span class="meta"><span class="wtag u" style="margin-left:0">' + u + ' soruda emin değildin</span></span>' : '') + '</span><span class="ans">' + (r.finished ? '<b>' + runScore(r) + '</b>' : answered(r) + '/' + r.ids.length + ' çözüldü') + '</span></button></li>';
  }).join("") + '</ul></div>';
}
function blank(){"""),
    ("    if(!(s.set === \"all\" || s.set === \"custom\"", """    s.old = (Array.isArray(s.old) ? s.old : []).filter(r => r && Array.isArray(r.ids) && r.ans).map(r => { r.ids = r.ids.filter(id => byId[id]); return r; }).filter(r => r.ids.length);
    if(s.run && RE_LBL.test(s.run.label || "")) s.run.re = 1;
    if(!(s.set === "all" || s.set === "custom\""""),
    ("function startRun(ids, label, mode, minutes){\n", "function startRun(ids, label, mode, minutes, re){\n  archRun(S.run);\n"),
    ("limit: mode === \"timed\" ? minutes * 60 : 0, onlyWrong:false", "limit: mode === \"timed\" ? minutes * 60 : 0, re: re ? 1 : 0, onlyWrong:false"),
    ("+ \" soru\", m, 0); }", "+ \" soru\", m, 0, 1); }"),
    ("    case \"home\": S.view = \"start\"", "    case \"old\": openRun(el.dataset.r); break;\n    case \"home\": S.view = \"start\""),
    ("Yeni deneme başlatırsan bu ilerleme silinir.", "Yeni deneme başlatırsan bu deneme silinmez, aşağıdaki listede durur."),
    ("    + resume\n", "    + resume + oldHTML()\n"),
    ("  return '<section class=\"result\">'\n", """  const ilk = r.re ? (S.old || []).filter(x => !x.re && x.finished && x.mlid < r.mlid).pop() : null;
  return '<section class="result">'
    + (ilk ? '<div class="actions"><button class="btn" type="button" data-act="old" data-r="' + ilk.mlid + '">← İlk sonucuna dön (' + runScore(ilk) + ')</button></div>' : '')
"""),
    ("data-act=\"home\">Yeni deneme</button></div>'\n", "data-act=\"home\">Yeni deneme</button></div>'\n    + oldHTML()\n"),
    ("\n.wl .meta{", "\n.wl.old button{grid-template-columns:minmax(0,1fr) auto}.wl.old .t p{white-space:normal}.cover .oldp{margin-top:16px}\n.wl .meta{"),
]


def apply_patches(s, strict=True):
    for a, b in PATCHES:
        if b in s:
            continue
        # sonucu sonraki yamalarla değişmiş ekleme yaması yeniden uygulanmasın (2.5.5: motorda üst üste kopyalar birikmişti)
        if not strict and a in b:
            ek = max(b.replace(a, "", 1).split("\n"), key=len)
            if len(ek) > 25 and ek in s:
                continue
        if s.count(a) != 1:
            if strict:
                sys.exit("yama uygulanamadı: " + a[:70])
            continue
        s = s.replace(a, b)
    return s


def build(test_html):
    s = open(test_html, encoding="utf8").read()
    dec = json.JSONDecoder()
    a = s.index("const CFG = ")
    _, ce = dec.raw_decode(s, a + len("const CFG = "))
    d = s.index("const DATA = ", ce)
    _, de = dec.raw_decode(s, d + len("const DATA = "))
    pre, post = s[:a], s[de:]
    pre = re.sub(r"<html(?![^>]*\blang=)", '<html lang="tr"', pre, count=1)  # Türkçe büyük harf (i → İ)
    pre = re.sub(r"<title>.*?</title>", "<title>Test</title>", pre, count=1, flags=re.S)
    pre = rep(pre, "<body>", "<body>\n<script>window.ML=(function(){try{return parent.MLBridge(window)}catch(e){return null}})();</script>\n"
              + BRIDGE_CSS, ) if pre.count("<body>") == 1 else sys.exit("body?")
    post = rep(post, "<div class=\"src\">Kaynak: ' + esc(q.s) + '</div></div>'",
               "<div class=\"src\">Kaynak: ' + esc(q.s) + '</div>' + (window.ML ? ML.btn(q.id) : '') + '</div>'")
    post = rep(post, "+ '<div class=\"panel\"><h2>Yanlış ve boş sorular</h2>' + wl + '</div>'",
               "+ (window.ML ? ML.panel(wrong.map(o => o.id)) : '')\n    + '<div class=\"panel\"><h2>Yanlış ve boş sorular</h2>' + wl + '</div>'")
    post = rep(post, "function save(){ try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} }",
               "function save(){ try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} try{ window.ML && ML.save(S); }catch(e){} }")
    post = rep(post, "S.run = { label, ids:list,", "S.run = { mlid: Date.now(), label, ids:list,")
    out = apply_patches(pre + "/*ML_DATA*/" + post)
    assert "</script>" in post
    open(os.path.join(REPO, "engine.html"), "w", encoding="utf8").write(out)
    print("engine.html", len(out))


if __name__ == "__main__":
    if sys.argv[1:] == ["--apply"]:
        p = os.path.join(REPO, "engine.html")
        # önce yamala: yama tutmazsa dosya boşalmasın. Mevcut motorda eski yamaların sonucu sonraki yamalarla
        # değişmiş olabilir; tutmayanlar atlanır ve listelenir (yeni yamanın tutması gerekir).
        s = apply_patches(open(p, encoding="utf8").read(), strict=False)
        miss = [a[:60] for a, b in PATCHES if b not in s]
        if miss: print("atlanan yama (öncekiyle değişmiş olabilir):", *miss, sep="\n  ")
        open(p, "w", encoding="utf8").write(s)
        print("engine.html yamalandı")
    else:
        build(sys.argv[1])

