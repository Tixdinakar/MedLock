// Tekrar özeti kalıbı (Inter, A4) ve sayfa yaması için HTML çizici. Playwright gerekir (NODE_PATH=$(npm root -g)); yazı tipi Inter sistemde kurulu olmalı.
//   node tools/ozet.js <gövde.html> <çıktı.pdf> "<altlık adı>"     medlock.py ozet bunu çağırır
//   node tools/ozet.js --parca <liste.json> <klasör>               liste: [{id, html, css, w}] -> <klasör>/<id>.png (şeffaf zemin; yama.py)
const { chromium } = require("playwright"), fs = require("fs");
const CSS = `
*{box-sizing:border-box}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font:400 14.09px/21.08px Inter;color:#161b22}
b{font-weight:700;color:#11161d}
.ust{font:700 11.9px/16px Inter;letter-spacing:.06em;color:#2f57c0;text-transform:none;margin:0 0 2px}
h1{font:700 27.5px/36px Inter;color:#10141b;margin:0;letter-spacing:0}
.alt{font-size:12.5px;line-height:18px;color:#63666b;margin:4px 0 11px}
.cz{height:1.8px;background:#3557a6;margin:0 0 10px}
h2{font:700 17.8px/24px Inter;color:#20284f;margin:20px 0 0;padding:0 0 5px;border-bottom:1px solid #dcdee3;display:flex;align-items:baseline;break-after:avoid;break-inside:avoid}
h2 i{font-style:normal;color:#2f57c0;margin-right:8px}
h2 span{margin-left:auto;font:400 10.9px/16px Inter;color:#85888d;padding-left:14px;white-space:nowrap}
ul{margin:7px 0 0;padding:0;list-style:none}
li{position:relative;padding-left:19.8px;margin:0 0 2.4px;break-inside:avoid}
li:before{content:"";position:absolute;left:4.2px;top:8.7px;width:4.9px;height:4.9px;border-radius:50%;background:#1b2028}
.r{font-size:11.65px;color:#4a4e55;white-space:nowrap}
p{margin:7px 0 0}
table{border-collapse:collapse;width:100%;margin:9px 0 0;font-size:12.65px;line-height:19.3px}
th,td{border:1px solid #dadce2;padding:5.6px 8px 5.4px;text-align:left;vertical-align:top}
th{background:#eaeffb;font-weight:600;color:#161b22}
tr{break-inside:avoid}table{break-inside:avoid}
.bx{border-left:4.4px solid;border-radius:5.8px;padding:9.6px 11px 8px 11.5px;margin:9.5px 0 0;break-inside:avoid}
.bx h6{margin:0 0 4.6px;font:700 11.25px/13.7px Inter;letter-spacing:.058em}
.bx ul{margin:2px 0 0}
.hv{background:#fdefef;border-color:#cf3a55}.hv h6{color:#a8213c}
.kr{background:#fff4e6;border-color:#e08a08}.kr h6{color:#a5690c}
.cx{background:#f4effe;border-color:#7750cd}.cx h6{color:#5a34a8}
.fr,.ky{background:#f1f7f0;border-color:#438a3e}.fr h6,.ky h6{color:#2c6a2c}
.yl{background:#fdf9e3;border-color:#c9a21a}.yl h6{color:#7a6210}
ol{margin:12px 0 10px;padding:0 0 0 33px}ol li{padding-left:2px;margin:0 0 1.8px}ol li:before{display:none}ol .r{font-size:11.65px;color:#4a4e55;white-space:normal}
sub,sup{font-size:.74em;line-height:0}
figure{margin:10px 0 0;break-inside:avoid;text-align:center}figure svg{width:100%;height:auto;display:block}
figcaption{font-size:11.2px;line-height:16px;color:#63666b;margin-top:4px}
svg text{font-family:Inter}
`;
const esc = s => String(s).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
(async () => {
  const [a, b, c] = process.argv.slice(2), br = await chromium.launch();
  try {
    if (a === "--parca") {
      const p = await br.newPage({ viewport: { width: 1900, height: 2700 } });
      fs.mkdirSync(c, { recursive: true });
      for (const x of JSON.parse(fs.readFileSync(b, "utf8"))) {
        await p.setContent(`<!doctype html><meta charset=utf-8><style>*{box-sizing:border-box}html,body{margin:0;background:transparent}${x.css}</style><div id=k style="width:${x.w}px">${x.html}</div>`);
        await p.evaluate(() => document.fonts.ready);
        await (await p.$("#k")).screenshot({ path: `${c}/${x.id}.png`, omitBackground: true });
      }
    } else {
      const p = await br.newPage();
      await p.setContent(`<!doctype html><html lang=tr><meta charset=utf-8><style>${CSS}</style><body>${fs.readFileSync(a, "utf8")}</body></html>`);
      await p.evaluate(() => document.fonts.ready);
      await p.pdf({ path: b, format: "A4", printBackground: true, displayHeaderFooter: true, headerTemplate: "<span></span>",
        margin: { top: "15.6mm", bottom: "15.5mm", left: "15mm", right: "14.9mm" },
        footerTemplate: `<div style="width:100%;padding:0 14.9mm 0 15mm;font:7.9px Inter;color:#1c1c1e;display:flex;justify-content:space-between"><span>${esc(c)}</span><span class="pageNumber"></span></div>` });
    }
  } finally { await br.close(); }
})().catch(e => { console.error(e.message); process.exit(1); });
