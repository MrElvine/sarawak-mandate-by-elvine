#!/usr/bin/env node
/**
 * Phase 4 decree checks: catalogue, signature, inline division, expiry,
 * opposition motions, and a legacy sps_v20 policy save.
 */
const { chromium } = require("playwright");
const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const PORT = Number(process.env.DECREE_PORT || 43152);

function startServer() {
  const mime = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".json": "application/json" };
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
  return new Promise((resolve) => server.listen(PORT, "127.0.0.1", () => resolve({
    url: `http://127.0.0.1:${PORT}/index.html`,
    close: () => server.close(),
  })));
}

function assert(cond, msg) { if (!cond) throw new Error(msg); }

async function clickFront(page, selector) {
  await page.waitForTimeout(250);
  await page.locator(selector).first().click({ force: true, timeout: 15000 });
  await page.waitForTimeout(250);
}

async function clearHolds(page) {
  for (let n = 0; n < 30; n++) {
    const state = await page.evaluate(() => {
      const modal = document.getElementById("modal");
      const open = modal && !modal.hidden;
      const buttons = open ? [...modal.querySelectorAll("button")].map((b, i) => ({ i, text: (b.innerText || "").trim(), cls: b.className, id: b.id })) : [];
      return { open, buttons, pend: S.game && S.game.pend };
    });
    if (!state.open && !state.pend) return;
    if (!state.open) { await page.waitForTimeout(120); continue; }
    const choice = state.buttons.find((b) => /\bchb\b/.test(b.cls))
      || state.buttons.find((b) => b.id === "ok" || /^(ok|close|tutup)$/i.test(b.text))
      || state.buttons[0];
    if (!choice) { await page.evaluate(() => closeM()); continue; }
    await page.locator("#modal button").nth(choice.i).click({ force: true });
    await page.waitForTimeout(150);
  }
  throw new Error("holds did not clear");
}

async function startParty(page, pid) {
  await page.evaluate(() => { try { localStorage.removeItem("sps_v20"); } catch (e) {} });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => typeof EV !== "undefined");
  await clickFront(page, '[data-front="start"]');
  await clickFront(page, `[data-pid="${pid}"]`);
  await clickFront(page, '[data-level="e"]');
  await page.waitForFunction(() => typeof S !== "undefined" && S.game && !document.body.classList.contains("pre"));
  await clearHolds(page);
}

(async () => {
  const host = await startServer();
  const browser = await chromium.launch({ headless: true });
  const errors = [];
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.on("pageerror", (e) => errors.push(String(e)));
  try {
    await page.goto(host.url, { waitUntil: "domcontentloaded" });
    await startParty(page, "gps");
    await page.locator('[data-dv="policies"]').click({ force: true });
    await page.waitForTimeout(300);
    const desk = await page.evaluate(() => ({
      open: (S.game.decrees || []).filter((d) => !d.legacy && d.status === "open").length,
      lab: document.body.innerText.includes("Policy Lab") || document.body.innerText.includes("Makmal Polisi"),
      cards: document.querySelectorAll(".deccard").length,
      title: document.querySelector(".deccard h3") && document.querySelector(".deccard h3").textContent,
    }));
    assert(desk.open >= 3 && desk.open <= 8, "open decrees " + desk.open);
    assert(desk.cards >= 3, "decree cards");
    assert(!desk.lab, "Policy Lab still visible");
    assert(desk.title && desk.title.trim().length > 2, "decree title");

    await page.locator(".deccard [data-dec=open]").first().click({ force: true });
    await page.waitForTimeout(200);
    const sheet = await page.locator(".decree-sheet").innerText();
    assert(/Issued week|Dikeluarkan minggu/.test(sheet), "issue week");
    assert(/weeks left|minggu lagi/.test(sheet), "countdown");
    assert(!/undefined/.test(sheet), "undefined on decree sheet");
    assert(/★/.test(sheet), "capital missing");
    await page.locator("#modal #mc2").click({ force: true });
    await page.waitForTimeout(200);
    const englishTitle = await page.locator(".deccard h3").first().innerText();
    await page.locator("#lg").click({ force: true });
    await page.waitForTimeout(250);
    const malayTitle = await page.locator(".deccard h3").first().innerText();
    assert(malayTitle && malayTitle !== englishTitle, "decree title stayed English in Malay");
    await page.locator("#lg").click({ force: true });
    await page.waitForTimeout(250);
    await page.locator(".deccard [data-dec=open]").first().click({ force: true });
    await page.waitForTimeout(200);
    const before = await page.evaluate(() => signatureSVG("Abang Johari Tun Openg", false));
    const again = await page.evaluate(() => signatureSVG("Abang Johari Tun Openg", false));
    const other = await page.evaluate(() => signatureSVG("Chong Chieng Jen", false));
    assert(before === again, "signature not deterministic");
    assert(before !== other, "leaders share a signature");
    await page.locator(".sigpad").click({ force: true });
    await page.waitForTimeout(1100);
    const signed = await page.evaluate(() => (S.game.decrees || []).filter((d) => d.status === "signed").length);
    assert(signed === 1, "signature did not sign");

    await page.locator('[data-dec="vote"]').click({ force: true });
    await page.waitForSelector("#decreeHemi");
    await page.locator('[data-dec="skip"]').click({ force: true });
    await page.waitForTimeout(200);
    const voted = await page.evaluate(() => {
      const d = (S.game.decrees || []).find((x) => x.votes);
      return d && { status: d.status, votes: d.votes, hemi: !!document.getElementById("decreeHemi") };
    });
    assert(voted && (voted.status === "passed" || voted.status === "failed"), "vote result");
    assert(voted.hemi, "inline hemicycle missing");
    await page.locator('[data-dec="next"]').click({ force: true });
    await page.waitForTimeout(200);
    const summary = await page.locator("#modal").innerText();
    assert(/Division summary|Ringkasan pembahagian/.test(summary), "summary");
    await page.locator("#modal #ok").click({ force: true });

    const kept = await page.evaluate(() => {
      const d = S.game.decrees.find((x) => !x.legacy && x.status === "open");
      d.expiresWeek = S.game.wk;
      return d.id;
    });
    await page.evaluate(() => { endWeek(); });
    await clearHolds(page);
    const expired = await page.evaluate((id) => {
      const d = S.game.decrees.find((x) => x.id === id);
      return { status: d && d.status, journal: (S.game.decJournal || []).some((x) => /expired|tamat/i.test(x.en + x.ms)) };
    }, kept);
    assert(expired.status === "expired", "decree did not expire");
    assert(expired.journal, "expiry missing from journal");

    await startParty(page, "dap");
    await page.locator('[data-dv="policies"]').click({ force: true });
    await page.waitForTimeout(250);
    const opp = await page.evaluate(() => ({
      text: document.getElementById("main").innerText,
      motion: (S.game.decrees || []).some((d) => d.kind === "motion" && d.status === "open"),
    }));
    assert(opp.motion, "opposition motion missing");
    assert(/Private motion|Usul persendirian|shadow decree|dekri bayangan/i.test(opp.text), "opposition desk");
    await page.locator(".deccard [data-dec=open]").first().click({ force: true });
    await page.locator('[data-dec="shadow"]').click({ force: true });
    const pressure = await page.evaluate(() => (S.game.decrees.find((d) => d.shadow) || {}).pressure || 0);
    assert(pressure >= 18, "shadow pressure");

    const legacy = await page.evaluate(() => {
      const raw = JSON.parse(localStorage.getItem("sps_v20"));
      raw.S.policies = [{ id: "oldlaw", title: "Rural clinic boats", cat: "hlt", desc: "A carried clinic programme.", status: "2", fx: { a: 0.4 }, cost: 10, up: 2, wk: 6, age: 2, pop: 60 }];
      raw.S.game.decrees = [];
      localStorage.setItem("sps_v20", JSON.stringify(raw));
      return true;
    });
    assert(legacy, "legacy seed");
    await page.reload({ waitUntil: "domcontentloaded" });
    await clickFront(page, '[data-front="continue"]');
    await page.waitForFunction(() => typeof S !== "undefined" && S.game && !document.body.classList.contains("pre"));
    await clearHolds(page);
    const migrated = await page.evaluate(() => ({
      policies: S.policies.some((p) => p.id === "oldlaw" && String(p.status) === "2"),
      record: (S.game.decrees || []).some((d) => d.legacyId === "oldlaw" && d.legacy),
      upkeep: polUpkeep(),
      key: KEY,
    }));
    assert(migrated.policies, "legacy policy dropped");
    assert(migrated.record, "legacy decree record missing");
    assert(migrated.upkeep >= 2, "upkeep lost");
    assert(migrated.key === "sps_v20", "save key");

    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('[data-dv="policies"]').click({ force: true });
    await page.waitForTimeout(200);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2);
    assert(!overflow, "390px overflow");
    assert(errors.length === 0, "page errors: " + errors.join(" | "));
    console.log("DECREES OK");
  } finally {
    await browser.close();
    host.close();
  }
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
