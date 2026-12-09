/* 介面：狀態儲存、目錄、練習紙與鍵盤的繪製、設定、頁面切換 */
(function () {
"use strict";
var A = window.APP = window.APP || {};
var STORE_KEY = "typing-copybook-v1";

function $(id) { return document.getElementById(id); }
function h(tag, attrs, kids) {
  var e = document.createElement(tag), k;
  if (attrs) for (k in attrs) {
    if (k === "text") e.textContent = attrs[k];
    else if (k === "class") e.className = attrs[k];
    else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), attrs[k]);
    else if (attrs[k] !== false && attrs[k] != null) e.setAttribute(k, attrs[k] === true ? "" : attrs[k]);
  }
  (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
  return e;
}
A.$ = $; A.h = h;
A.caps = { tts: null, db: null, sample: null, local: false };
A.tocOpen = {};
A.extra = [];           /* 不存檔的臨時課程（弱鍵特訓） */

/* ---------- 儲存 ---------- */
A.load = function () {
  var raw = null;
  try { raw = JSON.parse(localStorage.getItem(STORE_KEY) || "null"); } catch (e) { raw = null; }
  A.state = TC.mergeState(TC.emptyState(), raw && typeof raw === "object" ? raw : null);
};
A.save = function (skipCloud) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(A.state)); } catch (e) { /* 無法寫入時仍可練習 */ }
  if (skipCloud) A.cloudStale = true; else if (A.cloudDirty) A.cloudDirty();
};
A.rebuild = function () {
  A.lib = TC.buildUnits(window.CONTENT || {}, (A.state.custom || []).concat(A.extra));
  A.extra.forEach(function (x) { if (A.lib.byId[x.id]) A.lib.byId[x.id].temp = true; });
  if (A.unit && A.unit.random) A.lib.byId[A.unit.id] = A.unit;   /* 正在練的那份抽題要留著 */
  A.keyUnit = {};
  A.lib.cats.forEach(function (c) {
    if (c.id !== "custom") c.units.forEach(function (u) { u.steps.forEach(function (s) { if (s.key) A.keyUnit[s.key] = u.id; }); });
  });
};
var RANDOM_CAT = { id: "random", name: "隨機抽題", en: "Random", units: [] };
A.catOf = function (id) { return id === "random" ? RANDOM_CAT : A.lib.cats.filter(function (c) { return c.id === id; })[0]; };
/* 這一題練過幾次。整課完成過但沒有逐題紀錄的（舊紀錄），算練過一次 */
A.seenOf = function (key) {
  if (!key) return 0;
  var c = A.state.seen[key] || 0;
  if (!c && A.keyUnit[key] && A.state.units[A.keyUnit[key]]) c = 1;
  return c;
};
/* 題庫進度：某一類（不給就是全部）練過幾題、共有幾題 */
A.coverage = function (catId) {
  var seen = 0, total = 0, done = {};
  A.lib.cats.forEach(function (c) {
    if (c.id === "custom" || (catId && c.id !== catId)) return;
    c.units.forEach(function (u) { u.steps.forEach(function (s) {
      if (!s.key || done[s.key]) return;
      done[s.key] = 1; total++; if (A.seenOf(s.key)) seen++;
    }); });
  });
  return { seen: seen, total: total };
};
A.unitName = function (id) {
  if (A.lib.byId[id] && !A.lib.byId[id].random) return A.lib.byId[id].title;
  var name = "";
  TC.RANDOM.forEach(function (r) { if ("r-" + r.id === id) name = "隨機抽題：" + r.name; });
  return name;
};
A.unitLabel = function (u) {
  if (u.cat === "sentences" || u.cat === "toeic" || u.cat === "toefl") return "第 " + u.no + " 課";
  return "";
};

/* ---------- 頁首 ---------- */
A.updateHeader = function () {
  var st = A.state, today = TC.dayKey(Date.now()), d = st.days[today];
  var mins = d ? Math.round(d.ms / 60000) : 0, best = 0;
  Object.keys(st.units).forEach(function (k) { best = Math.max(best, st.units[k].bestWpm || 0); });
  var el = $("hd-today"); el.textContent = "";
  [["今日 ", mins, " 分鐘"], ["連續 ", TC.streak(st.days, today), " 天"], ["最佳 ", Math.round(best), " WPM"]].forEach(function (p, i) {
    if (i) el.appendChild(document.createTextNode("　"));
    el.appendChild(document.createTextNode(p[0])); el.appendChild(h("b", { text: String(p[1]) })); el.appendChild(document.createTextNode(p[2]));
  });
};

/* ---------- 目錄 ---------- */
A.renderToc = function () {
  var toc = $("toc"); toc.textContent = "";
  var chips = h("div", { class: "toc-rand-c" });
  TC.RANDOM.forEach(function (r) {
    var on = !!A.unit && (A.unit.id === "r-" + r.id || (A.drawFrom === r.id && A.unit.cat === r.id));
    chips.appendChild(h("button", { class: "chip-btn", type: "button", "aria-pressed": on ? "true" : "false", title: r.tip, text: r.short,
      onclick: function () { A.userActed = true; A.openRandom(r.id); if (A.focusTrap) A.focusTrap(); } }));
  });
  toc.appendChild(h("div", { class: "toc-rand" }, [
    h("div", { class: "toc-rand-h" }, [h("span", { class: "seal", "aria-hidden": "true", text: "抽" }), h("b", { text: "隨機抽題" }), h("small", { text: "先抽沒練過的" })]),
    chips]));
  toc.appendChild(h("p", { class: "toc-label", text: "課程" }));
  A.lib.cats.forEach(function (cat) {
    var open = A.tocOpen[cat.id] != null ? A.tocOpen[cat.id] : (A.unit && A.unit.cat === cat.id);
    var done = cat.units.filter(function (u) { return A.state.units[u.id]; }).length;
    toc.appendChild(h("button", { class: "toc-cat", type: "button", "aria-expanded": open ? "true" : "false", onclick: function () {
      A.tocOpen[cat.id] = !open; A.renderToc();
    } }, [h("span", { text: cat.name }), h("small", { text: cat.en }), h("span", { class: "n", text: cat.units.length ? done + "/" + cat.units.length : "" })]));
    if (!open) return;
    var list = h("ul", { class: "toc-list" });
    cat.units.forEach(function (u) {
      var rec = A.state.units[u.id], cur = A.unit && A.unit.id === u.id;
      list.appendChild(h("li", null, [h("button", { class: "toc-u" + (rec ? " done" : ""), type: "button", "aria-current": cur ? "true" : null,
        title: rec ? "最佳 " + Math.round(rec.bestWpm) + " WPM，正確率 " + Math.round(rec.bestAcc * 100) + "%，練過 " + rec.runs + " 次" : null,
        onclick: function () { A.openUnit(u.id, 0); } },
        [h("span", { class: "no", text: String(u.no) }), h("span", { class: "t", text: u.title }), h("span", { class: "s", text: rec ? Math.round(rec.bestWpm) + " ✓" : "" })])]));
    });
    toc.appendChild(list);
    if (cat.id === "custom") {
      if (!cat.units.length) toc.appendChild(h("p", { class: "toc-empty", text: "貼上自己的文章、單字或程式碼來練習。" }));
      toc.appendChild(h("button", { class: "btn toc-add", type: "button", text: "＋ 新增內容", onclick: function () { if (A.openCustom) A.openCustom(); } }));
    }
  });
};

/* ---------- 開啟一課 ---------- */
A.newRun = function () { return { chars: 0, ms: 0, keys: 0, errors: 0, hints: 0, words: [], steps: 0 }; };
A.openUnit = function (id, idx, keepView, drawFrom) {
  if (!A.lib.byId[id] && /^r-/.test(String(id))) { A.openRandom(String(id).slice(2), keepView); return; }
  var u = A.lib.byId[id] || A.lib.byId.s01 || A.lib.cats[0].units[0];
  if (!u.random) u = TC.drawUnit(u, A.seenOf);   /* 每次開課（含再練一次）重抽，先抽練得少的 */
  if (A.stopSpeak) A.stopSpeak();
  A.unit = u; A.idx = Math.min(idx || 0, u.steps.length - 1); A.run = A.newRun(); A.finished = false;
  A.drawFrom = drawFrom || null;      /* 這一課是不是隨機抽出來的（文章用） */
  if (!u.random) A.tocOpen[u.cat] = true;
  if (!u.temp) { A.state.last = { unit: u.id }; A.save(true); }
  A.renderToc();
  $("toc").classList.remove("open"); $("btn-toc").setAttribute("aria-expanded", "false");
  if (!keepView && location.hash === "#progress") location.hash = "#practice";
  A.renderStep();
  $("main").scrollTop = 0;
};
/* 同一課（或同一份抽題）從頭再來 */
A.reopen = function () { A.openUnit(A.unit.id, 0, false, A.drawFrom); };
/* 隨機抽題：文章是抽一篇現成的課來開，其他類別是臨時組一份 */
A.openRandom = function (kind, keepView) {
  var u;
  if (kind === "articles") {
    var list = (A.catOf("articles") || { units: [] }).units.filter(function (x) { return !A.unit || x.id !== A.unit.id; });
    u = TC.draw(list, 1, function (x) { var r = A.state.units[x.id]; return r ? r.runs || 0 : 0; })[0];
    A.openUnit(u ? u.id : "s01", 0, keepView, u ? "articles" : null);
    return;
  }
  u = TC.randomUnit(kind, A.lib, window.CONTENT || {}, A.seenOf, A.state.settings.rand);
  if (!u) { A.openUnit("s01", 0, keepView); return; }
  A.lib.byId[u.id] = u;
  A.openUnit(u.id, 0, keepView);
};
A.mode = function (step) {
  var m = A.state.settings.mode;
  if (!step || !step.lang) return "copy";
  if (m === "listen" && !(A.canSpeak && A.canSpeak())) return "copy";
  return m;
};

/* ---------- 一句的畫面 ---------- */
A.renderStep = function () {
  var u = A.unit, s = u.steps[A.idx], mode = A.mode(s), cat = A.catOf(u.cat);
  A.step = s; A.awaiting = false; A.finished = false; A.errPos = -1; A.stepMode = mode;
  A.eng = TC.createEngine(s.text, { code: !!s.code });
  $("cr-cat").textContent = cat.name + (A.unitLabel(u) ? "　" + A.unitLabel(u) : "");
  var t = $("cr-unit"); t.textContent = u.title;
  if (u.sub) t.appendChild(h("small", { text: u.sub }));
  if (u.custom && !u.temp) t.appendChild(h("button", { class: "chip-btn", type: "button", text: "刪除", style: "margin-left:12px;vertical-align:middle",
    onclick: function () { if (A.removeCustom) A.removeCustom(u); } }));
  var again = u.random ? u.rkind : (A.drawFrom && A.drawFrom === u.cat ? A.drawFrom : null);
  if (again) t.appendChild(h("button", { class: "chip-btn", type: "button", text: again === "articles" ? "換一篇" : "換一批", style: "margin-left:12px;vertical-align:middle",
    title: "重新抽題", onclick: function () { A.userActed = true; A.openRandom(again); if (A.focusTrap) A.focusTrap(); } }));
  $("prog-fill").style.width = (A.idx / u.steps.length * 100) + "%";
  $("prog-txt").textContent = (A.idx + 1) + " / " + u.steps.length;
  Array.prototype.forEach.call($("modes").children, function (b) {
    var m = b.getAttribute("data-mode");
    b.disabled = !s.lang || (m === "listen" && !(A.canSpeak && A.canSpeak()));
    b.setAttribute("aria-pressed", m === mode ? "true" : "false");
  });
  $("result").hidden = true; $("staff-wrap").hidden = false; $("info").hidden = false; $("under").hidden = false;
  A.renderInfo(s, mode);
  A.renderZh(false);
  A.renderStaff(s, mode);
  A.setMsg(mode === "mask" ? "看中文，把英文打出來。想不起來就按 → 提示一個字。" : mode === "listen" ? "聽完再打；按 Tab 可以再聽一次，按 → 提示一個字。" : (A.idx === 0 && !A.run.steps ? "開始打字就會計時。打錯不用倒退，直接打出正確的字。" : ""), "");
  A.updateMeters(); A.updateKb();
  $("btn-prev").disabled = A.idx === 0;
  $("btn-next").textContent = A.idx === u.steps.length - 1 ? "看成績" : "下一句";
  if (mode === "listen" && A.userActed && A.speakCurrent) A.speakCurrent(true);
};
A.renderZh = function (done) {
  var s = A.step, mode = A.stepMode, row = $("zhrow"), zh = $("zh");
  var canSpeak = !!(s.lang && A.canSpeak && A.canSpeak());
  $("btn-speak").hidden = !canSpeak;
  row.hidden = !s.zh && !canSpeak;
  zh.className = "zh";
  if (!s.zh) { zh.textContent = ""; return; }
  if (mode === "listen" && !done) { zh.textContent = "中文翻譯會在打完後出現"; zh.classList.add("wait"); }
  else if (mode === "copy" && A.state.settings.zh === "after" && !done) { zh.textContent = "打完這句就會顯示中文"; zh.classList.add("wait"); }
  else zh.textContent = s.zh;
};
A.renderInfo = function (s, mode) {
  var box = $("info"); box.textContent = ""; A.famRows = null; A.formRanges = null;
  function tag(t) { return h("span", { class: "tag", text: t }); }
  var rnd = !!A.unit.random;      /* 抽出來的題目不顯示課內的第幾句，改顯示出處 */
  if (s.kind === "sentence") {
    box.appendChild(h("div", null, rnd ? [tag(s.src)] : [tag("句型 " + (s.pi + 1) + " / " + s.pn), tag("例句 " + (s.si + 1) + " / " + s.sn)]));
    box.appendChild(h("div", null, [h("span", { class: "pat-f", text: s.pat.p }), h("span", { class: "pat-zh", text: s.pat.zh })]));
    box.appendChild(h("p", { class: "note", text: s.pat.note }));
  } else if (s.kind === "forms" || s.kind === "example") {
    box.appendChild(h("div", null, [tag(rnd ? s.src : "單字 " + (s.wi + 1) + " / " + s.wn), tag(s.kind === "forms" ? "詞態變化" : "例句")]));
    var fam = h("div", { class: "fam" }); A.famRows = [];
    var off = 0; A.formRanges = [];
    s.fam.f.forEach(function (f) {
      var hide = s.kind === "forms" && mode !== "copy";
      var row = h("div", null, [h("span", { class: "w" + (hide ? " hide" : ""), text: f[0] }), h("span", { class: "p", text: f[1] }), h("span", { class: "z", text: f[2] })]);
      fam.appendChild(row); A.famRows.push(row);
      A.formRanges.push([off, off + f[0].length]); off += f[0].length + 1;
    });
    if (s.kind !== "forms") A.formRanges = null;
    box.appendChild(fam);
  } else if (s.kind === "code") {
    box.appendChild(h("div", null, [tag(s.langName), s.name ? tag(s.name) : null]));
    if (s.desc) box.appendChild(h("p", { class: "note", text: s.desc }));
  } else if (s.kind === "para") {
    box.appendChild(h("div", { class: "art-t" }, [s.art.title, h("span", { text: s.art.zh })]));
    box.appendChild(h("div", null, [tag(s.art.kind), tag(s.art.level), tag("第 " + (s.i + 1) + " / " + s.n + " 段")]));
    var v = h("div", { class: "vocab" });
    (s.art.vocab || []).forEach(function (p) { v.appendChild(h("span", null, [h("b", { text: p[0] }), p[1]])); });
    box.appendChild(v);
  } else if (s.kind === "drill") {
    box.appendChild(h("p", { class: "note", text: s.tip }));
  } else {
    box.appendChild(h("div", null, [tag("我的內容")]));
  }
};
A.renderStaff = function (s, mode) {
  var st = $("staff"), e = A.eng, i, span, holder;
  st.textContent = "";
  st.className = "staff" + (s.code ? " code" : " ruled") + (mode !== "copy" ? " mask" : "");
  A.spans = new Array(e.n); A.base = new Array(e.n);
  var fam = {};
  if (s.kind === "example") TC.familyRanges(s.text, s.fam.f).forEach(function (r) { for (var k = r[0]; k < r[1]; k++) fam[k] = 1; });
  if (s.code) {
    var no = 1;
    holder = h("span", { class: "ln" }, [h("span", { class: "no", text: "1" })]); st.appendChild(holder);
    for (i = 0; i < e.n; i++) {
      if (e.ch[i] === "\n") {
        A.base[i] = "c nl"; span = h("span", { class: "c nl", text: "↵" }); holder.appendChild(span);
        holder = h("span", { class: "ln" }, [h("span", { class: "no", text: String(++no) })]); st.appendChild(holder);
      } else {
        A.base[i] = "c"; span = h("span", { class: "c", text: e.ch[i] }); holder.appendChild(span);
      }
      A.spans[i] = span;
    }
  } else {
    holder = h("span", { class: "w" }); st.appendChild(holder);
    for (i = 0; i < e.n; i++) {
      var sp = e.ch[i] === " ";
      A.base[i] = "c" + (sp ? " sp" : "") + (fam[i] ? " fam" : "");
      span = h("span", { class: A.base[i], text: e.ch[i] }); holder.appendChild(span); A.spans[i] = span;
      if (sp && i < e.n - 1) { holder = h("span", { class: "w" }); st.appendChild(holder); }
    }
  }
  A.paint(e.pos); A.famUpdate();
  if (!s.code) A.measureStaff();
};
A.paint = function (i) {
  var e = A.eng; if (i < 0 || i >= e.n || !A.spans[i]) return;
  var c = A.base[i], st = e.st[i];
  if (st === 1 || st === 3) c += " ok"; else if (st === 2) c += " fix"; else if (e.rev[i]) c += " rev";
  if (i === A.errPos) c += " err"; else if (i === e.pos && !e.done) c += " cur";
  A.spans[i].className = c;
};
/* 詞態表：標出正在打的那個字，打完才揭曉（默寫時） */
A.famUpdate = function () {
  if (!A.famRows || !A.formRanges) return;
  var p = A.eng.pos;
  A.formRanges.forEach(function (r, k) {
    A.famRows[k].className = (!A.eng.done && p >= r[0] && p <= r[1]) ? "on" : "";
    if (p >= r[1]) A.famRows[k].firstChild.classList.remove("hide");
  });
};
A.measureStaff = function () {
  var st = $("staff");
  if (st.classList.contains("code") || !st.firstChild) return;
  var probe = document.createElement("span");
  probe.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
  st.insertBefore(probe, st.firstChild);
  var by = probe.getBoundingClientRect().top - st.getBoundingClientRect().top;
  st.removeChild(probe);
  if (by > 4) st.style.setProperty("--by", by.toFixed(2) + "px");
};
A.setMsg = function (text, cls) { var m = $("msg"); m.textContent = text || ""; m.className = "msg" + (cls ? " " + cls : ""); };
A.fmtTime = function (ms) { var s = Math.round(ms / 1000); return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60); };
A.totals = function () {
  var r = A.run, s = A.eng && !A.awaiting && !A.finished ? A.eng.stats() : { chars: 0, ms: 0, keys: 0, errors: 0 };
  return { chars: r.chars + s.chars, ms: r.ms + s.ms, keys: r.keys + s.keys, errors: r.errors + s.errors };
};
A.updateMeters = function () {
  var t = A.totals(), r = TC.calc(t.chars, t.ms, t.keys, t.errors);
  $("m-wpm").textContent = t.chars >= 5 ? Math.round(r.wpm) : "0";
  $("m-acc").textContent = Math.round(r.acc * 100);
  $("m-time").textContent = A.fmtTime(t.ms);
  $("m-err").textContent = t.errors;
};

/* ---------- 鍵盤 ---------- */
var WIDE = { Backspace: "Back", Tab: "Tab", Caps: "Caps", Enter: "Enter", ShiftL: "Shift", ShiftR: "Shift", Space: "space" };
A.buildKb = function (el) {
  var map = {}; el.textContent = "";
  TC.KB.forEach(function (row) {
    var r = h("div", { class: "r" });
    row.forEach(function (k) {
      var wide = k[0].length > 1;
      var key = h("div", { class: "k" + (wide ? " wide" : "") + (k[0] === "Space" ? " space" : ""), text: wide ? WIDE[k[0]] : (/[a-z]/.test(k[0]) ? k[1] : k[0]),
        style: "--w:" + k[3] + ";" + (k[2] < 8 ? "--fc:var(--f" + k[2] + ")" : "") });
      key.setAttribute("data-k", k[0]); key.setAttribute("data-b", key.textContent); key.setAttribute("data-s", k[1]);
      map[k[0]] = key; r.appendChild(key);
    });
    el.appendChild(r);
  });
  return map;
};
A.updateKb = function () {
  var wrap = $("kbwrap"), fg = $("finger");
  wrap.hidden = !A.state.settings.kb || A.finished;
  if (!A.kbKeys) A.kbKeys = A.buildKb($("kb"));
  Object.keys(A.kbKeys).forEach(function (k) {
    var el = A.kbKeys[k]; el.classList.remove("next", "next2");
    if (el.textContent !== el.getAttribute("data-b")) el.textContent = el.getAttribute("data-b");
  });
  fg.textContent = "";
  if (wrap.hidden || !A.eng) return;
  var c = A.awaiting ? "\n" : A.eng.ch[A.eng.pos], info = TC.keyInfo(c);
  if (!info) return;
  var el = A.kbKeys[info.key];
  if (el) { el.classList.add("next"); if (info.shift && info.key.length === 1 && !/[a-z]/.test(info.key)) el.textContent = el.getAttribute("data-s"); }
  if (info.shiftKey && A.kbKeys[info.shiftKey]) A.kbKeys[info.shiftKey].classList.add("next2");
  var bar = h("i"); bar.style.setProperty("--fc", info.finger < 8 ? "var(--f" + info.finger + ")" : "var(--ink-3)");
  fg.appendChild(bar);
  fg.appendChild(document.createTextNode(A.awaiting ? "按 " : "下一個鍵 "));
  fg.appendChild(h("b", { text: TC.keyLabel(c) }));
  fg.appendChild(document.createTextNode("　用" + TC.FINGERS[info.finger] + (info.shiftKey ? "，同時用" + (info.shiftKey === "ShiftR" ? "右手" : "左手") + "小指按住 Shift" : "")));
};
A.flashKey = function (c) {
  var info = TC.keyInfo(c); if (!info || !A.kbKeys || !A.kbKeys[info.key]) return;
  var el = A.kbKeys[info.key]; el.classList.add("bad");
  setTimeout(function () { el.classList.remove("bad"); }, 260);
};

/* ---------- 頁面切換與設定 ---------- */
A.route = function () {
  var prog = location.hash === "#progress";
  $("view-practice").hidden = prog; $("view-progress").hidden = !prog;
  $("nav-practice").setAttribute("aria-current", prog ? "false" : "page");
  $("nav-progress").setAttribute("aria-current", prog ? "page" : "false");
  if (prog) { if (A.stopSpeak) A.stopSpeak(); if (A.renderProgress) A.renderProgress(); }
  else if (A.focusTrap) A.focusTrap();
};
A.applySettings = function () {
  var s = A.state.settings;
  document.documentElement.setAttribute("data-size", s.size);
  $("set-kb").checked = !!s.kb; $("set-auto").checked = !!s.auto; $("set-slow").checked = !!s.slow; $("set-zh").value = s.zh;
  $("set-rand").value = TC.RAND_SIZE[s.rand] ? s.rand : "m";
  var r = $("set-size-" + s.size); if (r) r.checked = true;
  $("set-tts").hidden = !(A.canSpeak && A.canSpeak());
};
A.confirm = function (title, text, yes) {
  return new Promise(function (resolve) {
    var d = $("dlg-confirm");
    $("cf-h").textContent = title; $("cf-p").textContent = text; $("cf-yes").textContent = yes || "確定";
    d.returnValue = "no";
    d.addEventListener("close", function once() { d.removeEventListener("close", once); resolve(d.returnValue === "yes"); });
    d.showModal();
  });
};
A.initUi = function () {
  $("btn-toc").addEventListener("click", function () {
    var open = $("toc").classList.toggle("open"); this.setAttribute("aria-expanded", open ? "true" : "false");
  });
  $("btn-settings").addEventListener("click", function () { A.applySettings(); $("dlg-settings").showModal(); });
  $("dlg-settings").addEventListener("change", function () {
    var s = A.state.settings, size = document.querySelector('input[name="set-size"]:checked');
    s.kb = $("set-kb").checked; s.auto = $("set-auto").checked; s.slow = $("set-slow").checked; s.zh = $("set-zh").value;
    s.rand = $("set-rand").value;
    if (size) s.size = size.value;
    A.state.updated = Date.now(); A.save(); A.applySettings();
    A.updateKb(); if (!A.awaiting && !A.finished) A.renderZh(false);
    requestAnimationFrame(A.measureStaff);
  });
  $("dlg-settings").addEventListener("close", function () { if (A.focusTrap) A.focusTrap(); });
  $("btn-reset").addEventListener("click", function () {
    $("dlg-settings").close();
    A.confirm("清除所有學習紀錄？", "速度、正確率、每日練習時間和弱鍵統計都會歸零，自己新增的內容會保留。這個動作無法復原。", "清除紀錄").then(function (ok) {
      if (!ok) return;
      var keep = A.state;
      A.state = TC.emptyState(); A.state.settings = keep.settings; A.state.custom = keep.custom; A.state.gone = keep.gone; A.state.updated = Date.now(); A.state.resetAt = A.state.updated;
      A.save(true); if (A.cloudReplace) A.cloudReplace();
      A.updateHeader(); A.openUnit(A.unit.id, 0, true); if (location.hash === "#progress") A.route();
    });
  });
  $("modes").addEventListener("click", function (ev) {
    var b = ev.target.closest("button"); if (!b || b.disabled) return;
    A.state.settings.mode = b.getAttribute("data-mode"); A.state.updated = Date.now(); A.save();
    A.userActed = true; if (A.stopSpeak) A.stopSpeak();
    if (A.finished) A.reopen(); else A.renderStep();
    if (A.focusTrap) A.focusTrap();
  });
  window.addEventListener("hashchange", A.route);
  window.addEventListener("resize", function () { requestAnimationFrame(A.measureStaff); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { A.measureStaff(); });
};
})();
