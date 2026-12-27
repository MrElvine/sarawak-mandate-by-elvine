#!/usr/bin/env node
/**
 * Headless campaign simulations for Phase 1 balance and stability checks.
 * Plays terms by calling game functions directly and choosing the first legal response.
 */
const { chromium } = require("playwright");
const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const PORT = Number(process.env.SIM_PORT || 43143);

function startServer() {
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent((req.url || "/").split("?")[0]);
    const file = path.join(ROOT, url === "/" ? "index.html" : url);
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(404); res.end("missing"); return; }
      const mime = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".png": "image/png" };
      res.writeHead(200, { "content-type": mime[path.extname(file)] || "application/octet-stream" });
      res.end(data);
    });
  });
  return new Promise((resolve) => server.listen(PORT, "127.0.0.1", () => resolve(server)));
}

(async () => {
  const server = await startServer();
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.addInitScript(`(() => { let s = 77 >>> 0; Math.random = function () { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();`);
  await page.goto(`http://127.0.0.1:${PORT}/index.html`, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => typeof startCampaign === "function");

  const report = await page.evaluate(() => {
    function resolveOpen() {
      let guard = 0;
      while (guard++ < 30) {
        if (S.game.pend) {
          const ev = evById(S.game.pend);
          if (!ev) { S.game.pend = null; break; }
          const idx = ev.c.findIndex((c) => !c.need || S.cabinet.some((m) => m.port === c.need));
          choose(idx < 0 ? 0 : idx);
          closeM();
          continue;
        }
        if (S.game.by && (S.game.wk || 0) >= S.game.by.wk) { byAct("poll"); continue; }
        if (typeof calWeek === "function" && S.game._simCal !== S.game.wk) {
          // sittings are opened by endWeek; close leftover modals
        }
        closeM();
        closeNight();
        break;
      }
    }

    function play(pid, diff) {
      pendingParty = pid;
      pendingCustom = null;
      startCampaign(diff);
      resolveOpen();
      const seen = [];
      const money = [];
      const approval = [];
      for (let w = 0; w < 51; w++) {
        resolveOpen();
        if (S.game.pend) choose(0);
        closeM();
        S.game.campT = S.game.term;
        S.game.debT = S.game.term;
        S.game.flew = { 48: 1, 49: 1 };
        S.game.bell = 1;
        if (S.game.by && (S.game.wk || 0) >= S.game.by.wk) byAct("poll");
        const before = S.game.wk;
        endWeek();
        closeM();
        closeNight();
        resolveOpen();
        if (S.game.pend) seen.push(S.game.pend);
        money.push(S.lv.money);
        approval.push(S.lv.approval);
        if (S.game.wk === before && w > 2) break;
        if (S.game.wk >= 52 || S.game.res) break;
      }
      if (!S.game.res) {
        S.game.pend = null;
        S.game.wk = 51;
        endWeek();
        closeNight();
        closeM();
      }
      const ids = seen;
      const repeats = ids.filter((id, i) => ids.indexOf(id) !== i);
      const meters = [S.lv.approval, S.lv.unrest, S.lv.economy, S.lv.autonomy, S.lv.money, S.lv.debt];
      return {
        pid, diff,
        weeks: S.game.wk,
        events: ids.length,
        unique: new Set(ids).size,
        repeats: repeats.length,
        moneyMin: Math.min(...money),
        moneyMax: Math.max(...money),
        approvalMin: Math.min(...approval),
        approvalMax: Math.max(...approval),
        finite: meters.every(Number.isFinite),
        res: S.game.res,
        playerSeats: cnt()[pid] || 0,
        seats: S.seats.length,
      };
    }

    const rows = [];
    for (const pid of ["gps", "dap", "pbds", "pkr"]) {
      for (const diff of ["e", "n", "h"]) rows.push(play(pid, diff));
    }
    return rows;
  });

  console.log(JSON.stringify({ errors, report }, null, 2));
  await browser.close();
  server.close();
  if (errors.length) process.exit(1);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
