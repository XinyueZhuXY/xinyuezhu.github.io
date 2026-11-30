/* v2 page additions: signature before/after cards, "show all tasks" toggle, FAQ single-open.
   Numbers come from data.js (paper Table 2); fix lines and clips from fixes-data.js. Loaded after main.js. */
(function () {
  "use strict";
  var RM = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var fmt = function (v) { return v == null ? "–" : (Number.isInteger(v) ? String(v) : v.toFixed(1)); };

  /* ---------- signature cards ---------- */
  var grid = document.getElementById("sig-grid");
  if (grid && window.FIXES && window.RESULTS) {
    var rows = {}; RESULTS.single.rows.forEach(function (r) { rows[r.id] = r; });
    if (RESULTS.libero) RESULTS.libero.rows.forEach(function (r) { rows[r.id] = Object.assign({ policy: "SmolVLA", bench: "LIBERO-Long", n: 50 }, r); });
    var clip = function (m, kind, pct) {
      if (!m) return "";
      return '<figure class="sig-v ' + kind + '"><video muted loop playsinline preload="none" poster="' + esc(m.poster) + '" data-src="' + esc(m.file) + '" aria-label="' + esc(m.what) + '"></video>' +
        '<figcaption><span class="k ' + kind + '">' + (kind === "before" ? "Before" : "After") + '</span>' + (pct == null ? '' : '<b>' + fmt(pct) + '%</b>') + '</figcaption></figure>';
    };
    grid.innerHTML = grid.dataset.ids.split(" ").map(function (id) {
      var d = FIXES[id], r = rows[id]; if (!d || !r) return "";
      var md = d.media || {}, lead = (d.lead || d.summary).replace(/[,\s]+$/, "");
      return '<article class="sig-card reveal in">' +
        '<div class="sig-media' + (md.before ? '' : ' one') + '">' + clip(md.before, "before", null) + clip(md.after, "after", r.fin) + '</div>' +
        '<div class="sig-body"><h3>' + esc(r.name) + ' <em>' + esc(r.policy) + ' on ' + esc(r.bench) + '</em></h3>' +
        '<p class="sig-fix">' + esc(lead) + '.</p>' +
        '<div class="sig-num"><span class="b">' + fmt(r.bm) + '%</span><span class="arr">→</span><span class="a">' + fmt(r.fin) + '%</span></div>' +
        '<p class="sig-cap">Policy success on ' + (r.n || 200) + ' held-out evaluation scenes: benchmark data vs. final code data</p></div>' +
      '</article>';
    }).join("");
    var vids = Array.prototype.slice.call(grid.querySelectorAll("video[data-src]"));
    var load = function (v) { if (!v.src) v.src = v.dataset.src; };
    if ("IntersectionObserver" in window) {
      var vio = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          var v = e.target;
          if (e.isIntersecting) { load(v); if (!RM) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } }
          else if (!v.paused) v.pause();
        });
      }, { rootMargin: "200px 0px" });
      vids.forEach(function (v) { vio.observe(v); });
    } else vids.forEach(load);
  }

  /* ---------- "show all tasks": redraw the explorer's chart once it has a width ---------- */
  var all = document.getElementById("all-tasks");
  if (all) all.addEventListener("toggle", function () {
    if (all.open) requestAnimationFrame(function () { window.dispatchEvent(new Event("resize")); });
  });

  /* ---------- FAQ: one answer open at a time ---------- */
  var faq = Array.prototype.slice.call(document.querySelectorAll(".faq details"));
  faq.forEach(function (d) {
    d.addEventListener("toggle", function () { if (d.open) faq.forEach(function (o) { if (o !== d) o.open = false; }); });
  });
})();
