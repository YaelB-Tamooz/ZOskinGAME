/* Game 1 · GSR · Catch game (Specs section 5, game 1).
   The player drags the ZO pouch along the bottom. Products fall; the pouch asks for one category,
   which changes with the clock: CLEANSE, then EXFOLIATE, then TONE (the game time split in 3).
   Correct catch +10, wrong catch −5 (step score never below 0), 3 correct in a row +5, misses cost nothing. */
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
    return '<div class="ct-hint2"><p class="ct-cap2">' + arrow("M76 30 H6 M30 6 L6 30 L30 54") + '<span>' + esc(st.hint) + "</span>" + arrow("M4 30 H74 M50 6 L74 30 L50 54") + "</p>" +
      '<div class="ct-lane"><svg class="ct-dash" viewBox="0 0 1600 330" aria-hidden="true"><defs><clipPath id="ct-lane-clip"><path d="M2.5 2.5 V180 A150 150 0 0 0 152.5 327.5 H1447.5 A150 150 0 0 0 1597.5 180 V2.5 Z"/></clipPath></defs><rect class="ct-floorfill" x="0" y="292" width="1600" height="38" clip-path="url(#ct-lane-clip)"/><path d="M2.5 2.5 V180 A150 150 0 0 0 152.5 327.5 H1447.5 A150 150 0 0 0 1597.5 180 V2.5 Z"/></svg><div class="ct-slide"><div class="ct-pouch"><div class="ct-bag"><span class="ct-label">' + esc(first) + "</span></div></div></div></div></div>";
  };

  window.ZO_GAMES.gsr = function (ctx) {
    var area = ctx.area, cats = ctx.step.reveal, dur = ctx.duration;
    var W = area.clientWidth, H = area.clientHeight;
    var PW = 600, PH = 320, PY = H - PH - 90, IW = 600, IH = 540, TOP = 300; // packshot + name box (Yael's design, 2026-11-29)
    var px = W / 2, target = W / 2, score = 0, streak = 0, cat = 0, counts = [0, 0, 0];
    var items = [], lastLane = -1, alive = true, now = 0, clock = 0, sinceSpawn = 2, MAX_FALLING = 2, EVERY = 0;
    var STEP = 200, STEP_MS = [560, 500, 450];
    // Products enter from the instruction line at the top of the box, cut off at first, then fully (Yael, 2026-11-29,
    // as in game 4): they fall inside a field that starts at that line and hides whatever is above it.
    var hd = area.parentNode && area.parentNode.querySelector(".boxhead"), LINE = TOP;
    if (hd) { var ar = area.getBoundingClientRect(), hr = hd.getBoundingClientRect(), sc = ar.height / H || 1; LINE = Math.round((hr.bottom - ar.top) / sc); }
    var field = mk("ct-field"); field.style.top = LINE + "px"; area.appendChild(field);
    var Y0 = LINE - IH + STEP; // the first step already shows the bottom 200 px of the product // 200 px per beat: about 0.36 to 0.44 px per ms, slower than before

    var pouch = mk("ct-pouch", '<div class="ct-bag"><span class="ct-label"></span><span class="ct-count"></span></div>');
    var cue = mk("ct-cue");
    area.appendChild(pouch); area.appendChild(cue);
    var label = pouch.querySelector(".ct-label"), counter = pouch.querySelector(".ct-count");
    function showCat() { label.textContent = cats[cat].title.toUpperCase(); counter.textContent = "×" + counts[cat]; }
    showCat();

    function setTarget(e) { if (!alive || ctx.isPaused()) return; target = ctx.toLocal(e).x; }
    area.addEventListener("pointerdown", setTarget);
    area.addEventListener("pointermove", function (e) { if (e.buttons || e.pointerType === "touch") setTarget(e); });

    var lastName = "", shown = {}, shownN = 0;
    function spawn() {
      var lanes = 3, lane;
      do { lane = Math.floor(Math.random() * lanes); } while (lane === lastLane);
      for (var q = 0; q < items.length; q++) if (items[q].state === "fall" && items[q].lane === lane && items[q].y < Y0 + IH) lane = (lane + 1) % lanes;
      lastLane = lane;
      var travel = Math.ceil((PY + 40 - (Y0 + IH)) / STEP) * STEP_MS[cat];
      var aim = (cat < 2 && (cat + 1) * dur / 3 - now < travel) ? cat + 1 : cat; // the category it will meet when it lands
      var c = Math.random() < 0.65 ? aim : [0, 1, 2].filter(function (k) { return k !== aim; })[Math.floor(Math.random() * 2)];
      var prods = ctx.step.products && ctx.step.products[c], node;
      if (prods && prods.length) { // real packshots (Yael's Figma, 2026-11-26)
        // never the same product twice in a row, and the least recently shown products come first (Yael, 2026-11-29)
        var pool = prods.filter(function (q) { return q.name !== lastName; });
        pool.sort(function (a, b) { return (shown[a.name] || 0) - (shown[b.name] || 0) || Math.random() - 0.5; });
        if (!pool.length) pool = prods.slice();
        var pr = pool[0]; lastName = pr.name; shown[pr.name] = ++shownN;
        // Yael's design (2026-11-29): a tall product has its name in a grey box on its right, a jar has it in a box below,
        // with the jar overlapping the top of the box. The category keyword (Cleanser, Scrub, Toner...) is in bold.
        var lab = esc(pr.label || pr.name).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>");
        var inner = '<img class="ct-img" src="' + esc(pr.img) + '" alt=""><div class="ct-name">' + lab + "</div>";
        node = mk("ct-prod ct-real " + (pr.shape === "wide" ? "wide" : "tall"), '<div class="ct-row">' + inner + "</div>");
      } else {
        var list = cats[c].items, name = list[Math.floor(Math.random() * list.length)];
        node = mk("ct-prod", '<div class="ct-shape ' + SHAPES[c] + '"></div><div class="ct-name">' + esc(name) + "</div>");
      }
      field.appendChild(node);
      var x = IW / 2 + 60 + lane * ((W - IW - 120) / (lanes - 1));
      var speed = [0.5, 0.58, 0.66][cat]; // stage px per ms, a little faster each category (slowed down, Yael 2026-11-26)
      var shot = node.querySelector(".ct-row .ct-img") || node.querySelector(".ct-shape");
      items.push({ nm: node.classList.contains("ct-real") ? pr.name : name, el: node, shot: shot, born: aim, lane: lane, x: x, y: Y0, vy: speed * (0.9 + Math.random() * 0.2), vx: 0, cat: c, state: "fall", rot: 0 });
      place(items[items.length - 1]);
    }

    // centre of the packshot on screen (the name tag on its right does not count for catching)
    function shotX(it) {
      if (!it.shot) return it.x;
      if (it.sx == null) it.sx = it.shot.offsetLeft + (it.shot.offsetParent && it.shot.offsetParent !== it.el ? it.shot.offsetParent.offsetLeft : 0) + it.shot.offsetWidth / 2;
      return it.x - IW / 2 + it.sx;
    }

    // a product that reaches the basket line without landing in the basket fades and drops a little, no points
    function miss(it) {
      it.state = "gone"; it.el.classList.add("miss");
      ctx.later(function () { it.el.remove(); }, 350);
    }

    function pop(cls) { pouch.classList.remove("glow", "shake"); void pouch.offsetWidth; pouch.classList.add(cls); }

    var got = {}; // product names caught at least once
    function catchItem(it) {
      if (it.cat === cat) {
        got[it.nm] = 1; streak += 1; counts[cat] += 1; score += POINTS.hit; showCat(); pop("glow");
        ctx.float(px, PY - 60, "+" + POINTS.hit);
        if (streak % POINTS.streakEvery === 0) { score += POINTS.streak; ctx.float(px, PY - 220, "Streak +" + POINTS.streak); }
        it.state = "in"; it.el.classList.add("in");
        ctx.later(function () { it.el.remove(); }, 300);
      } else if (it.born !== cat) {
        // it was already falling when the basket changed category: no penalty, it just bounces off (Yael, 2026-11-26)
        pop("shake"); ctx.float(px, PY - 60, "Now " + cats[cat].title.toLowerCase());
        it.state = "bounce"; it.vy = -1.4; it.vx = (it.x < px ? -1 : 1) * 0.7; it.el.classList.add("out");
      } else {
        streak = 0; score = Math.max(0, score + POINTS.miss); pop("shake");
        ctx.float(px, PY - 60, "−" + Math.abs(POINTS.miss) + " Not " + cats[cat].title.toLowerCase(), true);
        it.state = "bounce"; it.vy = -1.4; it.vx = (it.x < px ? -1 : 1) * 0.7; it.el.classList.add("out");
      }
    }

    function tick(dt, elapsed) {
      if (!alive) return;
      now = elapsed;
      // category by time
      var win = dur / 3, c = Math.max(0, Math.min(2, Math.floor(elapsed / win) || 0));
      if (c !== cat) { cat = c; streak = 0; showCat(); pop("glow"); pouch.classList.add("flip"); ctx.later(function () { pouch.classList.remove("flip"); }, 500); }
      var toNext = (cat + 1) * win - elapsed;
      if (cat < 2 && cats[cat + 1] && toNext <= 3000) { cue.textContent = cats[cat + 1].title.toUpperCase() + " in " + Math.ceil(toNext / 1000); cue.classList.add("on"); }
      else cue.classList.remove("on");

      if (!EVERY) { EVERY = Math.max(3, Math.ceil((Math.ceil((PY + 40 - (Y0 + IH)) / STEP) + 1) / 2)); sinceSpawn = EVERY - 1; } // the first product enters on the first beat
      // One shared beat, like Tetris (Yael, 2026-11-29): every falling product steps down at the same moment,
      // and there are never more than 3 products falling at once. A new one can appear on a beat, every 3 beats at most.
      clock += dt;
      var beat = STEP_MS[cat], beats = 0;
      while (clock >= beat) { clock -= beat; beats++; }
      var falling = 0;
      // about 2 and a half on screen (Yael, 2026-11-29): a product about to reach the basket (last 2 steps) counts as half,
      // so a third one only appears while another is just landing
      for (var f = 0; f < items.length; f++) if (items[f].state === "fall") falling++; // strict: 2 at most on screen (Yael, 2026-11-29)

      // pouch follows the finger with light smoothing
      target = Math.max(PW / 2 + 30, Math.min(W - PW / 2 - 30, target));
      px += (target - px) * Math.min(1, dt / 70);
      pouch.style.transform = "translate(" + (px - PW / 2) + "px," + PY + "px)";

      for (var i = items.length - 1; i >= 0; i--) {
        var it = items[i];
        if (it.state === "fall") {
          var caught = false;
          for (var k = 0; k < beats && !caught; k++) {
            var before = it.y + IH; it.y += STEP; var after = it.y + IH;
            if (before < PY + 40 && after >= PY + 40) {
              var half = (it.shot ? it.shot.offsetWidth : 200) / 2;
              if (Math.abs(shotX(it) - px) < PW / 2 - 20 + half) { catchItem(it); caught = true; }
              else { miss(it); caught = true; } // it reached the basket line beside the basket: it fades away there
            }
          }
          if (caught) { if (it.state === "gone") { items.splice(i, 1); continue; } }
          else if (it.y + IH > H - 10) { // a missed product leaves before it crosses the box border
            it.el.remove(); items.splice(i, 1); continue; }
        } else if (it.state === "bounce") {
          it.vy += 0.004 * dt; it.y += it.vy * dt; it.x += it.vx * dt; it.rot += it.vx * dt * 0.3;
          if (it.y > H + 200) { it.el.remove(); items.splice(i, 1); continue; }
        } else if (it.state === "in") { items.splice(i, 1); continue; }
        place(it);
      }
      // spawn after the step, so the new product starts on the same beat as the others
      // Same time gap between every product (Yael, 2026-11-29): one new product every EVERY beats, like a metronome.
      // EVERY is half the fall time, so there are 2 products on screen at most.
      if (beats) { sinceSpawn += beats; if (sinceSpawn >= EVERY) { sinceSpawn = 0; if (falling < MAX_FALLING) spawn(); } }
    }

    function place(it) { it.el.style.transform = "translate(" + (it.x - IW / 2) + "px," + (it.y - LINE) + "px) rotate(" + it.rot + "deg)"; }

    function end() { alive = false; cue.classList.remove("on"); }

    return { tick: tick, end: end, score: function () { return score; }, got: function () { return Object.keys(got); } }; // caught names, for the summary (Yael 2026-12-01)
  };
})();
