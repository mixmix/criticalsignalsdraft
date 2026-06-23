# Critical Signals

Static site for **Critical Signals** — a creative-resilience programme in Pōneke Wellington, Aotearoa New Zealand (August–October 2026).

## Stack

Plain static HTML / CSS / JS. A tiny Node build assembles the shared nav and footer from partials — no framework, no runtime dependencies.

## Structure

- `src/` — page templates: unique content plus `<!--#include nav-->` / `<!--#include footer-->` markers
- `partials/` — shared `nav.html` and `footer.html` (single source of truth)
- `css/` — `style.css` (all styles) and `main.js` (image randomiser, parallax, sign-up handling)
- `font/` — D-DIN web font
- `assets/` — photos (`img/`), people portraits, logos, dividers, wordmark, spore
- `build.js` — assembles `src/` + `partials/` into the root `*.html` files (what ships)
- root `*.html` — **generated**; do not edit by hand

## Build

```
node build.js
```

Regenerates the root `.html` files. Always edit `src/` and `partials/`, never the generated root files.

## Adding a page

1. Add a file to `src/` (copy an existing inner page as a starting point).
2. Add one `<li><a href="newpage.html">…</a></li>` to `partials/nav.html`.
3. Run `node build.js`. The active-nav highlight is wired automatically.

## Notes

- Each photo spot picks a random image (no repeats per page) on every visit; static defaults remain in the HTML for no-JS visitors.
- The big spore and the dates/address parallax on scroll, and respect `prefers-reduced-motion`.

## Deploy

The built output is plain static HTML, so any static host works. Currently hosted on **Codeberg Pages**.
