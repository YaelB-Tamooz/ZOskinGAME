/* Game 1 · GSR · Catch game (Specs section 5, game 1).
   The player drags the ZO pouch along the bottom. Only correct products fall (easier version, Yael 2026-12-09), smoothly,
   in phases that change with the clock: CLEANSE, then EXFOLIATE, then TONE (only that category falls).
   Catch +10, 3 in a row +5, a miss −5 (never below 0; Yael 2026-12-09). */
(function () {
  "use strict";
  window.ZO_GAMES = window.ZO_GAMES || {};
  window.ZO_HINTS = window.ZO_HINTS || {};

  var SHAPES = ["bottle", "jar", "tub"]; // one silhouette per category, until real packshots arrive
  var POINTS = { hit: 10, miss: -5, streak: 5, streakEvery: 3 };

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function mk(cls, html) { var d = document.createElement("div"); d.className = cls; if (html != null) d.innerHTML = html; return d; }

  // Instruction screen: the pouch slides left and right on a dashed track.
  window.ZO_HINTS.gsr = function (st) {
    var first = st.reveal[0].title.toUpperCase();
    // Yael's design (2026-11-29): the caption between two arrows, then a dashed lane with a grey floor where the pouch slides.
    // The floor is clipped by the outline's own shape, so its rounded corners follow the dashes (2026-12-09).
    var arrow = function (d) { return '<svg class="ct-ar" viewBox="0 0 80 60" aria-hidden="true"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>'; };
    // caption under the animation, as in the other games (Yael, 2026-12-09)
    return '<div class="ct-hint2">' +
      '<div class="ct-lane"><svg class="ct-dash" viewBox="0 0 1600 330" aria-hidden="true"><defs><clipPath id="ct-lane-clip"><path d="M2.5 2.5 V180 A150 150 0 0 0 152.5 327.5 H1447.5 A150 150 0 0 0 1597.5 180 V2.5 Z"/></clipPath></defs><rect class="ct-floorfill" x="0" y="292" width="1600" height="38" clip-path="url(#ct-lane-clip)"/><path d="M2.5 2.5 V180 A150 150 0 0 0 152.5 327.5 H1447.5 A150 150 0 0 0 1597.5 180 V2.5 Z"/></svg><div class="ct-slide"><div class="ct-pouch"><div class="ct-bag"><span class="ct-label">' + esc(first) + "</span></div></div></div></div>" +
      '<p class="ct-cap2">' + arrow("M76 30 H6 M30 6 L6 30 L30 54") + '<span>' + esc(st.hint) + "</span>" + arrow("M4 30 H74 M50 6 L74 30 L50 54") + "</p></div>";
  };

  window.ZO_GAMES.gsr = function (ctx) {
    // Easier version (Yael, 2026-12-09): only correct products fall, in phases set in content.js (CLEANSE, then
    // EXFOLIATE, then TONE, one category at a time); every catch scores. Products fall smoothly at a
    // constant speed again (the Tetris steps of 2026-11-26 are gone).
    var area = ctx.area, cats = ctx.step.reveal, dur = ctx.duration, prodsBy = ctx.step.products || [];
    var phases = ctx.step.phases || cats.map(function (c, k) { return { label: c.title, cats: [k] }; });
    var W = area.clientWidth, H = area.clientHeight;
    var PW = 600, PH = 320, PY = H - PH - 90, IW = 600, IH = 540, TOP = 300, PS = 0.9; // PS: falling products 10% smaller (Yael, 2026-12-10), scaled from the bottom centre // packshot + name box (Yael's design, 2026-11-29)
    var SPEED = [0.85, 0.96, 1.05]; // Yael 2026-12-10: 5% faster again (was 0.81, 0.91, 1.00); before that faster, about 10% faster than 0.74, 0.83, 0.91 (v1.88 had slowed them to 0.66, 0.74, 0.81). stage px per ms, per phase, a little faster each phase (Yael 2026-12-09: 25% faster, then 20% more, then 15% more with the game at 15 s, then 20% more; was 0.62, 0.69, 0.76; was 0.36, 0.40, 0.44, then 0.45, 0.50, 0.55, then 0.54, 0.60, 0.66)
    var px = W / 2, target = W / 2, score = 0, streak = 0, ph = 0, counts = phases.map(function () { return 0; });
    var items = [], lastLane = -1, alive = true, now = 0, sinceSpawn = 1e9, MAX_FALLING = 3, GAP = [0.4, 0.4], gapK = 0.4; // two and a half on screen on average (Yael, 2026-12-10): a new product every 0.4 of a fall, so 2 and 3 alternate (was half a fall, 2 at most)
    // Products enter from the instruction line at the top of the box, cut off at first, then fully (Yael, 2026-11-29)
    var hd = area.parentNode && area.parentNode.querySelector(".boxhead"), LINE = TOP;
    if (hd) { var ar = area.getBoundingClientRect(), hr = hd.getBoundingClientRect(), sc = ar.height / H || 1; LINE = Math.round((hr.bottom - ar.top) / sc); }
    var field = mk("ct-field"); field.style.top = LINE + "px"; area.appendChild(field);
    var Y0 = LINE - IH; // starts just above the line, hidden

    var pouch = mk("ct-pouch", '<div class="ct-bag"><span class="ct-label"></span><span class="ct-count"></span></div>');
    // grey floor under the bag, as on the instruction screen (Yael, 2026-12-09); the box's rounded corners clip it
    var floor = mk("ct-floor"); floor.style.height = (H - (PY + PH) + 50) + "px"; area.appendChild(floor);
    var cue = mk("ct-cue");
    area.appendChild(pouch); area.appendChild(cue);
    var label = pouch.querySelector(".ct-label"), counter = pouch.querySelector(".ct-count");
    function phaseLabel(k) { return String(phases[k].label).toUpperCase(); }
    function showCat() { var t = phaseLabel(ph); label.textContent = t; label.classList.toggle("long", t.length > 10); counter.textContent = "×" + counts[ph]; }
    showCat();
    function phaseAt(ms) { return Math.max(0, Math.min(phases.length - 1, Math.floor(ms / (dur / phases.length)) || 0)); }
    function speed(k) { return SPEED[Math.min(k, SPEED.length - 1)]; }
    function fallMs(k) { return (PY + 40 - (Y0 + IH)) / speed(k); }

    function setTarget(e) { if (!alive || ctx.isPaused()) return; target = ctx.toLocal(e).x; }
    area.addEventListener("pointerdown", setTarget);
    area.addEventListener("pointermove", function (e) { if (e.buttons || e.pointerType === "touch") setTarget(e); });

    var lastName = "", shown = {}, shownN = 0;
    function spawn() {
      var lanes = 3, lane;
      do { lane = Math.floor(Math.random() * lanes); } while (lane === lastLane);
      lastLane = lane;
      var aim = phaseAt(now + fallMs(ph)); // the phase it will meet when it lands
      var prods = [].concat.apply([], phases[aim].cats.map(function (c) { return (prodsBy[c] || []).map(function (q) { return { p: q, c: c }; }); }));
      if (!prods.length) return;
      // never the same product twice in a row, and the least recently shown products come first (Yael, 2026-11-29)
      var pool = prods.filter(function (q) { return q.p.name !== lastName; });
      pool.sort(function (a, b) { return (shown[a.p.name] || 0) - (shown[b.p.name] || 0) || Math.random() - 0.5; });
      if (!pool.length) pool = prods.slice();
      var pick = pool[0], pr = pick.p; lastName = pr.name; shown[pr.name] = ++shownN;
      // Yael's design (2026-11-29): a tall product has its name in a grey box on its right, a jar has it in a box below,
      // with the jar overlapping the top of the box. The category keyword (Cleanser, Scrub, Toner...) is in bold.
      var lab = esc(pr.label || pr.name).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>");
      var inner = '<img class="ct-img" src="' + esc(pr.img) + '" alt=""><div class="ct-name">' + lab + "</div>";
      // Yael's final design (2026-12-09): one image per product with the packshot and its name box, used as is
      if (pr.card) inner = '<img class="ct-card" src="' + esc(pr.card) + '" alt="">';
      var node = mk("ct-prod ct-real " + (pr.card ? "ct-cardp" : pr.shape === "wide" ? "wide" : "tall"), '<div class="ct-row">' + inner + "</div>");
      field.appendChild(node);
      var x = IW / 2 + 60 + lane * ((W - IW - 120) / (lanes - 1));
      var shot = node.querySelector(".ct-row .ct-img, .ct-row .ct-card");
      items.push({ nm: pr.name, el: node, shot: shot, hitf: pr.card ? (pr.hit != null ? pr.hit : 0.5) : null, lane: lane, x: x, y: Y0, vy: speed(ph), vx: 0, state: "fall", rot: 0 }); // falls at the current pace, so it lands exactly in the phase it belongs to
      place(items[items.length - 1]);
    }

    // centre of the packshot on screen (the name tag on its right does not count for catching)
    function shotX(it) {
      if (!it.shot) return it.x;
      if (it.sx == null && it.hitf != null && it.shot.offsetWidth) it.sx = (IW - it.shot.offsetWidth) / 2 + it.hitf * it.shot.offsetWidth;
      if (it.sx == null) it.sx = it.shot.offsetLeft + (it.shot.offsetParent && it.shot.offsetParent !== it.el ? it.shot.offsetParent.offsetLeft : 0) + it.shot.offsetWidth / 2;
      return it.x + (it.sx - IW / 2) * PS;
    }
    // A missed product (Yael, 2026-12-09): it no longer vanishes at the bag line. It keeps falling to the bottom of the
    // box, greyed and shaking, with "Missed −5 pt" shaking where it passed the bag; −5 points (never below 0), streak reset.
    function miss(it) {
      it.state = "missed"; it.el.classList.add("missed");
      streak = 0; score = Math.max(0, score + POINTS.miss);
      var m = mk("ct-missed", "Missed \u22125 pt"); m.style.left = Math.max(330, Math.min(W - 330, shotX(it))) + "px"; m.style.top = (PY - 40) + "px"; // kept inside the box
      area.appendChild(m); ctx.later(function () { m.remove(); }, 1100);
    }
    function pop(cls) { pouch.classList.remove("glow", "shake"); void pouch.offsetWidth; pouch.classList.add(cls); }

    var got = {}; // product names caught at least once
    // Catch celebration (Yael, 2026-12-09): the product keeps falling into the bag without a pause, the bag bounces,
    // a burst of confetti in ZO blues come out of its mouth; a bigger burst on every streak.
    var CONF = ["#002C8E", "#000B41", "#4A66CF", "#8FA3E8", "#2A4FC4"];
    function burst(x, y, n, big) {
      // no ring (removed by Yael, 2026-12-09): confetti and points only
      for (var k = 0; k < n; k++) {
        var a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.25, v = (big ? 700 : 520) + Math.random() * (big ? 600 : 420);
        var c = mk("ct-conf" + (Math.random() < 0.35 ? " dot" : ""));
        c.style.left = x + "px"; c.style.top = y + "px"; c.style.background = CONF[k % CONF.length];
        c.style.setProperty("--dx", Math.round(Math.cos(a) * v) + "px");
        c.style.setProperty("--dy", Math.round(Math.sin(a) * v) + "px");
        c.style.setProperty("--r", Math.round((Math.random() - 0.5) * 900) + "deg");
        c.style.animationDuration = (750 + Math.random() * 350) + "ms";
        area.appendChild(c);
        (function (c) { ctx.later(function () { c.remove(); }, 1200); })(c);
      }
    }

    var got = {}; // product names caught at least once
    function catchItem(it) {
      got[it.nm] = 1; streak += 1; counts[ph] += 1; score += POINTS.hit; showCat(); pop("glow");
      var big = streak % POINTS.streakEvery === 0;
      burst(px, PY + 40, big ? 54 : 36, big);
      ctx.float(px, PY - 60, "+" + POINTS.hit);
      if (big) { score += POINTS.streak; ctx.float(px, PY - 220, "Streak +" + POINTS.streak); }
      it.state = "in"; it.t = 0; it.el.classList.add("in");
    }

    function tick(dt, elapsed) {
      if (!alive) return;
      now = elapsed;
      var c = phaseAt(elapsed);
      if (c !== ph) { ph = c; showCat(); pop("glow"); label.classList.remove("swap"); void label.offsetWidth; label.classList.add("swap"); } // new category slides in on the bag; the bag no longer flips (Yael, 2026-12-09)
      var toNext = (ph + 1) * dur / phases.length - elapsed;
      if (ph < phases.length - 1 && toNext <= 3000) { cue.textContent = phaseLabel(ph + 1) + " in " + Math.ceil(toNext / 1000); cue.classList.add("on"); }
      else cue.classList.remove("on");

      // pouch follows the finger with light smoothing
      target = Math.max(PW / 2 + 30, Math.min(W - PW / 2 - 30, target));
      px += (target - px) * Math.min(1, dt / 70);
      pouch.style.transform = "translate(" + (px - PW / 2) + "px," + PY + "px)";

      var falling = 0;
      for (var i = items.length - 1; i >= 0; i--) {
        var it = items[i];
        if (it.state === "fall") {
          var before = it.y + IH; it.y += it.vy * dt; var after = it.y + IH;
          if (before < PY + 40 && after >= PY + 40) {
            var half = (it.shot ? it.shot.offsetWidth : 200) / 2;
            if (it.hitf != null) half = it.hitf < 0.4 ? 90 : half; // a card: only the packshot catches, not the name box
            if (Math.abs(shotX(it) - px) < PW / 2 - 20 + half) catchItem(it); else miss(it);
            if (it.state === "in" || it.state === "missed") { place(it); continue; }
          }
          falling++;
        } else if (it.state === "missed") {
          it.y += it.vy * dt; // on down to the end of the way, then gone
          if (it.y - LINE > H - LINE + 40) { it.el.remove(); items.splice(i, 1); continue; }
        } else if (it.state === "in") {
          // drops on into the bag at its own speed, drawn to the bag's centre, shrinking and fading in 0.22 s
          it.t += dt; var k2 = Math.min(1, it.t / 220);
          it.y += it.vy * dt; it.x += (px - shotX(it)) * Math.min(1, dt / 60);
          it.sc = 1 - 0.65 * k2; it.el.style.opacity = String(1 - k2);
          if (k2 >= 1) { it.el.remove(); items.splice(i, 1); continue; }
        } else if (it.state === "gone") { items.splice(i, 1); continue; }
        place(it);
      }
      // the same time gap between products: half the fall time, so 2 at most on screen (Yael, 2026-11-29)
      sinceSpawn += dt;
      // two and a half at once (Yael, 2026-12-10): a new product every 0.4 of the fall time (GAP), so the screen
      // alternates between 2 and 3 products, 2.5 on average
      if (sinceSpawn >= fallMs(ph) * gapK && falling < MAX_FALLING) { sinceSpawn = 0; gapK = GAP[0] + Math.random() * (GAP[1] - GAP[0]); spawn(); }
    }

    function place(it) { it.el.style.transform = "translate(" + (it.x - IW / 2) + "px," + (it.y - LINE) + "px) rotate(" + it.rot + "deg) scale(" + (it.sc || 1) * PS + ")"; }

    function end() { alive = false; cue.classList.remove("on"); }

    return { tick: tick, end: end, score: function () { return score; }, got: function () { return Object.keys(got); } }; // caught names, for the summary (Yael 2026-12-01)
  };
})();
