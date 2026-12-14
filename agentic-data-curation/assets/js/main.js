/* Project page interactions. Vanilla JS, no build step; works from file:// and GitHub Pages. */
(function () {
  "use strict";
  var RM = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var fmt = function (v) { return v == null ? "–" : (Number.isInteger(v) ? String(v) : v.toFixed(1)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var THUMB = function (id) { return "assets/img/thumbs/" + id + ".jpg"; };

  /* ---------- reveal on scroll ---------- */
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); if (e.target._onIn) e.target._onIn(); }
    });
  }, { threshold: 0.18 }) : null;
  function watch(el, cb) { if (cb) el._onIn = cb; if (io && !RM) io.observe(el); else { el.classList.add("in"); if (cb) cb(); } }
  $$(".reveal").forEach(function (el) { watch(el); });

  /* ---------- nav ---------- */
  var nav = $(".nav");
  var links = $$(".nav li a");
  function onScroll() {
    nav.classList.toggle("scrolled", window.scrollY > 10);
    var cur = null;
    links.forEach(function (a) {
      var s = document.getElementById(a.getAttribute("href").slice(1));
      if (s && s.getBoundingClientRect().top < 140) cur = a;
    });
    links.forEach(function (a) { a.classList.toggle("active", a === cur); });
  }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---------- teaser video ---------- */
  var tv = $("#teaser-video"), tframe = $(".video-frame"), tbtn = $("#teaser-toggle");
  if (tv) {
    var setIcon = function () {
      tframe.classList.toggle("paused", tv.paused);
      tbtn.innerHTML = tv.paused
        ? '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
      tbtn.setAttribute("aria-label", tv.paused ? "Play video" : "Pause video");
    };
    if (!RM) { tv.setAttribute("autoplay", ""); var p = tv.play(); if (p && p.catch) p.catch(function () {}); }
    tv.addEventListener("play", setIcon); tv.addEventListener("pause", setIcon);
    tbtn.addEventListener("click", function () { tv.paused ? tv.play() : tv.pause(); });
    // native controls on hover (desktop)
    tframe.addEventListener("mouseenter", function () { tv.controls = true; });
    tframe.addEventListener("mouseleave", function () { tv.controls = false; });
    setIcon();
  }

  /* ---------- lazy looping videos (play only when visible) ---------- */
  function lazyVideos(root) {
    var vids = $$("video[data-src]", root);
    if (!("IntersectionObserver" in window)) { vids.forEach(load); return; }
    var vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { load(v); if (!RM) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } }
        else if (!v.paused) v.pause();
      });
    }, { rootMargin: "200px 0px" });
    vids.forEach(function (v) { vio.observe(v); });
    function load(v) { if (v.dataset.src && !v.src) { v.src = v.dataset.src; } }
  }

  /* ---------- headline meter: 0 -> 39.7 (published benchmark data) -> 98.0 (final code data) ---------- */
  var meter = $("#meter");
  if (meter) {
    var mNum = $(".m-num", meter), B = 39.7, A = 98.0;
    var lerp = function (a, b, k) { return a + (b - a) * k; };
    var CB = [210, 102, 47], CA = [31, 138, 91];
    var setM = function (p, done) {
      var k = Math.max(0, Math.min(1, (p - B) / (A - B)));
      meter.style.setProperty("--p", p.toFixed(2));
      meter.style.setProperty("--k", k.toFixed(4));
      meter.style.setProperty("--done", done ? 1 : 0);
      meter.style.setProperty("--mc", "rgb(" + CB.map(function (c, i) { return Math.round(lerp(c, CA[i], k)); }).join(",") + ")");
      mNum.textContent = p.toFixed(1);
    };
    if (RM || !("IntersectionObserver" in window)) setM(A, true);
    else {
      setM(0, false);
      watch(meter, function () {
        var t0 = null, D1 = 450, P = 180, D2 = 750;
        var ease = function (x) { return 1 - Math.pow(1 - x, 3); };
        var easeIO = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
        function step(ts) {
          if (!t0) t0 = ts;
          var t = ts - t0, p;
          if (t < D1) p = B * ease(t / D1);
          else if (t < D1 + P) p = B;
          else p = lerp(B, A, easeIO(Math.min(1, (t - D1 - P) / D2)));
          var fin = t >= D1 + P + D2;
          setM(fin ? A : p, fin);
          if (!fin) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }
  }

  /* ---------- tooltip ---------- */
  var tip = document.createElement("div"); tip.className = "tip"; tip.setAttribute("role", "tooltip"); document.body.appendChild(tip);
  function showTip(html, x, y) {
    tip.innerHTML = html; tip.classList.add("on");
    var w = tip.offsetWidth, h = tip.offsetHeight;
    var left = Math.min(window.innerWidth - w - 10, Math.max(10, x + 14));
    var top = y - h - 14; if (top < 8) top = y + 18;
    tip.style.left = left + "px"; tip.style.top = top + "px";
  }
  function hideTip() { tip.classList.remove("on"); }

  /* ---------- wall of all tasks: three drifting rows of looping clips, from WALL in data.js ---------- */
  var wallRows = $("#tw-rows");
  if (wallRows && window.WALL) {
    wallRows.innerHTML = WALL.map(function (row) {
      var tiles = function (copy) {
        return '<ul class="tw-set"' + (copy ? ' aria-hidden="true"' : "") + '>' + row.map(function (r) {
          var src = "assets/media/wall/" + r.id;
          return '<li class="tw-tile"><video muted loop playsinline preload="none" poster="' + src + '.jpg" data-src="' + src + '.mp4" aria-hidden="true"></video>' +
            '<div class="tw-cap"><p><span>' + esc(r.bench) + '</span><b>' + esc(r.name) + '</b></p><strong>' + fmt(r.fin) + '<small>%</small></strong></div></li>';
        }).join("") + '</ul>';
      };
      return '<div class="tw-row"><div class="tw-track">' + tiles(false) + tiles(true) + '</div></div>';
    }).join("");
    lazyVideos(wallRows);
  }

  /* ---------- results: dumbbell board ---------- */
  var board = $("#board"), sortBtn = $("#sort-toggle"), curSet = "single", sortByGain = false;
  /* scene counts: single-task 200 held-out scenes per task (2,200 over the 11 tasks); multi-task 50 per task
     (500 over the ten LIBERO-Long tasks, 250 over the five RoboTwin 2.0 tasks) */
  function nScenes(kind) { return kind === "task50" ? 50 : kind === "multi" ? 500 : kind === "multi250" ? 250 : (kind ? 2200 : 200); }
  function cnt(pct, kind) { if (pct == null) return ""; var n = nScenes(kind); return Math.round(pct * n / 100) + "/" + n; }
  function rowHTML(r, i, isMean, meta, kind) {
    var noBase = r.bm == null; // pending baselines: show only the final point
    var neg = !noBase && r.fin < r.bm;
    var style = "--from:" + (noBase ? r.fin : r.bm) + "%;--to:" + r.fin + "%;--d:" + (isMean ? 0.15 + i * 0.06 : i * 0.06) + "s";
    kind = kind || isMean;
    return '<div class="db-row' + (isMean ? " mean" : "") + (kind === "multi" || kind === "multi250" ? " multi" : "") + '" data-i="' + i + '" tabindex="0">' +
      (isMean || r.nothumb ? '<div class="thumb-none">' + (r.nothumb ? "twin" : "") + '</div>' : '<img class="thumb" loading="lazy" src="' + THUMB(r.thumb || r.id) + '" alt="">') +
      '<div><div class="db-name">' + (r.bench ? '<em>' + esc(r.bench) + ' ' + esc(r.name) + '</em>' : esc(r.name)) + '</div>' + (meta ? '<div class="db-meta">' + meta + '</div>' : "") + '</div>' +
      '<div class="track" style="' + style + '">' +
        [0, 25, 50, 75, 100].map(function (g) { return '<div class="grid" style="left:' + g + '%"></div>'; }).join("") +
        '<div class="base"></div>' +
        '<div class="ex" style="left:' + r.expert + '%"></div>' +
        (noBase ? "" : '<div class="bar' + (neg ? " neg" : "") + '"></div><div class="p ini' + (r.ddag ? " dd" : "") + '"></div>') +
        '<div class="p fin"></div>' +
      '</div>' +
      '<div class="db-vals"><div class="fin">' + fmt(r.fin) + '<small>%</small></div><div class="cnt">' + (isMean ? "" : cnt(r.fin, kind)) + '</div>' +
        '<div class="from">from <b>' + fmt(r.bm) + '</b></div></div>' +
    '</div>';
  }
  /* multi-task settings (paper Table 2 rows, per task as in Table 3); each has its own tab, as does the single-task group */
  var MULTI = {
    libero: { set: RESULTS.libero, head: "Multi-task: SmolVLA (LeRobot), one policy for the ten LIBERO-Long tasks", meta: "LIBERO-Long", meanMeta: "10 tasks, 500 held-out scenes", kind: "multi", thumb: "libero0" },
    robotwin: { set: RESULTS.robotwin, head: "Multi-task: π0.5 (openpi), one policy for five bimanual RoboTwin 2.0 tasks", meta: "RoboTwin 2.0", meanMeta: "5 tasks, 250 held-out scenes", kind: "multi250", thumb: "rt_bell" }
  };
  function renderBoard() {
    var byGain = function (a, b) { return (b.fin - (b.bm == null ? b.fin : b.bm)) - (a.fin - (a.bm == null ? a.fin : a.bm)); };
    var axis = '<div class="axis-row"><div></div><div></div><div class="axis">' +
      [0, 25, 50, 75, 100].map(function (g) { return '<span style="left:' + g + '%">' + g + '%</span>'; }).join("") + '</div><div></div></div>';
    var html = "", all = [], kinds = [];
    if (curSet === "single") {
      var set = RESULTS.single, rows = set.rows.slice();
      if (sortByGain) rows.sort(byGain);
      html = '<div class="board-head">Single tasks: success on 200 held-out scenes each</div>' + axis;
      rows.forEach(function (r, i) { html += rowHTML(r, i, false, esc(r.policy) + (r.ddag ? ", digital twin of a real task, from initial code data" : "")); all.push(r); kinds.push(false); });
      html += rowHTML(set.mean, all.length, true, "11 tasks");
      all.push(set.mean); kinds.push(true);
    } else {
      var g = MULTI[curSet], mrows = g.set.rows.slice();
      if (sortByGain) mrows.sort(byGain);
      html = '<div class="board-head">' + esc(g.head) + '; success on 50 held-out scenes per task</div>' + axis;
      mrows.forEach(function (r) { html += rowHTML(r, all.length, false, esc(g.meta), "task50"); all.push(r); kinds.push("task50"); });
      var m = g.set.mean;
      var mr = { id: g.thumb, name: m.name, expert: m.expert, bm: m.bm, ini: m.ini, fin: m.fin, kind: g.kind, bmNote: g.set.pendingNote };
      html += rowHTML(mr, all.length, true, esc(g.meanMeta), g.kind);
      all.push(mr); kinds.push(g.kind);
    }
    board.classList.remove("in");
    board.innerHTML = html;
    board._rows = all;
    board._kinds = kinds;
    // re-trigger the animation
    void board.offsetWidth;
    if (board._seen || RM) requestAnimationFrame(function () { board.classList.add("in"); });
  }
  if (board) {
    watch(board, function () { board._seen = true; });
    var tabs = $$("#res-tabs button");
    function selectTab(b, focus) {
      tabs.forEach(function (x) { var on = x === b; x.setAttribute("aria-selected", on ? "true" : "false"); x.tabIndex = on ? 0 : -1; });
      board.setAttribute("aria-labelledby", b.id);
      if (focus) b.focus();
      curSet = b.dataset.set; hideTip(); renderBoard();
    }
    tabs.forEach(function (b, i) {
      b.addEventListener("click", function () { selectTab(b); });
      b.addEventListener("keydown", function (e) { // arrow keys move between tabs
        var k = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (k) { e.preventDefault(); selectTab(tabs[(i + k + tabs.length) % tabs.length], true); }
      });
    });
    sortBtn.addEventListener("click", function () {
      sortByGain = !sortByGain; sortBtn.setAttribute("aria-pressed", sortByGain); sortBtn.textContent = sortByGain ? "Sort: largest Δ" : "Sort: paper order"; renderBoard();
    });
    function rowTip(e) {
      var row = e.target.closest(".db-row"); if (!row) return hideTip();
      var r = board._rows[+row.dataset.i];
      var rect = row.getBoundingClientRect();
      var x = e.clientX != null && e.type !== "focusin" ? e.clientX : rect.left + rect.width / 2;
      var y = e.clientY != null && e.type !== "focusin" ? e.clientY : rect.top;
      var kind = board._kinds[+row.dataset.i];
      var isM = kind === true;
      var pct = function (v) { return v == null ? "–" : fmt(v) + "%"; };
      var c = function (v) { return v == null ? "" : ' <span class="tc">' + cnt(v, kind) + '</span>'; };
      var note = "";
      showTip('<div class="t">' + esc(r.name) + '</div>' +
        (r.ddag ? "" : '<div class="r"><span><i style="background:var(--before)"></i>Published benchmark data</span><b>' + pct(r.bm) + (isM ? "" : c(r.bm)) + '</b></div>') +
        (r.ddag ? '<div class="r"><span><i style="background:var(--surface);box-shadow:inset 0 0 0 2px var(--before)"></i>Initial code data (no published data)</span><b>' + pct(r.ini) + c(r.ini) + '</b></div>' : '') +
        (note ? '<div class="r" style="opacity:.8"><span>' + esc(note) + '</span></div>' : '') +
        '<div class="r"><span><i style="background:var(--after)"></i>Agentic Data Curation</span><b>' + pct(r.fin) + (isM ? "" : c(r.fin)) + '</b></div>' +
        '<div class="r"><span><i style="background:var(--expert);opacity:.6;border-radius:2px"></i>Privileged code</span><b>' + pct(r.expert) + '</b></div>', x, y);
    }
    board.addEventListener("mousemove", rowTip);
    board.addEventListener("mouseleave", hideTip);
    board.addEventListener("focusin", rowTip);
    board.addEventListener("focusout", hideTip);
    renderBoard();
  }

  lazyVideos($("#wall"));
  /* test-success badge on each rollout tile (numbers from data.js = paper Tables 2 and 3) */
  $$("#wall figure[data-res]").forEach(function (f) {
    var k = f.dataset.res.split(":"), set = RESULTS[k[0]], row = null;
    if (set) set.rows.forEach(function (r) { if (r.id === k[1]) row = r; });
    var cap = $("figcaption", f); if (!row || !cap) return;
    var SHORT = { libero0: "Soup + sauce", libero1: "Cheese + butter", libero2: "Stove + moka pot", libero3: "Bowl in drawer", libero4: "Mugs on plates",
      libero5: "Book in caddy", libero6: "Mug + pudding", libero7: "Soup + cheese", libero8: "Both moka pots", libero9: "Mug in microwave" };
    var name = k[0] === "single" ? row.name : "LIBERO: " + (SHORT[row.id] || row.name);
    cap.innerHTML = '<span>' + esc(name) + '</span><b class="wb">' + fmt(row.fin) + '%</b>';
  });

  /* ---------- fixes explorer ---------- */
  var ORDER = ["insert_plate", "tape_drawer", "coffee", "put_pot", "three_piece_assembly", "libero6"];
  var single = {}; RESULTS.single.rows.forEach(function (r) { single[r.id] = r; });
  /* LIBERO-Long (multi-task SmolVLA) rows: same fields, 50 held-out evaluation scenes per task */
  if (RESULTS.libero) RESULTS.libero.rows.forEach(function (r) {
    if (!single[r.id]) single[r.id] = { id: r.id, name: r.name, bench: "LIBERO-Long", policy: "SmolVLA", expert: r.expert, bm: r.bm, ini: r.ini, fin: r.fin, n: 50 };
  });
  var PROPNAME = { start: "Starting point", observability: "Observability", consistency: "Consistency", robustness: "Robustness", recipe: "Data & training recipe" };
  var cards = $("#task-cards"), ex = $("#explorer"), curTask = null, curStep = 0;
  function colorFor(v) { // interpolate before -> after
    if (v == null) return "var(--ink3)";
    var a = [210, 102, 47], b = [31, 138, 91], k = Math.max(0, Math.min(1, v / 100));
    k = k * k;
    return "rgb(" + a.map(function (c, i) { return Math.round(c + (b[i] - c) * k); }).join(",") + ")";
  }
  /* improvement path: large chart, 0-100 axis, one point per change (dev success), current step highlighted */
  function gain(steps, i) { if (i === 0) return null; var g = Math.round((steps[i].devpct - steps[i - 1].devpct) * 10) / 10; return g; }
  function gainTxt(g) { return (g >= 0 ? "+" : "\u2212") + fmt(Math.abs(g)); }
  function spark(steps, cur, W, H) {
    W = Math.max(260, Math.round(W)); H = Math.max(170, Math.round(H));
    var nar = W < 520, L = 34, Rr = 10, T = 30, B = 26, P = nar ? 18 : 30;
    var ho = steps[steps.length - 1].test, hasHo = ho != null;   /* held-out result of the final policy, drawn as one extra point */
    var n = steps.length, nx = n + (hasHo ? 1 : 0), xs = function (i) { return L + P + (W - L - Rr - 2 * P) * (nx === 1 ? 0.5 : i / (nx - 1)); };
    var ys = function (v) { return T + (H - T - B) * (1 - v / 100); };
    var s = '<svg class="path-chart" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Success after each change">';
    [0, 25, 50, 75, 100].forEach(function (g) {
      s += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + ys(g) + '" y2="' + ys(g) + '" class="pc-grid' + (g === 0 || g === 100 ? " strong" : "") + '"/>' +
        '<text x="' + (L - 8) + '" y="' + (ys(g) + 4) + '" class="pc-y">' + g + '</text>';
    });
    var pts = steps.map(function (st, i) { return [xs(i), ys(st.devpct)]; });
    var done = pts.slice(0, cur + 1);
    if (done.length > 1) s += '<path class="pc-area" d="M' + done[0][0] + ',' + ys(0) + ' L' + done.map(function (p) { return p.join(","); }).join(" L") + ' L' + done[done.length - 1][0] + ',' + ys(0) + ' Z"/>';
    s += '<polyline class="pc-line-todo" points="' + pts.map(function (p) { return p.join(","); }).join(" ") + '"/>';
    if (done.length > 1) s += '<polyline class="pc-line" points="' + done.map(function (p) { return p.join(","); }).join(" ") + '"/>';
    for (var gi = 1; gi < n; gi++) {
      var g = gain(steps, gi), mx = (pts[gi - 1][0] + pts[gi][0]) / 2, my = (pts[gi - 1][1] + pts[gi][1]) / 2;
      if (gi === cur) s += '<line class="pc-seg-cur" x1="' + pts[gi - 1][0] + '" y1="' + pts[gi - 1][1] + '" x2="' + pts[gi][0] + '" y2="' + pts[gi][1] + '"/>';
      if (gi <= cur && Math.abs(g) >= 0.05) s += '<g class="pc-gain' + (gi === cur ? " cur" : "") + (g < 0 ? " neg" : "") + '"><rect x="' + (mx + 6) + '" y="' + (my + 4) + '" width="' + (gainTxt(g).length * 8.4 + 12) + '" height="21" rx="10.5"/><text x="' + (mx + 12) + '" y="' + (my + 19) + '">' + gainTxt(g) + '</text></g>';
    }
    steps.forEach(function (st, i) {
      var on = i <= cur, c = on ? colorFor(st.devpct) : "var(--line2)", x = pts[i][0], y = pts[i][1];
      s += '<g class="pc-pt' + (i === cur ? " cur" : "") + '" data-step="' + i + '">' +
        '<circle cx="' + x + '" cy="' + y + '" r="18" class="pc-hit"/>' +
        '<circle cx="' + x + '" cy="' + y + '" r="' + (i === cur ? 11 : 8) + '" fill="' + c + '"/>' +
        (st.devpct < 12 ? '<text x="' + (x + (i === cur ? 16 : 13)) + '" y="' + (y + 5) + '" class="pc-v' + (on ? "" : " off") + '" style="text-anchor:start">' + fmt(st.devpct) + '</text>'
          : '<text x="' + x + '" y="' + (y - (i === cur ? 18 : 14)) + '" class="pc-v' + (on ? "" : " off") + '">' + fmt(st.devpct) + '</text>') +
        '<text x="' + x + '" y="' + (H - 6) + '" class="pc-x' + (i === cur ? " cur" : "") + '">' + (i === 0 ? "start" : i) + '</text></g>';
    });
    if (hasHo) {
      var lx = pts[n - 1][0], ly = pts[n - 1][1], hx = xs(n), hy = ys(ho), hon = cur === n - 1;
      s += '<g class="pc-ho' + (hon ? "" : " off") + '"><line x1="' + lx + '" y1="' + ly + '" x2="' + hx + '" y2="' + hy + '"/>' +
        '<circle cx="' + hx + '" cy="' + hy + '" r="9" fill="' + (hon ? colorFor(ho) : "var(--line2)") + '"/>' +
        '<text x="' + hx + '" y="' + (hy - 15) + '" class="pc-v' + (hon ? "" : " off") + '">' + fmt(ho) + '</text>' +
        '<text x="' + hx + '" y="' + (H - 6) + '" class="pc-x">held-out</text></g>';
    }
    return s + '</svg>';
  }
  function drawPath() {
    var box = $(".path-box", ex); if (!box || !curTask) return;
    box.innerHTML = spark(FIXES[curTask].steps, curStep, box.clientWidth, box.clientHeight);
  }
  /* tiny highlighter for short python / json excerpts */
  var KW = { def: 1, "return": 1, "if": 1, "else": 1, elif: 1, and: 1, or: 1, not: 1, "for": 1, "in": 1, "import": 1, from: 1, "class": 1, None: 1, True: 1, False: 1, "true": 1, "false": 1, "null": 1 };
  function hl(code, lang) {
    var out = "", re = /("(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?)|(#.*$)|(-?\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)|(\s+|.)/g, m;
    while ((m = re.exec(code))) {
      if (m[1]) out += '<span class="tk-s">' + esc(m[1]) + '</span>';
      else if (m[2]) out += lang === "json" ? esc(m[2]) : '<span class="tk-c">' + esc(m[2]) + '</span>';
      else if (m[3]) out += '<span class="tk-n">' + m[3] + '</span>';
      else if (m[4]) out += KW[m[4]] ? '<span class="tk-k">' + m[4] + '</span>' : (code.charAt(re.lastIndex) === "(" ? '<span class="tk-f">' + m[4] + '</span>' : esc(m[4]));
      else out += esc(m[5]);
    }
    return out;
  }
  var DIFF_MAX = 8;
  function diffHTML(df) {
    if (!df) return "";
    var ls = df.lines, more = 0;
    if (ls.length > DIFF_MAX) { more = ls.length - (DIFF_MAX - 1); ls = ls.slice(0, DIFF_MAX - 1); }
    return '<div class="diff"><div class="diff-h"><span class="dots"><i></i><i></i><i></i></span><span class="fn">' + esc(df.file) + '</span></div><pre>' +
      ls.map(function (l) {
        var cls = l[0] === "+" ? "add" : l[0] === "-" ? "del" : "";
        return '<span class="ln ' + cls + '" data-s="' + (l[0] === " " ? "" : l[0]) + '">' + hl(l[1], df.lang) + '</span>';
      }).join("") + (more ? '<span class="ln gap" data-s="">… ' + more + ' more changed lines</span>' : "") + '</pre></div>';
  }
  function mediaFig(m, kind, r) {
    var lab = kind === "before" ? (m && m.src === "bm" ? "Published benchmark data" : "Before") : "After", pct = kind === "before" ? (m && m.src === "bm" ? r.bm : r.ini) : r.fin;
    var vid = m ? '<video muted loop playsinline preload="none" poster="' + m.poster + '" data-src="' + m.file + '" aria-label="' + esc(m.what) + '"></video>' +
        (m.speed && m.speed !== "1x" ? '<span class="spd">' + esc(m.speed) + '</span>' : "") + (m.badge ? '<span class="rw">' + esc(m.badge) + '</span>' : "")
      : '<div class="bac-none">No recording yet</div>';
    return '<figure class="bac ' + kind + '" style="--ar:' + ((m && m.ar) || '1 / 1') + '"><div class="bac-v">' + vid + '</div>' +
      '<figcaption class="bac-i"><span class="k ' + kind + '">' + lab + '</span>' +
      '<b class="bac-p">' + fmt(pct) + '%</b><span class="bac-c">' + Math.round(pct * (r.n || 200) / 100) + '/' + (r.n || 200) + '</span>' + (m && m.statnote ? '<span class="bac-c bac-note">' + esc(m.statnote) + '</span>' : '') + '</figcaption></figure>';
  }
  /* "<what changed> take <policy> from X% to Y%." with X/Y from data.js (paper Table 2) */
  function sumHTML(id) {
    var d = FIXES[id], r = single[id];
    if (!d.lead) return esc(d.summary);
    return esc(d.lead) + ' take ' + esc(r.policy) + ' from <b class="sum-b">' + fmt(r.ini) + '%</b> to <b class="sum-a">' + fmt(r.fin) + '%</b> on held-out scenes.';
  }
  function leftHTML(i) {
    var steps = FIXES[curTask].steps, st = steps[i];
    return '<ol class="steps">' + steps.map(function (s, k) {
        return '<li class="' + (k <= i ? "done " : "") + (k === 0 ? "first " : "") + (k === i ? "cur" : "") + '"><button data-step="' + k + '" aria-current="' + (k === i ? "step" : "false") + '">' +
          '<span class="n">' + k + '</span><span class="st">' + esc(s.title) + '</span>' +
          '<span class="sres">' + (k === i && k > 0 ? '<span class="gchip' + (gain(steps, k) < 0 ? " neg" : "") + '">' + gainTxt(gain(steps, k)) + '</span>' : "") +
          '<b style="color:' + colorFor(s.devpct) + '">' + fmt(s.devpct) + '%</b></span></button></li>';
      }).join("") + '</ol>' +
      '<div class="detail"><p class="what">' + esc(st.what) + '</p>' + (i === 0 ? '<div class="run-sum"><span class="rs-l">This improvement run</span><p>' + sumHTML(curTask) + '</p></div>' : diffHTML(st.diff)) + '</div>' +
      '<div class="ex-foot"><div class="prog"><span class="prog-l">' + (i === 0 ? "Starting point" : "Change " + i + " of " + (steps.length - 1)) + '</span>' +
        '<span class="prog-bar">' + steps.slice(1).map(function (x, k) { return '<i class="' + (k + 1 <= i ? "on" : "") + '"></i>'; }).join("") + '</span></div>' +
        '<div class="navb"><button class="sec" data-go="-1" ' + (i === 0 ? "disabled" : "") + '>← Previous</button>' +
        '<button data-go="1" ' + (i === steps.length - 1 ? "disabled" : "") + '>' + (i === 0 ? "See the first change →" : (i === steps.length - 1 ? "Last change" : "Next change →")) + '</button></div></div>';
  }
  var needH = {};
  function measureLeft(box) {
    // tallest left column over all steps of this task, at the current width, so nothing scrolls and the layout does not jump
    var key = curTask + "@" + box.clientWidth;
    if (needH[key]) return needH[key];
    var m = document.createElement("div");
    m.className = "ex-steps ex-measure"; m.style.width = box.clientWidth + "px";
    ex.appendChild(m);
    var h = 0;
    for (var i = 0; i < FIXES[curTask].steps.length; i++) { m.innerHTML = leftHTML(i); h = Math.max(h, m.scrollHeight); }
    ex.removeChild(m);
    return (needH[key] = Math.ceil(h) + 2);
  }
  function fitExplorer() {
    var cols = $(".ex-cols", ex), left = $(".ex-steps", ex);
    if (!cols || !left) return;
    var row = $(".ba-row", ex);
    if (window.innerWidth <= 860) { cols.style.height = ""; if (row) row.style.height = ""; return; }
    // card height follows the viewport; videos get a modest band, the rest goes to steps + curve
    var cs = getComputedStyle(ex), exh = parseFloat(cs.getPropertyValue("min-height")) || ex.clientHeight;
    var pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom), gap = parseFloat(cs.rowGap || cs.gap) || 10;
    var need = measureLeft(left), inner = exh - pad - gap;
    var baH = Math.max(88, Math.min(170, inner * 0.27, inner - need));
    if (row) row.style.height = baH + "px";
    cols.style.height = Math.max(need, inner - baH) + "px";
    drawPath();
  }
  function renderExplorer() {
    var d = FIXES[curTask], r = single[curTask], steps = d.steps, md = d.media || {}, last = steps.length - 1;
    var html = '<div class="ex-grid"><div class="ex-l">' +
        '<div class="ba-row">' + mediaFig(md.before, "before", r) + mediaFig(md.after, "after", r) + '</div>' +
        '<div class="path-wrap"><div class="path-title"><span>Success after each change <em>(development scenes)</em>' +
        (steps[0].test != null && steps[last].test != null ? '<span class="pt-ho">held-out <b style="color:' + colorFor(steps[0].test) + '">' + fmt(steps[0].test) + '%</b> \u2192 <b style="color:' + colorFor(steps[last].test) + '">' + fmt(steps[last].test) + '%</b></span>' : '') + '</span>' +
        '<span class="pt-res"><b style="color:' + colorFor(steps[curStep].devpct) + '">' + fmt(steps[curStep].devpct) + '%</b>' +
        (curStep > 0 ? '<span class="gchip' + (gain(steps, curStep) < 0 ? " neg" : "") + '">' + gainTxt(gain(steps, curStep)) + '</span>' : "") +
        '<span class="pt-n">' + steps[curStep].dev[0] + '/' + steps[curStep].dev[1] + '</span></span></div>' +
        '<div class="path-box"></div></div>' +
      '</div><div class="ex-steps">' + leftHTML(curStep) + '</div></div>';
    ex.innerHTML = html;
    drawPath();
    lazyVideos(ex);
  }
  function selectTask(id, focus) {
    curTask = id; curStep = 0;
    $$(".task-card", cards).forEach(function (c) { c.setAttribute("aria-selected", c.dataset.id === id ? "true" : "false"); });
    renderExplorer();
  }
  if (cards && window.FIXES) {
    cards.innerHTML = ORDER.map(function (id) {
      var r = single[id];
      return '<button class="task-card" role="tab" data-id="' + id + '" aria-selected="false"><img loading="lazy" src="' + THUMB(id) + '" alt=""><span>' + esc(r.name) + '<em>' + esc(r.policy) + '</em></span></button>';
    }).join("");
    cards.addEventListener("click", function (e) { var c = e.target.closest(".task-card"); if (c) selectTask(c.dataset.id); });
    ex.addEventListener("click", function (e) {
      var b = e.target.closest("[data-step]"); if (b) { curStep = +b.dataset.step; renderExplorer(); return; }
      var g = e.target.closest("[data-go]"); if (g && !g.disabled) { curStep = Math.max(0, Math.min(FIXES[curTask].steps.length - 1, curStep + +g.dataset.go)); renderExplorer(); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.target.closest && e.target.closest("input,textarea")) return;
      var r = ex.getBoundingClientRect();
      if (r.top > window.innerHeight || r.bottom < 0) return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        var n = curStep + (e.key === "ArrowRight" ? 1 : -1);
        if (n >= 0 && n < FIXES[curTask].steps.length) { curStep = n; renderExplorer(); e.preventDefault(); }
      }
    });
    selectTask(ORDER[0]);
    var rzT; window.addEventListener("resize", function () { clearTimeout(rzT); rzT = setTimeout(drawPath, 80); });
  }

  /* ---------- discoveries matrix ---------- */
  var mx = $("#matrix");
  if (mx && window.DISCOVERIES) {
    var D = DISCOVERIES, colColor = [];
    D.groups.forEach(function (g) { g.cols.forEach(function () { colColor.push(g.color); }); });
    var h = '<thead><tr><th></th>' + D.groups.map(function (g) { return '<th class="grp" colspan="' + g.cols.length + '" style="--gc:' + g.color + '">' + g.name + '</th>'; }).join("") + '</tr>';
    h += '<tr><th>Setting</th>' + D.groups.map(function (g) { return g.cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join(""); }).join("") + '</tr></thead><tbody>';
    D.rows.forEach(function (r) {
      h += '<tr><td>' + esc(r[0]) + '</td>' + r[1].map(function (v, i) { return '<td>' + (v ? '<span class="ck" style="--gc:' + colColor[i] + '" title="fixed"></span><span class="sr">fixed</span>' : "") + '</td>'; }).join("") + '</tr>';
    });
    h += '<tr><td>Experiments</td>' + D.totals.map(function (t) { return '<td>' + t + '</td>'; }).join("") + '</tr></tbody>';
    mx.innerHTML = h;
  }

  /* ---------- lightbox ---------- */
  var lb = $("#lightbox"), lbImg = $("#lightbox img");
  document.addEventListener("click", function (e) {
    var im = e.target.closest("img[data-zoom], .fig img");
    if (im && lb) { lbImg.src = im.currentSrc || im.src; lbImg.alt = im.alt; lb.classList.add("on"); }
  });
  if (lb) {
    lb.addEventListener("click", function () { lb.classList.remove("on"); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") lb.classList.remove("on"); });
  }

  /* ---------- BibTeX copy ---------- */
  var cp = $("#copy-bib");
  if (cp) cp.addEventListener("click", function () {
    var txt = $("#bibtex").textContent;
    var done = function () { cp.textContent = "Copied ✓"; setTimeout(function () { cp.textContent = "Copy"; }, 1600); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(done, fallback); else fallback();
    function fallback() {
      var ta = document.createElement("textarea"); ta.value = txt; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); done(); } catch (err) {} document.body.removeChild(ta);
    }
  });
})();
