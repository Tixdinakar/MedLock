// Geri tuşu denetimi (check_site.sh çalıştırır). Telefonun geri tuşu = page.goBack(), sol üstteki ok = .bar [data-back]
const { chromium } = require("playwright");
const BASE = process.argv[2], PASS = process.env.MEDLOCK_PASS;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const fails = [], log = [];
const ok = (c, m) => { if (!c) fails.push(m); };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  const pg = await ctx.newPage();
  pg.on("pageerror", e => fails.push("JS: " + e.message));
  const H = () => decodeURIComponent(pg.url().split("#")[1] || "/");
  const tap = async sel => { await pg.click(sel); await sleep(450); };
  const sysBack = async () => { await pg.goBack({ waitUntil: "commit" }).catch(() => {}); await sleep(450); };
  const step = async (n, fn) => { try { await fn(); } catch (e) { fails.push(n + ": " + e.message.split("\n")[0]); } };
  await pg.goto(BASE); await pg.waitForSelector("#pw"); await pg.fill("#pw", PASS); await pg.click("#lb");
  await pg.waitForSelector("#pn", { timeout: 30000 }); await pg.fill("#pn", "Geri"); await pg.click("#pf button"); await pg.waitForSelector(".hero");
  const depth = () => pg.evaluate(() => window.__ml.nav());

  await step("yolla yukarı, sonra ok", async () => {
    await tap('.tabs a[href="#/lib"]'); await tap('a.kurul[href="#/lib/k2"]'); await tap('a.course[href="#/lib/k2/biyokimya"]');
    await tap('.tcard a[href^="#/d/"]'); await pg.waitForSelector(".pg img");
    const d0 = await depth();
    await tap('.bar .crumb a[href="#/lib/k2"]');
    ok(H() === "/lib/k2" && (await depth()) === d0 - 2, "yol: Kurul II'ye geçmişte geri dönülmedi (" + H() + ", derinlik " + (await depth()) + ")");
    await tap(".bar [data-back]");
    ok(H() === "/lib", "ok: Kurul II'den sonra " + H() + " (beklenen /lib)");
    await sysBack();
    ok(H() === "/", "telefon geri: Kütüphane'den sonra " + H() + " (beklenen ana sayfa)");
    log.push("1 tamam");
  });

  await step("sekmeler geçmişi şişirmez", async () => {
    await tap('.tabs a[href="#/tekrar"]'); await tap("#morebtn"); await tap('.more a[href="#/ilerleme"]'); await tap('.tabs a[href="#/ara"]'); await tap('.tabs a[href="#/"]');
    ok((await depth()) === 1, "sekmeler: ana sayfaya dönünce derinlik " + (await depth()));
  });

  await step("Diğer menüsü", async () => {
    await tap("#morebtn");
    ok(await pg.$(".more-bg"), "Diğer menüsü açılmadı");
    await sysBack();
    ok(!(await pg.$(".more-bg")) && H() === "/", "telefon geri: Diğer menüsü kapanmadı ya da sayfa değişti (" + H() + ")");
    await tap("#morebtn"); await tap('.more a[href="#/saat"]');
    ok(H() === "/saat" && !(await pg.$(".more-bg")), "Diğer › Saat açılmadı (" + H() + ")");
    await sysBack();
    ok(H() === "/", "Saat'ten telefon geri: " + H());
  });

  await step("testte slayt paneli", async () => {
    await tap('.tabs a[href="#/lib"]'); await tap('a.kurul[href="#/lib/k2"]'); await tap('a.course[href="#/lib/k2/biyokimya"]');
    await tap('a.it[href="#/t/bk-redoks-den"]');
    const fr = await (await pg.waitForSelector(".tpane iframe")).contentFrame();
    await fr.waitForSelector("button.go"); await fr.check('input[name="mode"][value="study"]'); await fr.click("button.go"); await sleep(300);
    await fr.click('[data-act="choose"][data-i="0"]'); await sleep(200);
    await fr.click(".ml-go"); await sleep(900);
    ok(await pg.$("#spane:not([hidden])"), "panel açılmadı");
    await sysBack();
    ok(H() === "/t/bk-redoks-den" && !(await pg.$("#spane:not([hidden]) .pg")), "telefon geri: panel kapanmadı ya da testten çıktı (" + H() + ")");
    // X ile kapat, sonra telefon geri: ölü basış olmamalı
    await fr.click(".ml-go"); await sleep(900);
    await pg.click("#spane [data-sclose]"); await sleep(500);
    ok(H() === "/t/bk-redoks-den", "X sonrası adres " + H());
    await sysBack();
    ok(H() === "/lib/k2/biyokimya", "X sonrası telefon geri: " + H() + " (beklenen ders sayfası)");
    log.push("3 tamam");
  });

  await step("testte panel tam ekranı testten çıkarmaz (2.5.3)", async () => {
    await tap('a.it[href="#/t/bk-redoks-den"]');
    const fr = await (await pg.waitForSelector(".tpane iframe")).contentFrame();
    await sleep(600);
    if (await fr.$("button.go")) { await fr.check('input[name="mode"][value="study"]'); await fr.click("button.go"); await sleep(300); }
    if (!(await fr.$(".ml-go"))) { await fr.click('[data-act="choose"][data-i="0"]'); await sleep(200); }
    await fr.click(".ml-go"); await sleep(900);
    await tap("#spane [data-sfull]");
    ok(await pg.$("#spane.sfull"), "panel tam ekran olmadı");
    ok(H() === "/t/bk-redoks-den", "tam ekran düğmesi testten çıkardı: " + H());
    await sysBack();
    ok(H() === "/t/bk-redoks-den" && (await pg.$("#spane:not([hidden])")) && !(await pg.$("#spane.sfull")), "tam ekrandan telefon geri: " + H() + " (beklenen: test, panel açık, tam ekran kapalı)");
    await tap("#spane [data-sfull]"); await tap("#spane [data-sfull]");
    ok(H() === "/t/bk-redoks-den" && !(await pg.$("#spane.sfull")), "düğmeyle tam ekrandan çıkış: " + H());
    await sysBack();
    ok(H() === "/t/bk-redoks-den" && !(await pg.$("#spane:not([hidden]) .pg")), "panel geri tuşuyla kapanmadı: " + H());
    await sysBack();
    log.push("panel tam ekran tamam");
  });

  await step("geri gelince liste kaldığı yerde (2.5.3)", async () => {
    await tap('.tabs a[href="#/lib"]'); await tap('a.kurul[href="#/lib/k2"]'); await tap('a.course[href="#/lib/k2/biyokimya"]'); await sleep(400);
    const y0 = await pg.evaluate(() => { const el = Array.from(document.querySelectorAll('.tcard a[href^="#/d/"]')).pop(); el.scrollIntoView(); return document.querySelector("#main").scrollTop; });
    ok(y0 > 200, "ders sayfası kaydırılamadı (" + y0 + ")");
    await pg.evaluate(() => Array.from(document.querySelectorAll('.tcard a[href^="#/d/"]')).pop().click()); await sleep(900);
    ok(/^\/d\//.test(H()), "slayt açılmadı: " + H());
    await sysBack(); await sleep(600);
    const y1 = await pg.evaluate(() => document.querySelector("#main").scrollTop);
    ok(Math.abs(y1 - y0) < 40, "geri dönünce kaydırma " + y1 + " (beklenen ≈" + y0 + ")");
    log.push("kaydırma " + y0 + " → " + y1);
  });

  await step("alt pencere", async () => {
    await tap('a.it[href="#/t/bk-redoks-den"]'); await pg.waitForSelector("#tinfo");
    await tap("#tinfo"); ok(await pg.$(".sheet"), "bilgi penceresi açılmadı");
    await sysBack();
    ok(!(await pg.$(".sheet")) && H() === "/t/bk-redoks-den", "telefon geri: pencere kapanmadı ya da testten çıktı (" + H() + ")");
    await tap("#tinfo"); await tap(".sheet .dist a");
    await pg.waitForSelector(".pg img");
    ok(/^\/d\//.test(H()), "pencereden slayta gitmedi: " + H());
    await sysBack();
    ok(H() === "/t/bk-redoks-den", "slayttan telefon geri: " + H() + " (beklenen test, ara kayıt olmamalı)");
    await sysBack();
    ok(H() === "/lib/k2/biyokimya" || H() === "/lib/k1/biyokimya", "testten telefon geri: " + H());
    log.push("4 tamam");
  });

  await step("hata bildir kaydet", async () => {
    await pg.goto(BASE + "#/t/bk-redoks-mini");
    const fr = await (await pg.waitForSelector(".tpane iframe")).contentFrame();
    await fr.waitForSelector(".count, button.go");
    if (await fr.$("button.go")) { await fr.check('input[name="mode"][value="study"]'); await fr.click("button.go"); await sleep(300); }
    await fr.click('[data-act="choose"][data-i="0"]').catch(() => {}); await sleep(200);
    await fr.click(".ml-rep"); await pg.waitForSelector("#rsend"); await pg.click("#rsend"); await sleep(500);
    const before = H();
    await sysBack();
    ok(H() !== before, "kaydettikten sonra telefon geri ölü basış (" + H() + ")");
  });

  await step("arama", async () => {
    await pg.goto(BASE + "#/"); await sleep(300);
    await tap('.tabs a[href="#/ara"]');
    await pg.fill("#sq", "enzim"); await sleep(900);
    await tap(".dhit a.h, a.hit");
    await sysBack();
    ok(/^\/ara\?q=enzim/.test(H()), "aramadan slayta, telefon geri: " + H());

  });

  await step("doğrudan açılan derin sayfa", async () => {
    const p2 = await ctx.newPage();
    await p2.goto(BASE + "#/lib/k2/biyokimya"); await p2.waitForSelector(".it");
    const L = await p2.evaluate(() => history.length);
    await p2.click(".bar [data-back]"); await sleep(500);
    ok(p2.url().endsWith("#/lib/k2"), "derin sayfada ok: " + p2.url());
    ok((await p2.evaluate(() => history.length)) === L, "derin sayfada ok geçmişe kayıt ekledi");
    await p2.close();
  });

  await step("slayt sayfa değişimi + ok", async () => {
    await pg.goto(BASE + "#/lib/k2/biyokimya"); await pg.waitForSelector(".it");
    await tap('.tcard a[href^="#/d/"]'); await pg.waitForSelector(".pg img");
    await pg.$eval("#doc", d => { d.scrollTop = d.scrollHeight / 2; }); await sleep(800);
    await tap(".bar [data-back]");
    ok(H() === "/lib/k2/biyokimya", "slayttan ok: " + H());
    await tap('.tcard a[href^="#/d/"]');
    log.push("geri dönülen sayfa: " + H());
  });

  await step("tam ekran: uygulamadan çıkıp dönünce ve çıkış düğmesiyle sayfa yerinde kalır", async () => {
    await pg.goto(BASE + "#/lib/k2/biyokimya"); await pg.waitForSelector(".it");
    await tap('.tcard a[href^="#/d/"]'); await pg.waitForSelector(".pg img"); await sleep(500);
    const id = H().split("/")[2];
    await tap("#fsb"); await sleep(400);
    await pg.$eval("#doc", d => { d.scrollTop = d.querySelector('[data-p="3"]').offsetTop; }); await sleep(900);
    ok(H() === "/d/" + id + "/3", "tam ekranda sayfa 3 olmalı: " + H());
    await pg.evaluate(() => { const set = v => { Object.defineProperty(document, "hidden", { configurable: true, get: () => v }); Object.defineProperty(document, "visibilityState", { configurable: true, get: () => v ? "hidden" : "visible" }); document.dispatchEvent(new Event("visibilitychange")); };
      set(true); if (document.fullscreenElement) document.exitFullscreen(); setTimeout(() => set(false), 700); });
    await sleep(1600);
    ok(H() === "/d/" + id + "/3", "uygulamaya dönünce sayfa: " + H());
    ok(await pg.$eval("#shell", e => e.classList.contains("fs")), "uygulamaya dönünce tam ekran görünümü kalmalı");
    await tap(".fsx"); await sleep(1200);
    ok(H() === "/d/" + id + "/3", "tam ekrandan çıkınca sayfa: " + H());
    ok(!(await pg.$eval("#shell", e => e.classList.contains("fs"))), "çıkış düğmesi tam ekranı kapatmalı");
  });

  await step("listeden açınca kaldığı slayttan devam eder", async () => {
    const D = "#/d/enzimlere-giris", top = p => pg.$eval("#doc", (d, p) => { d.scrollTop = d.querySelector('[data-p="' + p + '"]').offsetTop; }, p);
    const open = async h => { if (H() !== "/lib/k2/biyokimya") await pg.goto(BASE + "#/lib/k2/biyokimya"); await pg.waitForSelector(".tcard"); await sleep(300); if (h) await pg.goto(BASE + h); else await tap('.tcard a.tc-h[href="' + D + '"]'); await pg.waitForSelector(".pg img"); await sleep(900); };
    await open(); await top(27); await sleep(150);                                   // 400 ms dolmadan çık
    await open(); ok(H() === "/d/enzimlere-giris/27", "kaldığı yer 27 olmalı: " + H());
    ok(/Kaldığın yerden/.test(await pg.$eval("#toast", e => e.textContent)), "kaldığın yerden bildirimi yok");
    await open(D + "/60?h=60"); await open(); ok(H() === "/d/enzimlere-giris/27", "sorudan 60'a bakınca kaldığı yer değişti: " + H());
    await sysBack(); ok(H() === "/lib/k2/biyokimya", "devam edilen slayttan telefon geri: " + H());
    await open(); await pg.$eval("#doc", d => { d.scrollTop = d.scrollHeight; }); await sleep(900);
    await open(); ok(H() === "/d/enzimlere-giris/1", "sona gelince baştan başlamalı: " + H());
    log.push("kaldığı yer tamam");
  });

  await step("ekran daralıp genişleyince (yanda Gemini) slayt yerinde kalır", async () => {
    const at = () => pg.evaluate(() => { const d = document.querySelector("#doc"), t = d.getBoundingClientRect().top, f = Array.from(d.querySelectorAll(".pg")).find(x => x.getBoundingClientRect().bottom > t + 2), r = f.getBoundingClientRect(); return +f.dataset.p + (t - r.top) / r.height; });
    const cdp = await ctx.newCDPSession(pg), win = await cdp.send("Browser.getWindowForTarget");
    await pg.evaluate(() => { Element.prototype.requestFullscreen = () => Promise.resolve(); if (document.fullscreenElement) return document.exitFullscreen(); }); await sleep(400);
    await cdp.send("Browser.setWindowBounds", { windowId: win.windowId, bounds: { windowState: "normal" } });
    await pg.setViewportSize({ width: 1280, height: 800 });
    await pg.goto(BASE + "#/d/enzimlere-giris/60"); await pg.waitForSelector(".pg img"); await sleep(900);
    await pg.$eval("#doc", d => { d.scrollTop += 200; }); await sleep(600);
    const a = await at();
    await pg.setViewportSize({ width: 700, height: 800 }); await sleep(700); const c = await at();
    await pg.setViewportSize({ width: 1280, height: 800 }); await sleep(700); const e = await at();
    await pg.evaluate(() => { Element.prototype.requestFullscreen = () => Promise.resolve(); });   // tarayıcı penceresi gerçekten tam ekranken boyut değiştirilemiyor
    await tap("#fsb"); await sleep(1000); const f1 = await at();
    await pg.setViewportSize({ width: 1280, height: 710 }); await sleep(700); const f2 = await at();
    await pg.setViewportSize({ width: 1280, height: 800 }); await sleep(700); const f3 = await at();
    ok(Math.abs(f1 - f2) < 0.05 && Math.abs(f1 - f3) < 0.05, "tam ekranda alt çubuk çıkınca slayt kaydı " + [f1, f2, f3].map(x => x.toFixed(2)).join(" → "));
    ok(Math.abs(a - c) < 0.05 && Math.abs(a - e) < 0.05, "yan pencere: slayt kaydı " + [a, c, e].map(x => x.toFixed(2)).join(" → "));
  });

  await step("Ara ver Saat'i de duraklatır", async () => {
    const clk = () => pg.evaluate(() => JSON.parse(localStorage.getItem("ml.clk") || "{}"));
    // Test yarım kaldıysa soruda ya da "devam et" kapağında açılır
    const inQuiz = async f => {
      await f.waitForSelector('[data-act="pause"], [data-act="resume"], button.go');
      if (await f.$('[data-act="pause"]')) return;
      if (await f.$('[data-act="resume"]')) await f.click('[data-act="resume"]');
      else { await f.check('input[name="mode"][value="study"]'); await f.click("button.go"); }
      await f.waitForSelector('[data-act="pause"]');
    };
    await pg.goto(BASE + "#/saat"); await tap('[data-ca="start"]');
    ok((await clk()).run, "Saat başlamadı");
    await pg.goto(BASE + "#/t/bk-redoks-den");
    const fr = await (await pg.waitForSelector(".tpane iframe")).contentFrame();
    await inQuiz(fr);
    await sleep(1500);
    await fr.click('[data-act="pause"]'); await sleep(200);
    const a = await clk(); await sleep(2500); const a2 = await clk();
    ok(!a.run && a.tp && a.phase === "work" && a2.acc === a.acc, "Ara ver Saat'i durdurmadı " + JSON.stringify(a2));
    await fr.click('[data-act="unpause"]'); await sleep(200);
    const c = await clk();
    ok(c.run && !c.tp && c.phase === "work" && Math.abs(c.acc - a.acc) < 0.01, "Devam et Saat'i sürdürmedi " + JSON.stringify(c));
    // Elle duraklatılmış Saat'e dokunulmaz
    await pg.goto(BASE + "#/saat"); await tap('[data-ca="pause"]');
    await pg.goto(BASE + "#/t/bk-redoks-den");
    const f2 = await (await pg.waitForSelector(".tpane iframe")).contentFrame();
    await inQuiz(f2);
    await f2.click('[data-act="pause"]'); await sleep(200); await f2.click('[data-act="unpause"]'); await sleep(200);
    ok(!(await clk()).run, "elle duraklatılan Saat kendiliğinden başladı");
    await pg.goto(BASE + "#/saat"); await tap('[data-ca="stop"]');
    log.push("Ara ver + Saat tamam");
  });

  await step("çıkmışın aslı soruda açılır, gri şerit ilk dokunuşta tazelenir", async () => {
    await pg.goto("about:blank");                                  // önceki adımın sahte tam ekranı kalmasın
    await pg.goto(BASE + "#/t/bk-k2-cikmis");
    const fr = await (await pg.waitForSelector(".tpane iframe")).contentFrame();
    await fr.waitForSelector("button.go"); await fr.check('input[name="mode"][value="study"]'); await fr.click("button.go"); await sleep(400);
    await fr.click('[data-act="choose"][data-i="0"]'); await sleep(200); await fr.click(".ml-cx"); await sleep(1500);
    const k = await pg.evaluate(() => { const c = document.querySelector("#spane .qcrop canvas"); return c && { w: c.getBoundingClientRect().width, h: c.getBoundingClientRect().height, pg: document.querySelectorAll("#spane .pg").length }; });
    ok(k && k.w > 200 && k.h > 60 && !k.pg, "çıkmışın aslı kesilmiş açılmadı " + JSON.stringify(k));
    await tap("#spane [data-qall]"); await sleep(1500);
    const q = await pg.evaluate(() => { const d = document.querySelector("#spane .doc"), m = d.querySelector(".qmark"); if (!m) return null; const a = d.getBoundingClientRect(), r = m.getBoundingClientRect(); return { y: r.top - a.top, h: a.height, z: +d.style.getPropertyValue("--z") }; });
    ok(q && q.y > 0 && q.y < q.h * 0.5 && q.z > 1, "çıkmışın aslı sorunun üstünde açılmadı " + JSON.stringify(q));
    await tap("#spane [data-sclose]"); await sleep(300);
    await fr.click("[data-mln]"); await sleep(1800);
    const nt = await pg.evaluate(() => { const t = document.querySelector("#spane .shead .t"), h = document.querySelector("#spane .pg.hl"); return t && h && { t: t.textContent, p: h.dataset.p }; });
    ok(nt && /not/i.test(nt.t), "Notta oku açılmadı " + JSON.stringify(nt)); log.push("notta oku: " + JSON.stringify(nt));
    await tap("#spane [data-sclose]");
    await tap("#fsb"); await sleep(1000);
    const r = await pg.evaluate(async () => {
      if (!document.fullscreenElement) return "tam ekran yok";
      const h = innerHeight, n = { x: 0, r: 0, k: 32 }, E = document.exitFullscreen.bind(document), R = Element.prototype.requestFullscreen;
      document.exitFullscreen = () => { n.x++; return E(); }; Element.prototype.requestFullscreen = function (o) { n.r++; n.k = 0; return R.call(this, o); };
      Object.defineProperty(window, "innerHeight", { configurable: true, get: () => h - n.k }); window.dispatchEvent(new Event("resize"));
      window.__n = n; await new Promise(s => setTimeout(s, 700)); return "";
    });
    ok(!r, String(r));
    // Dokunmadan yalnız kaydırma (gerçek dokunma olayları)
    const cd = await ctx.newCDPSession(pg), pt = y => [{ x: 200, y }];
    const y0 = await fr.evaluate(() => document.scrollingElement.scrollTop);
    await cd.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: pt(400) });
    for (let y = 420; y <= 600; y += 20) { await cd.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: pt(y) }); await sleep(16); }
    const y1 = await fr.evaluate(() => document.scrollingElement.scrollTop);
    await cd.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await sleep(1500);
    ok(Math.abs(y1 - y0) > 60, "gri şerit: ilk kaydırma sayfayı kaydırmadı " + y0 + " → " + y1);
    const e = await pg.evaluate(() => ({ n: window.__n, fs: !!document.fullscreenElement, sh: document.querySelector("#shell").classList.contains("fs") }));
    ok(e.n.x === 1 && e.n.r === 1 && e.fs && e.sh, "gri şerit: tam ekran tazelenmedi " + JSON.stringify(e));
    log.push("çıkmışın aslı + gri şerit tamam");
  });

  await b.close();
  console.log(JSON.stringify({ ok: !fails.length, fails, log }, null, 1));
  if (fails.length) process.exitCode = 1;
})();
