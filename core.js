/* 英打習字簿 core：不碰 DOM 的純邏輯（課程組裝、打字引擎、成績、紀錄合併、鍵盤指法）。 */
(function (root) {
"use strict";
var TC = root.TC = {};

TC.CATS = [
  { id: "warmup", name: "指法暖身", en: "Warm-up" },
  { id: "sentences", name: "生活句型", en: "Sentences" },
  { id: "toeic", name: "多益單字", en: "TOEIC" },
  { id: "toefl", name: "托福單字", en: "TOEFL" },
  { id: "code", name: "程式碼", en: "Code" },
  { id: "articles", name: "文章", en: "Articles" },
  { id: "custom", name: "我的內容", en: "My texts" }
];
TC.FINGERS = ["左手小指", "左手無名指", "左手中指", "左手食指", "右手食指", "右手中指", "右手無名指", "右手小指", "拇指"];

/* ---------- 文字正規化：只留下美式鍵盤打得出來的字元 ---------- */
TC.normalize = function (s, keepLayout) {
  s = String(s == null ? "" : s)
    .replace(/[‘’‚‛′]/g, "'")
    .replace(/[“”„″]/g, '"')
    .replace(/[‐‑‒–—−]/g, "-")
    .replace(/…/g, "...")
    .replace(/[  -  　]/g, " ")
    .replace(/[！-～]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); })
    .replace(/\r\n?/g, "\n");
  if (s.normalize) s = s.normalize("NFD").replace(/[̀-ͯ]/g, "");
  if (keepLayout) {
    s = s.replace(/\t/g, "    ").replace(/[^\x20-\x7E\n]/g, "");
    var lines = s.split("\n").map(function (l) { return l.replace(/\s+$/, ""); });
    while (lines.length && !lines[0]) lines.shift();
    while (lines.length && !lines[lines.length - 1]) lines.pop();
    return lines.join("\n");
  }
  return s.replace(/[^\x20-\x7E\n]/g, "").replace(/\s+/g, " ").trim();
};

/* 把一大段文字切成適合一次打完的小段 */
TC.chunkText = function (raw, maxLen) {
  maxLen = maxLen || 260;
  var out = [];
  String(raw).replace(/\r\n?/g, "\n").split(/\n\s*\n|\n/).forEach(function (p) {
    p = TC.normalize(p);
    if (!p) return;
    if (p.length <= maxLen) { out.push(p); return; }
    var parts = p.match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g) || [p], cur = "";
    parts.forEach(function (part) {
      if (cur && (cur + part).length > maxLen) { out.push(cur.trim()); cur = ""; }
      cur += part;
      while (cur.length > maxLen * 1.5) {
        var cut = cur.lastIndexOf(" ", maxLen);
        if (cut < 40) cut = maxLen;
        out.push(cur.slice(0, cut).trim()); cur = cur.slice(cut);
      }
    });
    if (cur.trim()) out.push(cur.trim());
  });
  return out;
};

/* ---------- 課程組裝 ---------- */
TC.buildUnits = function (content, custom) {
  var cats = TC.CATS.map(function (c) { return { id: c.id, name: c.name, en: c.en, units: [] }; });
  var byCat = {}, byId = {};
  cats.forEach(function (c) { byCat[c.id] = c; });
  function add(cat, u) {
    u.cat = cat; u.no = byCat[cat].units.length + 1;
    u.chars = u.steps.reduce(function (a, s) { return a + s.text.length; }, 0);
    byCat[cat].units.push(u); byId[u.id] = u;
  }
  (content.warmup || []).forEach(function (w) {
    add("warmup", { id: w.id, title: w.title, sub: w.en, steps: w.lines.map(function (l) {
      return { kind: "drill", text: TC.normalize(l), tip: w.tip };
    }) });
  });
  (content.sentences || []).forEach(function (u) {
    var steps = [];
    u.patterns.forEach(function (p, pi) {
      p.s.forEach(function (s, si) {
        steps.push({ kind: "sentence", text: TC.normalize(s[0]), zh: s[1], pat: p, pi: pi, pn: u.patterns.length, si: si, sn: p.s.length, lang: true });
      });
    });
    add("sentences", { id: u.id, title: u.title, sub: u.en, steps: steps });
  });
  ["toeic", "toefl"].forEach(function (cat) {
    (content[cat] || []).forEach(function (u) {
      var steps = [];
      u.words.forEach(function (w, wi) {
        var text = w.f.map(function (f) { return f[0]; }).join(" ");
        steps.push({ kind: "forms", text: TC.normalize(text), fam: w, wi: wi, wn: u.words.length, lang: true });
        steps.push({ kind: "example", text: TC.normalize(w.ex), zh: w.zh, fam: w, wi: wi, wn: u.words.length, lang: true });
      });
      add(cat, { id: u.id, title: u.title, sub: u.en, steps: steps });
    });
  });
  (content.code || []).forEach(function (u) {
    add("code", { id: u.id, title: u.title, sub: u.en, steps: u.items.map(function (it) {
      return { kind: "code", code: true, text: TC.normalize(it.code.join("\n"), true), langName: it.lang, name: it.name, desc: it.desc };
    }) });
  });
  (content.articles || []).forEach(function (a) {
    add("articles", { id: a.id, title: a.title, sub: a.zh, art: a, steps: a.paras.map(function (p, i) {
      return { kind: "para", text: TC.normalize(p[0]), zh: p[1], art: a, i: i, n: a.paras.length, lang: true };
    }) });
  });
  (custom || []).forEach(function (c) {
    var steps = (c.items || []).map(function (it) {
      var isCode = c.kind === "code";
      return { kind: isCode ? "code" : "custom", code: isCode, text: TC.normalize(it[0], isCode), zh: it[1] || "", lang: !isCode,
               langName: "自訂", name: c.title, desc: "", title: c.title };
    }).filter(function (s) { return s.text.length > 0; });
    if (steps.length) add("custom", { id: c.id, title: c.title, sub: c.kind === "ai" ? "Claude 出題" : (c.kind === "code" ? "程式碼" : "自訂文字"), custom: true, steps: steps });
  });
  return { cats: cats, byId: byId };
};

/* 例句中屬於這個詞族的字（startsWith 比對，涵蓋 -s／-ed 等變化） */
TC.familyRanges = function (text, forms) {
  var out = [], re = /[A-Za-z]+/g, m;
  var fs = forms.map(function (f) { return f[0].toLowerCase(); });
  /* 字尾是 e 或 y 的字先去掉字尾，才比對得到 investigating、applied 這類變化 */
  var stems = fs.map(function (f) { return /[ey]$/.test(f) && f.length >= 5 ? f.slice(0, -1) : f; });
  while ((m = re.exec(text))) {
    var w = m[0].toLowerCase();
    for (var i = 0; i < fs.length; i++) {
      if (w === fs[i] || (stems[i].length >= 4 && w.indexOf(stems[i]) === 0)) { out.push([m.index, m.index + m[0].length]); break; }
    }
  }
  return out;
};

/* ---------- 打字引擎（打錯就停在原位，打對才前進） ---------- */
TC.IDLE_CAP = 4000;
TC.createEngine = function (text, opts) {
  opts = opts || {};
  var ch = Array.from(text), n = ch.length, i;
  var e = { ch: ch, n: n, st: new Uint8Array(n), auto: new Uint8Array(n), rev: new Uint8Array(n), errAt: {},
            pos: 0, keys: 0, errors: 0, hints: 0, ms: 0, last: null, started: false, done: false, wrongHere: 0, keyStats: {} };
  if (opts.code) {
    var bol = true;
    for (i = 0; i < n; i++) {
      if (ch[i] === "\n") bol = true;
      else if (bol && ch[i] === " ") e.auto[i] = 1;
      else bol = false;
    }
  }
  function skip() {
    while (e.pos < n && e.auto[e.pos]) { e.st[e.pos] = 4; e.pos++; }
    if (e.pos >= n) e.done = true;
  }
  skip();
  /* 回傳 {type:"ok"|"err"|"done", from, expected} */
  e.press = function (c, t) {
    if (e.done) return { type: "done" };
    if (e.last != null) e.ms += Math.min(Math.max(t - e.last, 0), TC.IDLE_CAP);
    e.last = t; e.started = true; e.keys++;
    var exp = ch[e.pos], ks = e.keyStats[exp] || (e.keyStats[exp] = [0, 0]);
    if (c === exp) {
      ks[0]++;
      e.st[e.pos] = e.errAt[e.pos] ? 2 : (e.rev[e.pos] ? 3 : 1);
      var from = e.pos; e.pos++; e.wrongHere = 0; skip();
      return { type: "ok", from: from, done: e.done };
    }
    ks[1]++; e.errors++; e.wrongHere++;
    e.errAt[e.pos] = (e.errAt[e.pos] || 0) + 1;
    return { type: "err", from: e.pos, expected: exp, got: c, wrongHere: e.wrongHere };
  };
  /* 默寫提示：揭露目前位置到這個字結尾 */
  e.revealWord = function () {
    if (e.done) return [];
    var out = [], j = e.pos;
    while (j < n && ch[j] !== " " && ch[j] !== "\n") { if (!e.rev[j]) { e.rev[j] = 1; out.push(j); } j++; }
    if (out.length) e.hints++;
    return out;
  };
  e.revealChar = function () {
    if (e.done || e.rev[e.pos]) return -1;
    e.rev[e.pos] = 1; e.hints++; return e.pos;
  };
  e.typed = function () {
    var c = 0;
    for (var k = 0; k < e.pos; k++) if (!e.auto[k]) c++;
    return c;
  };
  e.stats = function () {
    var chars = e.typed(), r = TC.calc(chars, e.ms, e.keys, e.errors);
    return { chars: chars, ms: e.ms, keys: e.keys, errors: e.errors, hints: e.hints, wpm: r.wpm, acc: r.acc, keyStats: e.keyStats };
  };
  /* 打錯過的字（去掉頭尾標點） */
  e.errorWords = function () {
    var out = [], seen = {};
    Object.keys(e.errAt).forEach(function (k) {
      var p = +k, a = p, b = p;
      if (ch[p] === " " || ch[p] === "\n") return;
      while (a > 0 && ch[a - 1] !== " " && ch[a - 1] !== "\n") a--;
      while (b < n - 1 && ch[b + 1] !== " " && ch[b + 1] !== "\n") b++;
      var w = ch.slice(a, b + 1).join("").replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, "");
      if (w.length > 1 && !seen[w.toLowerCase()]) { seen[w.toLowerCase()] = 1; out.push(w); }
    });
    return out;
  };
  return e;
};

TC.calc = function (chars, ms, keys, errors) {
  return { wpm: ms >= 500 ? (chars / 5) / (ms / 60000) : 0, acc: keys > 0 ? (keys - errors) / keys : 1 };
};

/* 老師的評語：只看正確率 */
TC.grade = function (acc) {
  var p = acc * 100;
  if (p >= 98) return { mark: "甲上", note: "又快又穩，非常好" };
  if (p >= 95) return { mark: "甲", note: "很準確，繼續保持" };
  if (p >= 92) return { mark: "甲下", note: "不錯，再仔細一點" };
  if (p >= 88) return { mark: "乙上", note: "放慢一點，先求準確" };
  if (p >= 80) return { mark: "乙", note: "速度先放一邊，看清楚再打" };
  return { mark: "丙", note: "慢慢來，這一課再練一次" };
};

/* ---------- 學習紀錄 ---------- */
function pad(n) { return n < 10 ? "0" + n : "" + n; }
TC.dayKey = function (ts) { var d = new Date(ts); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
TC.emptyState = function () {
  return { v: 1, updated: 0,
    settings: { kb: true, size: "m", auto: false, slow: false, zh: "always", mode: "copy" },
    last: { unit: null }, units: {}, keys: {}, days: {}, hist: [], custom: [], gone: {} };
};
function addKeys(dst, src) {
  Object.keys(src || {}).forEach(function (k) {
    var d = dst[k] || (dst[k] = [0, 0]);
    d[0] += src[k][0] || 0; d[1] += src[k][1] || 0;
  });
}
TC.recordStep = function (state, s, now) {
  var d = state.days[TC.dayKey(now)] || (state.days[TC.dayKey(now)] = { ms: 0, chars: 0, runs: 0 });
  d.ms += s.ms; d.chars += s.chars;
  addKeys(state.keys, s.keyStats);
  state.updated = now;
};
TC.recordRun = function (state, unitId, title, total, now) {
  var r = TC.calc(total.chars, total.ms, total.keys, total.errors);
  var u = state.units[unitId] || (state.units[unitId] = { runs: 0, bestWpm: 0, bestAcc: 0 });
  var prevBest = u.bestWpm, counts = total.chars >= 20;
  u.runs++; u.lastAt = now; u.lastWpm = r.wpm; u.lastAcc = r.acc;
  if (counts) { u.bestWpm = Math.max(u.bestWpm || 0, r.wpm); u.bestAcc = Math.max(u.bestAcc || 0, r.acc); }
  var d = state.days[TC.dayKey(now)] || (state.days[TC.dayKey(now)] = { ms: 0, chars: 0, runs: 0 });
  d.runs++;
  state.hist.push({ t: now, u: unitId, n: title, wpm: Math.round(r.wpm * 10) / 10, acc: Math.round(r.acc * 1000) / 1000, ms: total.ms, chars: total.chars });
  if (state.hist.length > 120) state.hist = state.hist.slice(-120);
  state.updated = now;
  return { wpm: r.wpm, acc: r.acc, prevBest: prevBest, isBest: counts && u.runs > 1 && r.wpm > prevBest };
};
TC.streak = function (days, today) {
  var d = new Date(today + "T12:00:00"), n = 0;
  function has(k) { return days[k] && days[k].ms > 0; }
  if (!has(TC.dayKey(d.getTime()))) d.setDate(d.getDate() - 1);
  while (has(TC.dayKey(d.getTime()))) { n++; d.setDate(d.getDate() - 1); }
  return n;
};
/* 兩份紀錄合併：各項取較大值，絕不讓進度倒退 */
TC.mergeState = function (a, b) {
  var e = TC.emptyState();
  a = a || e; b = b || e;
  var newer = (b.updated || 0) > (a.updated || 0) ? b : a, older = newer === a ? b : a;
  var out = TC.emptyState();
  out.updated = Math.max(a.updated || 0, b.updated || 0);
  out.settings = Object.assign({}, e.settings, older.settings || {}, newer.settings || {});
  out.last = Object.assign({}, older.last || {}, newer.last || {});
  /* 清除紀錄之後，另一份較舊的資料不能把成績帶回來 */
  var resetAt = Math.max(a.resetAt || 0, b.resetAt || 0);
  if (resetAt) out.resetAt = resetAt;
  function live(s) { return (s.updated || 0) >= resetAt; }
  [older, newer].forEach(function (s) {
    if (!live(s)) { Object.keys(s.gone || {}).forEach(function (k) { out.gone[k] = Math.max(out.gone[k] || 0, s.gone[k]); }); return; }
    Object.keys(s.units || {}).forEach(function (id) {
      var x = s.units[id], o = out.units[id];
      if (!o) { out.units[id] = Object.assign({}, x); return; }
      var late = (x.lastAt || 0) >= (o.lastAt || 0) ? x : o;
      out.units[id] = { runs: Math.max(o.runs || 0, x.runs || 0), bestWpm: Math.max(o.bestWpm || 0, x.bestWpm || 0),
        bestAcc: Math.max(o.bestAcc || 0, x.bestAcc || 0), lastAt: late.lastAt, lastWpm: late.lastWpm, lastAcc: late.lastAcc };
    });
    Object.keys(s.keys || {}).forEach(function (k) {
      var x = s.keys[k], o = out.keys[k] || [0, 0];
      out.keys[k] = [Math.max(o[0], x[0] || 0), Math.max(o[1], x[1] || 0)];
    });
    Object.keys(s.days || {}).forEach(function (k) {
      var x = s.days[k], o = out.days[k] || { ms: 0, chars: 0, runs: 0 };
      out.days[k] = { ms: Math.max(o.ms, x.ms || 0), chars: Math.max(o.chars, x.chars || 0), runs: Math.max(o.runs, x.runs || 0) };
    });
    Object.keys(s.gone || {}).forEach(function (k) { out.gone[k] = Math.max(out.gone[k] || 0, s.gone[k]); });
  });
  var seen = {};
  out.hist = (live(a) ? a.hist || [] : []).concat(live(b) ? b.hist || [] : []).filter(function (h) {
    var k = h.t + "|" + h.u; if (seen[k]) return false; seen[k] = 1; return true;
  }).sort(function (x, y) { return x.t - y.t; }).slice(-120);
  var ids = {};
  (newer.custom || []).concat(older.custom || []).forEach(function (c) {
    if (c && c.id && !ids[c.id] && !out.gone[c.id]) { ids[c.id] = 1; out.custom.push(c); }
  });
  out.custom.sort(function (x, y) { return (x.at || 0) - (y.at || 0); });
  return out;
};

/* ---------- 弱鍵 ---------- */
TC.weakKeys = function (keys, minSeen) {
  minSeen = minSeen || 8;
  return Object.keys(keys || {}).map(function (k) {
    var h = keys[k][0] || 0, m = keys[k][1] || 0;
    return { ch: k, hits: h, miss: m, rate: m / Math.max(h + m, 1) };
  }).filter(function (x) { return x.hits + x.miss >= minSeen && x.miss >= 2 && x.ch !== "\n"; })
    .sort(function (x, y) { return y.rate - x.rate || y.miss - x.miss; });
};
TC.wordPool = function (content) {
  var seen = {}, out = [];
  function eat(t) {
    (String(t).toLowerCase().match(/[a-z]{3,10}/g) || []).forEach(function (w) { if (!seen[w]) { seen[w] = 1; out.push(w); } });
  }
  (content.sentences || []).forEach(function (u) { u.patterns.forEach(function (p) { p.s.forEach(function (s) { eat(s[0]); }); }); });
  ["toeic", "toefl"].forEach(function (c) { (content[c] || []).forEach(function (u) { u.words.forEach(function (w) { w.f.forEach(function (f) { eat(f[0]); }); eat(w.ex); }); }); });
  (content.articles || []).forEach(function (a) { a.paras.forEach(function (p) { eat(p[0]); }); });
  return out;
};
/* 依弱鍵產生特訓：回傳 {keys:[...], lines:[...]}，資料不足時回傳 null */
TC.weakDrill = function (keys, pool, rnd) {
  rnd = rnd || Math.random;
  var weak = TC.weakKeys(keys, 8).slice(0, 4);
  if (!weak.length) return null;
  var lines = [];
  var letters = weak.filter(function (w) { return /[a-z]/i.test(w.ch); }).map(function (w) { return w.ch.toLowerCase(); });
  weak.forEach(function (w) {
    var c = w.ch;
    if (/[a-z]/i.test(c)) {
      var lc = c.toLowerCase();
      var scored = pool.filter(function (x) { return x.indexOf(lc) >= 0; }).map(function (x) {
        var sc = rnd();
        letters.forEach(function (l) { sc += (x.split(l).length - 1) * 0.8; });
        return [sc, x];
      }).sort(function (p, q) { return q[0] - p[0]; }).slice(0, 8).map(function (p) { return p[1]; });
      if (scored.length) lines.push(scored.join(" "));
    } else if (c !== " ") {
      lines.push(["a", "s", "d", "f", "j", "k", "l"].map(function (h) { return h + c; }).join(" ") + " " + c + c + " " + c);
    }
  });
  if (!lines.length) return null;
  return { keys: weak.map(function (w) { return w.ch; }), lines: lines };
};

/* ---------- 鍵盤與指法 ---------- */
/* 每鍵：[未按 Shift, 按 Shift, 手指 0–8, 寬度] */
TC.KB = [
  [["`", "~", 0, 1], ["1", "!", 0, 1], ["2", "@", 1, 1], ["3", "#", 2, 1], ["4", "$", 3, 1], ["5", "%", 3, 1], ["6", "^", 4, 1], ["7", "&", 4, 1], ["8", "*", 5, 1], ["9", "(", 6, 1], ["0", ")", 7, 1], ["-", "_", 7, 1], ["=", "+", 7, 1], ["Backspace", "", 7, 2]],
  [["Tab", "", 0, 1.5], ["q", "Q", 0, 1], ["w", "W", 1, 1], ["e", "E", 2, 1], ["r", "R", 3, 1], ["t", "T", 3, 1], ["y", "Y", 4, 1], ["u", "U", 4, 1], ["i", "I", 5, 1], ["o", "O", 6, 1], ["p", "P", 7, 1], ["[", "{", 7, 1], ["]", "}", 7, 1], ["\\", "|", 7, 1.5]],
  [["Caps", "", 0, 1.75], ["a", "A", 0, 1], ["s", "S", 1, 1], ["d", "D", 2, 1], ["f", "F", 3, 1], ["g", "G", 3, 1], ["h", "H", 4, 1], ["j", "J", 4, 1], ["k", "K", 5, 1], ["l", "L", 6, 1], [";", ":", 7, 1], ["'", "\"", 7, 1], ["Enter", "", 7, 2.25]],
  [["ShiftL", "", 0, 2.25], ["z", "Z", 0, 1], ["x", "X", 1, 1], ["c", "C", 2, 1], ["v", "V", 3, 1], ["b", "B", 3, 1], ["n", "N", 4, 1], ["m", "M", 4, 1], [",", "<", 5, 1], [".", ">", 6, 1], ["/", "?", 7, 1], ["ShiftR", "", 7, 2.75]],
  [["Space", "", 8, 6.5]]
];
var KEYMAP = {};
TC.KB.forEach(function (row) {
  row.forEach(function (k) {
    if (k[0].length === 1) { KEYMAP[k[0]] = { key: k[0], shift: false, finger: k[2] }; KEYMAP[k[1]] = { key: k[0], shift: true, finger: k[2] }; }
  });
});
KEYMAP[" "] = { key: "Space", shift: false, finger: 8 };
KEYMAP["\n"] = { key: "Enter", shift: false, finger: 7 };
/* 這個字元要按哪個鍵、哪根手指、要不要 Shift（左手的鍵配右 Shift） */
TC.keyInfo = function (c) {
  var k = KEYMAP[c];
  if (!k) return null;
  return { key: k.key, shift: k.shift, finger: k.finger, shiftKey: k.shift ? (k.finger <= 3 ? "ShiftR" : "ShiftL") : null };
};
TC.keyLabel = function (c) { return c === " " ? "空白鍵" : c === "\n" ? "Enter" : c; };
})(typeof window !== "undefined" ? window : this);
