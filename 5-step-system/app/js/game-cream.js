/* Game 2 · Strength · Apply the cream (Specs section 5, game 2; UI from Yael's reference, 2026-11-25).
   A close-up of textured "before" skin fills the box. Two product cards sit at the bottom. The player taps a
   product, then paints the skin with a finger: a glossy cream layer spreads and melts away in about 0.5 s,
   revealing the smooth "after" skin underneath.
   Score: 1 point per 1% of skin covered (max 100). Milestones at 50, 75 and 90%. At 95% or more the game ends
   early with the full "after" skin, plus 3 points per second left.
   Skin images: assets/game2/skin-before.jpg and skin-after.jpg: the client's real before/after case (2026-12-13), a wider cheek crop (side of the nose, 780 px of the photo) with
   the after photo warped onto the before so spots and skin lines line up; only the skin result changes under the cream.
   Retouched 2026-12-14 at Yael's request with the client's approval (v2.91: no sharpening, so no added grain): the before has deeper spots, stronger skin lines and a duller
   tone; the after has a little more light only. Originals: skin-before-original.jpg, skin-after-original.jpg.
   Because of the retouch the skin shows step.imageNote ("Illustrative images, retouched.").
   If they are missing, a generated placeholder skin is drawn so the game is playable. */
(function () {
  "use strict";
  window.ZO_GAMES = window.ZO_GAMES || {};
  window.ZO_HINTS = window.ZO_HINTS || {};

  var GRID = 40, FULL = 95, BONUS_PER_SEC = 3, RES = 1; // canvas pixels per stage pixel (full resolution for the real photos)
  var IMG = { before: "assets/game2/skin-before.jpg", after: "assets/game2/skin-after.jpg" };
  // preload the photos when the app starts, so they are decoded long before the player reaches step 2
  var PRE = {};
  Object.keys(IMG).forEach(function (k) { var im = new Image(); im.src = IMG[k]; PRE[k] = im; });
  // v2.163: each product can bring its own before/after skin (one round per product); preload those too
  function preload(src) { if (!src) return null; if (!PRE[src]) { var im = new Image(); im.src = src; PRE[src] = im; } return PRE[src]; }
  ((window.ZO_CONTENT && window.ZO_CONTENT.steps) || []).forEach(function (st) {
    (st.products || []).forEach(function (p) { if (p && typeof p === "object") { preload(p.before); preload(p.after); } });
  });
  function ready(im) { return im.complete && im.naturalWidth > 0; }

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function mk(cls, html) { var d = document.createElement("div"); d.className = cls; if (html != null) d.innerHTML = html; return d; }

  /* Product silhouettes (PLACEHOLDER until the real packshots arrive): a tube and a pump bottle, silver. */
  var SILVER = '<defs><linearGradient id="sv{id}" x1="0" x2="1"><stop offset="0" stop-color="#b9bcc2"/><stop offset=".35" stop-color="#fbfbfc"/><stop offset=".6" stop-color="#e2e4e8"/><stop offset="1" stop-color="#a7abb2"/></linearGradient></defs>';
  var PACKS = [
    // tube, cap down
    function (id) { return '<svg viewBox="0 0 120 330">' + SILVER.replace("{id}", id) +
      '<path d="M8 8 H112 L104 250 H16 Z" fill="url(#sv' + id + ')" stroke="#9da1a8" stroke-width="2"/>' +
      '<rect x="6" y="2" width="108" height="12" rx="3" fill="#c9ccd1"/>' +
      '<rect x="22" y="250" width="76" height="76" rx="8" fill="url(#sv' + id + ')" stroke="#9da1a8" stroke-width="2"/>' +
      '<rect x="22" y="262" width="76" height="4" fill="#9da1a8"/><rect x="22" y="304" width="76" height="4" fill="#9da1a8"/>' +
      '<text x="60" y="40" font-size="9" text-anchor="middle" fill="#6b6f76" font-family="ZOSkinSans">ZO SKIN HEALTH</text></svg>'; },
    // pump bottle
    function (id) { return '<svg viewBox="0 0 120 330">' + SILVER.replace("{id}", id) +
      '<rect x="44" y="4" width="32" height="40" rx="4" fill="url(#sv' + id + ')" stroke="#9da1a8" stroke-width="2"/>' +
      '<rect x="36" y="42" width="48" height="26" rx="4" fill="#c9ccd1" stroke="#9da1a8" stroke-width="2"/>' +
      '<rect x="14" y="66" width="92" height="260" rx="12" fill="url(#sv' + id + ')" stroke="#9da1a8" stroke-width="2"/>' +
      '<rect x="14" y="250" width="92" height="4" fill="#9da1a8"/><rect x="14" y="290" width="92" height="4" fill="#9da1a8"/>' +
      '<text x="60" y="100" font-size="9" text-anchor="middle" fill="#6b6f76" font-family="ZOSkinSans">ZO SKIN HEALTH</text></svg>'; }
  ];

  // the real packshot when the step has one, else the silver silhouette
  function pack(p, i, id) {
    return p && p.img ? '<img class="sk-img" src="' + esc(p.img) + '" alt="">' : PACKS[i % 2](id);
  }
  function pname(p) { return p && p.name ? p.name : String(p); }

  /* Generated placeholder skin: a seeded random so every session looks the same. */
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function noise(g, n, amt, r) {
    var d = g.getImageData(0, 0, n, n), a = d.data;
    for (var i = 0; i < a.length; i += 4) { var v = (r() - 0.5) * amt; a[i] += v; a[i + 1] += v * 0.9; a[i + 2] += v * 0.8; }
    g.putImageData(d, 0, 0);
  }
  function blob(g, x, y, rad, color, alpha) {
    var gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, color.replace("A", alpha)); gr.addColorStop(1, color.replace("A", 0));
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
  function makeSkin(n, rough) {
    var c = document.createElement("canvas"); c.width = c.height = n;
    var g = c.getContext("2d"), r = rng(7), i;
    var base = g.createLinearGradient(0, 0, n, n);
    base.addColorStop(0, "#efc3a9"); base.addColorStop(0.55, "#e3a98c"); base.addColorStop(1, "#cf8f74");
    g.fillStyle = base; g.fillRect(0, 0, n, n);
    for (i = 0; i < 6; i++) blob(g, r() * n, r() * n, n * (0.25 + r() * 0.3), "rgba(255,236,222,A)", 0.18);
    blob(g, n * 0.95, n * 0.35, n * 0.35, "rgba(150,80,60,A)", 0.25); // soft shadow, like the side of the nose
    if (rough) {
      for (i = 0; i < 18; i++) blob(g, r() * n, r() * n, n * (0.04 + r() * 0.1), "rgba(196,84,72,A)", 0.22 + r() * 0.15); // redness
      for (i = 0; i < 10; i++) blob(g, r() * n, r() * n, n * (0.05 + r() * 0.12), "rgba(150,90,60,A)", 0.12);           // uneven tone
      g.globalAlpha = 1;
      for (i = 0; i < n * 3.2; i++) { // pores
        var x = r() * n, y = r() * n, pr = 0.6 + r() * 1.6 * (n / 850);
        g.fillStyle = "rgba(120,62,46," + (0.18 + r() * 0.25) + ")"; g.beginPath(); g.arc(x, y, pr, 0, Math.PI * 2); g.fill();
        g.fillStyle = "rgba(255,226,210,.25)"; g.beginPath(); g.arc(x - pr * 0.6, y - pr * 0.6, pr * 0.6, 0, Math.PI * 2); g.fill();
      }
      g.lineCap = "round";
      for (i = 0; i < 140; i++) { // fine lines
        var lx = r() * n, ly = r() * n, ang = -0.6 + r() * 0.5, len = 10 + r() * 40;
        g.strokeStyle = "rgba(130,70,55," + (0.1 + r() * 0.15) + ")"; g.lineWidth = 0.6 + r();
        g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + Math.cos(ang) * len, ly + Math.sin(ang) * len); g.stroke();
      }
      for (i = 0; i < n * 0.8; i++) { // dry flakes
        g.fillStyle = "rgba(250,225,212," + (0.25 + r() * 0.3) + ")"; g.fillRect(r() * n, r() * n, 1 + r() * 2.5, 1 + r() * 1.5);
      }
      noise(g, n, 26, r);
    } else noise(g, n, 6, r);
    return c;
  }
  var cache = {};
  function placeholder(n, rough) { var k = n + (rough ? "r" : "s"); return cache[k] || (cache[k] = makeSkin(n, rough)); }

  /* Instruction screen: a mini skin wiped from before to after, with the % rising, and the two product cards. */
  /* Instruction screen (Yael, 2026-11-26): no product cards. A finger paints the skin exactly like in the game:
     zigzag strokes with a hard edge reveal the smooth skin, the % rises, then the demo loops. */
  var DEMO = { w: 1716, h: 930, r: 150 }; // wide and short frame, Yael 2026-12-09
  window.ZO_HINTS.strength = function (st) {
    setTimeout(startDemo, 0); // the hint HTML is in the page on the next tick
    return '<div class="sk-hint"><div class="sk-mini" data-skdemo>' +
      '<canvas class="sk-c0"></canvas><canvas class="sk-c1"></canvas><canvas class="sk-c2"></canvas>' +
      '<div class="sk-demo">' + pack((st.products || [])[0], 0, "h0") + '</div><div class="sk-finger"></div><span class="sk-pct">Coverage: 0%</span></div>' +
      '<p class="sk-cap">' + esc(st.hint) + "</p></div>";
  };
  function startDemo() {
    var box = document.querySelector("[data-skdemo]"); if (!box) return;
    var cs = box.querySelectorAll("canvas"), W = DEMO.w, H = DEMO.h, R = DEMO.r;
    cs[0].width = cs[1].width = cs[2].width = W; cs[0].height = cs[1].height = cs[2].height = H;
    var ga = cs[0].getContext("2d"), gb = cs[1].getContext("2d"), gc = cs[2].getContext("2d");
    var finger = box.querySelector(".sk-finger"), prod = box.querySelector(".sk-demo"), pill = box.querySelector(".sk-pct");
    function img(k, rough) { return ready(PRE[k]) ? PRE[k] : placeholder(600, rough); }
    function cover(g, im) { // draw like background-size: cover
      var iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, k = Math.max(W / iw, H / ih);
      g.drawImage(im, (W - iw * k) / 2, (H - ih * k) / 2, iw * k, ih * k);
    }
    // path (Yael, 2026-12-10): diagonal strokes back and forth, like a human finger. Each stroke bows a little and
    // wobbles, slows down at its ends (ease in and out) and turns in a short curve into the next one; the strokes
    // overlap so they reach every edge. Points are spaced along the path, so SPEED is a steady pace.
    var pts = [], ANG = -32 * Math.PI / 180, dx = Math.cos(ANG), dy = Math.sin(ANG), nx = -dy, ny = dx;
    var proj = [0, W * nx, H * ny, W * nx + H * ny], nMin = Math.min.apply(0, proj), nMax = Math.max.apply(0, proj);
    var GAPN = R * 1.45, IN = R * 0.25, strokes = [], o, sIdx = 0;
    for (o = nMin + R * 0.55; o <= nMax - R * 0.4 + 1; o += GAPN) {
      // the part of this diagonal line inside the frame (kept IN px from the edges)
      var tLo = -1e9, tHi = 1e9, px0 = o * nx, py0 = o * ny;
      [[px0, dx, IN, W - IN], [py0, dy, IN, H - IN]].forEach(function (c) {
        if (Math.abs(c[1]) < 1e-6) return;
        var t1 = (c[2] - c[0]) / c[1], t2 = (c[3] - c[0]) / c[1];
        tLo = Math.max(tLo, Math.min(t1, t2)); tHi = Math.min(tHi, Math.max(t1, t2));
      });
      if (tHi - tLo < R * 0.5) { var tm = (tLo + tHi) / 2; tLo = tm - R * 0.25; tHi = tm + R * 0.25; }
      var rev = sIdx % 2 === 1, len = tHi - tLo, n = Math.max(8, Math.round(len / 22)), seg = [];
      for (var k = 0; k <= n; k++) {
        var u = k / n, e = u * u * (3 - 2 * u); // ease in and out along the stroke
        var t = rev ? tHi - e * len : tLo + e * len;
        var off = Math.sin(e * Math.PI) * 34 * (rev ? -1 : 1) + Math.sin(e * Math.PI * 3 + sIdx) * 10; // bow + wobble
        seg.push([px0 + t * dx + off * nx, py0 + t * dy + off * ny]);
      }
      strokes.push(seg); sIdx++;
    }
    strokes.forEach(function (seg, si) {
      if (si > 0) { // short curved turn from the previous stroke's end into this one
        var p0 = pts[pts.length - 1], p1 = seg[0], mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2;
        var side = si % 2 ? 1 : -1, cx = mx + dx * 60 * side, cy = my + dy * 60 * side;
        for (var q = 1; q < 6; q++) { var v = q / 6; pts.push([(1 - v) * (1 - v) * p0[0] + 2 * (1 - v) * v * cx + v * v * p1[0], (1 - v) * (1 - v) * p0[1] + 2 * (1 - v) * v * cy + v * v * p1[1]]); }
      }
      seg.forEach(function (pt) { pts.push(pt); });
    });
    var G = 20, grid, covered, i, t0, PAUSE = 2200, SPEED = 0.62; // path points per 16 ms: about 30% slower than before (Yael, 2026-12-10)
    function reset() {
      ga.globalCompositeOperation = gb.globalCompositeOperation = "source-over";
      ga.clearRect(0, 0, W, H); gb.clearRect(0, 0, W, H); gc.clearRect(0, 0, W, H); travel = 1e9;
      cover(ga, img("after", false)); cover(gb, img("before", true));
      grid = new Uint8Array(G * G); covered = 0; i = 0; t0 = 0; pill.textContent = "Coverage: 0%";
      finger.classList.remove("on"); prod.classList.remove("on");
      cs[1].style.transition = "none"; cs[1].style.opacity = "1";
    }
    // cream exactly as in the minigame (Yael, 2026-12-10): the new skin shows with a clear edge, and a pale cream sheen
    // is laid every R/3 px (the game's brush step) and melts away in about 0.5 s behind the product
    var travel = 1e9, lx = 0, ly = 0, DAB = R / 3, fadeAcc = 0;
    function dab(x, y) {
      gc.globalCompositeOperation = "source-over"; gc.fillStyle = "rgba(255,246,240,.32)";
      gc.beginPath(); gc.arc(x, y, R, 0, Math.PI * 2); gc.fill();
    }
    function melt(dt) { // same fade as the game's tick
      fadeAcc += dt; if (fadeAcc <= 32) return;
      gc.globalCompositeOperation = "destination-out"; gc.fillStyle = "rgba(0,0,0," + Math.min(1, fadeAcc / 260) + ")";
      gc.fillRect(0, 0, W, H); gc.globalCompositeOperation = "source-over"; fadeAcc = 0;
    }
    function stamp(x, y) {
      travel += Math.sqrt((x - lx) * (x - lx) + (y - ly) * (y - ly)); lx = x; ly = y;
      if (travel >= DAB) { travel = 0; dab(x, y); }
      gb.globalCompositeOperation = "destination-out"; gb.fillStyle = "#000";
      gb.beginPath(); gb.arc(x, y, R, 0, Math.PI * 2); gb.fill();
      var cw = W / G, ch = H / G;
      for (var row = 0; row < G; row++) for (var col = 0; col < G; col++) {
        var dx = (col + 0.5) * cw - x, dy = (row + 0.5) * ch - y;
        if (dx * dx + dy * dy <= R * R * 0.9 && !grid[row * G + col]) { grid[row * G + col] = 1; covered++; }
      }
      pill.textContent = "Coverage: " + Math.min(100, Math.round(covered * 100 / (G * G))) + "%";
    }
    function place(x, y) {
      var sx = box.offsetWidth / W, sy = box.offsetHeight / H;
      finger.style.transform = "translate(" + (x * sx - 70) + "px," + (y * sy - 70) + "px)";
      prod.style.transform = "translate(" + (x * sx - 10) + "px," + (y * sy - 330) + "px) rotate(32deg)";
    }
    var last = 0, acc = 0;
    function loop(now) {
      if (!box.isConnected) return; // the screen changed: stop the demo
      var dt = last ? Math.min(50, now - last) : 16; last = now; melt(dt);
      if (t0 > 0) { t0 -= dt; if (t0 <= 0) reset(); }
      else if (i === 0 && acc === 0) { acc = 1; place(pts[0][0], pts[0][1]); finger.classList.add("on", "down"); prod.classList.add("on"); }
      else if (i < pts.length - 1) {
        acc += dt * SPEED / 16;
        while (acc >= 1 && i < pts.length - 1) {
          acc -= 1;
          var a = pts[i], b = pts[i + 1];
          for (var s = 1; s <= 4; s++) stamp(a[0] + (b[0] - a[0]) * s / 4, a[1] + (b[1] - a[1]) * s / 4);
          i++; place(b[0], b[1]);
        }
      } else {
        finger.classList.remove("on", "down"); prod.classList.remove("on"); t0 = PAUSE; acc = 0;
        // whatever bare skin is left fades out, so the demo always ends fully covered (Yael, 2026-12-10)
        cs[1].style.transition = "opacity .45s ease-out"; cs[1].style.opacity = "0"; pill.textContent = "Coverage: 100%";
      }
      requestAnimationFrame(loop);
    }
    reset(); requestAnimationFrame(loop);
  }

  window.ZO_GAMES.strength = function (ctx) {
    var area = ctx.area, st = ctx.step, products = st.products || [], miles = st.milestones || [];
    var W = area.clientWidth, H = area.clientHeight, HEAD = 270, CARD_H = 430;
    var SZ = Math.min(W - 210, H - 230 - HEAD - 50), X0 = (W - SZ) / 2, Y0 = H - 230 - SZ;
    // v2.171 (Yael's design, 2026-12-22): with rounds the skin is cropped a little at the bottom (1696 x 1620), sits higher
    // (no round tabs) and ends 388 px above the panel bottom, so the coming round's card sits under it.
    var SH = st.rounds ? Math.round(SZ * 0.955) : SZ; if (st.rounds) Y0 = H - 388 - SH;
    var VROWS = Math.min(GRID, Math.ceil(SH / (SZ / GRID))); // grid rows that show
    var N = Math.round(SZ * RES), R = 210; // brush radius in stage px (bigger finger, Yael 2026-11-25)
    var switching = false, picked = -1, painting = false, last = null, pct = 0, bonus = 0, nextMile = 0, alive = true, full = false, used = {};
    var grid = new Uint8Array(GRID * GRID), covered = 0;

    // layers: after (bottom), before (erased by the cream), cream sheen (fades), then the UI
    var wrap = mk("sk-skin"); wrap.style.cssText = "left:" + X0 + "px;top:" + Y0 + "px;width:" + SZ + "px;height:" + SH + "px";
    var after = document.createElement("canvas"), before = document.createElement("canvas"), cream = document.createElement("canvas");
    [after, before, cream].forEach(function (c, i) { c.width = c.height = N; c.className = "sk-c" + i; c.style.height = SZ + "px"; c.style.bottom = "auto"; wrap.appendChild(c); });
    var ga = after.getContext("2d"), gb = before.getContext("2d"), gc = cream.getContext("2d");
    // v2.163 (Yael 2026-12-22, client request): with st.rounds, one round per product: round 1 only the first product
    // is active, on its own before/after skin; at 95% the skin turns to the next product's case. Score = average of the rounds.
    var ROUNDS = st.rounds ? products.length : 1, round = 0, done = [];
    function skinOf(r, k) { var p = st.rounds ? products[r] : null; return (p && p[k] && preload(p[k])) || PRE[k]; }
    function drawSkin(r) {
      var gen = (r || 0) + 1; drawSkin.gen = gen;
      gb.globalCompositeOperation = "source-over"; gc.clearRect(0, 0, N, N);
      ga.drawImage(placeholder(N, false), 0, 0, N, N); gb.drawImage(placeholder(N, true), 0, 0, N, N);
      // real photos replace the placeholder as soon as they load (if they exist)
      [[skinOf(r, "after"), ga], [skinOf(r, "before"), gb]].forEach(function (pair) {
        var im = pair[0]; if (!im) return;
        if (ready(im)) pair[1].drawImage(im, 0, 0, N, N);
        else im.addEventListener("load", function () { if (!covered && drawSkin.gen === gen) pair[1].drawImage(im, 0, 0, N, N); });
      });
    }
    drawSkin(0);
    var pill = mk("sk-pct", "Coverage: 0%"); wrap.appendChild(pill);
    // the photos are retouched for contrast (client-approved, 2026-12-14), so the skin always carries this note
    if (st.imageNote) { var note = mk("sk-note"); note.textContent = st.imageNote; wrap.appendChild(note); }
    area.appendChild(wrap);

    var cards = mk("sk-cards");
    products.forEach(function (p, i) {
      var c = mk("sk-card", '<div class="sk-pack">' + pack(p, i, "c" + i) + '</div><div class="sk-txt"><span>' + esc(pname(p)) + "</span>" +
        (st.rounds ? '<em class="sk-rnd">Round ' + (i + 1) + "/" + products.length + "</em>" : "") + "</div>");
      c.addEventListener("pointerdown", function (e) {
        e.stopPropagation(); if (!alive || ctx.isPaused() || switching || (st.rounds && i !== round)) return;
        pick(i); used[pname(p)] = 1; painting = true; last = null; placeTool(local(e)); tool.classList.add("on"); // the product is now in the finger
      });
      cards.appendChild(c);
    });
    area.appendChild(cards);
    var cardEls = cards.children;
    var tool = mk("sk-tool"); area.appendChild(tool);
    // v2.166 (Yael 2026-12-22): round tabs under the instruction line (the instruction stays): the active round is
    // solid ZO blue, a finished one light blue with "Done", a coming one outlined grey. The other round's product is dimmed.
    var tabs = null;
    if (st.rounds) {
      tabs = mk("sk-rounds"); tabs.style.left = X0 + "px"; tabs.style.top = (Y0 - 136) + "px";
      products.forEach(function (p, k) { var t = mk("sk-round"); t.dataset.label = (k + 1) + " \u00b7 " + (p.short || pname(p)); tabs.appendChild(t); });
      area.appendChild(tabs);
    }
    function showRound() {
      if (!st.rounds) return;
      for (var k = 0; k < cardEls.length; k++) cardEls[k].classList.toggle("off", k !== round);
      for (var j = 0; j < tabs.children.length; j++) {
        var t = tabs.children[j];
        t.className = "sk-round" + (j === round ? " on" : j < round ? " done" : "");
        t.textContent = t.dataset.label + (j < round ? " \u00b7 Done" : "");
      }
    }
    function curMiles() { var p = st.rounds ? products[round] : null; return (p && p.milestones) || miles; }
    showRound();

    function pick(i) {
      picked = i;
      for (var k = 0; k < cardEls.length; k++) cardEls[k].classList.toggle("picked", k === i);
      tool.innerHTML = pack(products[i], i, "t" + i);
      cards.classList.remove("nudge");
    }

    function stamp(x, y) { // x, y in stage px relative to the skin
      var cx = x * RES, cy = y * RES, cr = R * RES;
      gb.globalCompositeOperation = "destination-out";
      // clear, hard edge between old and new skin (Yael's reference, 2026-11-25)
      gb.fillStyle = "#000"; gb.beginPath(); gb.arc(cx, cy, cr, 0, Math.PI * 2); gb.fill();
      gc.fillStyle = "rgba(255,246,240,.32)"; gc.beginPath(); gc.arc(cx, cy, cr, 0, Math.PI * 2); gc.fill();
      // coverage: cells whose centre is under the brush
      var cell = SZ / GRID, rr = R * 0.95, c0 = Math.max(0, Math.floor((x - rr) / cell)), c1 = Math.min(GRID - 1, Math.floor((x + rr) / cell));
      var r0 = Math.max(0, Math.floor((y - rr) / cell)), r1 = Math.min(GRID - 1, Math.floor((y + rr) / cell));
      for (var row = r0; row <= r1; row++) for (var col = c0; col <= c1; col++) {
        var dx = (col + 0.5) * cell - x, dy = (row + 0.5) * cell - y;
        if (row < VROWS && dx * dx + dy * dy <= rr * rr && !grid[row * GRID + col]) { grid[row * GRID + col] = 1; covered++; }
      }
    }

    function local(e) { var p = ctx.toLocal(e); return { x: p.x - X0, y: p.y - Y0, ax: p.x, ay: p.y }; }
    function placeTool(p) { tool.style.transform = "translate(" + (p.ax - 30) + "px," + (p.ay - 330) + "px) rotate(32deg)"; }
    function inSkin(p) { return p.x > -R / 2 && p.y > -R / 2 && p.x < SZ + R / 2 && p.y < SH + R / 2; }

    // The player drags a product from its card, or simply touches the skin.
    area.addEventListener("pointerdown", function (e) {
      if (!alive || ctx.isPaused() || painting) return;
      // v2.172 (Yael 2026-12-22): touching the skin puts the round's product straight in the finger (dragging from the card still works)
      var p0 = local(e); if (!inSkin(p0) || switching) return;
      var i = st.rounds ? round : (picked >= 0 ? picked : 0);
      pick(i); used[pname(products[i])] = 1; painting = true; last = null; placeTool(p0); tool.classList.add("on");
      stamp(p0.x, p0.y); last = p0;
    });
    area.addEventListener("pointermove", function (e) {
      if (!painting || !alive || ctx.isPaused()) return;
      var p = local(e); placeTool(p);
      if (!inSkin(p)) { last = null; return; } // still on the way from the card to the skin
      if (!last) { stamp(p.x, p.y); last = p; return; }
      var dx = p.x - last.x, dy = p.y - last.y, d = Math.sqrt(dx * dx + dy * dy), steps = Math.max(1, Math.ceil(d / (R / 3)));
      for (var s = 1; s <= steps; s++) stamp(last.x + dx * s / steps, last.y + dy * s / steps);
      last = p;
    });
    function up() {
      if (!painting) return;
      painting = false; last = null; tool.classList.remove("on");
      picked = -1; for (var k = 0; k < cardEls.length; k++) cardEls[k].classList.remove("picked"); // drag again from a card
    }
    area.addEventListener("pointerup", up); area.addEventListener("pointercancel", up); area.addEventListener("pointerleave", up);

    var fadeAcc = 0;
    function tick(dt) {
      if (!alive) return;
      // the cream sheen melts into the skin in about 0.5 s
      fadeAcc += dt;
      if (fadeAcc > 32) {
        gc.globalCompositeOperation = "destination-out"; gc.fillStyle = "rgba(0,0,0," + Math.min(1, fadeAcc / 260) + ")";
        gc.fillRect(0, 0, N, N); gc.globalCompositeOperation = "source-over"; fadeAcc = 0;
      }
      var now = Math.min(100, Math.floor(covered * 100 / (GRID * VROWS)));
      if (now !== pct) {
        pct = now; pill.textContent = "Coverage: " + pct + "%";
        var ms = curMiles();
        while (nextMile < ms.length && pct >= ms[nextMile][0]) { ctx.float(X0 + SZ / 2, Y0 + SH / 2 - 100, ms[nextMile][1]); nextMile++; }
        if (pct >= FULL && !switching) {
          done[round] = 100;
          if (round < ROUNDS - 1) nextRound(); else full = true;
        }
      }
    }

    // the round is done: show the full result for a moment, then deal the next product's skin
    function nextRound() {
      switching = true; up(); before.classList.add("gone"); pill.textContent = "Coverage: 100%";
      ctx.later(function () {
        if (!alive) return;
        round++; covered = 0; grid = new Uint8Array(GRID * GRID); pct = 0; nextMile = 0;
        before.classList.add("swap"); before.classList.remove("gone"); drawSkin(round); void before.offsetWidth; before.classList.remove("swap");
        pill.textContent = "Coverage: 0%"; showRound(); switching = false;
        ctx.float(X0 + SZ / 2, Y0 + SH / 2 - 100, "Round " + (round + 1));
      }, 1100);
    }
    function total() { // average of the rounds (the current one counts its coverage so far)
      if (!st.rounds) return pct;
      var t = 0; for (var r = 0; r < ROUNDS; r++) t += r < round ? (done[r] || 0) : r === round ? (full ? 100 : pct) : 0;
      return Math.round(t / ROUNDS);
    }
    function end(leftMs) {
      alive = false; painting = false; tool.classList.remove("on");
      if (full) {
        bonus = BONUS_PER_SEC * Math.max(0, Math.ceil((leftMs || 0) / 1000));
        before.classList.add("gone"); pill.textContent = "Coverage: 100%";
        if (bonus) ctx.float(X0 + SZ / 2, Y0 + SH / 2 + 60, "Time bonus +" + bonus);
      }
    }

    // got: the products the player applied; stats: coverage and time bonus, for the step 2 summary (Yael, 2026-12-10)
    return { tick: tick, end: end, score: function () { return total() + bonus; }, finished: function () { return full; },
      got: function () { return Object.keys(used); }, stats: function () { return { pct: full ? 100 : total(), bonus: bonus }; } };
  };
})();
