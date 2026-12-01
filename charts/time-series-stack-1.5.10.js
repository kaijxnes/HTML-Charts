/*!
 * time-series-stack v1.5.10 – HTML-container chart
 * https://viz.kaijxnes.com/
 * Reads a grid on the same page and draws the chart in the viewer's browser.
 * Makes no network requests except loading Chart.js (integrity-checked). No data leaves the page.
 */
(function () {
  /* ================= MOUNT ================= */
  // Builds this chart's layout inside every <div data-chart-embed="time-series-stack"> placeholder on the page.
  // Optional: data-title="..." on the placeholder replaces the heading.
  const CHART_ID = "time-series-stack";
  const TEMPLATE = "<div class=\"cc-wrap\" data-chart=\"time-series-stack\">\n  <style>\n    .cc-wrap {\n      --ink: #14161f; --muted: #6b7080; --line: #eceef3; --chip: #f6f7fa;\n      font-family: \"Inter\", \"Segoe UI\", system-ui, -apple-system, sans-serif;\n      background: #fff; color: var(--ink); box-sizing: border-box;\n      height: 100%; min-height: 560px; padding: 20px 22px 14px;\n      display: flex; flex-direction: column; gap: 14px; border-radius: 14px;\n    }\n    .cc-wrap * { box-sizing: border-box; }\n    .cc-wrap .cc-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap; }\n    .cc-wrap h2 { margin: 0; font-size: 17px; font-weight: 650; letter-spacing: -0.01em; }\n    .cc-wrap .cc-sub { font-size: 12px; color: var(--muted); margin-top: 3px; display: block; }\n    .cc-wrap .cc-controls { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; }\n    .cc-wrap .cc-ctl { display: flex; align-items: center; gap: 7px; font-size: 11px; color: var(--muted); text-transform: uppercase; letter-spacing: .04em; font-weight: 600; }\n    .cc-wrap .cc-seg { display: inline-flex; background: var(--chip); border: 1px solid var(--line); border-radius: 10px; padding: 3px; gap: 2px; }\n    .cc-wrap .cc-seg button {\n      all: unset; cursor: pointer; font-size: 12px; font-weight: 600; padding: 6px 12px; border-radius: 7px;\n      color: var(--muted); text-transform: none; letter-spacing: 0; transition: background .15s, color .15s, box-shadow .15s;\n    }\n    .cc-wrap .cc-seg button:hover { color: var(--ink); }\n    .cc-wrap .cc-seg button.on { background: #fff; color: var(--ink); box-shadow: 0 1px 3px rgba(20,22,31,.14); }\n    .cc-wrap .cc-cards { display: flex; gap: 10px; flex-wrap: wrap; }\n    .cc-wrap .cc-card { flex: 1 1 160px; background: var(--chip); border: 1px solid var(--line); border-radius: 12px; padding: 10px 14px 11px; }\n    .cc-wrap .cc-card.hero { background: #14161f; border-color: #14161f; }\n    .cc-wrap .cc-card.hero .lbl, .cc-wrap .cc-card.hero .sub { color: #b8bccb; }\n    .cc-wrap .cc-card.hero .val { color: #fff; }\n    .cc-wrap .cc-card .lbl { font-size: 12px; color: var(--muted); }\n    .cc-wrap .cc-card .val { font-size: 22px; font-weight: 700; letter-spacing: -0.02em; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n    .cc-wrap .cc-card .sub { font-size: 11px; color: var(--muted); margin-top: 1px; }\n    .cc-wrap .cc-legend { display: flex; gap: 14px; flex-wrap: wrap; font-size: 12px; color: var(--muted); align-items: center; }\n    .cc-wrap .cc-legend .sw { display: inline-block; width: 11px; height: 11px; border-radius: 3px; margin-right: 6px; vertical-align: -1px; }\n    .cc-wrap .cc-legend .ln { display: inline-block; width: 18px; border-top: 2.5px solid #14161f; margin-right: 6px; vertical-align: 3px; }\n    .cc-wrap .cc-body { display: flex; gap: 18px; flex: 1 1 auto; flex-wrap: wrap; min-height: 320px; }\n    .cc-wrap .cc-canvas { position: relative; flex: 3 1 480px; min-height: 320px; }\n    .cc-wrap .cc-rank { flex: 1 1 230px; max-width: 100%; display: flex; flex-direction: column; gap: 4px; }\n    .cc-wrap .cc-rank h3 { margin: 0 0 6px; font-size: 13px; font-weight: 650; }\n    .cc-wrap .cc-list { max-height: 380px; overflow-y: auto; padding-right: 4px; }\n    .cc-wrap .cc-item { padding: 8px 0; border-top: 1px solid var(--line); }\n    .cc-wrap .cc-item .top { display: flex; justify-content: space-between; gap: 8px; font-size: 12.5px; }\n    .cc-wrap .cc-item .name { display: flex; align-items: center; gap: 7px; font-weight: 600; min-width: 0; }\n    .cc-wrap .cc-item .name span:last-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n    .cc-wrap .cc-item .dot { width: 9px; height: 9px; border-radius: 50%; flex: none; }\n    .cc-wrap .cc-item .amt { font-weight: 700; white-space: nowrap; }\n    .cc-wrap .cc-item .bar { height: 6px; background: var(--chip); border-radius: 3px; margin: 6px 0 4px; overflow: hidden; }\n    .cc-wrap .cc-item .bar i { display: block; height: 100%; border-radius: 3px; }\n    .cc-wrap .cc-item .meta { display: flex; justify-content: space-between; font-size: 11px; color: var(--muted); }\n    .cc-wrap { position: relative; }\n    .cc-wrap .cc-filters { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; position: relative; }\n    .cc-wrap .cc-filters .ttl { font-size: 11px; color: var(--muted); text-transform: uppercase; letter-spacing: .04em; font-weight: 600; margin-right: 2px; }\n    .cc-wrap .cc-fbtn {\n      all: unset; cursor: pointer; font-size: 12px; padding: 6px 10px; border-radius: 8px; border: 1px solid var(--line);\n      background: #fff; color: var(--ink); display: inline-flex; gap: 6px; align-items: center; white-space: nowrap;\n    }\n    .cc-wrap .cc-fbtn b { font-weight: 600; }\n    .cc-wrap .cc-fbtn .chev { color: var(--muted); font-size: 10px; }\n    .cc-wrap .cc-fbtn.on { background: #14161f; border-color: #14161f; color: #fff; }\n    .cc-wrap .cc-fbtn.on .chev { color: #b8bccb; }\n    .cc-wrap .cc-clear { all: unset; cursor: pointer; font-size: 12px; color: #7C5CFF; font-weight: 600; padding: 6px 4px; }\n    .cc-wrap .cc-pop {\n      position: absolute; z-index: 20; top: 100%; margin-top: 6px; width: 290px; background: #fff; border: 1px solid var(--line);\n      border-radius: 12px; box-shadow: 0 12px 32px rgba(20,22,31,.16); padding: 8px; font-size: 12.5px;\n    }\n    .cc-wrap .cc-pop input[type=text] {\n      width: 100%; border: 1px solid var(--line); border-radius: 8px; padding: 7px 9px; font: inherit; margin-bottom: 6px; outline: none;\n    }\n    .cc-wrap .cc-pop .opts { max-height: 250px; overflow-y: auto; }\n    .cc-wrap .cc-pop label { display: flex; align-items: center; gap: 8px; padding: 6px 6px; border-radius: 7px; cursor: pointer; }\n    .cc-wrap .cc-pop label:hover { background: var(--chip); }\n    .cc-wrap .cc-pop label span.n { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n    .cc-wrap .cc-pop label span.a { color: var(--muted); font-size: 11.5px; }\n    .cc-wrap .cc-pop input[type=checkbox] { accent-color: #7C5CFF; margin: 0; }\n    .cc-wrap .cc-pop .foot { display: flex; justify-content: space-between; border-top: 1px solid var(--line); margin-top: 6px; padding-top: 6px; }\n    .cc-wrap .cc-pop .foot button { all: unset; cursor: pointer; font-size: 12px; font-weight: 600; color: #7C5CFF; padding: 4px 6px; }\n    .cc-wrap .cc-card .delta { font-weight: 600; }\n    .cc-wrap .cc-load {\n      position: absolute; inset: 0; z-index: 30; display: none; align-items: center; justify-content: center;\n      background: rgba(255,255,255,.94); border-radius: 14px;\n    }\n    .cc-wrap .cc-load.show { display: flex; }\n    .cc-wrap .cc-load .box { width: min(340px, 80%); text-align: center; }\n    .cc-wrap .cc-load .spin {\n      width: 34px; height: 34px; margin: 0 auto 14px; border-radius: 50%;\n      border: 3px solid #eceef3; border-top-color: #7C5CFF; animation: ccSpin .8s linear infinite;\n    }\n    .cc-wrap .cc-load .t { font-size: 14px; font-weight: 650; }\n    .cc-wrap .cc-load .bar { height: 6px; background: #eceef3; border-radius: 3px; margin: 12px 0 8px; overflow: hidden; position: relative; }\n    .cc-wrap .cc-load .bar i { position: absolute; left: 0; top: 0; bottom: 0; width: 0; background: #7C5CFF; border-radius: 3px; transition: width .25s; }\n    .cc-wrap .cc-load .bar.indet i { width: 30%; animation: ccSlide 1.1s ease-in-out infinite; }\n    .cc-wrap .cc-load .n { font-size: 12px; color: var(--muted); min-height: 16px; }\n    @keyframes ccSpin { to { transform: rotate(360deg); } }\n    @keyframes ccSlide { 0% { left: -30%; } 100% { left: 100%; } }\n    .cc-wrap .cc-msg { font-size: 12px; color: #c2410c; white-space: pre-wrap; }\n  \n    .cc-wrap .up { color: #0E9F6E; } .cc-wrap .down { color: #E5484D; } .cc-wrap .flat { color: var(--muted); }\n    .cc-wrap select.cc-sel { font: inherit; font-size: 12px; font-weight: 600; padding: 6px 8px; border: 1px solid var(--line); border-radius: 8px; background: #fff; color: var(--ink); text-transform: none; letter-spacing: 0; }\n\n    .cc-wrap .tt-rows { display: flex; flex-direction: column; gap: 12px; flex: 1 1 auto; }\n    .cc-wrap .tt-row { display: grid; grid-template-columns: minmax(200px, 250px) minmax(0, 1fr); gap: 14px; flex: 1 1 0; min-height: 170px; border: 1px solid var(--line); border-radius: 14px; padding: 12px; }\n    .cc-wrap .tt-card { border-left: 4px solid var(--c); padding: 2px 0 2px 12px; display: flex; flex-direction: column; gap: 3px; }\n    .cc-wrap .tt-card .lbl { font-size: 12px; color: var(--muted); font-weight: 600; }\n    .cc-wrap .tt-card .val { font-size: 26px; font-weight: 750; letter-spacing: -0.02em; }\n    .cc-wrap .tt-card .chg { font-size: 12.5px; font-weight: 650; }\n    .cc-wrap .tt-card .chg span { color: var(--muted); font-weight: 500; }\n    .cc-wrap .tt-card .rng { font-size: 11.5px; color: var(--muted); }\n    .cc-wrap .tt-card .stats { margin-top: auto; display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 11px; color: var(--muted); }\n    .cc-wrap .tt-card .stats b { display: block; color: var(--ink); font-size: 13px; }\n    .cc-wrap .tt-chart { position: relative; min-height: 170px; }\n    @media (max-width: 640px) { .cc-wrap .tt-row { grid-template-columns: 1fr; } .cc-wrap .tt-chart { height: 180px; } }\n  </style>\n\n  <div class=\"cc-head\">\n    <div>\n      <h2>Time Series Stack</h2>\n      <span class=\"cc-sub\">Looking for the grid\u2026</span>\n    </div>\n    <div class=\"cc-controls\">\n      <div class=\"cc-ctl\">Latest <div class=\"cc-seg\" data-ctl=\"range\"></div></div>\n      <div class=\"cc-ctl\">Chart <div class=\"cc-seg\" data-ctl=\"group\"></div></div>\n    </div>\n  </div>\n  <div class=\"tt-rows\"></div>\n  <div class=\"cc-msg\"></div>\n  <details class=\"cc-dbg\" style=\"font-size:11px;color:#6b7080\"><summary style=\"cursor:pointer\">Read details</summary>\n    <button type=\"button\" style=\"font-size:11px;margin:6px 0;padding:3px 8px;border:1px solid #eceef3;border-radius:6px;background:#fff;cursor:pointer\"\n      onclick=\"var p=this.parentNode.querySelector('pre');try{navigator.clipboard.writeText(p.textContent)}catch(e){};var r=document.createRange();r.selectNodeContents(p);var s=getSelection();s.removeAllRanges();s.addRange(r);\">Copy</button>\n    <pre style=\"white-space:pre-wrap;margin:0;font:11px/1.45 Consolas,monospace;max-height:220px;overflow:auto;background:#f6f7fa;padding:8px;border-radius:8px\"></pre></details>\n  <div class=\"cc-load\"><div class=\"box\"><div class=\"spin\"></div><div class=\"t\">Loading data\u2026</div>\n    <div class=\"bar indet\"><i></i></div><div class=\"n\">Looking for the grid</div></div></div>\n</div>";
  function mount() {
    document.querySelectorAll('[data-chart-embed="' + CHART_ID + '"]').forEach(ph => {
      if (ph.getAttribute("data-mounted")) return;
      ph.setAttribute("data-mounted", "1");
      ph.innerHTML = TEMPLATE;
      const t = ph.getAttribute("data-title"), h = ph.querySelector("h2");
      if (t && h) h.textContent = t;
    });
  }
  mount();

  /* ================= SETTINGS ================= */
  // Chart.js 4.4.1 – tried in order. Both are the identical official file; the browser checks its fingerprint
  // (integrity hash) and refuses to run it if even one byte differs, wherever it comes from.
  const CHART_JS_SOURCES = [
    "https://viz.kaijxnes.com/chart.umd-4.4.1.js",   // self-hosted copy (viz.kaijxnes.com)
    "https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.js"    // fallback: official npm file via jsDelivr
  ];
  const CHART_JS_INTEGRITY = "sha384-dug+JxfBvklEQdJ4AYuBBAIScUz0bVN73xpy273gcAwHjb3qI0fXmuYNaNfdyYJG";
  // Grid column headers this chart looks for (matched ignoring spaces and case).
  // Override them per placeholder:  data-columns='{"v12":"Your Header", ...}'
  // On-screen names default to the column names; override with  data-labels='{"v12":"Short name", ...}'
  const COLUMN_NAMES = {
    date: "Date",
    v1: "Metric 1", v2: "Metric 2", v3: "Metric 3", v4: "Metric 4", v5: "Metric 5", v6: "Metric 6"
  };
  function phJSON(name) {
    const ph = document.querySelector('[data-chart-embed="' + CHART_ID + '"][' + name + ']');
    try { return ph ? JSON.parse(ph.getAttribute(name)) : {}; } catch (e) { return {}; }
  }
  const cmp = s => (s || "").replace(/\s+/g, "").toLowerCase();
  const COLNAMES = Object.assign({}, COLUMN_NAMES, phJSON("data-columns"));
  const L = Object.assign({}, COLNAMES, phJSON("data-labels"));
  const NAMES_C = Object.values(COLNAMES).map(cmp);
  const KEYWORDS = { test: s => { const t = cmp(s); return /[a-z]/.test(t) && NAMES_C.some(h => h.includes(t)); } };
  const NOT_FOUND = "Couldn't find the grid. Check a grid with these columns is visible on this page: " + Object.values(COLNAMES).join(", ") + ".";
  // Optional: the CSS classes of the grid's container and its scroll box, for grids that draw rows in batches
  // (data-grid-class / data-scroll-class on the placeholder). Without them the scroll box is found by testing.
  const phAttr = n => { const ph = document.querySelector('[data-chart-embed="' + CHART_ID + '"][' + n + ']'); return ph ? ph.getAttribute(n) : ""; };
  const GRID_CLASS = phAttr("data-grid-class"), SCROLL_CLASS = phAttr("data-scroll-class");

  const PERIODS = ["1", "2", "3", "4", "5", "6"].map(k => ({ key: k, name: L["v" + k] }));
  const SPLITS = [];
  const COLS = Object.keys(COLUMN_NAMES).map(id => ({ id, attr: ["date"].includes(id), test: t => t === cmp(COLNAMES[id]) }));
  // Metrics where a fall is good news (e.g. a cost): data-lower-better='["v2"]'
  const LOWER_BETTER = new Set((() => { const v = phJSON("data-lower-better"); return Array.isArray(v) ? v : []; })());
  // Metrics shown as a daily (or monthly) average instead of a total, e.g. unique players: data-average='["v2"]'
  const AVERAGE = new Set((() => { const v = phJSON("data-average"); return Array.isArray(v) ? v : []; })());
  const isAvg = key => AVERAGE.has("v" + key);
  const ACCENT = "#7C5CFF";

  /* ================= SETUP (each copy finds its own box) ================= */
  let wrap = null;
  const $ = sel => wrap.querySelector(sel);
  const msg = t => { if (wrap) $(".cc-msg").textContent = t; };
  const dbg = [];
  const descEl = e => !e ? "none" : e.tagName.toLowerCase() + (e.id ? "#" + String(e.id).slice(0, 40) : "") +
    (typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/).slice(0, 3).join(".") : "");
  function dlog(t) {
    dbg.push(new Date().toTimeString().slice(0, 8) + "  " + t);
    if (dbg.length > 200) dbg.shift();
    const pre = wrap && wrap.querySelector(".cc-dbg pre");
    if (pre) pre.textContent = dbg.join("\n");
  }
  const isVisible = e => !!e && e.getClientRects().length > 0;
  const compact = s => (s || "").replace(/\s+/g, "").toLowerCase();
  const clean = s => (s || "").replace(/\s+/g, " ").trim();
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  function claimWrap() {
    mount();
    const free = Array.from(document.querySelectorAll('.cc-wrap[data-chart="time-series-stack"]'))
      .filter(w => !w.getAttribute("data-cc-init") && isVisible(w));
    if (!free.length) return false;
    wrap = free[0];
    wrap.setAttribute("data-cc-init", "1");
    return true;
  }

  /* ================= FORMATTING ================= */
  const moneyShort = v => {
    const a = Math.abs(v), s = v < 0 ? "-$" : "$";
    if (a >= 1e9) return s + (a / 1e9).toFixed(2) + "B";
    if (a >= 1e6) return s + (a / 1e6).toFixed(2) + "M";
    if (a >= 1e3) return s + (a / 1e3).toFixed(1) + "K";
    return s + Math.round(a);
  };
  const moneyAxis = v => {
    const a = Math.abs(v), s = v < 0 ? "-$" : "$";
    if (a >= 1e6) return s + (a / 1e6).toFixed(1).replace(/\.0$/, "") + "M";
    if (a >= 1e3) return s + (a / 1e3).toFixed(0) + "K";
    return s + a;
  };
  const money = (v, dp) => (v < 0 ? "-$" : "$") + Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: dp || 0, maximumFractionDigits: dp || 0 });
  const count = v => Math.round(v).toLocaleString("en-US");
  const pct = v => (v * 100).toFixed(v >= 0.1 ? 0 : 1) + "%";
  function parseNum(t) {
    t = clean(t);
    if (!t || !/^\(?\s*[-−]?\s*[$£€]?\s*[\d,]*\.?\d+\s*[kmb%]?\s*\)?$/i.test(t)) return null;   // must look like a number
    const neg = /^\(.*\)$/.test(t) || /^-/.test(t);
    let mult = 1;
    const suf = t.match(/([kmb])\s*\)?$/i);
    if (suf) mult = { k: 1e3, m: 1e6, b: 1e9 }[suf[1].toLowerCase()];
    const digits = t.replace(/[^0-9.]/g, "");
    if (!digits || isNaN(Number(digits))) return null;
    return (neg ? -1 : 1) * Number(digits) * mult;
  }
  const MONTHS = ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];
  /* ---------- dates ----------
     Auto-detects 20261023, 2026-10-23, 23/10/2026, 10/23/2026, 23 Oct 2026, Oct 23 2026, 2026 W44,
     202610, 2026-10, Oct 2026, October, 2026. To pin one format, add data-date-format to the placeholder (a format with no year,
     like "DD/MM", takes the most recent year that keeps the date out of the future),
     e.g. data-date-format="DD/MM/YYYY". Tokens: YYYY YY MMMM MMM MM M DD D ww (ISO week number);
     anything else is matched as written, so "YYYY Www" reads 2026 W44. */
  const D_MS = 864e5;
  const DATE_FMT = (phAttr("data-date-format") || "").trim();
  let badDate = "";
  const dateHint = () => badDate ? " Couldn't read dates like \"" + badDate + "\"" + (DATE_FMT ? " with the format " + DATE_FMT : "") + " – set data-date-format on the placeholder to match the grid." : "";
  const monthIdx = s => MONTHS.indexOf(String(s).slice(0, 3).toLowerCase());
  const okDay = (y, m, d) => m >= 0 && m < 12 && d >= 1 && d <= 31 && y > 1900 && y < 2200;
  function isoWeekStart(y, w) {                 // day number of the Monday of ISO week w
    const jan4 = Date.UTC(y, 0, 4) / D_MS;
    return jan4 - ((new Date(jan4 * D_MS).getUTCDay() + 6) % 7) + (w - 1) * 7;
  }
  const FMT_RX = (() => {
    if (!DATE_FMT) return null;
    const toks = [], order = [];
    let f = DATE_FMT;
    const T = ["YYYY", "YY", "MMMM", "MMM", "MM", "M", "DD", "D", "ww"];
    while (f.length) {
      const t = T.find(x => f.startsWith(x));
      if (t) { toks.push({ t }); f = f.slice(t.length); }
      else { toks.push({ lit: f[0] }); f = f.slice(1); }
    }
    const num = t => t && /^(YYYY|YY|MM|M|DD|D|ww)$/.test(t.t || "");
    const rx = toks.map((k, i) => {
      if (k.lit !== undefined) return /\s/.test(k.lit) ? "\\s*" : k.lit === "," ? ",?" : k.lit.replace(/[.*+?^${}()|[\]\\\/-]/g, "\\$&");
      order.push(k.t);
      const tight = num(toks[i - 1]) || num(toks[i + 1]);       // no separator next to it → fixed width
      return { YYYY: "(\\d{4})", YY: "(\\d{2})", MMMM: "([A-Za-z]{3,9})\\.?", MMM: "([A-Za-z]{3,9})\\.?",
        MM: tight ? "(\\d{2})" : "(\\d{1,2})", M: "(\\d{1,2})", DD: tight ? "(\\d{2})" : "(\\d{1,2})", D: "(\\d{1,2})", ww: tight ? "(\\d{2})" : "(\\d{1,2})" }[k.t];
    }).join("");
    return { re: new RegExp("^\\s*" + rx + "\\s*$", "i"), order };
  })();
  function readFmt(t) {                         // → { y, m, d, w } or null
    const m = clean(t).match(FMT_RX.re);
    if (!m) return null;
    const o = {};
    FMT_RX.order.forEach((k, i) => {
      const v = m[i + 1];
      if (k === "YYYY") o.y = +v; else if (k === "YY") o.y = 2000 + +v;
      else if (k === "MMMM" || k === "MMM") o.m = monthIdx(v); else if (k === "MM" || k === "M") o.m = +v - 1;
      else if (k === "DD" || k === "D") o.d = +v; else if (k === "ww") o.w = +v;
    });
    // no year in the format (e.g. "DD/MM" for 22/11): take the most recent year that doesn't put the date in the future
    if (!o.y && !/Y/.test(DATE_FMT) && o.m !== undefined && o.d !== undefined) { const now = new Date(); o.y = now.getUTCFullYear(); if (Date.UTC(o.y, o.m, o.d) > now.getTime() + 864e5) o.y--; }
    if (!o.y || (o.m !== undefined && (o.m < 0 || o.m > 11)) || (o.w !== undefined && (o.w < 1 || o.w > 53))) return null;
    return o;
  }
  const miss = t => { t = clean(t); if (/\d/.test(t) && !badDate) badDate = t.slice(0, 30); return null; };
  // ISO week labels → week index (week 0 starts Monday 1970-01-05)
  function parseWeek(t) {
    let y, w, m;
    if (FMT_RX) { const o = readFmt(t); if (!o || o.w === undefined) return null; y = o.y; w = o.w; }
    else {
      t = clean(t);
      if ((m = t.match(/^(\d{4})\s*[-\/,]?\s*W(?:ee)?k?\s*(\d{1,2})$/i))) { y = +m[1]; w = +m[2]; }
      else if ((m = t.match(/^W(?:ee)?k?\s*(\d{1,2})\s*[-\/,]?\s*(\d{4})$/i))) { y = +m[2]; w = +m[1]; }
      else return null;
      if (w < 1 || w > 53) return null;
    }
    return (isoWeekStart(y, w) - 4) / 7;
  }
  // full dates → day number (days since 1970-01-01)
  function parseDay(t) {
    if (FMT_RX) {
      const o = readFmt(t);
      return o && o.d !== undefined && o.m !== undefined && okDay(o.y, o.m, o.d) ? Date.UTC(o.y, o.m, o.d) / D_MS : null;
    }
    t = clean(t); let m, y, mo, d;
    if ((m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) { y = +m[1]; mo = +m[2] - 1; d = +m[3]; }
    else if ((m = t.match(/^(\d{4})(\d{2})(\d{2})$/))) { y = +m[1]; mo = +m[2] - 1; d = +m[3]; }
    else if ((m = t.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/))) {   // dd/mm/yyyy, or mm/dd/yyyy when that's the only reading
      y = +m[3]; d = +m[1]; mo = +m[2] - 1;
      if (mo > 11 && +m[1] <= 12) { d = +m[2]; mo = +m[1] - 1; }
    }
    else if ((m = t.match(/^(\d{1,2})\s+([A-Za-z]{3,9})\.?,?\s+(\d{4})$/))) { y = +m[3]; mo = monthIdx(m[2]); d = +m[1]; }
    else if ((m = t.match(/^([A-Za-z]{3,9})\.?\s+(\d{1,2}),?\s+(\d{4})$/))) { y = +m[3]; mo = monthIdx(m[1]); d = +m[2]; }
    else return null;
    return okDay(y, mo, d) ? Date.UTC(y, mo, d) / D_MS : null;
  }
  // anything date-like → { y, m } (days and weeks roll up to their month; a week counts in the month of its Thursday)
  function parseMonth(t) {
    if (FMT_RX) {
      const o = readFmt(t);
      if (!o) return miss(t);
      if (o.w !== undefined) { const th = new Date((isoWeekStart(o.y, o.w) + 3) * D_MS); return { y: th.getUTCFullYear(), m: th.getUTCMonth() }; }
      return o.m !== undefined ? { y: o.y, m: o.m } : miss(t);
    }
    const c = clean(t); let m;
    if ((m = c.match(/^(\d{4})[-\/]?(\d{1,2})$/)) && +m[2] >= 1 && +m[2] <= 12) return { y: +m[1], m: +m[2] - 1 };
    const d = parseDay(c);
    if (d !== null) { const x = new Date(d * D_MS); return { y: x.getUTCFullYear(), m: x.getUTCMonth() }; }
    const w = parseWeek(c);
    if (w !== null) { const th = new Date((w * 7 + 4 + 3) * D_MS); return { y: th.getUTCFullYear(), m: th.getUTCMonth() }; }
    m = c.match(/([A-Za-z]{3,9})[\s,.\-\/]+'?(\d{4}|\d{2})\b/);
    if (m && monthIdx(m[1]) > -1) { let y = +m[2]; if (y < 100) y += 2000; return { y, m: monthIdx(m[1]) }; }
    return miss(t);
  }
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const shortMonth = pm => cap(MONTHS[pm.m]) + " '" + String(pm.y).slice(2);
  const longMonth = pm => cap(MONTHS[pm.m]) + " " + pm.y;

  /* ================= READ THE GRID ================= */
  function textNodes(root, filter) {
    const out = [];
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      const p = n.parentElement;
      if (!p || !n.nodeValue.trim()) continue;
      if (p.closest("script,style,.cc-wrap")) continue;
      if (filter && !filter(n)) continue;
      out.push(n);
    }
    return out;
  }
  function depth(e) { let d = 0; while (e) { d++; e = e.parentElement; } return d; }
  function lcaDepth(a, b) {
    const seen = new Set();
    for (let n = a; n; n = n.parentElement) seen.add(n);
    for (let n = b; n; n = n.parentElement) if (seen.has(n)) return depth(n);
    return 0;
  }
  function lca(list) {
    let node = list[0];
    while (node && !list.every(e => node.contains(e))) node = node.parentElement;
    return node;
  }
  const vOverlap = (a, b) => Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0;

  function findHeaders() {
    const cands = {};
    COLS.forEach(c => { cands[c.id] = []; });
    const seen = new Set();
    textNodes(document.body, n => KEYWORDS.test(n.nodeValue)).forEach(n => {
      let e = n.parentElement;
      for (let up = 0; e && up < 5; up++, e = e.parentElement) {
        if (e === document.body || e.contains(wrap)) break;
        const t = compact(e.textContent);
        if (t.length > 60) break;
        const col = COLS.find(c => c.test(t));
        if (col) {
          if (!seen.has(e) && isVisible(e)) { seen.add(e); cands[col.id].push(e); }
          break;
        }
      }
    });
    const anchorId = PERIODS.map(p => "v" + p.key).find(id => cands[id].length);
    if (!anchorId) return null;
    let best = null, bestScore = -1;
    cands[anchorId].forEach(a => {
      const ra = a.getBoundingClientRect();
      let score = 0;
      COLS.forEach(c => { if (cands[c.id].some(e => e !== a && vOverlap(ra, e.getBoundingClientRect()))) score++; });
      if (score > bestScore) { bestScore = score; best = a; }
    });
    const ra = best.getBoundingClientRect();
    const heads = {};
    COLS.forEach(c => {
      const mates = cands[c.id].filter(e => vOverlap(ra, e.getBoundingClientRect()));
      if (mates.length) heads[c.id] = mates.sort((x, y) => lcaDepth(best, y) - lcaDepth(best, x))[0];
    });
    return heads;
  }

  const wait = ms => new Promise(r => setTimeout(r, ms));
  const range = document.createRange();

  // Find the headers, column extents, grid container and (if any) the grid's scroll box
  function locate() {
    const heads = findHeaders();
    if (!heads || !PERIODS.some(p => heads["v" + p.key])) return null;
    const ids = Object.keys(heads), els = ids.map(id => heads[id]);
    const ranges = {}, headCells = [];
    ids.forEach(id => {
      let cell = heads[id];
      // grow to the header's own cell, but stop before a box that holds other text (e.g. a whole frozen pane
      // of row headers), so values in that box aren't mistaken for header text
      const own = compact(cell.textContent);
      const free = el => !els.some(o => o !== heads[id] && el.contains(o));
      while (cell.parentElement && free(cell.parentElement) && compact(cell.parentElement.textContent) === own) cell = cell.parentElement;
      const box = cell.closest && cell.closest("td,th,[role=columnheader],[role=gridcell]");
      if (box && free(box) && compact(box.textContent) === own) cell = box;
      headCells.push(cell);
      const r = cell.getBoundingClientRect();
      ranges[id] = { left: r.left, right: r.right };
    });
    const headerBottom = Math.max(...els.map(e => e.getBoundingClientRect().bottom));

    let root = lca(els);
    while (root.parentElement && root.parentElement !== document.body && !root.parentElement.contains(wrap) &&
           root.getBoundingClientRect().bottom < headerBottom + 30) root = root.parentElement;

    // a text node in the first data row – used to find the grid's scroll box
    const firstBody = textNodes(root).find(n => {
      if (headCells.some(c => c.contains(n))) return false;
      range.selectNodeContents(n);
      const r = range.getBoundingClientRect();
      return r.width && r.top >= headerBottom - 1;
    });
    return { heads, ranges, headCells, headEls: els, root, firstBody, baseEl: null };
  }

  // positions are measured from the top of the scrolling content, so reads at different scroll positions line up
  const base = ctx => ctx.baseEl ? ctx.baseEl.getBoundingClientRect().top - ctx.baseEl.scrollTop : -window.scrollY;
  const newStore = () => ({ bits: [], seen: new Map() });

  // Is the text actually on show inside every scrolling/clipping box around it? Text that MSTR has drawn
  // but that is scrolled out of, or hidden behind, its pane is skipped – it is read again once it scrolls into view.
  function shownInBoxes(el, r, root, cache) {
    for (let a = el; a && a !== root.parentElement && a !== document.body; a = a.parentElement) {
      let st = cache.get(a);
      if (!st) { const cs = getComputedStyle(a); st = /(auto|scroll|hidden|clip)/.test(cs.overflowX + cs.overflowY) ? 1 : 2; cache.set(a, st); }
      if (st !== 1) continue;
      const b = a.getBoundingClientRect();
      if (r.bottom <= b.top + 1 || r.top >= b.bottom - 1 || r.right <= b.left + 1 || r.left >= b.right - 1) return false;
    }
    return true;
  }

  function collect(ctx, store) {
    const b0 = base(ctx);
    const ids = Object.keys(ctx.ranges);
    const hb = Math.max(...ctx.headEls.map(e => e.getBoundingClientRect().bottom));   // header may be frozen or scrolled away
    const rootBottom = ctx.root.getBoundingClientRect().bottom;
    const cache = new Map(), cand = [];
    textNodes(ctx.root).forEach(n => {
      if (ctx.headCells.some(c => c.contains(n))) return;
      range.selectNodeContents(n);
      const r = range.getBoundingClientRect();
      if (!r.width) return;
      if (ctx.baseEl) {
        // scrolling: positions are measured within the scrolling content, so rows that have slid behind a frozen
        // header still count – only skip a header copy that sits inside the scrolling content itself
        if (ctx.headInBox !== null && ctx.headInBox !== undefined && (r.top + r.bottom) / 2 - b0 < ctx.headInBox) return;
        if (!shownInBoxes(n.parentElement, r, ctx.root, cache)) return;
      } else if (r.top < hb - 1) return;
      // below the grid? (rows clipped inside the grid's own scroll box still count)
      if (!ctx.baseEl && r.bottom > rootBottom + 1 && !(ctx.clip && ctx.clip.some(c => c.contains(n)))) return;
      const cx = (r.left + r.right) / 2;
      const id = ids.find(k => cx >= ctx.ranges[k].left && cx <= ctx.ranges[k].right);
      if (!id) return;
      cand.push({ id, text: clean(n.nodeValue), sy: (r.top + r.bottom) / 2, x: r.left, h: r.height,
                  own: !ctx.baseEl || ctx.baseEl.contains(n) });
    });
    // Line the cells up by where they are on screen right now, then give the whole line the position of its
    // cells in the scrolling content. Row labels in a separate frozen pane (as in MicroStrategy) then always
    // land on the same row as their values, however the two panes scroll.
    cand.sort((a, b) => a.sy - b.sy);
    const lines = [];
    cand.forEach(c => {
      const l = lines[lines.length - 1];
      if (l && Math.abs(c.sy - l.sy) <= Math.max(4, c.h * 0.6)) l.items.push(c); else lines.push({ sy: c.sy, items: [c] });
    });
    lines.forEach(l => {
      const own = l.items.filter(c => c.own);
      const cy = (own.length ? own[0].sy : l.sy) - b0;
      l.items.forEach(c => {
        const key = c.id + "|" + c.text;
        const ys = store.seen.get(key) || [];
        if (ys.some(y => Math.abs(y - cy) < 4)) return;           // already have this cell
        ys.push(cy); store.seen.set(key, ys);
        store.bits.push({ id: c.id, text: c.text, x: c.x, cy, h: c.h });
      });
    });
  }
  const textsNow = ctx => { const st = newStore(); collect(ctx, st); return new Set(st.bits.map(b => b.id + "|" + b.text)); };

  function parseBits(bits, useGap) {
    bits = bits.slice().sort((a, b) => a.cy - b.cy || a.x - b.x);
    const lines = [];
    bits.forEach(b => {
      const last = lines[lines.length - 1];
      if (last && Math.abs(b.cy - last.cy) <= Math.max(4, b.h * 0.6)) last.bits.push(b);
      else lines.push({ cy: b.cy, bits: [b] });
    });
    const gaps = lines.slice(1).map((l, i) => l.cy - lines[i].cy).sort((a, b) => a - b);
    const typical = gaps.length ? gaps[Math.floor(gaps.length / 2)] : 0;

    const ATTRS = COLS.filter(c => c.attr).map(c => c.id);
    const rows = [];
    let prev = {};                                   // carries merged labels down
    for (let i = 0; i < lines.length; i++) {
      if (useGap && i > 0 && typical && lines[i].cy - lines[i - 1].cy > typical * 4 && rows.length) break;
      const cell = {};
      lines[i].bits.sort((a, b) => a.x - b.x).forEach(b => { cell[b.id] = cell[b.id] && cell[b.id].split(" ").includes(b.text) ? cell[b.id] : clean((cell[b.id] || "") + " " + b.text); });
      const vals = {};
      PERIODS.forEach(p => { vals[p.key] = parseNum(cell["v" + p.key]); });
      const units = parseNum(cell.units);

      if (PERIODS.every(p => vals[p.key] === null) && units === null) {
        // a wrapped second line of a label: add it to the row above
        const last = rows[rows.length - 1];
        if (last) ATTRS.forEach(id => { if (cell[id] && last.own[id] && cell[id] !== last[id]) last[id] = clean(last[id] + " " + cell[id]); });
        continue;
      }
      const row = { own: {} };
      ATTRS.forEach(id => {
        if (cell[id]) { row[id] = cell[id]; row.own[id] = true; }
        else row[id] = prev[id] || "";
      });
      if (ATTRS.some(id => /total/i.test(row[id] || ""))) { prev = row; continue; }
      row.v = vals; row.units = units; row.pm = parseMonth(row.month);
      row.raw = {};
      PERIODS.forEach(p => { if (cell["v" + p.key]) row.raw["v" + p.key] = cell["v" + p.key]; });
      rows.push(row);
      prev = row;
    }
    rows.forEach(r => { delete r.own; });
    return rows;
  }

  // wait for the grid to draw after a scroll, reading as rows appear
  async function settle(ctx, store, expectNew) {
    // Wait for the grid to finish drawing, then read it. A reading only counts once two in a row agree,
    // so a frozen pane that catches up a moment after the values never pairs labels with the wrong row.
    const t0 = Date.now(), had = store.bits.length;
    const limit = expectNew === false ? 600 : expectNew ? 7000 : 3000;   // the grid can take a few seconds to draw a batch
    await wait(70);
    let prevSig = null, snap = null;
    while (Date.now() - t0 < limit) {
      const st = newStore();
      collect(ctx, st);
      const sig = st.bits.map(b => b.id + "|" + b.text + "|" + Math.round(b.cy)).join("\n");
      snap = st;
      if (sig === prevSig && st.bits.length) {
        // stable – but if new rows were expected and none have appeared yet, keep waiting
        const fresh = st.bits.some(b => { const ys = store.seen.get(b.id + "|" + b.text); return !ys || !ys.some(y => Math.abs(y - b.cy) < 4); });
        if (fresh || !expectNew || store.bits.length > had) break;
      }
      prevSig = sig;
      await wait(110);
    }
    if (snap) snap.bits.forEach(b => {
      const key = b.id + "|" + b.text, ys = store.seen.get(key) || [];
      if (ys.some(y => Math.abs(y - b.cy) < 4)) return;
      ys.push(b.cy); store.seen.set(key, ys); store.bits.push(b);
    });
  }

  // how far down rows have been read in one unbroken run, starting at content position `from`
  function coveredTo(store, from, gap) {
    const ys = store.bits.map(b => b.cy).filter(y => y >= from - gap).sort((a, b) => a - b);
    let last = from;
    for (const y of ys) { if (y - last > gap) break; if (y > last) last = y; }
    return last;
  }

  function setTop(e, v) {
    e.scrollTop = v;
    try { e.dispatchEvent(new Event("scroll")); } catch (x) {}
  }

  // every box near the grid that has more content than it shows
  function scrollCandidates(ctx) {
    const ok = e => e && e.nodeType === 1 && e !== document.body && e !== document.documentElement &&
      !e.contains(wrap) && !wrap.contains(e) && e.scrollHeight > e.clientHeight + 8 && e.clientHeight > 15;
    const list = [];
    if (ctx.firstBody) for (let e = ctx.firstBody.parentElement; e; e = e.parentElement) if (ok(e)) list.push(e);
    let area = ctx.root;
    for (let i = 0; i < 3 && area.parentElement && area.parentElement !== document.body && !area.parentElement.contains(wrap); i++) area = area.parentElement;
    area.querySelectorAll("*").forEach(e => { if (!list.includes(e) && ok(e)) list.push(e); });
    const pri = e => /(auto|scroll|overlay)/.test(getComputedStyle(e).overflowY) ? 0 : 1;
    return list.sort((a, b) => pri(a) - pri(b) || b.scrollHeight - a.scrollHeight).slice(0, 8);
  }

  // scroll a candidate a little: does the grid draw new rows? (then put it back)
  // While the chart scrolls a big grid to read it, the grid is hidden so it doesn't visibly jump.
  // Opt out with data-hide-while-reading="false" on the placeholder.
  const VEIL = phAttr("data-hide-while-reading") !== "false";
  function veil(ctx, on) {
    const el = ctx && ctx.root;
    if (!VEIL || !el || !el.style) return;
    if (on) { if (!el.hasAttribute("data-cc-veil")) { el.setAttribute("data-cc-veil", el.style.visibility || ""); el.style.visibility = "hidden"; } }
    else if (el.hasAttribute("data-cc-veil")) { el.style.visibility = el.getAttribute("data-cc-veil"); el.removeAttribute("data-cc-veil"); }
  }

  async function tryScroller(ctx, e) {
    const before = e.scrollTop, seen = textsNow(ctx);
    veil(ctx, true);
    const step = Math.max(60, Math.floor(e.clientHeight * 0.85));
    setTop(e, before + step);
    if (e.scrollTop === before) setTop(e, Math.max(0, before - step));
    if (e.scrollTop === before) return null;
    let works = false;
    const t0 = Date.now();
    while (!works && Date.now() - t0 < 2500) {
      await wait(150);
      for (const t of textsNow(ctx)) if (!seen.has(t)) { works = true; break; }
    }
    let mover = null;
    if (works) {
      // the element whose scroll position actually moves the rows (can differ from a separate scrollbar)
      const st = newStore(); collect(ctx, st);
      const probe = textNodes(ctx.root).find(n => !ctx.headCells.some(c => c.contains(n)));
      for (let a = probe && probe.parentElement; a && a !== document.body; a = a.parentElement) if (a.scrollTop > 0) { mover = a; break; }
    }
    setTop(e, before);
    await wait(150);
    veil(ctx, false);
    return works ? { el: e, baseEl: mover || e } : null;
  }

  let scrollMemo = null;          // remembers which box scrolls the grid between reads
  let lastInfo = "";

  // Read every row: scrolls the grid top to bottom if it only draws what's on screen
  /* ---------- MicroStrategy data model ----------
     In MicroStrategy (Library / dossiers) every grid keeps its full result set in memory: mstrmojo.all[...].gridData
     (row headers in ghs.rhs, values in gvs, metric names in ghs.chs). Reading that is exact and needs no scrolling,
     so it is tried first; the on-screen reader below is the fallback for other platforms. */
  let modelSig = null;
  function mstrAll() {
    let mm = null;
    try { mm = window.mstrmojo; } catch (e) {}
    try { if ((!mm || !mm.all) && window.top.mstrmojo) mm = window.top.mstrmojo; } catch (e) {}
    return mm && mm.all ? mm.all : null;
  }
  const cellText = c => c == null ? "" : clean(String(c.v !== undefined && c.v !== null ? c.v : (c._e && c._e.n) || ""));
  function modelGrids() {
    const all = mstrAll(); if (!all) return [];
    const out = [];
    for (const id in all) {
      let g; try { const o = all[id]; g = o && o.gridData; } catch (e) { continue; }
      if (!g || !g.ghs || !g.ghs.rhs || !g.gvs || !Array.isArray(g.gvs.items) || !Array.isArray(g.ghs.rhs.items)) continue;
      // attribute names: MicroStrategy keeps them in gsi.rows (and the shown name in gts.row) – take every form
      const GT = (g.gts && Array.isArray(g.gts.row)) ? g.gts.row : [];
      const attrs = ((g.gsi && g.gsi.rows) || []).map((a, i) => [a && a.n, a && a.dn, a && a.alias, GT[i] && GT[i].n, GT[i] && GT[i].dn].filter(Boolean).map(cmp));
      const chs = (g.ghs.chs && g.ghs.chs.items) || [], lastCh = chs[chs.length - 1];
      const mets = lastCh && Array.isArray(lastCh.items) ? lastCh.items.map(c => cmp(cellText(c))) : [];
      const aIdx = {}, mIdx = {};
      // match exactly first, then loosely: ignoring punctuation, then ignoring a bracketed part like "(Group)"
      const loose = s => (s || "").toLowerCase().replace(/[^a-z0-9]/g, ""), base = s => loose(String(s || "").replace(/\([^)]*\)/g, ""));
      const tiers = [(want, have) => want === have, (want, have) => loose(want) === loose(have), (want, have) => !!base(want) && base(want) === base(have)];
      const used = new Set();
      COLS.forEach(c => {
        const want = cmp(COLNAMES[c.id]);
        for (const t of tiers) {
          const ai = attrs.findIndex((ns, i) => !used.has(i) && ns.some(n => t(want, n)));
          if (ai >= 0) { aIdx[c.id] = ai; used.add(ai); return; }
          const mi = mets.findIndex(n => t(want, n));
          if (mi >= 0) { mIdx[c.id] = mi; return; }
        }
      });
      if (!PERIODS.some(p => mIdx["v" + p.key] !== undefined)) continue;
      out.push({ g, aIdx, mIdx, score: Object.keys(aIdx).length + Object.keys(mIdx).length });
    }
    // the same grid can be registered twice (editor + viewer): keep the best match, then the one with most rows
    return out.sort((a, b) => b.score - a.score || b.g.gvs.items.length - a.g.gvs.items.length);
  }
  const sigOf = g => { try { const v = g.gvs.items, a = v[0], z = v[v.length - 1]; return v.length + "|" + JSON.stringify(a && a.items && a.items.map(cellText)) + "|" + JSON.stringify(z && z.items && z.items.map(cellText)); } catch (e) { return ""; } };
  const aIdx0 = (f, id) => f.aIdx[id] !== undefined ? f.aIdx[id] : f.mIdx[id];
  function readModel() {
    modelDiagMsg = "";
    const found = modelGrids()[0];
    if (!found) return null;
    { const miss = COLS.filter(c => aIdx0(found, c.id) === undefined).map(c => COLNAMES[c.id]); if (miss.length) dlog("Not found in the grid: " + miss.join(", ") + ". Grid columns: " + ((found.g.gsi && found.g.gsi.rows) || []).map(a => a && a.n).join(", ") + " | metrics: " + (((found.g.ghs.chs && found.g.ghs.chs.items) || []).slice(-1)[0] || { items: [] }).items.map(cellText).join(", ")); }
    const { g, aIdx, mIdx } = found, R = g.ghs.rhs.items, V = g.gvs.items, ATTRS = COLS.filter(c => c.attr).map(c => c.id);
    const rows = []; let prev = {}, rawN = 0, grand = null, unlabelled = 0;
    // a header cell's text, or – if MicroStrategy hasn't filled it in yet – its element from the attribute's element list
    const ES = (g.gts && Array.isArray(g.gts.row)) ? g.gts.row : [];
    const headText = (c, u) => { const t = cellText(c); if (t || !c || c.idx === undefined || !ES[u] || !Array.isArray(ES[u].es)) return t; const e = ES[u].es[c.idx]; return e ? clean(String(e.n || "")) : ""; };
    for (let r = 0; r < V.length; r++) {
      const hc = (R[r] && R[r].items) || [], byUnit = {};
      hc.forEach((c, i) => { const u = c && c.ui !== undefined ? c.ui : i; byUnit[u] = headText(c, u); });
      const row = {};
      ATTRS.forEach(id => { row[id] = aIdx[id] !== undefined ? (byUnit[aIdx[id]] || prev[id] || "") : ""; });
      // a Total row: labelled "Total", or a row with no labels of its own (MicroStrategy leaves the grand total's header blank)
      const ownLabels = Object.values(byUnit).filter(Boolean).length;
      if (!ownLabels) unlabelled++;
      const isTotal = ATTRS.some(id => /total/i.test(row[id] || "")) || ownLabels === 0;
      const vc = (V[r] && V[r].items) || [], byCol = {};
      vc.forEach((c, i) => { const ci = c && c.pi && c.pi.top && typeof c.pi.top.ci === "number" ? c.pi.top.ci : i; byCol[ci] = c; });
      const num = c => { if (!c) return null; const rv = c.rv !== undefined ? c.rv : c.raw !== undefined ? c.raw : c.rawValue; if (rv !== undefined && rv !== null && rv !== "" && !isNaN(Number(rv))) { rawN++; return Number(rv); } return parseNum(cellText(c)); };
      row.v = {}; row.raw = {};
      PERIODS.forEach(p => { const c = byCol[mIdx["v" + p.key]]; row.v[p.key] = mIdx["v" + p.key] === undefined ? null : num(c); if (c) row.raw["v" + p.key] = cellText(c); });
      row.units = mIdx.units !== undefined ? num(byCol[mIdx.units]) : null;
      if (isTotal) { if (ownLabels === 0 || ATTRS.every(id => aIdx[id] === undefined || /total/i.test(row[id] || ""))) grand = row; dlog("Skipped a total row (" + (ownLabels ? "labelled Total" : "no labels") + ")"); continue; }
      if (PERIODS.every(p => row.v[p.key] === null) && row.units === null) { prev = row; continue; }
      row.pm = parseMonth(row.month);
      rows.push(row); prev = row;
    }
    if (!grand && rows.length > 2) {
      const k1 = PERIODS.find(p => rows.some(x => x.v[p.key] !== null)).key, all = rows.reduce((a, x) => a + (x.v[k1] || 0), 0);
      [rows.length - 1, 0].some(i => { const v = rows[i].v[k1]; if (v && Math.abs(v - (all - v)) <= Math.abs(v) * 0.002) { grand = rows.splice(i, 1)[0]; dlog("Removed a row that equals the sum of all the others (a grand total)"); return true; } return false; });
    }
    // labels not filled in yet (more than the one grand-total row without labels): wait for them
    if (unlabelled > 1) { modelDiagMsg = "Waiting for MicroStrategy to finish loading the row labels (" + unlabelled + " of " + V.length + " rows have none yet)…"; dlog(modelDiagMsg); return null; }
    // only show data once it is complete: every row loaded, and – when the grid has a grand total – the sums match it
    const tc = g.rw && g.rw.row && typeof g.rw.row.tc === "number" && g.rw.row.tc > 0 ? g.rw.row.tc : null;
    if (tc !== null && V.length < tc) { modelDiagMsg = "Waiting for the whole grid: " + V.length + " of " + tc + " rows loaded so far. If this doesn't change, turn off incremental fetch on the grid."; dlog(modelDiagMsg); return null; }
    if (grand) {
      const bad = [];
      PERIODS.concat([{ key: "u" }]).forEach(p => {
        const tot = p.key === "u" ? grand.units : grand.v[p.key]; if (tot === null || tot === undefined || !isFinite(tot) || !tot) return;
        const sum = rows.reduce((a, r) => a + ((p.key === "u" ? r.units : r.v[p.key]) || 0), 0), tol = rawN ? 0.001 : 0.02;
        if (Math.abs(sum - tot) > Math.abs(tot) * tol + 0.5) bad.push((p.key === "u" ? L.units : L["v" + p.key]) + ": rows add up to " + count(Math.round(sum)) + " but the grid total is " + count(Math.round(tot)));
      });
      // a note, not a block: unique counts, averages and rates don't add up to their total by design
      if (bad.length) dlog("Note – rows vs the grid's total row: " + bad.join("; ") + ". Normal for unique counts, averages and rates.");
      else dlog("Checked against the grid's total row: matches.");
    }
    modelSig = sigOf(g);
    modelDiagMsg = "";
    dlog("Read from MicroStrategy's data (no scrolling): " + rows.length + " rows of " + V.length + (g.rw && g.rw.row ? " · grid says " + g.rw.row.tc + " in total" : "") +
         " · " + (rawN ? "exact values" : "values as formatted in the grid"));
    if (g.rw && g.rw.row && g.rw.row.tc > V.length) dlog("Only " + V.length + " of " + g.rw.row.tc + " rows are loaded – turn off incremental fetch on the grid.");
    if (!rows.length) return null;
    dlog("Complete: " + rows.length + " data rows" + (tc !== null ? " from all " + tc + " grid rows" : "") + (grand ? ", grand-total row left out" : "") + ".");
    return { rows, hasUnits: mIdx.units !== undefined, splits: [], scrollH: 0, model: true, exact: rawN > 0 };
  }

  // data-read="model": only read MicroStrategy's data – never scroll the grid on screen
  const MODEL_ONLY = (phAttr("data-read") || "").trim().toLowerCase() === "model";
  let modelDiagMsg = "";
  function modelDiag() {
    const all = mstrAll();
    if (!all) return "Couldn't reach MicroStrategy's data from this container (mstrmojo not found). Check the container is set to HTML Text, not iFrame.";
    const seen = [];
    for (const id in all) {
      let g; try { g = all[id] && all[id].gridData; } catch (e) { continue; }
      if (!g || !g.ghs) continue;
      const attrs = ((g.gsi && g.gsi.rows) || []).map(a => a && a.n), chs = (g.ghs.chs && g.ghs.chs.items) || [], lastCh = chs[chs.length - 1];
      const mets = lastCh && lastCh.items ? lastCh.items.map(cellText) : [];
      seen.push("[" + attrs.concat(mets).join(", ") + "] " + ((g.gvs && g.gvs.items && g.gvs.items.length) || 0) + " rows");
    }
    if (!seen.length) return "MicroStrategy's data has no grids yet – it may still be loading. Press Refresh data in a moment.";
    return "No grid matched the column names. Looking for: " + COLS.map(c => COLNAMES[c.id]).join(", ") + ". Grids on this page: " + seen.slice(0, 4).join(" · ");
  }

  // Page lock: if anything scrolls the page (or a box the chart sits in) without the viewer doing it, put it back.
  // Stops the whole MicroStrategy page jumping and the toolbar being pushed off the top. data-lock-page="false" turns it off.
  function lockPage() {
    if ((phAttr("data-lock-page") || "").trim().toLowerCase() === "false" || lockPage.on) return;
    lockPage.on = true;
    let userAt = 0; const mark = () => { userAt = Date.now(); };
    ["wheel", "touchstart", "touchmove", "keydown", "mousedown"].forEach(t => { try { window.addEventListener(t, mark, { capture: true, passive: true }); } catch (e) {} });
    const root = document.scrollingElement || document.documentElement, saved = new Map();
    const guarded = el => !!el && (el === root || el === document.documentElement || el === document.body || (el.contains && el.contains(wrap)));
    const keep = el => saved.set(el, [el.scrollTop, el.scrollLeft]);
    [root, document.documentElement, document.body].forEach(keep);
    for (let e = wrap.parentElement; e; e = e.parentElement) keep(e);
    let fixes = 0;
    document.addEventListener("scroll", ev => {
      const el = ev.target === document ? root : ev.target;
      if (!guarded(el)) return;
      if (Date.now() - userAt < 1200) { keep(el); return; }            // the viewer scrolled: that's fine
      const s = saved.get(el); if (!s) { keep(el); return; }
      if (el.scrollTop !== s[0] || el.scrollLeft !== s[1]) { el.scrollTop = s[0]; el.scrollLeft = s[1]; if (++fixes <= 5) dlog("Page lock: put back a scroll on " + descEl(el)); }
    }, true);
  }

  // MicroStrategy only fills in a row's labels once that row has been drawn. If labels are missing, scroll the grid's
  // own scroll box through once (never the page) so every row gets drawn, put it back, then read again.
  async function warmGrid() {
    const docs = [document]; try { if (window.top.document !== document) docs.push(window.top.document); } catch (e) {}
    const want = COLS.filter(c => c.attr).map(c => cmp(COLNAMES[c.id] || "")).filter(Boolean);
    const grids = [];
    docs.forEach(d => d.querySelectorAll('[class*="mstrmojo-Xtab"], [class*="mstrmojo-DocXtab"]').forEach(x => {
      if (wrap.contains(x) || x.contains(wrap)) return;
      const t = cmp(x.textContent || ""); if (want.length && !want.every(w => t.includes(w))) return;
      if (!grids.some(gq => gq.contains(x))) grids.push(x);
    }));
    let moved = 0;
    for (const x of grids) {
      const boxes = [x].concat(Array.from(x.querySelectorAll("*"))).filter(e => e.scrollHeight > e.clientHeight + 4 && e.clientHeight > 20 && /(auto|scroll|hidden)/.test(getComputedStyle(e).overflowY));
      for (const b of boxes.slice(0, 3)) {
        const top0 = b.scrollTop, left0 = b.scrollLeft, step = Math.max(40, b.clientHeight * 0.9);
        for (let y = 0; y <= b.scrollHeight; y += step) { b.scrollTop = y; await new Promise(r => setTimeout(r, 90)); moved++; }
        b.scrollTop = b.scrollHeight; await new Promise(r => setTimeout(r, 150));
        b.scrollTop = top0; b.scrollLeft = left0;
      }
    }
    dlog("Scrolled the grid's own box through once so MicroStrategy fills in every row's labels (" + grids.length + " grid" + (grids.length === 1 ? "" : "s") + ", " + moved + " steps)");
    await new Promise(r => setTimeout(r, 250));
  }

  async function readAll(progress) {
    try { let m = readModel(); if (!m && /row labels/.test(modelDiagMsg)) { await warmGrid(); m = readModel(); } if (m) { lastInfo = ""; return m; } } catch (e) { dlog("Model read failed: " + e.message); }
    if (MODEL_ONLY || modelDiagMsg) { if (!modelDiagMsg) modelDiagMsg = modelDiag(); dlog(modelDiagMsg); return null; }
    const ctx = locate();
    if (!ctx) return null;
    let store = newStore();

    // find the box that scrolls the rows
    let sc = null;
    const cands = scrollCandidates(ctx);
    ctx.clip = cands;
    // Some grids sit inside a scroll box (class given by data-scroll-class) that also holds the
    // header – use that box directly (its rows draw in batches, so a quick test can wrongly reject it)
    const okBox = x => x && x.classList && SCROLL_CLASS && x.classList.contains(SCROLL_CLASS) && x.scrollHeight > x.clientHeight + 8 && !x.contains(wrap) && !wrap.contains(x);
    const scrollNodeOf = start => {
      for (let e = start; e && e !== document.body; e = e.parentElement) {
        if (okBox(e)) return e;
        if (e.classList && GRID_CLASS && e.classList.contains(GRID_CLASS)) {        // the grid's container: frozen header + scroll box
          const best = [e].concat(Array.from((SCROLL_CLASS ? e.querySelectorAll("." + SCROLL_CLASS) : []))).filter(okBox)
            .sort((a, b) => b.scrollHeight - a.scrollHeight)[0];
          if (best) return best;
        }
      }
      return null;
    };
    let gridBox = null;
    for (const h of ctx.headEls) { gridBox = scrollNodeOf(h); if (gridBox) break; }
    if (!gridBox && ctx.firstBody) gridBox = scrollNodeOf(ctx.firstBody.parentElement);
    dlog("Headers: " + Object.keys(ctx.heads).join(", ") + " | header y=" + Math.round(ctx.headEls[0].getBoundingClientRect().top));
    if (gridBox) {
      sc = gridBox; ctx.baseEl = gridBox; scrollMemo = { el: sc, baseEl: sc };
      if (!ctx.root.contains(sc)) ctx.root = lca([ctx.root, sc]) || ctx.root;
      dlog("Grid scroll box: " + descEl(sc) + " | scrollH=" + sc.scrollHeight + " clientH=" + sc.clientHeight + " top=" + sc.scrollTop +
           " | header inside box: " + sc.contains(ctx.headEls[0]));
    } else if (scrollMemo && scrollMemo.el && document.contains(scrollMemo.el) && cands.includes(scrollMemo.el)) {
      sc = scrollMemo.el; ctx.baseEl = scrollMemo.baseEl;
    } else if (!(scrollMemo && scrollMemo.none && scrollMemo.root === ctx.root && scrollMemo.n === cands.length)) {
      for (const e of cands) {
        const res = await tryScroller(ctx, e);
        if (res) { sc = res.el; ctx.baseEl = res.baseEl; break; }
      }
      scrollMemo = sc ? { el: sc, baseEl: ctx.baseEl } : { none: true, root: ctx.root, n: cands.length };
    }
    if (sc) {
      const b0 = base(ctx);
      let hbIn = null;
      textNodes(sc, n => KEYWORDS.test(n.nodeValue)).forEach(n => {
        let e = n.parentElement;
        for (let up = 0; e && up < 4 && sc.contains(e); up++, e = e.parentElement) {
          const t = compact(e.textContent);
          if (t.length > 60) break;
          if (COLS.some(c => c.test(t))) { const bt = e.getBoundingClientRect().bottom - b0; if (hbIn === null || bt > hbIn) hbIn = bt; break; }
        }
      });
      // only treat it as a header if it's near the top of the content
      ctx.headInBox = hbIn !== null && hbIn < 200 ? hbIn : null;
      dlog("Header copy inside scroll box: " + (ctx.headInBox === null ? "no" : "yes, ends at " + Math.round(ctx.headInBox) + "px"));
    }
    if (!sc) collect(ctx, store);

    if (sc) {
      const orig = sc.scrollTop;
      veil(ctx, true);
      try {
      store = newStore();
      setTop(sc, 0);
      await settle(ctx, store);
      let guard = 0;
      while (guard++ < 4000) {
        const before = sc.scrollTop;
        const rowH = store.bits.length ? Math.max(12, store.bits[store.bits.length - 1].h * 1.5) : 20;
        // skip ahead over rows already read in one unbroken run from here (the grid keeps drawn rows),
        // but never jump over a gap – rows further down may have been drawn earlier with unread rows in between
        const covered = coveredTo(store, before, Math.max(rowH * 3, 60));
        setTop(sc, Math.max(before + Math.max(40, Math.floor(sc.clientHeight * 0.85)), covered - Math.floor(sc.clientHeight * 0.25)));
        if (sc.scrollTop === before) {
          // at the bottom – wait in case more rows are loading from the server
          const h0 = sc.scrollHeight, t0 = Date.now();
          while (sc.scrollHeight <= h0 + 2 && Date.now() - t0 < 4000) { await wait(250); collect(ctx, store); }
          if (sc.scrollHeight > h0 + 2) continue;
          break;
        }
        {
          const gap = Math.max(rowH * 3, 60);
          await settle(ctx, store, sc.scrollTop + sc.clientHeight > coveredTo(store, sc.scrollTop, gap) + rowH);
          // still nothing new where rows should be? nudge the box so the grid notices the scroll
          if (sc.scrollTop + sc.clientHeight > coveredTo(store, sc.scrollTop, gap) + rowH * 2) {
            setTop(sc, sc.scrollTop - 2); await wait(120); setTop(sc, sc.scrollTop + 2);
            await settle(ctx, store, true);
          }
        }
        if (progress) progress(parseBits(store.bits, false).length, Math.min(1, (sc.scrollTop + sc.clientHeight) / sc.scrollHeight));
        if (guard % 5 === 1) dlog("  step " + guard + ": top=" + sc.scrollTop + "/" + sc.scrollHeight + " · cells=" + store.bits.length + " · rows=" + parseBits(store.bits, false).length);
      }
      await settle(ctx, store);
      setTop(sc, orig);
      } finally { veil(ctx, false); }
      lastInfo = "";
    } else {
      lastInfo = "";
    }
    const rows = parseBits(store.bits, !sc);
    if (!sc) dlog("No scroll box used – read what's drawn (" + cands.length + " scrollable boxes tested)");
    dlog("Finished: " + rows.length + " rows · months: " + Array.from(new Set(rows.map(r => r.month))).filter(Boolean).slice(0, 14).join(", "));
    if (!rows.length) return null;
    return {
      rows, hasUnits: !!ctx.heads.units,
      splits: SPLITS.filter(s => ctx.heads[s.key]).map(s => s.key),
      scrollH: sc ? sc.scrollHeight : 0
    };
  }

  // Cheap check between full reads: has the grid changed (filters, selectors)?
  const rowKey = r => [r.units].concat(PERIODS.map(p => r.v[p.key])).join("|");   // values only – merged labels may be off-screen
  function looksChanged(d) {
    if (d && d.model) { const f = modelGrids()[0]; return !!f && sigOf(f.g) !== modelSig; }
    const ctx = locate();
    if (!ctx) return false;
    const sc = scrollMemo && scrollMemo.el;
    if (sc && scrollMemo.baseEl) ctx.baseEl = scrollMemo.baseEl;
    if (!sc) ctx.clip = scrollCandidates(ctx);
    const store = { bits: [], seen: new Map() };
    collect(ctx, store);
    const known = new Set(d.rows.map(rowKey));
    const vis = parseBits(store.bits, false);
    return vis.some(r => !known.has(rowKey(r)));
  }

  /* ================= RENDER ================= */
  let chart = null, current = null, lastSig = "";

  function kind(key) {
    const txt = current.rows.map(r => (r.raw && r.raw["v" + key]) || "").join(" ");
    if (/%/.test(txt)) return "pct";
    const cur = txt.match(/[$£€]/);
    return cur ? cur[0] : "count";
  }
  const countShort = v => { const a = Math.abs(v); return a >= 1e6 ? (v / 1e6).toFixed(2) + "M" : a >= 1e4 ? (v / 1e3).toFixed(1) + "K" : count(v); };
  function fmtK(k, v, short) {
    if (v === null || v === undefined || isNaN(v)) return "–";
    if (k === "pct") return v.toFixed(Math.abs(v) >= 10 ? 1 : 2) + "%";
    if (k === "count") return short && Math.abs(v) >= 1e4 ? countShort(v) : count(v);
    const s = short && Math.abs(v) >= 1000 ? moneyShort(v) : money(v, Math.abs(v) < 100 ? 2 : 0);
    return s.replace("$", k);
  }
  const axisK = k => v => k === "pct" ? v + "%" : k === "count" ? countShort(v) : moneyAxis(v).replace("$", k);
  // totals for $ and counts, averages for percentages
  const aggK = (k, arr, avg) => { const v = arr.filter(x => x !== null && x !== undefined && !isNaN(x)); if (!v.length) return null; const s = v.reduce((a, b) => a + b, 0); return k === "pct" || avg ? s / v.length : s; };
  function change(k, v, c, lowerBetter) {
    if (v === null || c === null || v === undefined || c === undefined) return { cls: "flat", txt: "–" };
    const d = k === "pct" ? v - c : (c ? v / c - 1 : null);
    if (d === null) return { cls: "flat", txt: "–" };
    if (Math.abs(d) < (k === "pct" ? 0.005 : 0.0005)) return { cls: "flat", txt: "no change" };
    const good = d === 0 ? null : (d > 0) !== !!lowerBetter;
    return { cls: good === null ? "flat" : good ? "up" : "down",
             txt: (d > 0 ? "▲ +" : d < 0 ? "▼ " : "") + (k === "pct" ? d.toFixed(2) + " pts" : (d * 100).toFixed(1) + "%") };
  }
  const DAY = 864e5;
  const dayDate = d => new Date(d * DAY);
  const dayLbl = d => { const x = dayDate(d); return x.getUTCDate() + " " + cap(MONTHS[x.getUTCMonth()]); };
  const dayLong = d => { const x = dayDate(d); return x.getUTCDate() + " " + cap(MONTHS[x.getUTCMonth()]) + " " + x.getUTCFullYear(); };
  const PALETTE = ["#7C5CFF", "#12A594", "#E5484D", "#F59E0B", "#3B82F6", "#EC4899", "#0F172A", "#84CC16"];
  const TT = { backgroundColor: "#14161f", padding: 10, cornerRadius: 10, titleFont: { weight: "600" }, bodySpacing: 5, boxPadding: 4, usePointStyle: true };
  const AX = { color: "#6b7080", font: { size: 11 } };
  function segButtons(sel, items, cur, onPick) {
    const seg = $(sel);
    seg.innerHTML = "";
    items.forEach(it => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = it.name; b.setAttribute("data-k", it.key);
      b.classList.toggle("on", it.key === cur);
      b.onclick = () => onPick(it.key);
      seg.appendChild(b);
    });
  }

  const COLORS3 = ["#7C5CFF", "#12A594", "#E5484D", "#F59E0B", "#3B82F6", "#EC4899"];
  const RANGES = {
    day:   [{ key: "7", n: 7, name: "7 days" }, { key: "28", n: 28, name: "28 days" }, { key: "90", n: 90, name: "90 days" }, { key: "365", n: 365, name: "12 months" }],
    month: [{ key: "1", n: 1, name: "Month" }, { key: "3", n: 3, name: "3 months" }, { key: "6", n: 6, name: "6 months" }, { key: "12", n: 12, name: "12 months" }]
  };
  const GROUPS = {
    day:   [{ key: "day", name: "Daily" }, { key: "week", name: "Weekly" }, { key: "month", name: "Monthly" }],
    month: [{ key: "month", name: "Monthly" }, { key: "quarter", name: "Quarterly" }]
  };
  const state = { range: null, group: null };
  let charts = [];

  function buildModel() {
    const metrics = PERIODS.filter(p => current.rows.some(r => r.v[p.key] !== null)).map((p, i) => ({ ...p, kind: kind(p.key), color: COLORS3[i % 6] }));
    const days = current.rows.map(r => parseDay(r.date || ""));
    const daily = days.filter(d => d !== null).length >= current.rows.length * 0.8;
    const by = new Map();
    current.rows.forEach((r, i) => {
      let k = null;
      if (daily) k = days[i];
      else { const pm = parseMonth(r.date || ""); if (pm) k = pm.y * 12 + pm.m; }
      if (k === null) return;
      let b = by.get(k);
      if (!b) by.set(k, b = { k, vals: {} });
      metrics.forEach(p => { if (r.v[p.key] !== null) (b.vals[p.key] = b.vals[p.key] || []).push(r.v[p.key]); });
    });
    const pts = Array.from(by.values()).sort((a, b) => a.k - b.k);
    pts.forEach(b => { b.val = {}; metrics.forEach(p => { b.val[p.key] = aggK(p.kind, b.vals[p.key] || []); }); });
    return { metrics, pts, unit: daily ? "day" : "month" };
  }
  const ymOf = k => ({ y: Math.floor(k / 12), m: k % 12 });
  function bucketOf(unit, group, k) {
    if (unit === "day") {
      if (group === "day") return k;
      const d = dayDate(k);
      if (group === "week") return k - ((d.getUTCDay() + 6) % 7);
      return d.getUTCFullYear() * 12 + d.getUTCMonth();
    }
    return group === "quarter" ? k - (k % 3) : k;
  }
  function bucketLabel(unit, group, b) {
    if (unit === "day" && group === "day") return dayLbl(b);
    if (unit === "day" && group === "week") return "w/c " + dayLbl(b);
    const ym = ymOf(b);
    if (group === "quarter") return "Q" + (Math.floor(ym.m / 3) + 1) + " '" + String(ym.y).slice(2);
    return shortMonth(ym);
  }
  const rangeLabel = (unit, a, b) => unit === "day" ? dayLong(a) + " – " + dayLong(b) :
    (a === b ? longMonth(ymOf(a)) : shortMonth(ymOf(a)) + " – " + shortMonth(ymOf(b)));

  // shades the latest range (and faintly the one before it) behind the line
  const shade = {
    id: "ttShade",
    beforeDatasetsDraw(c) {
      const o = c.options.plugins.ttShade;
      if (!o) return;
      const x = c.scales.x, a = c.chartArea, n = c.data.labels.length;
      const half = n > 1 ? (x.getPixelForValue(1) - x.getPixelForValue(0)) / 2 : 20;
      const box = (from, to, col) => {
        if (from === null || from === undefined || from < 0 || to < from) return;
        const l = Math.max(a.left, x.getPixelForValue(from) - half), r = Math.min(a.right, x.getPixelForValue(to) + half);
        c.ctx.save(); c.ctx.fillStyle = col; c.ctx.fillRect(l, a.top, r - l, a.bottom - a.top); c.ctx.restore();
      };
      box(o.pfrom, o.pto, "rgba(20,22,31,.04)");
      box(o.from, n - 1, o.color);
    }
  };

  function buildControls() {}

  function render() {
    const m = buildModel(), unit = m.unit;
    if (!m.metrics.length || !m.pts.length) { msg("No metric values found under the column headers." + dateHint()); return; }
    if (!RANGES[unit].some(r => r.key === state.range)) state.range = RANGES[unit][unit === "day" ? 1 : 0].key;
    if (!GROUPS[unit].some(g => g.key === state.group)) state.group = GROUPS[unit][0].key;
    segButtons('[data-ctl="range"]', RANGES[unit], state.range, k => { state.range = k; render(); });
    segButtons('[data-ctl="group"]', GROUPS[unit], state.group, k => { state.group = k; render(); });

    const n = RANGES[unit].find(r => r.key === state.range).n;
    const end = m.pts[m.pts.length - 1].k, start = end - n + 1, pstart = start - n, pend = start - 1;
    const inR = p => p.k >= start && p.k <= end, inP = p => p.k >= pstart && p.k <= pend;
    const hasPrev = m.pts[0].k <= pstart;
    $(".cc-sub").textContent = m.metrics.length + (m.metrics.length === 1 ? " metric · " : " metrics · ") + (unit === "day" ? "daily" : "monthly") + " data · " + current.rows.length + " grid rows";
    msg(lastInfo || "");

    // buckets for the chart
    const bmap = new Map();
    m.pts.forEach(p => {
      const b = bucketOf(unit, state.group, p.k);
      let o = bmap.get(b);
      if (!o) bmap.set(b, o = { b, vals: {}, first: p.k });
      m.metrics.forEach(q => { if (p.val[q.key] !== null) (o.vals[q.key] = o.vals[q.key] || []).push(p.val[q.key]); });
    });
    const buckets = Array.from(bmap.values()).sort((a, b) => a.b - b.b);
    const sb = bucketOf(unit, state.group, start), psb = bucketOf(unit, state.group, Math.max(m.pts[0].k, pstart));
    const fromIdx = buckets.findIndex(o => o.b >= sb);
    const pFromIdx = hasPrev ? buckets.findIndex(o => o.b >= psb) : -1;

    charts.forEach(c => c.destroy()); charts = [];
    const rows = $(".tt-rows");
    rows.innerHTML = "";
    const per = unit === "day" ? "day" : "month";
    m.metrics.forEach(q => {
      const cur = aggK(q.kind, m.pts.filter(inR).map(p => p.val[q.key]), isAvg(q.key));
      const prev = hasPrev ? aggK(q.kind, m.pts.filter(inP).map(p => p.val[q.key]), isAvg(q.key)) : null;
      const ch = change(q.kind, cur, prev, LOWER_BETTER.has("v" + q.key));
      const inPts = m.pts.filter(inR).filter(p => p.val[q.key] !== null);
      const avg = inPts.length ? inPts.reduce((a, p) => a + p.val[q.key], 0) / inPts.length : null;
      let peak = null;
      inPts.forEach(p => { if (!peak || p.val[q.key] > peak.val[q.key]) peak = p; });
      const peakLbl = peak ? (unit === "day" ? dayLbl(peak.k) : shortMonth(ymOf(peak.k))) : "–";
      const row = document.createElement("div");
      row.className = "tt-row";
      row.innerHTML = '<div class="tt-card" style="--c:' + q.color + '"><div class="lbl">' + esc(q.name) + (isAvg(q.key) ? ' <span style="font-weight:400;opacity:.7">· ' + (unit === "day" ? "daily" : "monthly") + ' avg</span>' : '') + '</div>' +
        '<div class="val">' + fmtK(q.kind, cur, true) + '</div>' +
        '<div class="chg ' + ch.cls + '">' + ch.txt + ' <span>' + (hasPrev ? 'vs previous ' + (n === 1 ? per : n + ' ' + per + 's') + ' (' + fmtK(q.kind, prev, true) + ')' : 'no earlier period to compare') + '</span></div>' +
        '<div class="rng">' + esc(rangeLabel(unit, Math.max(start, m.pts[0].k), end)) + '</div>' +
        '<div class="stats"><div>Avg per ' + per + '<b>' + fmtK(q.kind, avg, true) + '</b></div><div>Peak ' + per + '<b>' + esc(peakLbl) + '</b></div></div></div>' +
        '<div class="tt-chart"><canvas></canvas></div>';
      rows.appendChild(row);
      const data = buckets.map(o => aggK(q.kind, o.vals[q.key] || [], isAvg(q.key)));
      charts.push(new Chart(row.querySelector("canvas"), {
        type: "line",
        data: { labels: buckets.map(o => bucketLabel(unit, state.group, o.b)),
          datasets: [{ label: q.name, data, borderColor: q.color, backgroundColor: q.color + "1F", fill: true, borderWidth: 2,
            tension: 0.3, pointRadius: buckets.length > 60 ? 0 : 2.5, pointHoverRadius: 4, pointBackgroundColor: q.color, spanGaps: true }] },
        plugins: [shade],
        options: {
          responsive: true, maintainAspectRatio: false, animation: { duration: 400 },
          interaction: { mode: "index", intersect: false },
          plugins: { legend: { display: false }, ttShade: { from: fromIdx, pfrom: pFromIdx, pto: fromIdx - 1, color: q.color + "14" },
            tooltip: { ...TT, callbacks: { label: c => " " + q.name + ": " + fmtK(q.kind, c.parsed.y) } } },
          scales: {
            x: { grid: { display: false }, border: { display: false }, ticks: { ...AX, maxRotation: 0, autoSkip: true, maxTicksLimit: 10 } },
            y: { beginAtZero: q.kind !== "pct", grid: { color: "#eceef3" }, border: { display: false }, ticks: { ...AX, maxTicksLimit: 4, callback: axisK(q.kind) } }
          }
        }
      }));
    });
  }

  /* ================= REFRESH LOOP ================= */
  // loading screen: the chart only appears once every row has been read
  function showLoad(title, frac, note) {
    const L = $(".cc-load");
    L.classList.add("show");
    if (title) L.querySelector(".t").textContent = title;
    const bar = L.querySelector(".bar");
    bar.classList.toggle("indet", frac === null || frac === undefined);
    bar.querySelector("i").style.width = frac === null || frac === undefined ? "" : Math.round(frac * 100) + "%";
    if (note !== undefined) L.querySelector(".n").textContent = note;
  }
  const hideLoad = () => $(".cc-load").classList.remove("show");

  let busy = false, pending = false;
  async function fullRefresh() {
    if (busy) { pending = true; return !!current; }
    busy = true;
    let d = null;
    showLoad(current ? "Refreshing data…" : "Loading data…", null, "Reading the grid");
    try {
      d = await readAll((n, f) => showLoad(null, f, Math.round(f * 100) + "% · " + count(n) + " rows read"));
    } catch (e) { msg("Error reading grid: " + e.message); }
    if (d) {
      current = d;
      const sig = JSON.stringify(d.rows), same = sig === lastSig;
      // a re-read that found nothing new: keep the chart as it is and check less often (30s, 1, 2, 4… up to 5 minutes)
      quiet = same ? Math.min(quiet ? quiet * 2 : 30000, 300000) : 0;
      quietUntil = Date.now() + quiet;
      lastSig = sig;
      if (!same) try { render(); } catch (e) { msg("Chart error: " + e.message); }
      hideLoad();
    } else if (current) { hideLoad(); if (modelDiagMsg) msg(modelDiagMsg); }
    else showLoad("Loading data…", null, "Looking for the grid");
    await wait(400);                     // let the grid settle after scrolling back
    busy = false;
    if (pending) { pending = false; setTimeout(check, 300); }
    return !!d;
  }

  // The chart holds its data and only re-reads the grid when the grid's values really change (a filter or
  // selector), not when the page is resized or the grid redraws. data-refresh="manual" turns automatic
  // re-reading off; "Refresh data" at the bottom of the chart always re-reads on demand.
  const AUTO = (phAttr("data-refresh") || "auto").trim().toLowerCase() !== "manual";
  let quiet = 0, quietUntil = 0, resizedAt = 0, confirmT = null;
  function check(confirmed) {
    if (busy || !current || !AUTO) return;
    if (Date.now() < quietUntil || Date.now() - resizedAt < 2500) return;     // just resized: let the grid settle
    try {
      if (!looksChanged(current)) return;
      // ask again a moment later – a grid half-way through redrawing can look different for an instant
      if (confirmed !== true) { clearTimeout(confirmT); confirmT = setTimeout(() => check(true), 1500); return; }
      fullRefresh();
    } catch (e) {}
  }

  let watching = false;
  function watch() {
    if (watching) return;
    watching = true;
    const rb = document.createElement("button");
    rb.type = "button"; rb.textContent = "\u21bb Refresh data"; rb.title = "Read the grid again";
    rb.style.cssText = "position:absolute;right:14px;bottom:6px;z-index:6;font:11px/1.4 inherit;color:#6b7080;background:rgba(255,255,255,.85);border:0;border-radius:6px;padding:2px 6px;cursor:pointer";
    rb.onclick = async () => { quiet = 0; quietUntil = 0; await fullRefresh(); settleDraw(); };
    wrap.appendChild(rb);
    const sized = () => { resizedAt = Date.now(); };
    window.addEventListener("resize", sized);
    try { new ResizeObserver(sized).observe(wrap); } catch (e) {}
    let t;
    const bump = () => { if (busy) return; clearTimeout(t); t = setTimeout(check, 600); };
    try {
      new MutationObserver(muts => { if (muts.some(m => !wrap.contains(m.target))) bump(); })
        .observe(document.body, { childList: true, subtree: true, characterData: true });
    } catch (e) {}
    setInterval(check, 8000);
  }

  // MicroStrategy can still be filling in (or filtering) the grid when the page first opens. Before showing
  // anything, read its in-memory data twice, a second apart, and only go ahead once both reads agree.
  const dataSig = () => { try { const m = readModel(); return m ? JSON.stringify(m.rows) : ""; } catch (e) { return ""; } };
  async function steady() {
    const a = dataSig(); if (!a) return true;
    await wait(1000);
    return dataSig() === a;
  }
  // Then keep checking for a minute after the chart appears (and after each Refresh): memory only, no scrolling.
  let settleT = [];
  function settleDraw() {
    settleT.forEach(clearTimeout);
    settleT = [1500, 3000, 6000, 10000, 15000, 25000, 40000, 60000].map(ms => setTimeout(() => {
      if (busy) return;
      const s = dataSig();
      if (s && s !== lastSig) fullRefresh();
    }, ms));
  }

  function start() {
    if (!wrap && !claimWrap()) { setTimeout(start, 500); return; }
    buildControls();
    try { lockPage(); } catch (e) {}
    let tries = 0, waits = 0;
    const attempt = async () => {
      if (waits < 10 && !(await steady())) { waits++; showLoad("Loading data…", null, "Waiting for the grid to finish loading"); setTimeout(attempt, 300); return; }
      if (await fullRefresh()) { watch(); settleDraw(); return; }
      if (++tries === (MODEL_ONLY ? 6 : 30)) {
        hideLoad();
        msg(modelDiagMsg || NOT_FOUND);
        $(".cc-sub").textContent = "No grid found – still watching";
        watch();
        const retry = setInterval(async () => { if (!busy && await fullRefresh()) { clearInterval(retry); settleDraw(); } }, 5000);
        return;
      }
      setTimeout(attempt, 500);
    };
    attempt();
  }

  function loadChartJs(i) {
    if (window.Chart) return start();
    if (i >= CHART_JS_SOURCES.length) {
      claimWrap();
      msg("Chart.js couldn't be loaded, or the file didn't match its expected fingerprint, so it wasn't run.");
      return;
    }
    const s = document.createElement("script");
    s.src = CHART_JS_SOURCES[i];
    s.integrity = CHART_JS_INTEGRITY;      // reject the file if it has been altered
    s.crossOrigin = "anonymous";           // required for the integrity check; sends no cookies
    s.onload = () => (window.Chart ? start() : loadChartJs(i + 1));
    s.onerror = () => { s.remove(); loadChartJs(i + 1); };
    document.head.appendChild(s);
  }
  loadChartJs(0);
})();
