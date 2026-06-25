#!/usr/bin/env node
/*
 * Critical Signals — static build.
 *
 * Pages are authored in src/*.html with two include markers:
 *     <!--#include nav-->      shared menu bar  (partials/nav.html)
 *     <!--#include footer-->   shared footer    (partials/footer.html)
 *
 * Running `node build.js` assembles each src page into a plain static .html file
 * in the project root (what actually ships). Edit src/ and partials/ — never the
 * generated root .html files directly.
 *
 * Adding a page later: drop a new file in src/ (it is picked up automatically),
 * and add one <li><a href="newpage.html">…</a></li> to partials/nav.html. The
 * active-link highlight is derived automatically (see markActive), so there is
 * nothing else to wire up.
 */
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const SRC = path.join(ROOT, "src");
const PARTIALS = path.join(ROOT, "partials");

const nav = fs.readFileSync(path.join(PARTIALS, "nav.html"), "utf8");
const footer = fs.readFileSync(path.join(PARTIALS, "footer.html"), "utf8");

// Add class="is-active" to the nav link whose href matches the page being built.
// The home spore link carries its own class, so index.html simply has no active
// link (its first plain-link href won't be "index.html").
function markActive(file) {
  return nav.replace('<a href="' + file + '">', '<a class="is-active" href="' + file + '">');
}

// Applies the visitor's saved theme before first paint (no flash of the wrong theme).
const THEME_INIT =
  '<script>try{if(localStorage.getItem("theme")==="dark")' +
  'document.documentElement.setAttribute("data-theme","dark")}catch(e){}</script>\n';

const pages = fs.readdirSync(SRC).filter((f) => f.endsWith(".html"));
for (const file of pages) {
  const html = fs
    .readFileSync(path.join(SRC, file), "utf8")
    .replace("<!--#include nav-->", markActive(file))
    .replace("<!--#include footer-->", footer)
    .replace("</head>", THEME_INIT + "</head>");
  fs.writeFileSync(path.join(ROOT, file), html);
  console.log("built", file);
}
