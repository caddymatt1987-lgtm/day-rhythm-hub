# Day Rhythm Hub (v4.6.0)

Modular static GitHub Pages build for **Day Rhythm Hub** — zero build step required, with all `localStorage` keys and migrations preserved verbatim.

Live URL: `https://caddymatt1987-lgtm.github.io/day-rhythm-hub/?v=4.6.0`

## Folder Structure

- `index.html` — Lean HTML shell, markup, and `?v=4.6.0` cache-busted asset tags.
- `css/` — Cascade-ordered stylesheets:
  - `themes.css` — `:root` & Morning/Midday/Evening theme tokens.
  - `base.css` — Core layout, backgrounds, and Parent Hub wheel.
  - `views-core.css` — To-Do, Budget, Brass Gauges, Procurement, Hobbies, and Scripture.
  - `views-extended.css` — Sports Reports, Global Shell, Jump Menu, and Garage Codec CRT.
  - `overrides.css` — Pill Tracker, Compact Budget, Budget Analyzer, and v4.6.0 polish.
- `js/core/` — `config.js` (`APP_VERSION`), `state.js` (storage & migrations), `router.js`.
- `js/features/` — Focused feature modules (`todo.js`, `budget.js`, `wishlist-ref.js`, `sports.js`, `daily.js`, `scripture.js`, `shell-analyzer.js`, `minigame.js`, `garage-codec.js`, `hobbies.js`, `pills.js`, `backup.js`, `sports-live.js`).
- `js/app.js` — v4.6.0 unified Side Quest sync, Ready-to-Roll badges, per-project spend rollup, `cache: 'no-store'` auto-update checker, and 1-tap reload.
- `assets/` — Extracted static images (`backgrounds/`, `images/`, `portraits/`, `sprites/`).

## Deploying to GitHub Pages

1. Replace the root contents of `caddymatt1987-lgtm/day-rhythm-hub` with this folder's contents (you can remove the old standalone monolith HTML file once verified).
2. On future updates, bump `APP_VERSION` in `js/core/config.js`, `<meta name="app-version">` in `index.html`, and the `?v=` query strings on `<link>` and `<script>` tags so Firefox Mobile grabs fresh files immediately.
