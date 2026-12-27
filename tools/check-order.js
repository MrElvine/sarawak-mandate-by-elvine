#!/usr/bin/env node
/**
 * Confirm the modular game still loads as classic scripts, in manifest order,
 * and that each duplicated function's later definition still comes last.
 */
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "js/manifest.json"), "utf8"));
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);

function fail(msg) {
  console.error(msg);
  process.exit(1);
}

if (html.includes("type=\"module\"") || html.includes("<script>") ) fail("index.html must load classic external scripts only");
if (scripts.join("|") !== manifest.join("|")) fail("index.html script order does not match js/manifest.json");

let joined = "";
for (const rel of manifest) {
  const file = path.join(ROOT, rel);
  if (!fs.existsSync(file)) fail("missing " + rel);
  const src = fs.readFileSync(file, "utf8");
  if (!src.startsWith('"use strict";')) fail(rel + " must start with use strict");
  if (/^\s*(import|export)\s/m.test(src)) fail(rel + " must stay a classic script");
  const checked = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
  if (checked.status !== 0) fail(rel + " failed syntax check\n" + checked.stderr);
  joined += src.replace(/^"use strict";\n/, "") + "\n";
}

const names = ["settingsModal", "askWhip", "openSitting", "answerPress", "calWeek", "seatFight"];
for (const name of names) {
  const re = new RegExp("function " + name + "\\(", "g");
  const hits = [...joined.matchAll(re)];
  if (hits.length !== 2) fail(name + " should still be declared twice, found " + hits.length);
  if (hits[1].index <= hits[0].index) fail(name + " later definition is not last");
}

const refs = [...joined.matchAll(/assets\/images\/[A-Za-z0-9._-]+/g)].map((m) => m[0]);
for (const rel of new Set(refs)) {
  if (!fs.existsSync(path.join(ROOT, rel))) fail("missing asset " + rel);
}
for (const rel of ["css/game.css", "css/phase3.css", "css/phase4.css", "assets/hall.jpg", "assets/bg-fallback.svg"]) {
  if (!fs.existsSync(path.join(ROOT, rel))) fail("missing " + rel);
}

console.log("ORDER OK", manifest.length + " scripts", refs.length + " image refs");
