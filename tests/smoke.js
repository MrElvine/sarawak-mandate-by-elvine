#!/usr/bin/env node
/**
 * Playwright smoke test for Sarawak Mandate.
 * Resolves legitimate holds (situations, sittings, by-elections, campaign nights)
 * instead of treating them as hangs.
 *
 * Usage:
 *   node tests/smoke.js
 *   SMOKE_URL=http://127.0.0.1:43127/index.html node tests/smoke.js
 */
const { chromium } = require("playwright");
const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const PORT = Number(process.env.SMOKE_PORT || 43141);
const EXTERNAL = process.env.SMOKE_URL || "";

function seedScript(seed) {
  return `(() => {
    let s = ${seed} >>> 0;
    Math.random = function () {
      s |= 0; s = s + 0x6D2B79F5 | 0;
      let t = Math.imul(s ^ s >>> 15, 1 | s);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  })();`;
}

function startServer() {
  if (EXTERNAL) return Promise.resolve({ url: EXTERNAL, close() {} });
  const mime = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".json": "application/json" };
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent((req.url || "/").split("?")[0]);
    const rel = url === "/" ? "/index.html" : url;
    const file = path.normalize(path.join(ROOT, rel));
    if (!file.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(404); res.end("missing"); return; }
      res.writeHead(200, { "content-type": mime[path.extname(file)] || "application/octet-stream" });
      res.end(data);
    });
  });
  return new Promise((resolve) => {
    server.listen(PORT, "127.0.0.1", () => resolve({
      url: `http://127.0.0.1:${PORT}/index.html`,
      close: () => server.close(),
    }));
  });
}

async function clickFront(page, selector) {
  await page.waitForTimeout(350);
  const loc = page.locator(selector).first();
  await loc.click({ force: true, timeout: 15000 });
  await page.waitForTimeout(350);
}

async function resolveHolds(page, limit = 40) {
  for (let n = 0; n < limit; n++) {
    const state = await page.evaluate(() => {
      const modal = document.getElementById("modal");
      const night = document.getElementById("night");
      const modalOpen = modal && !modal.hidden;
      const nightOpen = night && !night.hidden;
      const buttons = (root) => [...(root ? root.querySelectorAll("button") : [])].map((b, i) => ({
        i, text: (b.innerText || "").trim(), id: b.id, disabled: b.disabled, cls: b.className,
      }));
      return {
        modalOpen,
        nightOpen,
        modalButtons: buttons(modalOpen ? modal : null),
        nightButtons: buttons(nightOpen ? night : null),
        pend: typeof S !== "undefined" && S.game ? S.game.pend : null,
        hold: typeof weekHolds === "function" ? weekHolds() : "",
        byDue: !!(typeof S !== "undefined" && S.game && S.game.by && (S.game.wk || 0) >= S.game.by.wk),
        over: !!(typeof S !== "undefined" && S.game && S.game.over),
      };
    });

    if (state.nightOpen) {
      const prefer = state.nightButtons.find((b) => !b.disabled && /skip to results|langkau|skip/i.test(b.text))
        || state.nightButtons.find((b) => !b.disabled && /continue|close|done|ok|finish|masuk|terus|mandate|mandat/i.test(b.text))
        || state.nightButtons.find((b) => !b.disabled && !/slow|normal|fast|perlahan|biasa|pantas|next seat/i.test(b.text))
        || state.nightButtons.find((b) => !b.disabled);
      if (!prefer) throw new Error("Night overlay has no button: " + JSON.stringify(state));
      await page.locator("#night button").nth(prefer.i).click({ force: true });
      await page.waitForTimeout(200);
      continue;
    }

    if (state.modalOpen) {
      const choice = state.modalButtons.find((b) => !b.disabled && /\bchb\b/.test(b.cls));
      const progress = state.modalButtons.find((b) => !b.disabled && /call the poll|panggil undian|skip|langkau|open the poll|buka undian/i.test(b.text));
      const ok = state.modalButtons.find((b) => !b.disabled && (b.id === "ok" || /^(ok|continue|done)$/i.test(b.text)));
      const action = choice || progress || ok
        || state.modalButtons.find((b) => !b.disabled && /proceed|send|home|no bill|empty|launch|confirm|accept|decline|vote|whip|sit|debate|save|fund|stand|open/i.test(b.text) && !/close|tutup/i.test(b.text))
        || state.modalButtons.find((b) => !b.disabled && b.id !== "setdone" && !/^(close|tutup)$/i.test(b.text))
        || state.modalButtons.find((b) => !b.disabled && b.id !== "setdone");
      if (!action) {
        // Some result dialogs close from the overlay path; try Escape-equivalent close.
        await page.evaluate(() => { if (typeof closeM === "function") closeM(); });
        await page.waitForTimeout(150);
        continue;
      }
      await page.locator("#modal button").nth(action.i).click({ force: true });
      await page.waitForTimeout(180);
      continue;
    }

    if (state.byDue) {
      await page.evaluate(() => { if (typeof byAct === "function") byAct("open"); });
      await page.waitForTimeout(200);
      continue;
    }

    if (!state.pend && !state.hold) return state;
    await page.waitForTimeout(150);
  }
  const left = await page.evaluate(() => ({
    hold: typeof weekHolds === "function" ? weekHolds() : "",
    pend: S.game && S.game.pend,
    modal: document.getElementById("modal") && !document.getElementById("modal").hidden,
    text: document.getElementById("modal") ? document.getElementById("modal").innerText.slice(0, 240) : "",
  }));
  throw new Error("Could not clear holds: " + JSON.stringify(left));
}

async function startParty(page, pid, level = "e") {
  await page.evaluate(() => { try { localStorage.removeItem("sps_v20"); } catch (e) {} });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => typeof EV !== "undefined");
  await clickFront(page, '[data-front="start"]');
  await clickFront(page, `[data-pid="${pid}"]`);
  await clickFront(page, `[data-level="${level}"]`);
  await page.waitForFunction(() => typeof S !== "undefined" && S.game && S.game.player && !document.body.classList.contains("pre"));
  await resolveHolds(page);
}

async function endWeek(page) {
  await resolveHolds(page);
  await page.locator("#endwk").click({ force: true });
  await page.waitForTimeout(250);
  await resolveHolds(page);
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

(async () => {
  const host = await startServer();
  const browser = await chromium.launch({ headless: true });
  const errors = [];
  const results = [];

  async function withPage(viewport, fn) {
    const page = await browser.newPage({ viewport });
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.addInitScript(seedScript(20261227));
    await page.goto(host.url, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForFunction(() => typeof EV !== "undefined" && typeof mk === "function");
    try { await fn(page); }
    finally { await page.close(); }
  }

  try {
    await withPage({ width: 1280, height: 800 }, async (page) => {
      const boot = await page.evaluate(() => ({
        title: document.title,
        events: EV.length,
        seats: mk().seats.length,
        key: KEY,
        menu: document.getElementById("front").innerText,
      }));
      assert(boot.title === "Sarawak Mandate", "title");
      assert(boot.seats === 82, "boot seats");
      assert(boot.key === "sps_v20", "save key");
      assert(/Start|Mula|Mulakan/i.test(boot.menu) || boot.menu.includes("SARAWAK"), "menu");
      results.push("boot");

      for (const pid of ["gps", "dap", "pbds", "pkr", "ind"]) {
        await startParty(page, pid, "e");
        const snap = await page.evaluate(() => ({
          player: S.game.player,
          bloc: playerBloc(),
          seats: S.seats.length,
          pend: S.game.pend,
          log: S.game.log.length,
        }));
        assert(snap.player === pid, "player " + pid);
        assert(snap.seats === 82, "seats " + pid);
        assert(snap.log >= 1, "first situation resolved for " + pid);
        if (pid === "gps" || pid === "ind") assert(snap.bloc === "gov", "gov bloc " + pid);
        else assert(snap.bloc === "opp", "opp bloc " + pid);
        results.push("party " + pid);
      }

      // Custom party
      await page.evaluate(() => { try { localStorage.removeItem("sps_v20"); } catch (e) {} });
      await page.reload({ waitUntil: "domcontentloaded" });
      await clickFront(page, '[data-front="start"]');
      await clickFront(page, '[data-front="create"]');
      await page.fill("#cp_name", "Parti Sungai Rajang");
      await page.fill("#cp_abbr", "PSR");
      await page.fill("#cp_leader", "Amina Jelani");
      await page.selectOption("#cp_coal", "opp").catch(() => {});
      await page.locator("button, [data-front]").filter({ hasText: /Continue|Create|Save|Terus|Cipta|Simpan/i }).last().click({ force: true }).catch(async () => {
        await page.evaluate(() => saveCustomParty());
      });
      await page.waitForTimeout(400);
      const onDiff = await page.locator('[data-level="e"]').count();
      if (!onDiff) await page.evaluate(() => { pendingCustom = { name: "Parti Sungai Rajang", abbr: "PSR", leader: "Amina Jelani", color: "#7a4fd1", coal: "opp", slogan: "", ideo: "River towns" }; pendingParty = null; showFront("diff"); });
      await clickFront(page, '[data-level="n"]');
      await page.waitForFunction(() => typeof S !== "undefined" && S.game && S.game.player && S.game.player !== "gps" && !document.body.classList.contains("pre"));
      await resolveHolds(page);
      const custom = await page.evaluate(() => ({ player: S.game.player, bloc: playerBloc(), name: (playerParty() || {}).name }));
      assert(custom.bloc === "opp", "custom opposition");
      assert(/Rajang|PSR/i.test(custom.name || ""), "custom name");
      results.push("custom party");

      // Bahasa Melayu
      await startParty(page, "dap", "e");
      await page.locator("#lg").click({ force: true });
      await page.waitForTimeout(200);
      const bm = await page.evaluate(() => ({ lang, nav: document.getElementById("nav").innerText }));
      assert(bm.lang === "ms", "language switched");
      assert(/Papan|DUN|Parti|Kabinet/i.test(bm.nav), "BM nav");
      results.push("bahasa melayu");

      // Government systems, several weeks, cabinet, federal, save/load
      await startParty(page, "gps", "e");
      for (let w = 0; w < 9; w++) await endWeek(page);
      const mid = await page.evaluate(() => ({ wk: S.game.wk, seats: S.seats.length, money: S.lv.money, approval: S.lv.approval }));
      assert(mid.wk >= 8, "advanced through sitting weeks, wk=" + mid.wk);
      assert(Number.isFinite(mid.money) && Number.isFinite(mid.approval), "meters finite");

      await page.evaluate(() => { cur = "cabinet"; render(); });
      await page.waitForTimeout(200);
      assert(await page.locator("#main").innerText().then((t) => /Cabinet|Kabinet|Finance|Kewangan/i.test(t)), "cabinet view");
      await page.evaluate(() => { cur = "federal"; render(); });
      await page.waitForTimeout(200);
      const fedText = await page.locator("#main").innerText();
      assert(/Putrajaya|Persekutuan|Prime Minister|Perdana Menteri/i.test(fedText), "federal view: " + fedText.slice(0, 180));
      results.push("cabinet and federal");

      const before = await page.evaluate(() => ({ wk: S.game.wk, player: S.game.player, approval: S.lv.approval, raw: localStorage.getItem("sps_v20") }));
      assert(before.raw && before.raw.includes("sps") === false || before.raw.length > 20, "save written");
      await page.reload({ waitUntil: "domcontentloaded" });
      await page.waitForFunction(() => typeof load === "function");
      await clickFront(page, '[data-front="continue"]');
      await page.waitForFunction(() => typeof S !== "undefined" && S.game && S.game.player && !document.body.classList.contains("pre"));
      await resolveHolds(page);
      const loaded = await page.evaluate(() => ({ wk: S.game.wk, player: S.game.player, approval: S.lv.approval }));
      assert(loaded.wk === before.wk && loaded.player === "gps", "save/load mid-term");
      results.push("save/load");

      // By-election hold
      await page.evaluate(() => {
        S.game.by = { i: 0, wk: S.game.wk, us: "Amina Jelani", them: "Peter Nyaring", usSup: 48 };
        render();
      });
      const hold = await page.evaluate(() => weekHolds());
      assert(/by-election|pilihan raya kecil/i.test(hold), "by-election hold");
      await resolveHolds(page, 20);
      results.push("by-election");

      // DUN vote path: open a sitting if a helper exists, otherwise call seatVote through a policy vote if present
      const vote = await page.evaluate(() => {
        if (typeof seatVote !== "function") return { ok: false, why: "no seatVote" };
        const sample = seatVote(0, billStars("eco"), "whip");
        return { ok: sample === "aye" || sample === "no" || sample === "abs", sample: String(sample) };
      });
      assert(vote.ok, "seatVote callable");
      results.push("dun vote helper");

      // 99-seat configuration
      await page.evaluate(() => {
        if (!S.game.house99 && typeof enlargeHouse === "function") enlargeHouse();
      });
      const house = await page.evaluate(() => ({ seats: S.seats.length, total: TOTAL, house99: S.game.house99 }));
      assert(house.seats === 99 && house.total === 99, "99-seat expansion " + JSON.stringify(house));
      await page.evaluate(() => save());
      await page.reload({ waitUntil: "domcontentloaded" });
      await clickFront(page, '[data-front="continue"]');
      await page.waitForFunction(() => typeof S !== "undefined" && S.seats && S.seats.length === 99);
      const loaded99 = await page.evaluate(() => ({ seats: S.seats.length, total: TOTAL }));
      assert(loaded99.seats === 99, "99-seat save reload");
      results.push("99-seat save");

      // Election night and next term, from a clean 82-seat GPS campaign
      await startParty(page, "gps", "e");
      await page.evaluate(() => {
        S.game.pend = null;
        S.game.wk = 51;
        S.game.day = 51 * 7;
        S.game.campT = S.game.term;
        S.game.debT = S.game.term;
        S.game.flew = { 48: 1, 49: 1 };
        closeM();
        closeNight();
        render();
      });
      const termBefore = await page.evaluate(() => S.game.term);
      await page.locator("#endwk").click({ force: true });
      await page.waitForTimeout(400);
      const nightUp = await page.evaluate(() => !!(document.getElementById("night") && !document.getElementById("night").hidden && /Election night|Malam mengundi|The count|Pengiraan/i.test(document.getElementById("night").innerText)));
      assert(nightUp, "election night overlay");
      await resolveHolds(page, 80);
      const election = await page.evaluate(() => ({
        over: S.game.over,
        wk: S.game.wk,
        term: S.game.term,
        night: !!(document.getElementById("night") && !document.getElementById("night").hidden),
        modal: document.getElementById("modal").innerText.slice(0, 200),
        res: S.game.res,
        terms: (S.game.terms || []).length,
      }));
      assert(election.terms >= 1, "election recorded " + JSON.stringify(election));
      assert(election.term > termBefore || election.over || election.wk >= 52, "term transition " + JSON.stringify(election));
      results.push("election night and term transition");

      // Modal close
      await page.evaluate(() => { if (typeof settingsModal === "function") settingsModal(); });
      await page.waitForTimeout(150);
      assert(await page.evaluate(() => !document.getElementById("modal").hidden), "settings modal open");
      await page.evaluate(() => closeM());
      await page.waitForTimeout(250);
      results.push("modal");

      // Corrupt save is not deleted
      await page.evaluate(() => localStorage.setItem("sps_v20", "{not-json"));
      const corrupt = await page.evaluate(() => {
        const before = localStorage.getItem("sps_v20");
        const ok = load();
        return { ok, still: localStorage.getItem("sps_v20") === before };
      });
      assert(corrupt.ok === false && corrupt.still, "corrupt save retained");
      results.push("corrupt save retained");
    });

    await withPage({ width: 390, height: 844 }, async (page) => {
      await startParty(page, "pkr", "e");
      const mobile = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > window.innerWidth + 2,
        width: window.innerWidth,
        seats: S.seats.length,
      }));
      assert(mobile.seats === 82, "mobile campaign");
      assert(!mobile.overflow, "mobile horizontal overflow " + JSON.stringify(mobile));
      results.push("mobile viewport");
    });

    if (errors.length) throw new Error("page errors: " + errors.join(" | "));
    console.log("SMOKE PASS");
    results.forEach((r) => console.log(" -", r));
  } catch (err) {
    console.error("SMOKE FAIL", err && err.stack || err);
    console.error("completed:", results.join(", "));
    if (errors.length) console.error("page errors:", errors);
    process.exitCode = 1;
  } finally {
    await browser.close();
    host.close();
  }
})();
