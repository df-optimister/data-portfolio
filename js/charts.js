// Small SVG chart helpers: horizontal bars, CI (forest) plot, dumbbell, range dots.
// Every mark has a hover/focus tooltip; every chart gets a table view.
const Charts = (() => {
  const NS = "http://www.w3.org/2000/svg";
  const tip = document.createElement("div");
  tip.className = "tip";
  tip.setAttribute("role", "status");
  document.body.appendChild(tip);

  const el = (name, attrs = {}, parent) => {
    const n = document.createElementNS(NS, name);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (parent) parent.appendChild(n);
    return n;
  };
  const text = (parent, x, y, s, attrs = {}) => {
    const t = el("text", { x, y, ...attrs }, parent);
    t.textContent = s;
    return t;
  };
  const scale = (d0, d1, r0, r1) => (v) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);

  function hover(node, html) {
    node.setAttribute("tabindex", "0");
    node.style.cursor = "default";
    const show = (x, y) => {
      tip.innerHTML = html;
      tip.classList.add("on");
      const w = tip.offsetWidth;
      tip.style.left = Math.min(x + 14, window.innerWidth - w - 8) + "px";
      tip.style.top = y + 14 + "px";
    };
    node.addEventListener("mousemove", (e) => show(e.clientX, e.clientY));
    node.addEventListener("mouseleave", () => tip.classList.remove("on"));
    node.addEventListener("focus", () => {
      const r = node.getBoundingClientRect();
      show(r.left + r.width / 2, r.top);
    });
    node.addEventListener("blur", () => tip.classList.remove("on"));
  }

  function legend(host, series) {
    if (series.length < 2) return;
    const d = document.createElement("div");
    d.className = "legend";
    d.innerHTML = series.map((s) => `<span><i style="background:${s.color}"></i>${s.name}</span>`).join("");
    host.appendChild(d);
  }

  function tableView(host, head, rows) {
    const d = document.createElement("details");
    d.className = "table-view";
    d.innerHTML =
      `<summary>표로 보기</summary><table><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead>` +
      `<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    host.appendChild(d);
  }

  const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

  // rows: [{label, values:[number per series]}], series: [{name, color}]
  function bars(host, { rows, series, max, fmt = (v) => v, tickFmt, ticks = 4, unit = "", labelW = 130, barH = 14, gap = 2, rowGap = 16 }) {
    tickFmt = tickFmt || fmt;
    legend(host, series);
    const W = 640, pad = 46;
    const groupH = series.length * barH + (series.length - 1) * gap;
    const H = rows.length * (groupH + rowGap) + 22;
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img" });
    host.appendChild(svg);
    const x = scale(0, max, labelW, W - pad);
    for (let i = 0; i <= ticks; i++) {
      const v = (max / ticks) * i;
      el("line", { x1: x(v), x2: x(v), y1: 0, y2: H - 18, class: "grid" }, svg);
      text(svg, x(v), H - 4, tickFmt(v), { "text-anchor": "middle" });
    }
    rows.forEach((r, i) => {
      const y0 = i * (groupH + rowGap) + 4;
      text(svg, labelW - 10, y0 + groupH / 2 + 4, r.label, { "text-anchor": "end", class: "lbl" });
      r.values.forEach((v, j) => {
        const y = y0 + j * (barH + gap);
        const w = Math.max(x(v) - labelW, 1);
        const b = el("path", { d: roundedBar(labelW, y, w, barH, 4), fill: series[j].color }, svg);
        text(svg, labelW + w + 6, y + barH - 3, fmt(v) + unit, { class: "val" });
        const hit = el("rect", { x: labelW, y: y - 1, width: W - labelW, height: barH + 2, fill: "transparent" }, svg);
        hover(hit, `<b>${r.label}</b><br>${series[j].name}: ${fmt(v)}${unit}`);
      });
    });
    tableView(host, ["", ...series.map((s) => s.name)], rows.map((r) => [r.label, ...r.values.map((v) => fmt(v) + unit)]));
  }

  // bar anchored at baseline (left), rounded at the data end only
  function roundedBar(x, y, w, h, r) {
    r = Math.min(r, w, h / 2);
    return `M${x},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h - r} Q${x + w},${y + h} ${x + w - r},${y + h} H${x} Z`;
  }

  // rows: [{label, sub, est, lo, hi, sig}]
  function forest(host, { rows, min, max, fmt = (v) => (v > 0 ? "+" : "") + v.toFixed(3), labelW = 210, rowH = 34 }) {
    const W = 640, pad = 20;
    const H = rows.length * rowH + 26;
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img" });
    host.appendChild(svg);
    const x = scale(min, max, labelW, W - pad);
    const step = 0.1;
    for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) {
      const vv = Math.round(v * 10) / 10;
      el("line", { x1: x(vv), x2: x(vv), y1: 0, y2: H - 20, class: vv === 0 ? "zero" : "grid" }, svg);
      text(svg, x(vv), H - 5, vv === 0 ? "0" : (vv > 0 ? "+" : "") + vv.toFixed(1), { "text-anchor": "middle" });
    }
    const c1 = css("--series-1"), cn = css("--neutral-mark");
    rows.forEach((r, i) => {
      const y = i * rowH + rowH / 2;
      text(svg, labelW - 12, y + 4, r.label, { "text-anchor": "end", class: "lbl" });
      const col = r.sig ? c1 : cn;
      el("line", { x1: x(r.lo), x2: x(r.hi), y1: y, y2: y, stroke: col, "stroke-width": 2, "stroke-linecap": "round" }, svg);
      el("circle", { cx: x(r.est), cy: y, r: 5, fill: col, stroke: css("--surface"), "stroke-width": 2 }, svg);
      const hit = el("rect", { x: labelW, y: y - rowH / 2, width: W - labelW, height: rowH, fill: "transparent" }, svg);
      hover(hit, `<b>${r.label}</b><br>${fmt(r.est)} [${fmt(r.lo)}, ${fmt(r.hi)}]<br>${r.sig ? "95% 구간이 0을 넘지 않음 — 유의" : "0을 포함 — 유의하지 않음"}`);
    });
    tableView(host, ["", "차이", "95% 신뢰구간", "판정"], rows.map((r) => [r.label, fmt(r.est), `[${fmt(r.lo)}, ${fmt(r.hi)}]`, r.sig ? "유의" : "유의하지 않음"]));
  }

  // rows: [{label, a, b}]  a = before/without (neutral), b = after/with (series-1)
  function dumbbell(host, { rows, min, max, aName, bName, fmt = (v) => v.toFixed(4), labelW = 170, rowH = 34, ticks }) {
    legend(host, [{ name: aName, color: css("--neutral-mark") }, { name: bName, color: css("--series-1") }]);
    const W = 640, pad = 24;
    const H = rows.length * rowH + 26;
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img" });
    host.appendChild(svg);
    const x = scale(min, max, labelW, W - pad);
    ticks.forEach((v) => {
      el("line", { x1: x(v), x2: x(v), y1: 0, y2: H - 20, class: "grid" }, svg);
      text(svg, x(v), H - 5, v.toFixed(2), { "text-anchor": "middle" });
    });
    rows.forEach((r, i) => {
      const y = i * rowH + rowH / 2;
      text(svg, labelW - 12, y + 4, r.label, { "text-anchor": "end", class: "lbl" });
      el("line", { x1: x(r.a), x2: x(r.b), y1: y, y2: y, stroke: css("--neutral-mark"), "stroke-width": 2 }, svg);
      el("circle", { cx: x(r.a), cy: y, r: 5, fill: css("--neutral-mark"), stroke: css("--surface"), "stroke-width": 2 }, svg);
      el("circle", { cx: x(r.b), cy: y, r: 5, fill: css("--series-1"), stroke: css("--surface"), "stroke-width": 2 }, svg);
      const hit = el("rect", { x: labelW, y: y - rowH / 2, width: W - labelW, height: rowH, fill: "transparent" }, svg);
      hover(hit, `<b>${r.label}</b><br>${aName}: ${fmt(r.a)}<br>${bName}: ${fmt(r.b)}<br>차이: ${(r.b - r.a >= 0 ? "+" : "") + (r.b - r.a).toFixed(4)}`);
    });
    tableView(host, ["", aName, bName, "차이"], rows.map((r) => [r.label, fmt(r.a), fmt(r.b), (r.b - r.a >= 0 ? "+" : "") + (r.b - r.a).toFixed(4)]));
  }

  // rows: [{label, lo, hi}] — a point when lo === hi, a range otherwise; diverging around 0
  function rangeDots(host, { rows, min, max, unit = "", labelW = 200, rowH = 30, ticks }) {
    const W = 640, pad = 24;
    const H = rows.length * rowH + 26;
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img" });
    host.appendChild(svg);
    const x = scale(min, max, labelW, W - pad);
    ticks.forEach((v) => {
      el("line", { x1: x(v), x2: x(v), y1: 0, y2: H - 20, class: v === 0 ? "zero" : "grid" }, svg);
      text(svg, x(v), H - 5, (v > 0 ? "+" : "") + v, { "text-anchor": "middle" });
    });
    rows.forEach((r, i) => {
      const y = i * rowH + rowH / 2;
      const col = r.hi < 0 ? css("--series-1") : css("--series-2");
      text(svg, labelW - 12, y + 4, r.label, { "text-anchor": "end", class: "lbl" });
      if (r.lo !== r.hi) el("line", { x1: x(r.lo), x2: x(r.hi), y1: y, y2: y, stroke: col, "stroke-width": 8, "stroke-linecap": "round" }, svg);
      else el("circle", { cx: x(r.lo), cy: y, r: 5, fill: col, stroke: css("--surface"), "stroke-width": 2 }, svg);
      const s = r.lo === r.hi ? `${r.lo > 0 ? "+" : ""}${r.lo}${unit}` : `${r.lo > 0 ? "+" : ""}${r.lo} ~ ${r.hi > 0 ? "+" : ""}${r.hi}${unit}`;
      const hit = el("rect", { x: labelW, y: y - rowH / 2, width: W - labelW, height: rowH, fill: "transparent" }, svg);
      hover(hit, `<b>${r.label}</b><br>${s}${r.note ? "<br>" + r.note : ""}`);
    });
    tableView(host, ["구장", "차이"], rows.map((r) => [r.label, r.lo === r.hi ? `${r.lo}${unit}` : `${r.lo} ~ ${r.hi}${unit}`]));
  }

  return { bars, forest, dumbbell, rangeDots, css };
})();
