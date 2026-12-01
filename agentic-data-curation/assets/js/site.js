/* First-page visualization: demonstrations as 3D robot trajectories with a point travelling along each. The tangled
   initial data distribution turns into one clean agent-refined bundle. Hand-rolled perspective projection on a
   2D canvas (no WebGL needed); drag to rotate. */
(function () {
  "use strict";
  var RM = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cv = document.getElementById("traj"), viz = document.getElementById("viz");
  if (!cv) return;
  var ctx = cv.getContext && cv.getContext("2d"); if (!ctx) return;
  var W = 0, H = 0, N = 64, K = 64, strands = [], visible = true, t0 = performance.now(), i;
  var yaw = -.5, pitch = .42, cy3 = -.5, cp3 = .42, userYaw = null, drag = null, cyw = 1, syw = 0, cp = 1, sp = 0, S = 1;
  var INK = "22,22,28", C0 = [210, 102, 47], C1 = [31, 138, 91];   /* the page's orange (initial) and green (final) */
  var seed = 7, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (i = 0; i < N; i++) strands.push({ mode: rnd() < .32 ? -1 : 1, a: .55 + rnd() * .6, ph: rnd() * 6.28, f: 2 + rnd() * 3, n: rnd() - .5, lp: rnd() < .6 ? .5 + rnd() * .8 : 0, sp: .5 + rnd(), off: rnd() });
  /* reference strands for the gripper and the labels */
  var lead = strands[0], upper = strands[0], outlier = strands[0];
  for (i = 0; i < N; i++) {
    var q0 = strands[i];
    if (q0.lp > lead.lp && q0.mode === 1) lead = q0;
    if (q0.mode === -1 && q0.a > (upper.mode === -1 ? upper.a : 0)) upper = q0;
    if (Math.abs(q0.n) > Math.abs(outlier.n)) outlier = q0;
  }
  var size = function () {
    var dpr = Math.min(window.devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    S = Math.min(W, H * 1.3) * .425;
  };
  var ease = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x); };
  var G = function (u, c, w) { return Math.exp(-Math.pow((u - c) / w, 2)); };
  /* world point of strand s at progress u; m = 0 code data, m = 1 agent-refined data. x runs start to goal, y is up */
  var P = function (s, u, m, time) {
    var e = Math.sin(Math.PI * u), xc = -1 + 2 * u, base = .45 * (1 - u), rec = s.lp ? G(u, .74, .06) : 0;
    /* refined: one arc, a small spread that closes at the goal, small deviations that converge back */
    var yc = base + .5 * e + s.n * .12 * rec + s.n * .05 * e, zc = s.n * .3 * e * (1 - .6 * u) + s.n * .36 * rec;
    /* code data: two strategies, a large in-place turn, jitter, and ends that miss the goal */
    var b = u < .53 ? Math.sin(Math.PI * Math.min(1, u * 1.9)) : 0, h2 = u >= .45 ? Math.sin(Math.PI * (u - .45) / .55) : 0;
    var lw = G(u, .68, .07), la = (u - .68) * 60;
    var xm = xc + s.lp * lw * Math.cos(la) * .22;
    var ym = base + .3 * b * s.a + .5 * h2 + Math.sin(u * s.f * 6.28 + s.ph + time * .0006 * s.sp) * .022;
    var zm = s.mode * s.a * .42 * b + s.lp * lw * Math.sin(la) * .22 + s.n * .5 * u;
    return [xm + (xc - xm) * m, ym + (yc - ym) * m, zm + (zc - zm) * m];
  };
  var proj = function (x, y, z) {
    y -= .3;
    var X = x * cyw + z * syw, Z = -x * syw + z * cyw, Y = y * cp + Z * sp, Z2 = -y * sp + Z * cp, f = 4.4 / (4.4 + Z2);
    return [W * .5 + S * X * f, H * .6 - S * Y * f];
  };
  var line3 = function (a, b) { var p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); };

  /* [text, strand, u, label dx, label dy] */
  var FLAWS = [["ambiguous strategies", upper, .26, -10, -62], ["large motion", lead, .665, -8, -58], ["uneven speed", lead, .86, 34, -34],
               ["pauses", lead, .5, -4, 70], ["no error recovery", outlier, 1, -46, 50]];
  var FIXES = [["consistent strategy", lead, .2, -6, -40], ["smooth motion", lead, .5, 0, -34], ["no pauses", lead, .42, -6, 52],
               ["error recovery", lead, .76, 30, -40]];
  var draw = function (now) {
    var time = now - t0, T = 12000, c = (time % T) / T, j, s, p, k;
    /* 0-.32 code data, .32-.5 morph, .5-.92 refined, .92-1 back */
    var m = RM ? 1 : (c < .32 ? 0 : c < .5 ? ease((c - .32) / .18) : c < .92 ? 1 : 1 - ease((c - .92) / .08));
    var raw = m < .5; if (viz.classList.contains("raw") !== raw) viz.classList.toggle("raw", raw);
    var yw = userYaw === null ? yaw + (RM ? 0 : .3 * Math.sin(time * .00022)) : userYaw;
    if (RM) { cy3 = yw; cp3 = pitch; } else { cy3 += (yw - cy3) * .12; cp3 += (pitch - cp3) * .12; }
    cyw = Math.cos(cy3); syw = Math.sin(cy3); cp = Math.cos(cp3); sp = Math.sin(cp3);
    ctx.clearRect(0, 0, W, H); ctx.lineCap = "round"; ctx.lineJoin = "round";
    /* ground grid, fading into the page */
    ctx.beginPath(); ctx.lineWidth = 1; ctx.strokeStyle = "rgba(" + INK + ",.07)";
    for (k = -4; k <= 4; k++) line3([k * .3, 0, -.6], [k * .3, 0, .6]);
    for (k = -2; k <= 2; k++) line3([-1.2, 0, k * .3], [1.2, 0, k * .3]);
    ctx.stroke();
    var col = Math.round(C0[0] + (C1[0] - C0[0]) * m) + "," + Math.round(C0[1] + (C1[1] - C0[1]) * m) + "," + Math.round(C0[2] + (C1[2] - C0[2]) * m);
    /* shadows on the ground, then the trajectories */
    ctx.beginPath(); ctx.strokeStyle = "rgba(" + INK + ",.045)"; ctx.lineWidth = 1.4;
    for (i = 0; i < N; i += 2) { s = strands[i]; for (j = 0; j <= K; j += 2) { var w3 = P(s, j / K, m, time); p = proj(w3[0], 0, w3[2]); if (j) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); } }
    ctx.stroke();
    /* thin trajectories */
    ctx.lineWidth = 1.4; ctx.strokeStyle = "rgba(" + col + ",.4)";
    for (i = 0; i < N; i++) {
      s = strands[i]; ctx.beginPath();
      for (j = 0; j <= K; j++) { var w = P(s, j / K, m, time); p = proj(w[0], w[1], w[2]); if (j) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }
      ctx.stroke();
    }
    /* start (raised, with a drop line) and goal (rings on the ground) */
    var st = P(lead, 0, 1, 0), a2 = proj(st[0], st[1], st[2]), a0 = proj(st[0], 0, st[2]), gz = proj(1, 0, 0);
    ctx.strokeStyle = "rgba(" + INK + ",.4)"; ctx.lineWidth = 1; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(a2[0], a2[1]); ctx.lineTo(a0[0], a0[1]); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "rgb(" + INK + ")"; ctx.beginPath(); ctx.arc(a2[0], a2[1], 4.5, 0, 6.28); ctx.fill();
    ctx.strokeStyle = "rgb(" + INK + ")"; ctx.lineWidth = 1.6;
    for (k = 0; k < 2; k++) { var rr = k ? .13 : .06; ctx.beginPath(); for (j = 0; j <= 24; j++) { p = proj(1 + rr * Math.cos(j * .2618), 0, rr * Math.sin(j * .2618)); if (j) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); } ctx.stroke(); }
    ctx.font = "600 13px Inter, system-ui, sans-serif"; ctx.textAlign = "center"; ctx.globalAlpha = .7;
    ctx.fillText("start", a2[0] + 4, a2[1] - 14); ctx.fillText("goal", gz[0] + 6, gz[1] + 30); ctx.globalAlpha = 1;
    /* one point travels along every trajectory, leaving a short fading trail. In the initial data the points stall
       mid-way (pauses) and rush elsewhere (uneven speed); in the agent-refined data they glide at an even pace */
    for (i = 0; i < N; i++) {
      s = strands[i];
      var ph = RM ? (i + .5) / N : (time * .00009 * (.6 + s.sp * .5) + s.off) % 1;
      for (j = RM ? 0 : 7; j >= 0; j--) {
        var pj = ph - j * .009; if (pj < 0) continue;
        var ud = pj + (1 - m) * .14 * Math.sin(6.2832 * pj) * (.6 + .4 * s.a), wd = P(s, ud, m, time);
        p = proj(wd[0], wd[1], wd[2]);
        ctx.fillStyle = "rgba(" + col + "," + (j ? .42 * (1 - j / 8) : 1) + ")";
        ctx.beginPath(); ctx.arc(p[0], p[1], j ? 3 * (1 - j / 10) : 3.3, 0, 6.28); ctx.fill();
      }
    }
    /* labels as in Figure 1(c) of the paper: flaws on the code data, fixes on the agent-refined data */
    var fs = W < 420 ? 11.5 : W < 600 ? 14 : 16, sc = W < 420 ? .7 : W < 600 ? 1 : 1.25;
    ctx.font = "600 " + fs + "px Inter, system-ui, sans-serif"; ctx.textAlign = "center";
    var tag = function (Lb, mm, colr, al) {
      if (al <= .01) return;
      var wp = P(Lb[1], Lb[2], mm, time), an = proj(wp[0], wp[1], wp[2]), tx = an[0] + Lb[3] * sc, ty = an[1] + Lb[4] * sc, half = ctx.measureText(Lb[0]).width / 2 + 4;
      tx = Math.max(half, Math.min(W - half, tx)); ty = Math.max(fs + 2, Math.min(H - 6, ty));
      ctx.globalAlpha = al; ctx.strokeStyle = colr; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(tx, ty + (ty < an[1] ? 5 : -fs)); ctx.lineTo(an[0], an[1]); ctx.stroke();
      ctx.beginPath(); ctx.arc(an[0], an[1], 3.2, 0, 6.28); ctx.fillStyle = "#f6f4ef"; ctx.fill(); ctx.stroke();
      ctx.lineWidth = 5; ctx.strokeStyle = "#f6f4ef"; ctx.strokeText(Lb[0], tx, ty);
      ctx.fillStyle = colr; ctx.fillText(Lb[0], tx, ty); ctx.globalAlpha = 1;
    };
    var aRaw = 1 - ease(m * 2.5), aFin = ease((m - .65) / .35);
    for (k = 0; k < FLAWS.length; k++) tag(FLAWS[k], 0, "rgb(" + C0.join(",") + ")", aRaw);
    for (k = 0; k < FIXES.length; k++) tag(FIXES[k], 1, "rgb(" + C1.join(",") + ")", aFin);
    if (!RM && visible) requestAnimationFrame(draw);
  };
  var redraw = function () { if (RM || !visible) draw(performance.now()); };
  size(); draw(performance.now());
  window.addEventListener("resize", function () { size(); redraw(); });
  /* drag to rotate (mouse, pen and touch); vertical touch moves still scroll the page */
  cv.addEventListener("pointerdown", function (e) {
    drag = { x: e.clientX, y: e.clientY, yaw: userYaw === null ? cy3 : userYaw, pitch: pitch };
    userYaw = drag.yaw; viz.classList.add("dragging");
    try { cv.setPointerCapture(e.pointerId); } catch (err) {}
  });
  cv.addEventListener("pointermove", function (e) {
    if (!drag) return;
    userYaw = drag.yaw + (e.clientX - drag.x) * .009;
    pitch = Math.max(.08, Math.min(1.15, drag.pitch + (e.clientY - drag.y) * .006));
    redraw();
  });
  var end = function () { drag = null; viz.classList.remove("dragging"); };
  cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) {
    var v = es[0].isIntersecting; if (v && !visible && !RM) { visible = true; requestAnimationFrame(draw); } else visible = v;
  }).observe(cv);
})();

/* Example clips load and play only while they are on screen. */
(function () {
  "use strict";
  var RM = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var vids = Array.prototype.slice.call(document.querySelectorAll(".ex-media video[data-src]"));
  if (!vids.length || !("IntersectionObserver" in window)) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; if (!RM) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } }
      else if (!v.paused) v.pause();
    });
  }, { rootMargin: "200px 0px" });
  vids.forEach(function (v) { io.observe(v); });
})();
