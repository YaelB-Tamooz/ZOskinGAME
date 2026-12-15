/* Game 5 · Protect · Skip and catch (step 5 since 2026-12-02; Specs section 5, game 4; built 2026-11-26).
   3 lanes run towards the player in perspective on a plain white background. The avatar is a skin bust wrapped in
   a glow (redesigned 2026-11-26 at Yael's request; it was a ZO disc with 3 rings). The glow has 3 sizes: it shrinks
   when a threat hits and grows back when a product is caught. Swipe left or right to hop one lane, or tap a lane (one lane at a time, never 2).
   Objects come down one lane at a time, calmly (about 2.8 s from the horizon, 2.2 s at the end), so there is always a safe lane:
   - Protect products (packshots): catch them, +10, and the glow grows one size (up to the full 3).
   - Solar threats (navy circles UVB, UVA, IR-A, HEV): while the skin glows, the glow takes the hit and shrinks one
     size and the skin shakes (no word, no points lost; the "Blocked!" text was removed, Yael 2026-12-10); with no glow left, the skin flashes red, −5 (can go below 0 since v2.133; the total never does).
   Since v2.40 (Yael 2026-12-10) about 1 spawn in 3 fills all 3 lanes: 2 threats and 1 product, entering at random moments (never in a perfect line).
   No end bonus since v2.94 (client comment 2026-12-14: remove the "+10 glow bonus"). */
(function () {
  "use strict";
  window.ZO_GAMES = window.ZO_GAMES || {};
  // Every product carries its name (Yael, 2026-11-29): a light grey tag under the packshot, the SPF on its own line in bold.
  function rnName(n) {
    var t = String(n).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
    return '<span class="rn-name">' + t.replace(/\s*(SPF \d+)$/, "<br><b>$1</b>") + "</span>";
  }
  window.ZO_HINTS = window.ZO_HINTS || {};

  var POINTS = { hit: 10, miss: -5, ring: 10 };
  var THREATS = ["UVB", "UVA", "IR-A", "HEV"];
  // Each threat has its own look (Yael, 2026-11-29), ZO palette only, the name always in the middle:
  // UVB = navy sun with short sharp rays (spins), UVA = ZO Blue sun with long thin rays (pulses),
  // IR-A = Dark Grey disc with heat waves (wobbles), HEV = Carbon Black hexagon (flickers); the small screen outline inside was removed (Yael 2026-12-10).
  function rays(n, r1, r2, w) {
    var d = "";
    for (var k = 0; k < n; k++) {
      var a = k * Math.PI * 2 / n, b = w / r1;
      d += "M" + (120 + Math.cos(a - b) * r1).toFixed(1) + " " + (120 + Math.sin(a - b) * r1).toFixed(1) +
        " L" + (120 + Math.cos(a) * r2).toFixed(1) + " " + (120 + Math.sin(a) * r2).toFixed(1) +
        " L" + (120 + Math.cos(a + b) * r1).toFixed(1) + " " + (120 + Math.sin(a + b) * r1).toFixed(1) + " Z ";
    }
    return d;
  }
  // Threats only in black and dark colours (Yael, 2026-12-09): ZO Blue is kept for the products' positive glow.
  var TH_SVG = {
    "UVB": '<path class="rn-rays" d="' + rays(12, 78, 118, 14) + '" fill="#000B41"/><circle cx="120" cy="120" r="82" fill="#000B41"/>',
    "UVA": '<path class="rn-rays" d="' + rays(16, 80, 120, 5) + '" fill="#1A1A1A"/><circle cx="120" cy="120" r="80" fill="#1A1A1A"/><circle cx="120" cy="120" r="66" fill="none" stroke="#FFFFFF" stroke-opacity=".35" stroke-width="4"/>',
    "IR-A": '<circle cx="120" cy="120" r="100" fill="#2B2B2B"/><path d="M58 70 q12 -10 24 0 t24 0 t24 0 t24 0 t24 0 M58 176 q12 -10 24 0 t24 0 t24 0 t24 0 t24 0" fill="none" stroke="#E3E3E3" stroke-width="6" stroke-linecap="round"/>',
    "HEV": '<path d="M120 12 L213 66 L213 174 L120 228 L27 174 L27 66 Z" fill="#151515"/>'
  };
  function threatHtml(t) {
    return '<div class="rn-th rn-th-' + t.replace("-", "").toLowerCase() + '"><svg viewBox="0 0 240 240" aria-hidden="true">' + TH_SVG[t] + "</svg><b>" + t + "</b></div>";
  }

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function mk(cls, html) { var d = document.createElement("div"); d.className = cls; if (html != null) d.innerHTML = html; return d; }
  // Skin bust (front view, eyes closed, calm smile) inside a breathing glow.
  // Simple flat 2D avatar (Yael, 2026-11-29): a ZO Blue round face with closed eyes and a smile in Ritual White,
  // inside a flat glow disc. Silver Grey face when the glow is gone. ZO palette only.
  // Avatar v2 (Yael, 2026-12-09): a user icon (head and shoulders) in a ZO Blue gradient circle with a white ring and
  // a soft light on top; the halo around it shows the shield. Silver when the shield is gone (--sk1/--sk2/--ft).
  var FACE = '<svg class="rn-face" viewBox="0 0 200 200" aria-hidden="true"><defs>' +
    '<linearGradient id="rnAvG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sk1)"/><stop offset="1" style="stop-color:var(--sk2)"/></linearGradient>' +
    '<clipPath id="rnAvC"><circle cx="100" cy="100" r="84"/></clipPath></defs>' +
    '<circle cx="100" cy="100" r="96" fill="#fff"/><circle cx="100" cy="100" r="84" fill="url(#rnAvG)"/>' +
    '<g clip-path="url(#rnAvC)" style="fill:var(--ft)"><circle cx="100" cy="82" r="31"/><path d="M36 196 C36 146 66 124 100 124 C134 124 164 146 164 196 Z"/></g>' +
    '<ellipse cx="100" cy="44" rx="52" ry="18" fill="#fff" opacity=".14"/></svg>';
  function avatarHtml() { return '<div class="rn-glow"></div>' + FACE; }

  // Instruction screen: the avatar hops aside to skip a threat, then hops back to catch a product.
  window.ZO_HINTS.protect = function (st) {
    var p = (st.products || [])[0];
    return '<div class="rn-hint"><div class="rn-demo">' +
      '<svg class="rn-road" viewBox="0 0 1200 900" preserveAspectRatio="none"><defs><linearGradient id="rnRoadD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D6D6D6" stop-opacity="0"/><stop offset="1" stop-color="#D6D6D6" stop-opacity=".7"/></linearGradient></defs>' +
      '<path class="f" d="M357 0 L843 0 L1140 900 L60 900Z"/><path class="g" d="M357 0 L60 900 M843 0 L1140 900"/><path class="e" d="M357 0 L60 900 M843 0 L1140 900"/><path class="d" d="M495 0 L367 900 M705 0 L833 900"/></svg>' +
      '<div class="rn-threat rn-dt">' + threatHtml("UVA") + "</div>" +
      (p ? '<div class="rn-prod rn-dp"><img src="' + p.img + '" alt="">' + rnName(p.name) + '</div>' : "") +
      '<div class="rn-av rn-dav">' + avatarHtml() + "</div>" +
      // catch feedback (Yael, 2026-12-10): a ring bursts from the avatar and "+10" rises when the product is caught
      '<div class="rn-dring"></div><div class="rn-dplus num">+10</div>' +
      '<div class="rn-swipe"></div></div>' +
      // left and right arrows round the caption, as in the step 1 instruction (Yael, 2026-12-10)
      '<p class="rn-cap rn-cap2">' + arrow("M76 30 H6 M30 6 L6 30 L30 54") + "<span>" + esc(st.hint) + "</span>" + arrow("M4 30 H74 M50 6 L74 30 L50 54") + "</p></div>";
  };
  function arrow(d) {
    return '<svg class="ct-ar" viewBox="0 0 80 60" aria-hidden="true"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  };

  window.ZO_GAMES.protect = function (ctx) {
    var area = ctx.area, products = ctx.step.products || [], dur = ctx.duration;
    // v2.74 (Yael 2026-12-13): every shade of a product counts as its own packshot, and packshots come from a shuffled bag
    // (no repeat until the bag is empty), so the Mineral Sunshade shades actually show up (3 of 9 packshots)
    var pool = [], bag = [];
    // v2.98 (client comment 2026-12-14, Yael: "each product once"): the bag holds each product once (7), and a product
    // with shades shows one of them at random, so no product comes twice before all the others have come
    products.forEach(function (pr) { pool.push(pr); });
    function nextProd() {
      if (!bag.length) { bag = pool.slice(); for (var i = bag.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = bag[i]; bag[i] = bag[j]; bag[j] = t; } }
      var pr = bag.pop(), srcs = [pr.img].concat(pr.shades || []);
      return { pr: pr, src: srcs[Math.floor(Math.random() * srcs.length)] };
    }
    var W = area.clientWidth, H = area.clientHeight;
    // The road runs in a field under the instruction line. Its horizon is above the field, so every object enters from
    // the top edge, cut off at first, instead of popping up small in the middle of the road (Yael, 2026-11-29).
    var FT = 310, field = mk("rn-field"); field.style.top = FT + "px"; area.appendChild(field);
    var FH = H - FT, HOR = -260, AV_Y = FH - 330, LANE_W = Math.round(W * 0.31), CX = W / 2;
    var lane = 1, score = 0, rings = 3, bonus = 0, alive = true, items = [], spawnAcc = 400, lastLane = -1, lastKind = "";

    // road: 3 lanes converging to the horizon, with dashes that run towards the player
    var road = mk("rn-roadwrap");
    var PERS = 0.45; // road width at the horizon vs. at the avatar: flatter perspective (was 0.22, Yael 2026-11-29)
    var bl = CX - 1.5 * LANE_W, br = CX + 1.5 * LANE_W, tl = CX - 1.5 * LANE_W * PERS, tr = CX + 1.5 * LANE_W * PERS;
    var m1b = CX - 0.5 * LANE_W, m2b = CX + 0.5 * LANE_W, m1t = CX - 0.5 * LANE_W * PERS, m2t = CX + 0.5 * LANE_W * PERS;
    // Road v2 (Yael, 2026-12-09): a tinted surface that gets stronger towards the player, ZO Blue edges with a glow
    road.innerHTML = '<svg width="' + W + '" height="' + FH + '" viewBox="0 0 ' + W + " " + FH + '">' +
      '<defs><linearGradient id="rnRoadG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D6D6D6" stop-opacity="0"/><stop offset=".55" stop-color="#D6D6D6" stop-opacity=".35"/><stop offset="1" stop-color="#D6D6D6" stop-opacity=".7"/></linearGradient>' +
      '<linearGradient id="rnRoadB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A66CF" stop-opacity="0"/><stop offset=".55" stop-color="#4A66CF" stop-opacity=".35"/><stop offset="1" stop-color="#002C8E" stop-opacity=".55"/></linearGradient></defs>' +
      '<path class="f" d="M' + tl + " " + HOR + " L" + tr + " " + HOR + " L" + br + " " + FH + " L" + bl + " " + FH + 'Z"/>' +
      '<path class="fb" d="M' + tl + " " + HOR + " L" + tr + " " + HOR + " L" + br + " " + FH + " L" + bl + " " + FH + 'Z"/>' + // blue glow on a catch (Yael, 2026-12-10)
      '<path class="g" d="M' + tl + " " + HOR + " L" + bl + " " + FH + " M" + tr + " " + HOR + " L" + br + " " + FH + '"/>' +
      '<path class="e" d="M' + tl + " " + HOR + " L" + bl + " " + FH + " M" + tr + " " + HOR + " L" + br + " " + FH + '"/>' +
      '<path class="d" d="M' + m1t + " " + HOR + " L" + m1b + " " + FH + " M" + m2t + " " + HOR + " L" + m2b + " " + FH + '"/></svg>';
    field.appendChild(road);

    var av = mk("rn-av", avatarHtml());
    field.appendChild(av);

    function laneX(l, z) { return CX + (l - 1) * LANE_W * (PERS + (1 - PERS) * z); }
    function placeAv() { av.style.transform = "translate(" + (laneX(lane, 1) - 170) + "px," + (AV_Y - 170) + "px)"; }
    placeAv();
    function showRings() { av.setAttribute("data-g", rings); } // glow size 0 to 3
    showRings();
    function pop(cls) { av.classList.remove("hit", "glow", "block"); void av.offsetWidth; av.classList.add(cls); }

    // Only ever to the next lane (Yael 2026-12-13): a swipe or a tap on the far lane moves one lane towards it, never 2 at once
    function hop(to) {
      to = Math.max(0, Math.min(2, lane + Math.sign(to - lane)));
      if (to === lane) return;
      lane = to; av.classList.remove("hop"); void av.offsetWidth; av.classList.add("hop"); placeAv();
    }
    // swipe left/right = one lane; a tap = one lane towards the tapped lane
    var sx = null, sy = 0;
    area.addEventListener("pointerdown", function (e) { if (!alive || ctx.isPaused()) return; var p = ctx.toLocal(e); sx = p.x; sy = p.y; });
    area.addEventListener("pointerup", function (e) {
      if (sx == null || !alive || ctx.isPaused()) { sx = null; return; }
      var p = ctx.toLocal(e), dx = p.x - sx; sx = null;
      if (Math.abs(dx) > 60) hop(lane + (dx > 0 ? 1 : -1));
      else hop(p.x < CX - LANE_W / 2 ? 0 : p.x > CX + LANE_W / 2 ? 2 : 1);
    });

    var lastThreat = "", laneAt = [0, 0, 0], now = 0, lastFill = 0, busyPl = -1, prodShown = 0, PROD_EVERY = 2300;
    function prodDue(elapsed) { return Math.min(products.length, 1 + Math.floor(elapsed / PROD_EVERY)); }
    // v2.71 (Yael 2026-12-13): no lane may stay empty for long, so the player always has to move: the player's own lane
    // gets something at least every 1.5 s, and any lane left empty for 2.2 s gets the next object
    function pickLane() {
      if (now - laneAt[lane] > 1500) return lane;
      var stale = [0, 1, 2].filter(function (k) { return now - laneAt[k] > 2200; });
      if (stale.length) return stale[Math.floor(Math.random() * stale.length)];
      var l; do { l = Math.floor(Math.random() * 3); } while (l === lastLane && Math.random() < 0.7); return l;
    }
    // v2.118 (Yael 2026-12-14: "4 catches in the same lane in a row is boring"): a product never comes down the player's
    // own lane nor the lane of the previous product, so every product means a move; threats go to the lane that was fed
    // least recently, so they spread over the 3 lanes; and no lane stays empty (see fillLanes in tick).
    var lastProdLane = -1;
    // When a product falls due, a lane is reserved for it (not the player's lane, not the previous product's lane): no new
    // threat goes into that lane, and the product comes down once the lane has been clear for 1 s, so it never
    // overlaps a threat just ahead of it. Returns -1 while the product has to wait.
    var resLane = -1, prodAt = [-9e9, -9e9, -9e9], thAt = [-9e9, -9e9, -9e9]; // thAt: when each lane last got a threat // prodAt: when each lane last got a product
    function prodLane() {
      if (resLane < 0 || resLane === lane) {
        var ok = [0, 1, 2].filter(function (k) { return k !== lane && k !== lastProdLane; });
        if (!ok.length) ok = [0, 1, 2].filter(function (k) { return k !== lane; });
        ok.sort(function (a, b) { return laneAt[a] - laneAt[b] || Math.random() - 0.5; }); resLane = ok[0];
      }
      return now - laneAt[resLane] > 1000 ? resLane : -1;
    }
    function threatLane() {
      var c = [0, 1, 2].filter(function (k) { return k !== lastLane && k !== resLane && now - prodAt[k] > 1000; }).sort(function (a, b) { return laneAt[a] - laneAt[b] || Math.random() - 0.5; });
      return c[0];
    }
    function spawn(elapsed, extraLane, forceProd) {
      var l, wantProd = !!forceProd || (extraLane == null && products.length && prodShown < prodDue(elapsed));
      if (wantProd && extraLane == null && !forceProd && (l = prodLane()) < 0) wantProd = false; // no clear lane yet: a threat now, the product next
      if (extraLane != null) l = extraLane;
      else { l = wantProd ? (l != null && l >= 0 ? l : prodLane()) : threatLane(); if (l == null) return; lastLane = l; }
      if (!wantProd && !forceProd && now - prodAt[l] < 1000) return; // never a threat right behind a product in its lane
      if (!wantProd && !forceProd && now - laneAt[l] < 500 && now > 0) return; // nor 2 threats on top of each other
      // v2.120 (Yael 2026-12-14: "3 in a row, impossible to skip"): never a wall. A threat is not sent when the 2 other lanes
      // both got a threat in the last 1.1 s, so at any moment at least one lane is free of threats.
      if (!wantProd && !forceProd && [0, 1, 2].filter(function (k) { return k !== l && now - thAt[k] < 1100; }).length >= 2) return;
      laneAt[l] = now;
      // mostly threats (about 8 in 10, more since Yael 2026-11-29); never 2 products in a row, never more than 4 threats in a row
      var threat = forceProd ? false : extraLane != null || products.length === 0 || lastKind.charAt(0) === "p" || (lastKind !== "tttt" && Math.random() < 0.8);
      // v2.113 (client comment 2026-12-14: "7 products but only 6 showed"): products follow a schedule, not chance. One is
      // due every PROD_EVERY ms from the start, so all 7 come (each once) and the last one, due at 13.8 s, still reaches
      // the player well before the end. A due product comes next; no product comes early or after all 7 have come.
      if (!forceProd && extraLane == null && products.length) threat = !wantProd;
      if (threat) thAt[l] = now;
      if (!threat) { prodShown++; lastProdLane = l; resLane = -1; prodAt[l] = now; }
      if (extraLane == null) lastKind = ((threat ? "t" : "p") + lastKind).slice(0, 4);
      var node;
      if (threat) {
        var tn; do { tn = THREATS[Math.floor(Math.random() * THREATS.length)]; } while (tn === lastThreat); lastThreat = tn; // never the same threat twice in a row
        node = mk("rn-threat", threatHtml(tn));
      }
      else { var nb = nextProd(), pr = nb.pr, src = nb.src; node = mk("rn-prod", '<img src="' + src + '" alt="">' + rnName(pr.name)); node._nm = pr.name; } // halo removed, name always shown (Yael, 2026-11-29)
      field.appendChild(node);
      var speed = 1 / (3000 - 600 * Math.min(1, elapsed / dur)); // z per ms: about 3 s to arrive, 2.4 s at the end (slowed down again, Yael 2026-11-29)
      var it = { el: node, lane: l, z: 0.08, v: speed, threat: threat, done: false };
      place(it); items.push(it); // placed above the field straight away, so it never flashes in the corner
    }

    function place(it) {
      var z = Math.min(1.15, it.z), k = PERS + (1 - PERS) * z, y = HOR + (AV_Y - HOR) * Math.pow(z, 1.35);
      it.el.style.transform = "translate(" + (laneX(it.lane, z) - 150) + "px," + (y - 150) + "px) scale(" + k + ")";
      it.el.style.zIndex = 2 + Math.round(z * 10);
    }

    var got = {};
    function meet(it) {
      it.done = true;
      var x = laneX(lane, 1);
      if (!it.threat) {
        got[it.el._nm] = 1; road.classList.remove("flash"); void road.offsetWidth; road.classList.add("flash"); score += POINTS.hit; if (rings < 3) { rings += 1; showRings(); } pop("glow"); ctx.float(x, FT + AV_Y - 300, "+" + POINTS.hit);
        it.el.classList.add("in");
      } else if (rings > 0) {
        rings -= 1; showRings(); pop("block"); // shake only, no "Blocked!" text (Yael 2026-12-10)
        it.el.classList.add("bounce");
      } else {
        score += POINTS.miss; pop("hit"); /* can go below 0 (Yael, 2026-12-15, option B); the total never does */ ctx.float(x, FT + AV_Y - 300, "−" + Math.abs(POINTS.miss), true);
        it.el.classList.add("bounce");
      }
      ctx.later(function () { it.el.remove(); }, 400);
    }

    // No empty start (Yael 2026-12-10): 2 threats are already on the road when the game starts, in the side lanes
    // (the player starts in the middle), one about halfway down and one just past the horizon.
    [[0.42, 0], [0.18, 2]].forEach(function (s, n) {
      var ln = Math.random() < 0.5 ? s[1] : 2 - s[1]; if (n === 1) ln = 2 - lastLane;
      spawn(0, ln); lastLane = ln; var it = items[items.length - 1]; it.z = s[0]; place(it);
    });

    function tick(dt, elapsed) {
      if (!alive) return;
      now = elapsed;
      spawnAcc += dt;
      // more and faster objects (Yael, 2026-11-29): one every 1.1 s at the start, every 0.75 s at the end, and after the
      // first quarter sometimes a second threat in another lane at the same moment (one lane always stays free)
      var every = 1600 - 300 * Math.min(1, elapsed / dur); // v2.120 (Yael: "way too many threats"): 1.6 s, then 1.3 s (was 1.25 s, then 0.95 s)
      if (spawnAcc >= every && elapsed < dur - 1800) {
        spawnAcc = 0;
        // harder (Yael 2026-12-10): from 2 s on, about 1 spawn in 3 fills all 3 lanes at once: 2 threats and 1 product,
        // so the player has to move into the product lane (there is always one good lane); otherwise as before, with a
        // second threat in another lane more often (40%, was 30%) after the first quarter
        if (elapsed > 2000 && products.length && prodShown < prodDue(elapsed) && Math.random() < 0.35 && (busyPl = prodLane()) >= 0) { // v2.113: only when a product is due; v2.118: and a lane is clear for it
          var ls = [0, 1, 2].sort(function () { return Math.random() - 0.5; });
          // staggered at random (Yael 2026-12-10: never 3 in a perfect line): the 3 objects enter in a random order,
          // each 0.2 to 0.6 s after the previous one, so every lane is busy but they arrive at different moments
          var pl = busyPl;
          var kinds = ls.map(function (ln) { return ln === pl; }), wait = 0; // v2.118: the product's lane follows the product rule
          ls.forEach(function (ln, k) {
            var go = function () { if (alive) spawn(elapsed, ln, kinds[k]); };
            if (k === 0) go(); else { wait += 200 + Math.random() * 400; ctx.later(go, wait); }
          });
          lastLane = ls[2]; lastKind = ("p" + lastKind).slice(0, 4);
          spawnAcc = -500; // more room after a busy row
        } else {
          spawn(elapsed);
          if (elapsed > dur / 4 && Math.random() < 0.2) { var o = [0, 1, 2].filter(function (k) { return k !== lastLane && k !== resLane && !(items.length && items[items.length - 1].lane === k && !items[items.length - 1].threat); }).sort(function (a, b) { return laneAt[a] - laneAt[b]; })[0]; if (o != null) spawn(elapsed, o); }
        }
      }
      // reserve the due product's lane at once, and send the product as soon as that lane has been clear for 1 s
      if (products.length && prodShown < prodDue(elapsed) && elapsed < dur - 1800 && prodLane() >= 0) spawn(elapsed);
      // v2.118: no empty lane. A lane that has had nothing new for 1.1 s gets a threat (one lane at a time, at least
      // 0.3 s apart), unless a product is due next, so all 3 lanes stay busy and the player keeps moving.
      if (elapsed < dur - 1800 && elapsed - lastFill > 600) { // v2.120: a lane empty for 2 s (was 1.1 s), fills 0.6 s apart (was 0.3 s)
        var empty = [0, 1, 2].filter(function (k) { return now - laneAt[k] > 2000 && k !== resLane; }).sort(function (a, b) { return laneAt[a] - laneAt[b]; });
        if (empty.length) { lastFill = elapsed; spawn(elapsed, empty[0]); }
      }
      for (var i = items.length - 1; i >= 0; i--) {
        var it = items[i];
        if (it.done) { items.splice(i, 1); continue; }
        it.z += it.v * dt;
        place(it);
        if (it.z >= 0.97 && it.z < 1.08 && it.lane === lane) meet(it);
        else if (it.z > 1.18) { it.el.remove(); items.splice(i, 1); }
      }
    }

    function end() {
      alive = false;
      bonus = 0; // v2.94 (client comment 2026-12-14): no glow bonus at the end any more (was +10 per glow size left)
    }
    return { tick: tick, end: end, score: function () { return score + bonus; }, got: function () { return Object.keys(got); }, stats: function () { return { bonus: bonus }; } }; // caught products, for the summary (Yael 2026-12-01)
  };
})();
