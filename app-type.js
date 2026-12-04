/* 打字流程：按鍵輸入、對錯判定、換句、成績單 */
(function () {
"use strict";
var A = window.APP, $ = A.$, h = A.h;

A.focusTrap = function () {
  if (location.hash === "#progress" || document.querySelector("dialog[open]")) return;
  var t = $("trap");
  try { t.focus({ preventScroll: true }); } catch (e) { t.focus(); }
};
function imeWarn() { A.setMsg("偵測到中文輸入法。請按一下 Shift（或 Ctrl + 空白鍵）切換成英數模式再打。", "warn"); }

/* ---------- 一個字元進來 ---------- */
A.feed = function (c) {
  if (A.finished) return;
  if (A.awaiting) { A.setMsg("這句完成了，按 Enter 繼續。", "good"); return; }
  var e = A.eng, prevErr = A.errPos, r = e.press(c, performance.now()), i;
  if (r.type === "ok") {
    A.errPos = -1;
    for (i = r.from; i <= Math.min(e.pos, e.n - 1); i++) A.paint(i);
    if (prevErr >= 0 && prevErr !== r.from) A.paint(prevErr);
    A.famUpdate();
    if (r.done) { A.stepDone(); return; }
    if ($("msg").textContent) A.setMsg("", "");
    A.updateMeters(); A.updateKb(); A.follow();
  } else if (r.type === "err") {
    A.errPos = r.from; A.paint(r.from);
    var sp = A.spans[r.from];
    if (sp) { sp.classList.remove("err"); void sp.offsetWidth; sp.classList.add("err"); }
    A.flashKey(c);
    var exp = r.expected, name = TC.keyLabel(exp);
    if (A.stepMode !== "copy") {
      if (r.wrongHere >= 3 && e.revealChar() >= 0) { A.paint(r.from); A.setMsg("提示：這裡是「" + name + "」。", "warn"); }
      else A.setMsg("不對喔，再想想。按 → 可以提示整個字。", "warn");
    } else if (A.capsOn && c !== exp && c.toLowerCase() === exp.toLowerCase()) {
      A.setMsg("Caps Lock 好像開著，請先把它關掉。", "warn");
    } else if (r.wrongHere >= 2) {
      A.setMsg("這裡要打「" + name + "」" + (/[A-Z]/.test(exp) ? "（大寫，要按住 Shift）" : exp === "\n" ? "（換行）" : "") + "。", "warn");
    }
    A.updateMeters();
  }
};
A.follow = function () {
  var sp = A.spans[A.eng.pos]; if (!sp) return;
  var top = sp.offsetTop;
  if (top !== A.lastTop || A.step.code) { A.lastTop = top; if (sp.scrollIntoView) sp.scrollIntoView({ block: "nearest", inline: "nearest" }); }
};
A.hint = function () {
  var e = A.eng, ids = e.revealWord();
  ids.forEach(A.paint); A.paint(e.pos);
  if (ids.length) A.setMsg("已提示這個字，照著打一次。", "");
};

/* ---------- 一句打完 ---------- */
A.stepDone = function () {
  var e = A.eng, s = e.stats(), r = A.run, last = A.idx === A.unit.steps.length - 1;
  r.chars += s.chars; r.ms += s.ms; r.keys += s.keys; r.errors += s.errors; r.hints += s.hints; r.steps++;
  e.errorWords().forEach(function (w) { if (r.words.indexOf(w) < 0) r.words.push(w); });
  TC.recordStep(A.state, s, Date.now()); TC.markSeen(A.state, A.step.key); A.save(true);
  A.awaiting = true; A.errPos = -1;
  $("staff").classList.remove("mask");
  A.renderZh(true); A.famUpdate();
  A.setMsg("✓ " + (s.errors ? "打錯 " + s.errors + " 次" : "全對") + (s.chars >= 10 && s.wpm ? "，" + Math.round(s.wpm) + " WPM" : "") + "。按 Enter " + (last ? "看成績" : "繼續") + "。", "good");
  $("prog-fill").style.width = ((A.idx + 1) / A.unit.steps.length * 100) + "%";
  A.updateMeters(); A.updateKb(); A.updateHeader();
  if (A.state.settings.auto && A.step.lang && A.stepMode !== "listen" && A.speakCurrent) A.speakCurrent(true);
};
A.advance = function () {
  if (A.finished) return;
  if (A.stopSpeak) A.stopSpeak();
  if (A.idx < A.unit.steps.length - 1) { A.idx++; A.renderStep(); A.focusTrap(); }
  else A.finishUnit();
};
A.skip = function (d) {
  if (A.finished) return;
  if (A.stopSpeak) A.stopSpeak();
  if (d > 0) {
    if (A.idx < A.unit.steps.length - 1) { A.idx++; A.renderStep(); }
    else if (A.run.steps) A.finishUnit();
    else A.setMsg("這是最後一句了。", "");
  } else if (A.idx > 0) { A.idx--; A.renderStep(); }
  A.focusTrap();
};
A.redo = function () {
  if (A.stopSpeak) A.stopSpeak();
  if (A.finished) A.reopen(); else A.renderStep();
  A.focusTrap();
};

/* ---------- 成績單 ---------- */
A.nextUnit = function () {
  var cats = A.lib.cats, ci = cats.findIndex(function (c) { return c.id === A.unit.cat; });
  var list = cats[ci].units, ui = list.findIndex(function (x) { return x.id === A.unit.id; });
  if (ui >= 0 && ui < list.length - 1) return list[ui + 1];
  for (var k = 1; k <= cats.length; k++) { var c = cats[(ci + k) % cats.length]; if (c.units.length && c.id !== "custom") return c.units[0]; }
  return list[0];
};
A.openTemp = function (id, title, lines) {
  A.extra = A.extra.filter(function (x) { return x.id !== id; }).concat([{ id: id, title: title, kind: "text", at: Date.now(), items: lines.map(function (l) { return [l]; }) }]);
  A.rebuild(); A.openUnit(id, 0); A.focusTrap();
};
A.finishUnit = function () {
  var r = A.run, u = A.unit;
  if (!r.steps) { A.reopen(); return; }
  A.finished = true; A.awaiting = false;
  var calc = TC.calc(r.chars, r.ms, r.keys, r.errors), res = null;
  var enough = r.chars >= u.chars * 0.6;
  if (!u.temp && enough) { res = TC.recordRun(A.state, u.id, u.hist || u.title, r, Date.now()); A.save(); }
  /* again：這一課是抽出來的，成績單的主要按鈕改成再抽一次 */
  var again = u.random ? u.rkind : (A.drawFrom && A.drawFrom === u.cat ? A.drawFrom : null);
  var g = TC.grade(calc.acc), box = $("result"), next = again ? null : A.nextUnit(), what = u.random ? "這一類抽題" : "這一課";
  $("staff-wrap").hidden = true; $("info").hidden = true; $("zhrow").hidden = true; $("under").hidden = true;
  A.setMsg("", ""); A.updateKb();
  box.textContent = ""; box.hidden = false;
  box.appendChild(h("div", { class: "stamp", text: g.mark, "aria-label": "評語 " + g.mark }));
  box.appendChild(h("h2", { text: (u.random ? "隨機抽題：" : "") + u.title + "　完成" }));
  var note = g.note + "。";
  if (res && res.isBest) note += "刷新了" + what + "的最佳速度（原本 " + Math.round(res.prevBest) + " WPM）。";
  else if (res && res.prevBest) note += what + "的最佳速度是 " + Math.round(Math.max(res.prevBest, res.wpm)) + " WPM。";
  if (u.temp) note += "臨時特訓不列入學習紀錄。"; else if (!enough) note += "這次跳過了不少句子，所以不列入學習紀錄。";
  if (u.random && u.rkind !== "warmup") {
    var cv = A.coverage(u.rkind === "mix" ? null : u.rkind);
    if (cv.total) note += (u.rkind === "mix" ? "整個" : u.title) + "題庫已經練過 " + cv.seen + " / " + cv.total + " 題" + (cv.seen >= cv.total ? "，全部練過一輪了。" : "。");
  }
  if (r.hints) note += "用了 " + r.hints + " 次提示。";
  box.appendChild(h("p", { class: "rnote", text: note }));
  function m(l, v, unit) { return h("div", null, [h("dt", { text: l }), h("dd", { text: String(v) }), h("span", { text: unit })]); }
  box.appendChild(h("dl", { class: "meters" }, [m("速度", Math.round(calc.wpm), "WPM"), m("正確率", Math.round(calc.acc * 100), "%"), m("時間", A.fmtTime(r.ms), ""), m("打錯", r.errors, "次")]));
  if (r.words.length) {
    var p = h("p", { class: "missed" }, ["打錯過的字　"]);
    r.words.slice(0, 14).forEach(function (w) { p.appendChild(h("b", { text: w })); });
    box.appendChild(p);
  }
  var acts = h("div", { class: "acts" });
  acts.appendChild(h("button", { class: "btn", type: "button", text: "再練一次", onclick: A.redo }));
  if (r.words.length >= 2) acts.appendChild(h("button", { class: "btn", type: "button", text: "只練打錯的字", onclick: function () {
    var ws = r.words.slice(0, 16), lines = [];
    for (var i = 0; i < ws.length; i += 4) { var part = ws.slice(i, i + 4); lines.push(part.concat(part, part).join(" ")); }
    A.openTemp("x-miss", "打錯的字", lines);
  } }));
  A.resultNext = again ? function () { A.openRandom(again); A.focusTrap(); } : function () { A.openUnit(next.id, 0); A.focusTrap(); };
  acts.appendChild(h("button", { class: "btn primary", type: "button", text: again ? (again === "articles" ? "再抽一篇" : "再抽一批") : "下一課：" + next.title, onclick: A.resultNext }));
  box.appendChild(acts);
  A.renderToc(); A.updateHeader();
  $("main").scrollTop = 0;
};

/* ---------- 鍵盤事件 ---------- */
function enterKey() {
  if (A.finished) { if (A.resultNext) A.resultNext(); }
  else if (A.awaiting) A.advance();
  else if (A.step.code) A.feed("\n");
  else A.setMsg("這句還沒打完。想跳過可以按 PgDn。", "");
}
function onKeyDown(ev) {
  if (ev.defaultPrevented || location.hash === "#progress" || document.querySelector("dialog[open]")) return;
  var k = ev.key, t = ev.target, trap = $("trap"), inTrap = t === trap;
  var tag = t && t.tagName ? t.tagName : "";
  if (!inTrap && (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT")) return;
  if (ev.isComposing || k === "Process" || ev.keyCode === 229) {
    if (k === "Process") { imeWarn(); if (inTrap) { trap.blur(); trap.value = ""; setTimeout(A.focusTrap, 0); } }
    return;
  }
  var altGr = ev.getModifierState && ev.getModifierState("AltGraph");
  if ((ev.ctrlKey || ev.metaKey || ev.altKey) && !altGr) return;
  var onBtn = tag === "BUTTON" || tag === "A";
  if (onBtn && (k === "Enter" || k === " " || k === "Tab")) return;
  A.userActed = true;
  A.capsOn = !!(ev.getModifierState && ev.getModifierState("CapsLock"));
  if (k === "Tab") {
    if (ev.shiftKey || !(A.step && A.step.lang && A.canSpeak && A.canSpeak())) return;
    ev.preventDefault(); A.speakCurrent(false);
  } else if (k === "Escape") {
    ev.preventDefault();
    if (A.isSpeaking && A.isSpeaking()) A.stopSpeak(); else A.redo();
  } else if (k === "PageDown") { ev.preventDefault(); A.skip(1); }
  else if (k === "PageUp") { ev.preventDefault(); A.skip(-1); }
  else if (k === "ArrowRight") {
    if (inTrap) ev.preventDefault();
    if (!A.finished && !A.awaiting && A.stepMode !== "copy") A.hint();
  } else if (k === "ArrowLeft" || k === "ArrowUp" || k === "ArrowDown" || k === "Home" || k === "End") { if (inTrap) ev.preventDefault(); }
  else if (k === "Enter") { ev.preventDefault(); enterKey(); }
  else if (k === "Backspace") {
    ev.preventDefault();
    if (!A.finished && !A.awaiting) A.setMsg("不用倒退：直接打出正確的字就可以了。", "");
  } else if (k.length === 1) {
    ev.preventDefault();
    if (!inTrap) A.focusTrap();
    A.feed(k);
  }
}
A.initTyping = function () {
  var trap = $("trap"), wrap = $("staff-wrap");
  document.addEventListener("keydown", onKeyDown);
  trap.addEventListener("compositionstart", function () { A.composing = true; });
  trap.addEventListener("compositionend", function (ev) {
    A.composing = false;
    var d = ev.data || trap.value || ""; trap.value = "";
    if (!d) return;
    if (/^[\x20-\x7E]+$/.test(d)) { A.userActed = true; Array.from(d).forEach(A.feed); } else imeWarn();
  });
  trap.addEventListener("input", function () {
    if (A.composing) return;
    var v = trap.value; trap.value = "";
    if (!v) return;
    A.userActed = true;
    Array.from(v).forEach(function (c) {
      if (c === "\n") enterKey(); else if (c >= " " && c <= "~") A.feed(c); else imeWarn();
    });
  });
  ["paste", "drop", "cut"].forEach(function (n) { trap.addEventListener(n, function (ev) { ev.preventDefault(); }); });
  trap.addEventListener("focus", function () { wrap.classList.remove("idle"); });
  trap.addEventListener("blur", function () { setTimeout(function () { if (document.activeElement !== trap) wrap.classList.add("idle"); }, 60); });
  wrap.classList.add("idle");
  $("veil").addEventListener("click", function () { A.userActed = true; A.focusTrap(); });
  $("staff").addEventListener("click", A.focusTrap);
  $("btn-prev").addEventListener("click", function () { A.userActed = true; A.skip(-1); });
  $("btn-next").addEventListener("click", function () { A.userActed = true; if (A.awaiting) A.advance(); else A.skip(1); });
  $("btn-redo").addEventListener("click", function () { A.userActed = true; A.redo(); });
  $("btn-speak").addEventListener("click", function () { A.userActed = true; if (A.speakCurrent) A.speakCurrent(false); A.focusTrap(); });
};
})();
