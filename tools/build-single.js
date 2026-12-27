#!/usr/bin/env node
/**
 * Rebuild a single HTML file from the modular project.
 * CSS, scripts and images are inlined so the result opens from file://.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "dist", "sarawak-mandate.html");
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "js/manifest.json"), "utf8"));

function dataUri(rel) {
  const file = path.join(ROOT, rel);
  const buf = fs.readFileSync(file);
  const ext = path.extname(file).toLowerCase();
  const mime = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".webp": "image/webp" }[ext];
  if (!mime) throw new Error("unknown asset type " + rel);
  return "data:" + mime + ";base64," + buf.toString("base64");
}

let css = fs.readFileSync(path.join(ROOT, "css/game.css"), "utf8") + "\n" + fs.readFileSync(path.join(ROOT, "css/phase3.css"), "utf8") + "\n" + fs.readFileSync(path.join(ROOT, "css/phase4.css"), "utf8");
css = css.replace(/\.\.\/assets\/[A-Za-z0-9._-]+/g, (rel) => dataUri(rel.replace("../", "")));

let js = "";
for (const rel of manifest) {
  let src = fs.readFileSync(path.join(ROOT, rel), "utf8");
  if (js) src = src.replace(/^"use strict";\n/, "");
  js += src;
  if (!js.endsWith("\n")) js += "\n";
}
js = js.replace(/assets\/images\/[A-Za-z0-9._-]+/g, (rel) => dataUri(rel));

const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const body = html.slice(html.indexOf("<body"), html.indexOf("<script"));
const out = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sarawak Mandate</title>
<style>
${css}</style>
</head>
${body}<script>
${js}</script></body></html>
`;

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, out);
console.log("wrote", path.relative(ROOT, OUT), Buffer.byteLength(out), "bytes");
