import { icons } from "./icons";
import Engine from "./engine.mjs";
const $ = (s, p = document) => p.querySelector(s),
  $$ = (s, p = document) => Array.from(p.querySelectorAll(s));
const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const num = (v, p = 2) =>
  v == null || !Number.isFinite(v)
    ? "—"
    : Math.abs(v) > 1e9 || (v !== 0 && Math.abs(v) < 0.001)
      ? v.toExponential(2)
      : v.toLocaleString("en-US", { maximumFractionDigits: p });
const icon = (k, n = 18) =>
  `<svg width="${n}" height="${n}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k] || ""}"/></svg>`;
const empty = (msg = "No matching rows") =>
  `<div class="empty">${icon("table", 24)}<span>${esc(msg)}</span></div>`;
const palette = [
  "#0aab88",
  "#8b70e5",
  "#f0a23c",
  "#448fea",
  "#dc648f",
  "#569d58",
  "#9f7758",
  "#657088",
];
function showTip(e, t) {
  const el = $("#tip");
  el.textContent = t;
  el.hidden = false;
  const b = el.getBoundingClientRect();
  el.style.left =
    Math.max(3, Math.min(innerWidth - b.width - 6, e.clientX + 12)) + "px";
  el.style.top =
    Math.max(
      3,
      e.clientY - b.height - 16 > 0
        ? e.clientY - b.height - 16
        : e.clientY + 16,
    ) + "px";
}
function hideTip() {
  const t = document.querySelector("#tip");
  if (t) t.hidden = true;
}
// All plots are computed from the current row selection.
const tick = (x, y, s, anchor = "middle") =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="#687585" font-size="12" font-family="Inter, sans-serif">${esc(s)}</text>`;
const nice = (n) => {
  if (n <= 5) return 1;
  let base = 10 ** Math.floor(Math.log10(n / 4));
  return (
    base * [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((k) => k >= n / 4 / base)
  );
};
const short = (s, n) =>
  String(s).length > n ? String(s).slice(0, n - 1) + "…" : String(s);
function frame(el, w, h, html, info) {
  el.innerHTML = `<svg width="100%" height="100%" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(info)}" xmlns="http://www.w3.org/2000/svg">${html}</svg>`;
  el.onpointermove = (e) => {
    const t = e.target.closest("[data-tip]");
    if (t) showTip(e, t.dataset.tip);
    else hideTip();
  };
  el.onpointerleave = hideTip;
}
function spark(f, rows) {
  const n = 26;
  let counts;
  if (f.type === "numeric")
    counts = Engine.hist(rows, f.index, n).map((b) => b.count);
  else if (f.type === "date" && f.min) {
    const lo = Date.parse(f.min),
      hi = Date.parse(f.max);
    counts = Array(n).fill(0);
    for (const [s, c] of f.freq) {
      const j = Math.floor(
        ((Date.parse(s) - lo) / (hi - lo || 1)) * (n - 0.001),
      );
      if (Number.isFinite(j)) counts[j] += c;
    }
  } else counts = f.freq.slice(0, n).map((k) => k[1]);
  if (!counts.length) return "—";
  const max = Math.max(...counts, 1),
    width = Math.min(25, 116 / counts.length),
    color = {
      categorical: "#9480e9",
      boolean: "#e9a632",
      numeric: "#22b597",
      text: "#707d90",
      date: "#5399ea",
    }[f.type];
  return `<svg width="116" height="25" viewBox="0 0 116 25" aria-label="Relative frequencies" role="img">${counts.map((n, i) => `<rect x="${i * width}" y="${24 - (n * 22) / max}" width="${width * 0.78}" height="${(n * 22) / max}" rx=".9" fill="${color}"/>`).join("")}</svg>`;
}
function horiz(w, l, t, b, max, steps) {
  let s = "";
  for (let i = 0; i <= steps; i++) {
    const y = b - ((b - t) * i) / steps;
    s +=
      tick(l - 11, y + 4, num((max * i) / steps, 1), "end") +
      `<path d="M${l} ${y}H${w - 10}" stroke="#e4eaee" fill="none" ${i ? 'stroke-dasharray="3 4"' : ""}/>`;
  }
  return s;
}
const dateText = (d, full = false) =>
  new Date(d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    ...(full ? { year: "numeric" } : {}),
    timeZone: "UTC",
  });
function plotTime(el, rows, f, period, special) {
  const w = el.clientWidth,
    h = el.clientHeight;
  const by = new Map(),
    step = period === "Weekly" ? 7 : 1;
  const day = 86400000,
    yearStart = Date.UTC(2025, 0, 1);
  for (const row of rows) {
    const d = Engine.timestamp(row[f.index]);
    if (!Number.isFinite(d)) continue;
    let k;
    if (period === "Monthly") {
      let x = new Date(d);
      k = Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), 1);
    } else {
      k = yearStart + Math.floor((d - yearStart) / (day * step)) * day * step;
      if (special && period === "Weekly")
        k = Math.min(k, yearStart + 357 * day);
    }
    if (!by.has(k)) by.set(k, [0, 0]);
    const v = by.get(k);
    v[0]++;
    if (special && row[9] === "On time") v[1]++;
  }
  const times = Array.from(by.keys()).sort((a, b) => a - b);
  if (!times.length)
    return (el.innerHTML = empty("No valid dates in this selection."));
  const data = times.map((d) => by.get(d)),
    l = w < 380 ? 39 : 46,
    r = w - 14,
    t = 12,
    b = h - 33;
  const peak = Math.max(...data.map((k) => k[0])),
    inc = nice(peak),
    steps = Math.max(2, Math.ceil(peak / inc)),
    max = inc * steps;
  const x = (i) =>
      l +
      (times.length === 1
        ? 0.5
        : (times[i] - times[0]) / (times.at(-1) - times[0])) *
        (r - l),
    y = (v) => b - (v / max) * (b - t);
  let html = horiz(w - 4, l, t, b, max, steps);
  const monthLabel = (d) =>
    new Date(d).toLocaleString("en-US", {
      month: "short",
      timeZone: "UTC",
      ...(times.at(-1) - times[0] > 366 * day ? { year: "2-digit" } : {}),
    });
  if (
    times.at(-1) - times[0] > 285 * day &&
    times.at(-1) - times[0] < 366 * day
  ) {
    let used = new Set(),
      idx = 0,
      last = -100;
    times.forEach((d, i) => {
      let m = monthLabel(d);
      if (used.has(m)) return;
      used.add(m);
      if (idx++ % (w > 525 ? 1 : w > 300 ? 2 : 3) === 0 && x(i) - last > 30) {
        html += tick(x(i), b + 25, m);
        last = x(i);
      }
    });
  } else {
    const n = Math.max(2, Math.floor((r - l) / 73)),
      seen = new Set();
    let last = -100;
    for (let j = 0; j < n; j++) {
      const k = Math.round((j * (times.length - 1)) / (n - 1));
      if (seen.has(k) || x(k) - last < 54) continue;
      last = x(k);
      seen.add(k);
      html += tick(
        x(k),
        b + 25,
        period === "Monthly" ? monthLabel(times[k]) : dateText(times[k]),
        k === times.length - 1 ? "end" : "middle",
      );
    }
  }
  const cols = ["#05a884", "#9076e5"];
  for (const s of special ? [0, 1] : [0]) {
    const color = cols[s];
    let path = "";
    data.forEach((v, i) => {
      const px = x(i),
        py = y(v[s]);
      if (!i) {
        path = "M" + px + " " + py;
        return;
      }
      const d = (px - x(i - 1)) * 0.35;
      if (data.length > 120) path += "L" + px + " " + py;
      else
        path +=
          "C" +
          (x(i - 1) + d) +
          " " +
          y(data[i - 1][s]) +
          " " +
          (px - d) +
          " " +
          py +
          " " +
          px +
          " " +
          py;
    });
    html += `<defs><linearGradient id="shade${s}" x1="0" x2="0" y1="0" y2="1"><stop stop-color="${color}" stop-opacity="${s ? 0.13 : 0.22}"/><stop offset="1" stop-color="${color}" stop-opacity=".005"/></linearGradient></defs>
  <path d="${path} L${x(data.length - 1)} ${b} L${x(0)} ${b}Z" fill="url(#shade${s})"/>
  <path d="${path}" fill="none" stroke="${color}" stroke-width="${data.length > 130 ? 1.3 : 2.5}" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (data.length < 18)
      data.forEach(
        (v, i) =>
          (html += `<circle cx="${x(i)}" cy="${y(v[s])}" fill="${color}" r="3" stroke="white"/>`),
      );
  }
  html += '<g class="pointer" visibility="hidden" pointer-events="none"></g>';
  frame(el, w, h, html, "Record count by " + f.name);
  const p = $(".pointer", el);
  el.onpointermove = (e) => {
    const pos = e.clientX - el.getBoundingClientRect().left;
    let a = 0,
      z = data.length - 1;
    while (a < z) {
      const m = (a + z) >> 1;
      if (pos < (x(m) + x(m + 1)) / 2) z = m;
      else a = m + 1;
    }
    const vs = data[a];
    p.innerHTML =
      `<path d="M${x(a)} ${t}V${b}" stroke="#84919a" stroke-dasharray="3 3"/>` +
      vs
        .slice(0, special ? 2 : 1)
        .map(
          (v, i) =>
            `<circle cx="${x(a)}" cy="${y(v)}" r="5" fill="${cols[i]}" stroke="white" stroke-width="2"/>`,
        )
        .join("");
    p.setAttribute("visibility", "visible");
    showTip(
      e,
      (period === "Weekly" ? "Week of " : "") +
        (period === "Monthly"
          ? monthLabel(times[a]) + " " + new Date(times[a]).getUTCFullYear()
          : dateText(times[a], true)) +
        "\n" +
        num(vs[0]) +
        (special ? " flights\n" + num(vs[1]) + " on time" : " records"),
    );
  };
  el.onpointerleave = () => {
    p.setAttribute("visibility", "hidden");
    hideTip();
  };
}
function plotBar(el, rows, f, hist = false, bins = 15) {
  const w = el.clientWidth,
    h = el.clientHeight,
    l = 47,
    r = w - 10,
    t = 14,
    b = h - 35;
  const data = hist
    ? Engine.hist(rows, f.index, bins).map((p) => [
        num(p.lo) + " – " + num(p.hi),
        p.count,
        num(p.lo),
      ])
    : f.freq
        .slice(0, Math.min(12, Math.max(4, Math.floor(w / 62))))
        .map(([s, n]) => [s, n, s]);
  if (!data.length) return (el.innerHTML = empty("No valid values."));
  const peak = Math.max(...data.map((k) => k[1])),
    inc = nice(peak),
    steps = Math.max(2, Math.ceil(peak / inc)),
    max = inc * steps;
  let html = horiz(w, l, t, b, max, steps);
  const step = (r - l) / data.length,
    bw = Math.max(
      1,
      Math.min(hist && data.length > 1 ? step * 0.92 : step * 0.68, 110),
    );
  data.forEach(([name, n, label], i) => {
    const x = l + step * (i + 0.5),
      height = ((b - t) * n) / max;
    html += `<rect x="${x - bw / 2}" y="${b - height}" width="${bw}" height="${height}" rx="${hist ? 2 : 5}" fill="${hist ? "#17b490" : palette[i % 8]}" data-tip="${esc(name + " · " + num(n))}"/>`;
    if (!hist)
      html += tick(
        x,
        b + 24,
        short(label, Math.min(14, Math.floor(Math.max(step, 50) / 7))),
      );
    else if (data.length === 1) html += tick(x, b + 24, label);
    else if (i % Math.ceil(77 / step) === 0 && (data.length - i) * step > 79)
      html += tick(l + step * i, b + 24, label);
  });
  if (hist && data.length > 1) html += tick(r, b + 24, num(f.max), "end");

  frame(el, w, h, html, "Frequency of " + f.name);
}
function plotScatter(el, rows, xf, yf, group) {
  const w = el.clientWidth,
    h = el.clientHeight,
    l = w < 390 ? 49 : 65,
    r = w - 22,
    t = 14,
    b = h - 37;
  const a = rows
    .map((row) => [
      Engine.num(row[xf.index]),
      Engine.num(row[yf.index]),
      group ? String(row[group.index]) : "",
    ])
    .filter(([x, y]) => x != null && y != null);
  if (!a.length) return (el.innerHTML = empty("No complete numeric pairs."));
  const keys = group ? group.freq.slice(0, 6).map(([k]) => k) : [""];
  const lo = [0, 1].map((i) => Math.min(...a.map((v) => v[i]))),
    hi = [0, 1].map((i) => Math.max(...a.map((v) => v[i])));
  for (let i = 0; i < 2; i++) {
    let d = hi[i] - lo[i] || 1;
    lo[i] -= d * 0.06;
    hi[i] += d * 0.06;
  }
  const px = (x) => l + ((x - lo[0]) / (hi[0] - lo[0])) * (r - l),
    py = (y) => b - ((y - lo[1]) / (hi[1] - lo[1])) * (b - t);
  let html = "";
  const n = w > 520 ? 6 : 3;
  for (let i = 0; i <= n; i++) {
    const v = lo[0] + ((hi[0] - lo[0]) * i) / n;
    html += tick(px(v), b + 24, num(v, 1), i === n ? "end" : "middle");
  }
  for (let i = 0; i <= 5; i++) {
    const v = lo[1] + ((hi[1] - lo[1]) * i) / 5;
    html +=
      tick(l - 11, py(v) + 4, num(v, 1), "end") +
      `<path d="M${l} ${py(v)}H${r}" stroke="#e4eaee" stroke-dasharray="3 4"/>`;
  }
  const step = Math.max(1, Math.ceil(a.length / 3500));
  for (let i = 0; i < a.length; i += step) {
    const [x, y, key] = a[i];
    html += `<circle cx="${px(x)}" cy="${py(y)}" r="${a.length < 500 ? 4.5 : 2.8}" fill="${palette[keys.indexOf(key)] || "#95a1ad"}" fill-opacity=".71" data-tip="${esc((key ? key + "\n" : "") + xf.name + ": " + num(x) + "\n" + yf.name + ": " + num(y))}"/>`;
  }
  frame(el, w, h, html, xf.name + " vs. " + yf.name);
}

export { plotTime, plotBar, plotScatter, hideTip, palette };
