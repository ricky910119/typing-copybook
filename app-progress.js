/* 學習紀錄頁：數字摘要、速度與正確率趨勢、每日練習、完成度、弱鍵、最近紀錄 */
(function () {
"use strict";
var A = window.APP, $ = A.$, h = A.h;
var NS = "http://www.w3.org/2000/svg";
function s(tag, attrs, text) {
  var e = document.createElementNS(NS, tag);
  for (var k in attrs) e.setAttribute(k, attrs[k]);
  if (text != null) e.textContent = text;
  return e;
}
function md(ts) { var d = new Date(ts); return (d.getMonth() + 1) + "/" + d.getDate(); }
function hm(ts) { var d = new Date(ts); return md(ts) + " " + d.getHours() + ":" + (d.getMinutes() < 10 ? "0" : "") + d.getMinutes(); }
function niceTicks(min, max, n) {
  if (max <= min) max = min + 1;
  var raw = (max - min) / n, mag = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / mag;
  var step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * mag, lo = Math.floor(min / step) * step, out = [];
  for (var v = lo; v < max + step * 0.999; v += step) out.push(Math.round(v * 1000) / 1000);
  return out;
}

/* ---------- 提示框 ---------- */
A.tipShow = function (value, label, x, y) {
  var t = $("tip"); t.textContent = "";
  t.appendChild(h("b", { text: value })); t.appendChild(document.createElement("br")); t.appendChild(document.createTextNode(label));
  t.hidden = false;
  var w = t.offsetWidth, hh = t.offsetHeight;
  t.style.left = Math.max(6, Math.min(window.innerWidth - w - 6, x - w / 2)) + "px";
  t.style.top = (y - hh - 12 < 6 ? y + 16 : y - hh - 12) + "px";
};
A.tipHide = function () { $("tip").hidden = true; };

/* ---------- 折線圖（單一數列：線、淡色面積、終點標示、十字游標） ---------- */
function lineChart(el, pts, opt) {
  el.textContent = "";
  if (pts.length < 2) { el.appendChild(h("p", { class: "empty", text: opt.empty })); return; }
  var W = 520, H = 190, L = 34, R = 46, T = 12, B = 24, n = pts.length;
  var vals = pts.map(function (p) { return p.v; });
  var lo = opt.zero ? 0 : Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
  var ticks = niceTicks(lo, opt.max != null ? Math.min(hi, opt.max) : hi, 4);
  lo = ticks[0]; hi = ticks[ticks.length - 1];
  function X(i) { return L + i / (n - 1) * (W - L - R); }
  function Y(v) { return T + (1 - (v - lo) / (hi - lo)) * (H - T - B); }
  var svg = s("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": opt.title + "：最新 " + opt.fmt(vals[n - 1]) });
  ticks.forEach(function (t) {
    svg.appendChild(s("line", { class: t === lo ? "axis" : "grid", x1: L, x2: W - R, y1: Y(t), y2: Y(t) }));
    svg.appendChild(s("text", { x: L - 6, y: Y(t) + 4, "text-anchor": "end" }, String(t)));
  });
  var d = pts.map(function (p, i) { return (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(p.v).toFixed(1); }).join(" ");
  svg.appendChild(s("path", { class: "area", d: d + " L" + X(n - 1).toFixed(1) + " " + Y(lo) + " L" + X(0) + " " + Y(lo) + " Z" }));
  svg.appendChild(s("path", { class: "ln", d: d }));
  var cross = s("line", { class: "cross", y1: T, y2: H - B, visibility: "hidden" }); svg.appendChild(cross);
  var dot = s("circle", { class: "dot", r: 5, cx: X(n - 1), cy: Y(vals[n - 1]) }); svg.appendChild(dot);
  svg.appendChild(s("text", { class: "lbl", x: X(n - 1) + 9, y: Y(vals[n - 1]) + 4 }, opt.fmt(vals[n - 1])));
  svg.appendChild(s("text", { x: L, y: H - 6 }, pts[0].x));
  svg.appendChild(s("text", { x: W - R, y: H - 6, "text-anchor": "end" }, pts[n - 1].x));
  var hit = s("rect", { class: "hit", x: L, y: T, width: W - L - R, height: H - T - B, tabindex: 0, "aria-label": opt.title + "，用左右方向鍵逐點查看" });
  var cur = n - 1;
  function show(i, cx, cy) {
    cur = Math.max(0, Math.min(n - 1, i));
    var bb = svg.getBoundingClientRect(), k = bb.width / W;
    cross.setAttribute("x1", X(cur)); cross.setAttribute("x2", X(cur)); cross.setAttribute("visibility", "visible");
    dot.setAttribute("cx", X(cur)); dot.setAttribute("cy", Y(vals[cur]));
    A.tipShow(opt.fmt(vals[cur]), pts[cur].tip, cx != null ? cx : bb.left + X(cur) * k, cy != null ? cy : bb.top + Y(vals[cur]) * k);
  }
  function hide() { cross.setAttribute("visibility", "hidden"); dot.setAttribute("cx", X(n - 1)); dot.setAttribute("cy", Y(vals[n - 1])); A.tipHide(); }
  hit.addEventListener("pointermove", function (ev) {
    var bb = svg.getBoundingClientRect(), px = (ev.clientX - bb.left) / bb.width * W;
    show(Math.round((px - L) / (W - L - R) * (n - 1)), ev.clientX, ev.clientY);
  });
  hit.addEventListener("pointerleave", hide);
  hit.addEventListener("blur", hide);
  hit.addEventListener("focus", function () { show(n - 1); });
  hit.addEventListener("keydown", function (ev) {
    if (ev.key === "ArrowLeft") { ev.preventDefault(); show(cur - 1); } else if (ev.key === "ArrowRight") { ev.preventDefault(); show(cur + 1); }
  });
  svg.appendChild(hit); el.appendChild(svg);
}

/* ---------- 直條圖（每日分鐘數） ---------- */
function barChart(el, items) {
  el.textContent = "";
  var W = 520, H = 180, L = 34, R = 10, T = 16, B = 24, n = items.length;
  var hi = Math.max.apply(null, items.map(function (d) { return d.v; }));
  if (hi <= 0) { el.appendChild(h("p", { class: "empty", text: "這兩週還沒有練習紀錄。每天打十五分鐘，直條就會一根一根長出來。" })); return; }
  var ticks = niceTicks(0, hi, 3); hi = ticks[ticks.length - 1];
  var band = (W - L - R) / n, bw = Math.min(24, band - 2);
  function Y(v) { return T + (1 - v / hi) * (H - T - B); }
  var svg = s("svg", { viewBox: "0 0 " + W + " " + H, role: "group", "aria-label": "最近 14 天每日練習分鐘數" });
  ticks.forEach(function (t) {
    svg.appendChild(s("line", { class: t === 0 ? "axis" : "grid", x1: L, x2: W - R, y1: Y(t), y2: Y(t) }));
    svg.appendChild(s("text", { x: L - 6, y: Y(t) + 4, "text-anchor": "end" }, String(t)));
  });
  items.forEach(function (d, i) {
    var x = L + band * i + (band - bw) / 2, y = Y(d.v), r = Math.min(4, (H - B - y) / 2), base = H - B;
    var hit = s("rect", { class: "hit", x: L + band * i, y: T, width: band, height: H - T - B, tabindex: 0, "aria-label": d.x + "：" + d.v + " 分鐘" });
    var bar = null;
    if (d.v > 0) bar = s("path", { class: "bar", d: "M" + x + " " + base + " V" + (y + r) + " Q" + x + " " + y + " " + (x + r) + " " + y + " H" + (x + bw - r) + " Q" + (x + bw) + " " + y + " " + (x + bw) + " " + (y + r) + " V" + base + " Z" });
    function show(ev) {
      var bb = svg.getBoundingClientRect(), k = bb.width / W;
      if (bar) bar.classList.add("hover");
      A.tipShow(d.v + " 分鐘", d.x + (d.runs ? "，完成 " + d.runs + " 課" : ""), ev && ev.clientX ? ev.clientX : bb.left + (x + bw / 2) * k, ev && ev.clientY ? ev.clientY : bb.top + y * k);
    }
    function hide() { if (bar) bar.classList.remove("hover"); A.tipHide(); }
    hit.addEventListener("pointermove", show); hit.addEventListener("pointerleave", hide);
    hit.addEventListener("focus", function () { show(null); }); hit.addEventListener("blur", hide);
    svg.appendChild(hit); if (bar) svg.appendChild(bar);
    if (i === 0 || i === n - 1 || i === Math.floor(n / 2)) svg.appendChild(s("text", { x: L + band * i + band / 2, y: H - 6, "text-anchor": "middle" }, i === n - 1 ? "今天" : d.x));
    if (i === n - 1 && d.v > 0) svg.appendChild(s("text", { class: "lbl", x: L + band * i + band / 2, y: y - 5, "text-anchor": "middle" }, String(d.v)));
  });
  el.appendChild(svg);
}

/* ---------- 整頁 ---------- */
A.renderProgress = function () {
  var st = A.state, now = Date.now(), today = TC.dayKey(now), i;
  $("pg-sync").textContent = A.syncText || "紀錄儲存在這個瀏覽器裡。";
  /* 數字摘要 */
  var totalMs = 0, dayCount = 0, best = 0, bestName = "";
  Object.keys(st.days).forEach(function (k) { totalMs += st.days[k].ms || 0; if (st.days[k].ms > 0) dayCount++; });
  var all = [], done = 0;
  A.lib.cats.forEach(function (c) { if (c.id !== "custom") c.units.forEach(function (u) { all.push(u); if (st.units[u.id]) done++; }); });
  Object.keys(st.units).forEach(function (id) { if ((st.units[id].bestWpm || 0) > best) { best = st.units[id].bestWpm; bestName = A.lib.byId[id] ? A.lib.byId[id].title : ""; } });
  var recent = st.hist.slice(-10), acc = recent.length ? recent.reduce(function (a, x) { return a + x.acc; }, 0) / recent.length : 0;
  var mins = Math.round(totalMs / 60000), kp = $("pg-kpis"); kp.textContent = "";
  function kpi(l, v, unit, d) { kp.appendChild(h("div", { class: "kpi" }, [h("span", { class: "l", text: l }), h("span", { class: "v" }, [String(v), h("small", { text: unit })]), h("span", { class: "d", text: d })])); }
  kpi("累計練習", mins >= 60 ? Math.floor(mins / 60) + " 小時 " + (mins % 60) : mins, "分鐘", dayCount ? "共 " + dayCount + " 天有練習" : "從第一課開始吧");
  kpi("完成課數", done, "/ " + all.length, done < all.length ? "還有 " + (all.length - done) + " 課沒練過" : "全部練過一輪了");
  kpi("最佳速度", Math.round(best), "WPM", bestName ? "在「" + bestName + "」" : "完成一課後就會有紀錄");
  kpi("近期正確率", recent.length ? Math.round(acc * 100) : "–", recent.length ? "%" : "", recent.length ? "最近 " + recent.length + " 次的平均" : "還沒有紀錄");
  kpi("連續練習", TC.streak(st.days, today), "天", st.days[today] && st.days[today].ms ? "今天已經練了 " + Math.max(1, Math.round(st.days[today].ms / 60000)) + " 分鐘" : "今天還沒練習");
  /* 趨勢 */
  var hist = st.hist.slice(-30);
  lineChart($("pg-speed"), hist.map(function (x) { return { v: Math.round(x.wpm), x: md(x.t), tip: x.n + "　" + hm(x.t) }; }),
    { title: "打字速度", zero: true, fmt: function (v) { return v + " WPM"; }, empty: "完成兩課以後，這裡會畫出你的速度變化。" });
  lineChart($("pg-acc"), hist.map(function (x) { return { v: Math.round(x.acc * 1000) / 10, x: md(x.t), tip: x.n + "　" + hm(x.t) }; }),
    { title: "正確率", zero: false, max: 100, fmt: function (v) { return v + "%"; }, empty: "完成兩課以後，這裡會畫出你的正確率變化。" });
  /* 每日 */
  var days = [], d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - 13);
  for (i = 0; i < 14; i++) {
    var k = TC.dayKey(d.getTime()), rec = st.days[k];
    days.push({ x: md(d.getTime()), v: rec && rec.ms ? Math.max(1, Math.round(rec.ms / 60000)) : 0, runs: rec ? rec.runs : 0 });
    d.setDate(d.getDate() + 1);
  }
  barChart($("pg-days"), days);
  /* 完成度 */
  var ml = $("pg-cats"); ml.textContent = "";
  A.lib.cats.forEach(function (c) {
    if (c.id === "custom" || !c.units.length) return;
    var n = c.units.filter(function (u) { return st.units[u.id]; }).length, bar = h("i"); bar.style.width = (n / c.units.length * 100) + "%";
    ml.appendChild(h("div", { class: "m" }, [h("span", { text: c.name }), h("span", { class: "track" }, [bar]), h("span", { class: "f", text: n + " / " + c.units.length })]));
  });
  /* 弱鍵 */
  var map = A.buildKb($("pg-kb"));
  TC.KB.forEach(function (row) { row.forEach(function (key) {
    var chars = key[0] === "Space" ? [" "] : key[0] === "Enter" ? ["\n"] : key[0].length === 1 ? [key[0], key[1]] : [], hits = 0, miss = 0;
    chars.forEach(function (c) { if (st.keys[c]) { hits += st.keys[c][0] || 0; miss += st.keys[c][1] || 0; } });
    var el = map[key[0]], total = hits + miss; if (!total) return;
    var rate = miss / total;
    if (total >= 8 && miss > 0) el.setAttribute("data-h", rate < 0.02 ? 1 : rate < 0.05 ? 2 : rate < 0.1 ? 3 : rate < 0.2 ? 4 : 5);
    el.addEventListener("pointerenter", function (ev) { A.tipShow((rate * 100).toFixed(1) + "% 打錯", "「" + (key[0].length === 1 ? key[0] : key[0] === "Space" ? "空白鍵" : key[0]) + "」打錯 " + miss + " 次，共 " + total + " 次", ev.clientX, ev.clientY); });
    el.addEventListener("pointerleave", A.tipHide);
  }); });
  var lg = $("pg-legend"); lg.textContent = ""; lg.appendChild(document.createTextNode("打錯比例"));
  ["2% 以下", "2–5%", "5–10%", "10–20%", "20% 以上"].forEach(function (t, j) {
    var sw = h("i"); sw.style.background = j === 4 ? "var(--red)" : "color-mix(in srgb, var(--red) " + [14, 30, 50, 72][j] + "%, var(--paper))";
    lg.appendChild(sw); lg.appendChild(document.createTextNode(t));
  });
  var weak = TC.weakKeys(st.keys, 8), wl = $("pg-weak"); wl.textContent = "";
  if (!weak.length) wl.appendChild(h("li", { style: "display:block;color:var(--ink-2)", text: "還沒有足夠的資料。多練幾課，這裡會列出最需要加強的鍵。" }));
  weak.slice(0, 6).forEach(function (w) {
    wl.appendChild(h("li", null, [h("b", { text: TC.keyLabel(w.ch) }), h("span", { text: (w.rate * 100).toFixed(1) + "% 打錯" }), h("span", { text: w.miss + " / " + (w.hits + w.miss) + " 次" })]));
  });
  $("btn-weak").disabled = !weak.length;
  /* 最近紀錄（也是兩張趨勢圖的表格版） */
  var tb = $("pg-hist"); tb.textContent = "";
  if (!st.hist.length) { tb.appendChild(h("caption", { class: "empty", style: "text-align:left", text: "還沒有完成的課程。打完一整課，成績就會記在這裡。" })); return; }
  tb.appendChild(h("thead", null, [h("tr", null, [h("th", { text: "時間" }), h("th", { text: "課程" }), h("th", { class: "num", text: "WPM" }), h("th", { class: "num", text: "正確率" }), h("th", { class: "num", text: "用時" })])]));
  var body = h("tbody");
  st.hist.slice(-15).reverse().forEach(function (x) {
    body.appendChild(h("tr", null, [h("td", { text: hm(x.t) }), h("td", { text: x.n }), h("td", { class: "num", text: String(Math.round(x.wpm)) }), h("td", { class: "num", text: (x.acc * 100).toFixed(1) + "%" }), h("td", { class: "num", text: A.fmtTime(x.ms) })]));
  });
  tb.appendChild(body);
};
A.initProgress = function () {
  $("btn-weak").addEventListener("click", function () {
    if (!A.pool) A.pool = TC.wordPool(window.CONTENT || {});
    var d = TC.weakDrill(A.state.keys, A.pool);
    if (!d) return;
    A.userActed = true; A.tipHide();
    A.openTemp("x-weak", "弱鍵特訓：" + d.keys.map(TC.keyLabel).join(" "), d.lines);
  });
};
})();
