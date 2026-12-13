/* Game 3 · Correct · Find the match (Specs section 5, game 3; Yael 2026-11-26, easier board 2026-12-09).
   4 concern cards in one row on top and 4 product cards in one row below (products shuffled). Each concern and
   its product share a card colour (lavender, ZO Blue, silver, navy). A matched pair's places get the next pair.
   The player taps a concern and the product that treats it (either order). Each tapped card flies into the
   match bar (2 slots). After the first tap, all cards of the same kind turn inactive (dimmed).
   Correct pair: the two cards merge, glow and fly to the pairs counter; the next pair is dealt in their places.
   Wrong pair: both cards shake and fly back. 25 s (gameSecondsById.correct).
   Scoring: correct +10, wrong −5 (never below 0); all matched ends the game early with +3 per second left.
   Since 2026-12-13 (client): 4 concerns, all on the board at once, in a fixed order (Anti-Aging, Brightening, Acne, Redness). */
(function () {
  "use strict";
  window.ZO_GAMES = window.ZO_GAMES || {};
  window.ZO_HINTS = window.ZO_HINTS || {};

  var POINTS = { hit: 10, miss: -5, bonusPerSec: 3 };
  // Placeholder packshot (a plain tube silhouette) until the real image arrives.
  var PH = '<svg viewBox="0 0 120 300" xmlns="http://www.w3.org/2000/svg"><rect x="34" y="6" width="52" height="40" rx="6" fill="#B9BCCB"/>' +
    '<path d="M22 46h76l-6 240a10 10 0 0 1-10 9H38a10 10 0 0 1-10-9z" fill="#D4D7E3"/><rect x="40" y="120" width="40" height="80" rx="4" fill="#fff" opacity=".7"/></svg>';

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function mk(cls, html) { var d = document.createElement("div"); d.className = cls; if (html != null) d.innerHTML = html; return d; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function cardHtml(kind, p) {
    if (kind === "c") return '<div class="mt-z"></div><span class="mt-cn">' + esc(p.concern.toUpperCase()) + "</span>";
    return '<div class="mt-pk">' + (p.img ? '<img src="' + p.img + '" alt="">' : PH) + '</div><span class="mt-pn">' + esc(p.product) + "</span>";
  }

  // Match celebration (Yael, 2026-12-10): about 30 small pieces in ZO colours burst from (cx, cy) in parent,
  // drift out, fall a little and fade in about 1.2 s; a few four-point sparkles twinkle around. Used by the game and its demo.
  var CONF = ["#002C8E", "#000B41", "#C3D5FF", "#E3E3E3", "#4A66CF"];
  function burstAt(parent, cx, cy, later) {
    var box = document.createElement("div"); box.className = "mt-burst"; box.style.left = cx + "px"; box.style.top = cy + "px";
    for (var i = 0; i < 30; i++) {
      var a = Math.random() * Math.PI * 2, d = 280 + Math.random() * 340, sp = i < 8;
      var el = document.createElement("i"); el.className = sp ? "sp" : "cf";
      el.style.cssText = "--dx:" + (Math.cos(a) * d).toFixed(0) + "px;--dy:" + (Math.sin(a) * d * 0.8 - 60).toFixed(0) + "px;--r:" +
        (Math.random() * 720 - 360).toFixed(0) + "deg;--d:" + (Math.random() * 0.12).toFixed(2) + "s;--s:" + (0.7 + Math.random() * 0.6).toFixed(2) +
        (sp ? "" : ";background:" + CONF[i % CONF.length]);
      box.appendChild(el);
    }
    parent.appendChild(box);
    (later || setTimeout)(function () { box.remove(); }, 1500);
  }

  // Instruction screen (Yael, 2026-12-10): a scaled copy of the real game board (match places, cross, Matches counter,
  // since v2.08 only 3 cards in one line: the concern and 2 products). A large finger taps a concern, it flies
  // into the first place, then taps its product, which flies into the second; they merge with the same confetti as
  // the game, the counter goes to 1/4, the pair flies to the counter, and the loop starts again.
  var D = { cw: 386, ch: 540, gap: 50, top: 605, rg: 60, sw: 292, sh: 426, s2: 398, k: 0.759 };
  window.ZO_HINTS.correct = function (st) {
    // 3 cards in one line (Yael, 2026-12-10): the concern, another product, then its own product
    var ps = st.pairs || [], cx = function (k) { return k * (D.cw + D.gap); };
    var cards = '<div class="mt-card c tone0" data-c="0" style="left:' + cx(0) + "px;top:" + D.top + 'px">' + cardHtml("c", ps[0]) + "</div>" +
      '<div class="mt-card p tone1" style="left:' + cx(1) + "px;top:" + D.top + 'px">' + cardHtml("p", ps[1]) + "</div>" +
      '<div class="mt-card p tone0" data-p="0" style="left:' + cx(2) + "px;top:" + D.top + 'px">' + cardHtml("p", ps[0]) + "</div>";
    setTimeout(startMtDemo, 0);
    return '<div class="mt-hint"><div class="mt-demo2" data-mtdemo><div class="mt-d2in">' +
      '<div class="mt-bar"><div class="mt-slot"></div><span class="mt-plus">+</span><div class="mt-slot"></div>' +
      '<div class="mt-count"><span class="k">Matches</span><b class="num"><i data-dm>0</i>/' + (st.pairs || []).length + "</b></div></div>" +
      cards + '<div class="mt-dfinger"></div></div></div>' +
      '<p class="mt-cap">' + esc(st.hint) + "</p></div>";
  };
  function startMtDemo() {
    var box = document.querySelector("[data-mtdemo]"); if (!box) return;
    var lay = box.firstChild, fin = lay.querySelector(".mt-dfinger"), cnt = lay.querySelector("[data-dm]"), cbox = lay.querySelector(".mt-count");
    var c = lay.querySelector('[data-c="0"]'), p = lay.querySelector('[data-p="0"]'), ghosts = [], timers = [];
    function at(ms, f) { timers.push(setTimeout(function () { if (box.isConnected) f(); }, ms)); }
    function centre(el) { return { x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight * 0.45 }; }
    function point(el, show) { var q = centre(el); fin.style.left = q.x + "px"; fin.style.top = q.y + "px"; if (show != null) fin.classList.toggle("on", show); }
    function tap() { fin.classList.remove("tap"); void fin.offsetWidth; fin.classList.add("tap"); }
    function fly(card, slotX) {
      var g = card.cloneNode(true); g.removeAttribute("data-c"); g.removeAttribute("data-p"); g.classList.add("ghost");
      lay.appendChild(g); void g.offsetWidth; card.classList.add("sel");
      var sc = Math.min(D.sw / D.cw, D.sh / D.ch);
      g.style.transform = "translate(" + (slotX + (D.sw - D.cw * sc) / 2 - card.offsetLeft) + "px," + ((D.sh - D.ch * sc) / 2 - card.offsetTop) + "px) scale(" + sc + ")";
      ghosts.push(g);
    }
    function run() {
      ghosts.forEach(function (g) { g.remove(); }); ghosts = []; c.classList.remove("sel"); p.classList.remove("sel"); cnt.textContent = "0";
      fin.style.transition = "none"; point(c, false); void fin.offsetWidth; fin.style.transition = "";
      at(300, function () { fin.classList.add("on"); });
      at(900, function () { tap(); fly(c, 0); });
      at(1500, function () { point(p); });
      at(2300, function () { tap(); fly(p, D.s2); });
      at(2750, function () {
        ghosts.forEach(function (g) { g.classList.add("merge"); });
        burstAt(lay, (D.s2 + D.sw) / 2, D.sh / 2);
        fin.classList.remove("on");
      });
      at(3350, function () {
        cnt.textContent = "1"; cbox.classList.remove("bump"); void cbox.offsetWidth; cbox.classList.add("bump");
        ghosts.forEach(function (g) { g.classList.add("gone"); g.style.transform = "translate(" + (cbox.offsetLeft + 40 - g.offsetLeft) + "px," + (cbox.offsetTop + 60 - g.offsetTop) + "px) scale(.12)"; });
      });
      at(4900, run);
    }
    run();
  }

  window.ZO_GAMES.correct = function (ctx) {
    // A concern with 2 products (alts) shows one of them at random each round (Yael 2026-12-13). The pick is written
    // back onto the pair, so the summary and results show the product that was played.
    ctx.step.pairs.forEach(function (p) {
      if (p.alts && p.alts.length) { var a = p.alts[Math.floor(Math.random() * p.alts.length)]; p.product = a.product; p.img = a.img; }
    });
    var area = ctx.area, pairs = ctx.step.pairs.slice(), total = pairs.length; // concerns in the client's order, left to right (2026-12-13); products shuffled below
    var W = area.clientWidth, H = area.clientHeight;
    var PAD = 105, GAP = 50, BAR_T = 424, SLOT_W = 292, SLOT_H = 426; // match places as portrait cards (Yael's Figma, 2026-12-10)
    // Colour pairs (Yael, 2026-12-09): always 4 concerns in one row on top and 4 products in one row below.
    // Each concern and its product share a card colour (lavender, ZO Blue, silver, navy), so the match is easier.
    // A matched pair leaves two places; the next pair is dealt there in the same colour until all 6 are matched.
    var COLS = 4, CW = Math.floor((W - 2 * PAD - (COLS - 1) * GAP) / COLS), RG = 60;
    var GRID_T = BAR_T + SLOT_H + 110, CH = Math.min(540, Math.floor((H - 90 - GRID_T - RG) / 2));
    var gridTop = BAR_T + SLOT_H + 179; // Yael's Figma (2026-12-10): concern row top 179 px under the match places
    var score = 0, matched = 0, alive = true, busy = false, bonus = 0;
    var sel = []; // up to 2 cells
    var queue = pairs.slice();

    // match bar
    var bar = mk("mt-bar");
    bar.style.top = BAR_T + "px"; bar.style.left = PAD + "px"; bar.style.right = PAD + "px"; bar.style.height = SLOT_H + "px";
    bar.innerHTML = '<div class="mt-slot"></div><span class="mt-plus">+</span><div class="mt-slot"></div>' +
      '<div class="mt-count"><span class="k">Matches</span><b class="num"><i data-m>0</i>/' + total + "</b></div>";
    area.appendChild(bar);
    var slots = bar.querySelectorAll(".mt-slot"), countEl = bar.querySelector("[data-m]"), countBox = bar.querySelector(".mt-count");

    // 8 places: 0-3 concerns (top row), 4-7 products (bottom row)
    var cells = [];
    for (var i = 0; i < 8; i++) {
      var prod = i >= 4, col = i % 4;
      cells.push({ x: PAD + col * (CW + GAP), y: gridTop + (prod ? CH + RG : 0), w: CW, h: CH, el: null, kind: null, pair: null, tone: 0 });
    }
    function place(cell, kind, pair, tone, delay) {
      var c = mk("mt-card " + kind + " tone" + tone + " in", cardHtml(kind, pair));
      c.style.left = cell.x + "px"; c.style.top = cell.y + "px"; c.style.width = cell.w + "px"; c.style.height = cell.h + "px";
      c.style.animationDelay = (delay || 0) + "ms";
      cell.el = c; cell.kind = kind; cell.pair = pair; cell.tone = tone;
      c.addEventListener("pointerdown", function (e) { e.stopPropagation(); tap(cell); });
      area.appendChild(c);
      // long words (DISCOLORATION) shrink until they fit the card width
      var t = c.querySelector(".mt-cn");
      if (t) for (var fs = 40; fs > 30 && t.scrollWidth > t.clientWidth + 1; fs -= 2) t.style.fontSize = fs - 2 + "px";
      var n = c.querySelector(".mt-pn");
      if (n) for (var fp = 38; fp > 26 && n.scrollWidth > n.clientWidth + 1; fp -= 2) n.style.fontSize = fp - 2 + "px";
    }
    // deal 4 pairs: concern k on top in colour k, the products below in a random order
    // never a product right under its own concern (Yael, 2026-12-10): the order has no product in its concern's column
    var first = queue.splice(0, 4), order;
    do { order = shuffle([0, 1, 2, 3]); } while (order.some(function (o, k) { return o === k; }));
    first.forEach(function (pr, k) {
      place(cells[k], "c", pr, k, k * 80);
      place(cells[4 + order[k]], "p", pr, k, 350 + order[k] * 80);
    });
    // a matched pair's two places get the next pair, in the same colour
    // Never right under its concern (Yael, 2026-12-10): if the freed product place is in the concern's column, the new
    // product goes to another empty place in the bottom row, or swaps places with a product that is not being tapped.
    function deal(top, bottom, tone) {
      var pr = queue.shift(); if (!pr) return;
      place(top, "c", pr, tone, 0);
      var colTop = cells.indexOf(top), spot = bottom;
      if (cells.indexOf(bottom) - 4 === colTop) {
        var free = cells.slice(4).filter(function (c, j) { return !c.el && j !== colTop; });
        if (free.length) spot = free[0];
        else {
          var other = cells.slice(4).filter(function (c, j) { return c.el && j !== colTop && sel.indexOf(c) < 0 && !c.ghost; })[0];
          if (other) { // that product moves into the freed place (its own concern is elsewhere: this column now holds the new one)
            var op = other.pair, ot = other.tone; other.el.remove(); other.el = null;
            place(bottom, "p", op, ot, 0); spot = other;
          }
        }
      }
      place(spot, "p", pr, tone, 120);
    }

    function slotRect(n) {
      var s = slots[n], r0 = area.getBoundingClientRect(), r = s.getBoundingClientRect(), k = area.offsetWidth / r0.width;
      return { x: (r.left - r0.left) * k - 4, y: (r.top - r0.top) * k - 4, w: r.width * k, h: r.height * k };
    }
    function fly(cell, n) {
      var r = slotRect(n), c = cell.el;
      c.classList.add("sel");
      var ghost = c.cloneNode(true); ghost.classList.remove("in", "sel"); ghost.classList.add("ghost");
      ghost.style.left = cell.x + "px"; ghost.style.top = cell.y + "px";
      area.appendChild(ghost);
      void ghost.offsetWidth;
      var sc = Math.min(r.w / cell.w, r.h / cell.h);
      ghost.style.transform = "translate(" + (r.x + (r.w - cell.w * sc) / 2 - cell.x) + "px," + (r.y + (r.h - cell.h * sc) / 2 - cell.y) + "px) scale(" + sc + ")";
      cell.ghost = ghost;
      ghost.addEventListener("pointerdown", function (e) { e.stopPropagation(); tap(cell); });
    }
    function back(cell) {
      if (!cell.ghost) return;
      var g = cell.ghost; cell.ghost = null;
      g.style.transform = "none"; cell.el.classList.remove("sel");
      ctx.later(function () { g.remove(); }, 320);
    }
    // Easier (Yael, 2026-11-26): once a card is in the bar, every card of the same kind turns inactive,
    // so the second tap is always the other kind (no concern + concern, no product + product).
    function refreshOff() {
      var k = sel.length === 1 ? sel[0].kind : null;
      cells.forEach(function (c) { if (c.el) c.el.classList.toggle("off", !!k && c.kind === k && sel.indexOf(c) < 0); });
    }
    function tap(cell) {
      if (!alive || busy || ctx.isPaused() || !cell.el) return;
      var at = sel.indexOf(cell);
      if (at >= 0) { sel.splice(at, 1); back(cell); refreshOff(); return; } // tap again to send it back
      if (sel.length === 1 && sel[0].kind === cell.kind) return; // same kind is inactive
      sel.push(cell); fly(cell, sel.length - 1); refreshOff();
      if (sel.length === 2) { busy = true; ctx.later(judge, 380); }
    }
    var got = []; // matched products, for the summary (Yael 2026-12-01)
    function judge() {
      var a = sel[0], b = sel[1]; sel = []; refreshOff();
      if (a.pair === b.pair && a.kind !== b.kind) {
        score += POINTS.hit; matched += 1; got.push(a.pair.product || a.pair);
        ctx.float(W / 2, BAR_T - 40, "+" + POINTS.hit);
        [a, b].forEach(function (c) { c.ghost.classList.add("merge"); });
        sparkle(); // a light burst of confetti and sparkles over the matched pair (Yael, 2026-12-10)
        ctx.later(function () {
          var cr = countBox.getBoundingClientRect(), r0 = area.getBoundingClientRect(), k = area.offsetWidth / r0.width;
          [a, b].forEach(function (c) {
            var g = c.ghost; g.classList.add("gone");
            g.style.transform = "translate(" + ((cr.left - r0.left) * k - c.x) + "px," + ((cr.top - r0.top) * k - c.y) + "px) scale(.12)";
            ctx.later(function () { g.remove(); }, 450);
            c.el.remove(); c.el = null; c.ghost = null;
          });
          var top = a.kind === "c" ? a : b, bottom = top === a ? b : a;
          ctx.later(function () { if (alive) deal(top, bottom, top.tone); }, 250);
          countEl.textContent = matched; countBox.classList.remove("bump"); void countBox.offsetWidth; countBox.classList.add("bump");
          busy = false;
        }, 520);
      } else {
        score = Math.max(0, score + POINTS.miss);
        ctx.float(W / 2, BAR_T - 40, "−" + Math.abs(POINTS.miss), true);
        [a, b].forEach(function (c) { c.ghost.classList.add("shake"); });
        ctx.later(function () { back(a); back(b); busy = false; }, 520);
      }
    }

    function sparkle() { // the match celebration, from between the two places
      var r0 = slotRect(0), r1 = slotRect(1);
      burstAt(area, (r0.x + r1.x + r1.w) / 2, r0.y + r0.h / 2, ctx.later);
    }

    function tick() {}
    function end(leftMs) {
      alive = false;
      if (matched >= total) bonus = POINTS.bonusPerSec * Math.max(0, Math.ceil((leftMs || 0) / 1000));
    }
    return { tick: tick, end: end, score: function () { return score + bonus; }, got: function () { return got.slice(); },
      stats: function () { return { matched: matched, bonus: bonus }; }, // for the step 3 summary (Yael, 2026-12-10)
      finished: function () { return matched >= total && !busy; }, doneText: function () { return "All matched!"; } };
  };
})();
