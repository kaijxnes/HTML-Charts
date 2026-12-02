# HTML charts in MicroStrategy: the field guide

How to get a JavaScript chart running properly in a MicroStrategy (MSTR) dashboard HTML container, and how to fix each problem you'll hit. Everything here was learnt the hard way on real dashboards. It applies to the HTML Charts library and to any custom chart written in the same style.

Each fix gives the **symptom**, the **cause** and **exactly what to change**, with code you can copy.

Contents
1. [The setup that works](#1-the-setup-that-works)
2. [How MicroStrategy holds grid data](#2-how-microstrategy-holds-grid-data)
3. [Reading the data](#3-reading-the-data)
4. [Knowing the data is complete](#4-knowing-the-data-is-complete)
5. [Stopping the page jumping around](#5-stopping-the-page-jumping-around)
6. [First load: partial or blank until Refresh](#6-first-load-partial-or-blank-until-refresh)
7. [Sizing to the container](#7-sizing-to-the-container)
8. [Column names that won't match](#8-column-names-that-wont-match)
9. [Dates and metrics](#9-dates-and-metrics)
10. [Loading the script: 404s, caching and SRI](#10-loading-the-script-404s-caching-and-sri)
11. [Debugging](#11-debugging)
12. [Checklist for a new chart](#12-checklist-for-a-new-chart)

---

## 1. The setup that works

**Container:** an HTML container set to **HTML Text** (not iFrame). In iFrame mode the code runs in its own page and can't see the dashboard, so it finds no grid.

**Grid:** put the grid the chart reads on the same dashboard page. It can be small, or behind the chart. The chart reads MicroStrategy's data for it, not what's visible.

**Snippet:**

```html
<div data-chart-embed="time-series-stack" style="height:100%;overflow:hidden"
     data-columns='{"date":"Your Date Header","v1":"Your Metric"}'
     data-date-format="DD/MM"
     data-read="model"
     data-refresh="manual"
     data-hide-while-reading="false"></div>
<script>
(function () {
  var s = document.createElement("script");
  s.src = "https://viz.kaijxnes.com/charts/time-series-stack-1.5.10.js?v=3";
  s.integrity = "sha384-…";
  s.crossOrigin = "anonymous";
  document.head.appendChild(s);
})();
</script>
```

| Setting | Why |
|---|---|
| `style="height:100%;overflow:hidden"` | fill the container, and never push it bigger |
| `data-read="model"` | read MicroStrategy's in-memory data only; never scroll the grid on screen |
| `data-refresh="manual"` | read once on load (plus the first-load checks in §6), then only when *Refresh data* is pressed |
| `data-hide-while-reading="false"` | never hide the grid |
| `data-date-format` | pin the date format when it has no year or is ambiguous (§9) |

**Paste-in alternative:** instead of loading the script, paste `<script>` + the whole chart file + `</script>` under the placeholder. Nothing is fetched, so there are no 404s or caching problems. This is the most reliable option in locked-down environments.

---

## 2. How MicroStrategy holds grid data

MicroStrategy keeps every grid's **full** result set in memory, whatever is on screen. Every widget is registered in `mstrmojo.all`, and a grid widget (script class `mstrmojo.vi.ui.rw.Xtab`, or `DocXtab` in documents) has a `gridData` object:

| Path | What it is |
|---|---|
| `gridData.gsi.rows[i].n` | name of row attribute *i* (e.g. `"Date"`, `"Region"`) |
| `gridData.gts.row[i].n` / `.es[]` | the attribute's **displayed** name, and its list of elements (`es[k].n` = element name) |
| `gridData.ghs.rhs.items[r].items[]` | header cells for row *r*: `.ui` = attribute index, `.idx` = element index, `.v` = text (may be blank, see §3.3) |
| `gridData.ghs.chs.items[last].items[].v` | metric names (the last column-header row) |
| `gridData.gvs.items[r].items[]` | value cells for row *r*: `.v` = formatted text, `.rv` = raw number, `.pi.top.ci` = metric column index |
| `gridData.rw.row.tc` | total number of rows in the grid's result |

`mstrmojo` may live on the top window rather than the container's, so always check both:

```js
function mstrAll() {
  let mm = null;
  try { mm = window.mstrmojo; } catch (e) {}
  try { if ((!mm || !mm.all) && window.top.mstrmojo) mm = window.top.mstrmojo; } catch (e) {}
  return mm && mm.all ? mm.all : null;
}
```

**Probe:** to see what's there, paste this into a spare HTML container and read the output:

```html
<pre id="probe" style="font:11px monospace;white-space:pre-wrap"></pre>
<script>
setTimeout(function () {
  var all = (window.mstrmojo && mstrmojo.all) || (window.top.mstrmojo && window.top.mstrmojo.all) || {}, out = [];
  for (var id in all) { var g; try { g = all[id].gridData; } catch (e) {} if (!g || !g.ghs) continue;
    var a = ((g.gsi && g.gsi.rows) || []).map(function (x) { return x && x.n; });
    var ch = (g.ghs.chs && g.ghs.chs.items) || [], m = ch.length ? ch[ch.length - 1].items.map(function (c) { return c.v; }) : [];
    out.push(id + ": [" + a.join(", ") + "] metrics [" + m.join(", ") + "] rows " + (g.gvs.items || []).length + " tc " + (g.rw && g.rw.row && g.rw.row.tc)); }
  document.getElementById("probe").textContent = out.join("\n") || "No grids found";
}, 3000);
</script>
```

---

## 3. Reading the data

### 3.1 Only ~50 rows read from a grid of thousands
- **Symptom:** "Read 49 rows" when the grid has 1,995.
- **Cause:** reading the grid's HTML only gets the rows MicroStrategy has drawn. Big grids are virtualised, so only what's on screen exists in the page.
- **Fix:** read `gridData` (§2) instead. Set `data-read="model"`.

### 3.2 The reader, in short

```js
// find the grid whose attribute + metric names match the chart's columns
for (const id in all) {
  const g = all[id] && all[id].gridData;
  if (!g || !g.ghs || !g.ghs.rhs || !g.gvs) continue;
  const attrs = (g.gsi.rows || []).map(a => a && a.n);
  const mets  = g.ghs.chs.items[g.ghs.chs.items.length - 1].items.map(c => c.v);
  // …match wanted columns against attrs / mets (see §8), keep the best-scoring grid…
}
// then, for each row r:
const hc = g.ghs.rhs.items[r].items;           // header cells → labels, by c.ui (attribute index)
const vc = g.gvs.items[r].items;               // value cells → by c.pi.top.ci (metric index)
const num = c => c.rv != null && c.rv !== "" && !isNaN(+c.rv) ? +c.rv : parseNum(c.v);
```

Notes:
- Use the **raw value** `rv` where present; fall back to parsing the formatted `v`.
- Index values by `pi.top.ci`, not by position: cells can be missing.
- If a header cell's text is blank, it may be a **merged cell**: the label carries down from the row above. Keep a `prev` label per attribute.
- If there are several matching grids (the same grid can be registered twice), keep the best match, then the one with the most rows.

### 3.3 Only the first few dates show, but every row was read
- **Symptom:** "Read 1,995 rows" but the chart shows 3 days. Pressing Refresh after scrolling the grid fixes it.
- **Cause:** MicroStrategy fills in a row's **labels** (`ghs.rhs` header text) only once that row has been drawn. Undrawn rows have values but blank labels, so they all collapse onto a few dates.
- **Fix:** two parts.
  1. Fall back to the element list: if a header cell's `v` is blank but it has `ui` and `idx`, the label is `gts.row[ui].es[idx].n`.
  2. If more than one row still has no labels, do a **label warm-up**: scroll the grid's **own** scroll box through once, put it back, and read again. Never scroll the page (the page lock in §5 protects it anyway).

```js
async function warmGrid() {
  for (const x of document.querySelectorAll('[class*="mstrmojo-Xtab"], [class*="mstrmojo-DocXtab"]')) {
    if (wrap.contains(x) || x.contains(wrap)) continue;          // not our own chart
    const boxes = [x, ...x.querySelectorAll("*")].filter(e =>
      e.scrollHeight > e.clientHeight + 4 && e.clientHeight > 20 && /(auto|scroll|hidden)/.test(getComputedStyle(e).overflowY));
    for (const b of boxes.slice(0, 3)) {
      const top0 = b.scrollTop, step = Math.max(40, b.clientHeight * 0.9);
      for (let y = 0; y <= b.scrollHeight; y += step) { b.scrollTop = y; await new Promise(r => setTimeout(r, 90)); }
      b.scrollTop = b.scrollHeight; await new Promise(r => setTimeout(r, 150));
      b.scrollTop = top0;                                         // put it back
    }
  }
  await new Promise(r => setTimeout(r, 250));
}
```

Only warm up when labels are actually missing. It's a one-off, not part of every read.

### 3.4 Total rows inflate a date
- **Symptom:** the first date or month is hugely higher than the rest.
- **Cause:** the grand-total row has no labels of its own. With carry-down labels (§3.2), it got attached to the date above it.
- **Fix:** skip a row when either:
  - an attribute label matches `/total/i`, or
  - it has **no labels of its own** (don't carry labels down onto it).

  Then, as a safety net, check the first and last row: if one row's value equals the sum of all the others (within 0.2%), it's a grand total, so drop it.

### 3.5 Crash: "Cannot read properties of undefined (reading 'includes')"
- **Cause:** the chart expected a field (e.g. `periods`, `hasCost`) that the in-memory reader didn't return. The on-screen reader used to return it.
- **Fix:** the in-memory reader must return **exactly the same shape** as the chart's original reader. Check every field `render()` uses.

---

## 4. Knowing the data is complete

### 4.1 Wait for every row
`gridData.rw.row.tc` is the total row count. If `gvs.items.length < tc`, the grid is still loading (or uses incremental fetch). Don't draw; show "Waiting for the whole grid: x of y rows loaded". If it never completes, turn off **incremental fetch** on the grid.

### 4.2 Don't block on totals that can't add up
- **Symptom:** the chart stops loading, saying the rows don't add up to the total.
- **Cause:** unique counts (players, customers), averages and rates never add up to their total row. A distinct count of players across 30 days is not the sum of the daily counts.
- **Fix:** compare rows against the grand total only as a **note** in Read details, never as a reason not to draw.

---

## 5. Stopping the page jumping around

### 5.1 The whole page bounces; the toolbar gets cut off
- **Cause:** scrolling a grid to read it also scrolled the page and the boxes the chart sits in, because `scrollIntoView`, focus and scroll anchoring all bubble up.
- **Fix:** add a **page lock**: a capture-phase scroll listener that puts the page (and every box containing the chart) back where it was. If the viewer has just used the wheel, touch, keys or mouse, it leaves their scroll alone.

```js
function lockPage() {
  if (lockPage.on) return; lockPage.on = true;
  let userAt = 0; const mark = () => { userAt = Date.now(); };
  ["wheel", "touchstart", "touchmove", "keydown", "mousedown"].forEach(t =>
    window.addEventListener(t, mark, { capture: true, passive: true }));
  const root = document.scrollingElement || document.documentElement, saved = new Map();
  const guarded = el => el === root || el === document.documentElement || el === document.body || (el.contains && el.contains(wrap));
  const keep = el => saved.set(el, [el.scrollTop, el.scrollLeft]);
  [root, document.documentElement, document.body].forEach(keep);
  for (let e = wrap.parentElement; e; e = e.parentElement) keep(e);
  document.addEventListener("scroll", ev => {
    const el = ev.target === document ? root : ev.target;
    if (!guarded(el)) return;
    if (Date.now() - userAt < 1200) { keep(el); return; }       // the viewer scrolled: fine
    const s = saved.get(el); if (!s) { keep(el); return; }
    if (el.scrollTop !== s[0] || el.scrollLeft !== s[1]) { el.scrollTop = s[0]; el.scrollLeft = s[1]; }
  }, true);
}
```

### 5.2 The grid scrolls endlessly
- **Cause:** a fallback reader scrolled the grid to load rows, and a retry loop kept doing it.
- **Fix:** read the in-memory data (`data-read="model"`), which never scrolls. Cap retries, and stop them once a read succeeds.

### 5.3 The chart keeps re-reading and redrawing
- **Cause:** a `MutationObserver` and a timer re-read whenever MicroStrategy changed the page. Drawing the chart changes the page, so it re-read itself in a loop.
- **Fix:**
  - Read once, then only on *Refresh data* (`data-refresh="manual"`).
  - When you do re-read, compare a signature (`JSON.stringify(rows)`) and redraw only if it changed.
  - Remove `MutationObserver`s and intervals from custom charts.

### 5.4 The container grows every time the chart draws
- **Cause:** the chart's content pushed its box bigger, which made MicroStrategy re-lay the page.
- **Fix:** put `overflow:hidden; min-height:0` on the chart's outer box and on the placeholder.

---

## 6. First load: partial or blank until Refresh

- **Symptom:** on first load the chart is blank, shows a few rows, or shows the wrong numbers. Pressing Refresh fixes it.
- **Cause:** the dashboard is still loading, or still applying filters, when the chart first reads. With manual refresh it never looks again.
- **Fix:** two steps.
  1. **Steady:** before the first draw, read twice a second apart, and only go ahead once both reads agree.
  2. **Settle:** for a minute after drawing (and after each Refresh), re-check the in-memory data on a backing-off schedule. This is memory only, with no scrolling. Redraw if it changed.

```js
const dataSig = () => { try { const m = readModel(); return m ? JSON.stringify(m.rows) : ""; } catch (e) { return ""; } };
async function steady() {
  const a = dataSig(); if (!a) return true;               // nothing yet: let the normal read handle it
  await new Promise(r => setTimeout(r, 1000));
  return dataSig() === a;
}
let settleT = [];
function settle() {
  settleT.forEach(clearTimeout);
  settleT = [1500, 3000, 6000, 10000, 15000, 25000, 40000, 60000].map(ms => setTimeout(() => {
    if (busy) return;
    const s = dataSig();
    if (s && s !== lastSig) refresh();                    // lastSig = signature of what's drawn
  }, ms));
}
// start:  if (waits < 10 && !(await steady())) { waits++; setTimeout(attempt, 300); return; }
//         if (await refresh()) settle();
// button: refreshBtn.onclick = async () => { await refresh(); settle(); };
```

---

## 7. Sizing to the container

### 7.1 Chart shrinks into the top-left corner (dashboard zoom)
- **Symptom:** the chart's frame (title, cards, footer) fills the container, but the plot sits small in the top-left, with white space at the bottom and right.
- **Cause:** MicroStrategy zooms the whole dashboard to fit the screen with a CSS `transform: scale(…)`. Chart.js sizes itself from `getBoundingClientRect()`, which returns zoomed on-screen pixels. The canvas is set to the zoomed size and then zoomed again, so it's scaled twice.
- **Fix:** turn off Chart.js's own resizing and size it from the box's **layout** size (`clientWidth`/`clientHeight`), which the zoom doesn't affect.

```js
// Chart.js options
responsive: false, maintainAspectRatio: false,

// CSS: the plot box is a flex child; the canvas sits at its top-left
// .plot { position: relative; flex: 1 1 0; min-height: 200px; min-width: 0; overflow: hidden; }
// .plot canvas { position: absolute; left: 0; top: 0; }

let lastBox = "";
function sizeChart(force) {
  if (!chart) return;
  const box = plotBox, w = box.clientWidth, h = box.clientHeight;
  if (!w || !h) return;
  const k = w + "x" + h; if (k === lastBox && !force) return; lastBox = k;
  chart.resize(w, h);
}
new ResizeObserver(() => sizeChart()).observe(plotBox);
window.addEventListener("resize", () => sizeChart());
[300, 1000, 2500, 5000].forEach(ms => setTimeout(() => sizeChart(true), ms));
// and call sizeChart(true) after every chart.update()
```

How to spot it: hover on a debug line showing the size from `getBoundingClientRect()` next to `clientWidth`. If they differ by a constant ratio (e.g. 1266 vs 1900, so 0.667), the dashboard is zoomed.

### 7.2 Don't size from on-screen measurements
- **Symptom:** an attempted fix made the chart *smaller*.
- **Cause:** sizes from `getBoundingClientRect()` are zoomed; CSS sizes are not. Setting `style.width` from a rect is wrong by the zoom factor.
- **Fix:** inside MicroStrategy, only use `clientWidth`, `clientHeight`, `offsetWidth` and `offsetHeight` to set sizes.

### 7.3 Chart very short with a gap underneath
- **Cause:** `height:100%` resolves to "as small as possible" when a box around the code has no set height.
- **Fix:** make the outer box a flex column with `height:100%; min-height:0; overflow:hidden`, and the plot box `flex: 1 1 0; min-height: 200px`. With §7.1 the canvas then follows the plot box.

### 7.4 Charts drawn in SVG
SVG charts (e.g. Segment Change Finder, Small Multiple Stacks) size from the box with `clientWidth`/`clientHeight` and a `viewBox`, so they aren't affected by the zoom. Redraw on a `ResizeObserver`.

---

## 8. Column names that won't match

- **Symptom:** "No grid matched the column names", or one attribute is ignored. This happens especially with grouped or derived attributes like `Name(Group)`.
- **Cause:** MicroStrategy can store the name differently from the header you see (`Name`, `Name (Group)`, or an internal ID), and keeps the displayed name separately in `gts.row[i].n`.
- **Fix:** collect every form of each attribute's name, then match in tiers:

```js
const cmp   = s => (s || "").replace(/\s+/g, "").toLowerCase();
const loose = s => (s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
const base  = s => loose(String(s || "").replace(/\([^)]*\)/g, ""));
const GT = (g.gts && g.gts.row) || [];
const attrs = (g.gsi.rows || []).map((a, i) =>
  [a && a.n, a && a.dn, a && a.alias, GT[i] && GT[i].n].filter(Boolean).map(cmp));
const tiers = [(w, h) => w === h, (w, h) => loose(w) === loose(h), (w, h) => !!base(w) && base(w) === base(h)];
// for each wanted column: try tier 1 on attributes, then metrics; then tier 2; then tier 3.
// once an attribute is matched, don't match it again.
```

Also list any column that still isn't found in Read details, with the grid's real attribute and metric names, so the fix is obvious.

---

## 9. Dates and metrics

| Situation | Fix |
|---|---|
| Dates like `22/11` (no year) | `data-date-format="DD/MM"`. The year is taken as the most recent one that keeps the date out of the future |
| `DD/MM/YYYY` vs `MM/DD/YYYY` ambiguity | Pin `data-date-format` |
| Month keys like `202611` | Auto-detected; or `data-date-format="YYYYMM"` |
| Unique counts summed into huge totals | Show them as an average per day or month: `data-average='["v2"]'` (Time Series Stack) |
| A metric where down is good (cost) | `data-lower-better='["v2"]'` |
| Values formatted with currency or `K`/`M` | Use the raw `rv`. The text parser handles `€`, `$`, `(negatives)`, `K`, `M` and `B` |

---

## 10. Loading the script: 404s, caching and SRI

| Symptom | Cause | Fix |
|---|---|---|
| 404 although the file opens fine in a browser | MicroStrategy or the browser cached an earlier 404 | Change the cache-buster (`?v=2` → `?v=3`), or use the paste-in version |
| Blocked: "integrity" error | The SRI hash doesn't match the file | Published files never change. Every change is a new versioned file with a new `sha384` hash; old versions stay online. Hash: `openssl dgst -sha384 -binary file.js \| openssl base64 -A` |
| Works on the site, not in MicroStrategy | Container is iFrame, or scripts are blocked | Set the container to HTML Text; otherwise use the paste-in version |

---

## 11. Debugging

1. **Read details** (bottom of the chart): press **Copy** and read it. It shows:
   - which grid was used
   - rows read vs the grid's total (`tc`)
   - whether labels were warmed up
   - which total rows were skipped
   - any page-lock interventions
   - any column it couldn't find, with the grid's real names
2. **"No grid matched":** compare the names it lists with `data-columns`. Spaces and capitals don't matter; brackets are handled (§8).
3. **Probe container** (§2): lists every grid's attributes, metrics, row count and `tc`.
4. **First-load problems:** wait a minute (the chart re-checks itself, §6), then press Refresh and compare.
5. **Sizing problems:** compare `getBoundingClientRect()` with `clientWidth`/`clientHeight` (§7.1).

---

## 12. Checklist for a new chart

- [ ] Reads `gridData` (§2–3), with the on-screen reader only as a fallback outside MicroStrategy
- [ ] Uses raw `rv` values; indexes cells by `pi.top.ci`; carries merged labels down
- [ ] Label fallback from `gts.row[ui].es[idx].n`; label warm-up only when labels are missing
- [ ] Skips total rows (labelled, unlabelled, or equal to the sum of the others)
- [ ] Waits for `tc` rows; the totals check is a note only
- [ ] Page lock; no `MutationObserver`; no intervals; redraws only on changed data
- [ ] Manual refresh button; first-load steady + settle (§6)
- [ ] `overflow:hidden; min-height:0` on the outer box
- [ ] Canvas charts: `responsive:false` and `chart.resize(clientWidth, clientHeight)` (§7.1)
- [ ] Tiered column matching (§8); missing columns listed in Read details
- [ ] Returns the same data shape as the old reader (§3.5)
- [ ] Ships as a new versioned file with a new SRI hash, plus a paste-in version
