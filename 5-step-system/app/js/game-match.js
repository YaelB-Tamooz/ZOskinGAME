/* Game 3 · Correct · Find the match (Specs section 5, game 3; Yael 2026-11-26, easier board 2026-12-09).
   4 concern cards in one row on top and 4 product cards in one row below (products shuffled). Since v2.66 all
   concern cards are light blue (#C3D5FF) and all product cards grey (no colour pairs); after a wrong try the right product for the
   concern glows for about 1 s. Since v2.63 (Yael 2026-12-13): no round 2; when a pair is
   matched, its concern card comes back and the concern's second product is dealt in the freed places, until all 8 are matched.
   The player taps a concern and the product that treats it (either order). Each tapped card flies into the
   match bar (2 slots). After the first tap, all cards of the same kind turn inactive (dimmed).
   Correct pair: the two cards merge, glow and fly to the pairs counter; the next pair is dealt in their places.
   Wrong pair: both cards shake; since v2.73 the concern stays in the left place and only the product flies back.
   Since v2.73 the concern always goes to the left place and the product to the right, whatever the tap order. 25 s (gameSecondsById.correct).
   Scoring: correct +10, wrong −5 (can go below 0 since v2.133; the total never does); all matched ends the game early with +3 per second left.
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
    // v2.158 (Yael 2026-12-20): product cards are her Figma cards (packshot + name in the ZO font), rendered 1:1 at 386x540
    if (p.card) return '<img class="mt-full" src="' + p.card + '" alt="' + esc(p.product) + '">';
    return '<div class="mt-pk">' + (p.img ? '<img src="' + p.img + '" alt="">' : PH) + '</div><span class="mt-pn">' + esc(p.product) + "</span>";
  }

  // Match celebration (Yael, 2026-12-10): about 30 small pieces in ZO colours burst from (cx, cy) in parent,
  // drift out, fall a little and fade in about 1.2 s; a few four-point sparkles twinkle around. Used by the game and its demo.
  // Since v2.80 the burst lives in js/fx.js and is the one confetti used everywhere.
  function burstAt(parent, cx, cy, later) { ZO_FX.burst(parent, cx, cy, null, later); }

  // Instruction screen (Yael, 2026-12-10): a scaled copy of the real game board (match places, cross, Matches counter,
  // since v2.08 only 3 cards in one line: the concern and 2 products). A large finger taps a concern, it flies
  // into the first place, then taps its product, which flies into the second; they merge with the same confetti as
  // the game, the counter goes to 1/4, the pair flies to the counter, and the loop starts again.
  var D = { cw: 386, ch: 540, gap: 50, top: 605, rg: 60, sw: 292, sh: 426, s2: 398, k: 0.759 };
  window.ZO_HINTS.correct = function (st) {
    // 3 cards in one line (Yael, 2026-12-10): the concern, another product, then its own product
    var ps = st.pairs || [], cx = function (k) { return k * (D.cw + D.gap); };
    var cards = '<div class="mt-card c tone0" data-c="0" style="left:' + cx(0) + "px;top:" + D.top + 'px">' + cardHtml("c", ps[0]) + "</div>" +
      '<div class="mt-card p tone2" style="left:' + cx(1) + "px;top:" + D.top + 'px">' + cardHtml("p", ps[1]) + "</div>" +
      '<div class="mt-card p tone2" data-p="0" style="left:' + cx(2) + "px;top:" + D.top + 'px">' + cardHtml("p", ps[0]) + "</div>";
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
    // Refill in place (Yael 2026-12-13, replaces the 2 waves and the ROUND 2 tag): the board starts with the first product of
    // each concern; when a pair is matched, that concern card is dealt again in its own column (same colour) together with
    // its second product in a free bottom place, never right under its own concern. Concerns without a second product stay empty.
    var area = ctx.area, pairs = ctx.step.pairs.slice(), total = pairs.length;
    var CONCERNS = []; pairs.forEach(function (p) { if (CONCERNS.indexOf(p.concern) < 0) CONCERNS.push(p.concern); });
    var firsts = pairs.filter(function (p) { return (p.wave || 1) === 1; });
    var nextOf = {}; pairs.forEach(function (p) { if (p.wave === 2) nextOf[p.concern] = p; });
    var W = area.clientWidth, H = area.clientHeight;
    var PAD = 105, GAP = 50, BAR_T = 424, SLOT_W = 292, SLOT_H = 426; // match places as portrait cards (Yael's Figma, 2026-12-10)
    // Colour pairs (Yael, 2026-12-09): always 4 concerns in one row on top and 4 products in one row below.
    // Each concern and its product share a card colour (lavender, ZO Blue, silver, navy), so the match is easier.
    // Refill (2026-12-13): a matched pair is replaced by its concern again and the concern's second product.
    var COLS = 4, CW = Math.floor((W - 2 * PAD - (COLS - 1) * GAP) / COLS), RG = 60;
    var GRID_T = BAR_T + SLOT_H + 110, CH = Math.min(540, Math.floor((H - 90 - GRID_T - RG) / 2));
    var gridTop = BAR_T + SLOT_H + 179; // Yael's Figma (2026-12-10): concern row top 179 px under the match places
    var score = 0, matched = 0, alive = true, busy = false, bonus = 0;
    var sel = []; // up to 2 cells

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
      // v2.66 (Yael 2026-12-13): no colour pairs any more: every concern card is light blue (tone0, Yael's pick), every product card grey (tone2)
      var c = mk("mt-card " + kind + " tone" + (kind === "c" ? 0 : 2) + " in", cardHtml(kind, pair));
      c.style.left = cell.x + "px"; c.style.top = cell.y + "px"; c.style.width = cell.w + "px"; c.style.height = cell.h + "px";
      c.style.animationDelay = (delay || 0) + "ms";
      cell.el = c; cell.kind = kind; cell.pair = pair; cell.tone = tone;
      c._cell = cell; c.addEventListener("pointerdown", function (e) { e.stopPropagation(); tap(c._cell); });
      area.appendChild(c);
      // long words (DISCOLORATION) shrink until they fit the card width
      var t = c.querySelector(".mt-cn");
      if (t) for (var fs = 40; fs > 30 && t.scrollWidth > t.clientWidth + 1; fs -= 2) t.style.fontSize = fs - 2 + "px";
      var n = c.querySelector(".mt-pn");
      if (n) for (var fp = 38; fp > 26 && n.scrollWidth > n.clientWidth + 1; fp -= 2) n.style.fontSize = fp - 2 + "px";
    }
    // first deal: each concern in its own column (colour = column) on top, its product below in a random column,
    // never right under its own concern (Yael, 2026-12-10)
    function dealFirst(list) {
      var cols = list.map(function (pr) { return CONCERNS.indexOf(pr.concern); }), order;
      do { order = shuffle([0, 1, 2, 3]).slice(0, list.length); } while (order.some(function (o, k) { return o === cols[k]; }));
      list.forEach(function (pr, k) {
        place(cells[cols[k]], "c", pr, cols[k], cols[k] * 80);
        place(cells[4 + order[k]], "p", pr, cols[k], 350 + order[k] * 80);
      });
    }
    dealFirst(firsts);
    // refill after a match: the concern card again in its column, its second product in the freed bottom place;
    // if that place is right under the concern, the new product swaps places with another product card
    function refill(pr, freeCell, noConcern) {
      var col = CONCERNS.indexOf(pr.concern), target = freeCell;
      if (cells.indexOf(freeCell) - 4 === col) {
        var cand = shuffle(cells.slice(4).filter(function (c) {
          return c.el && c !== freeCell && cells.indexOf(c) - 4 !== col && CONCERNS.indexOf(c.pair.concern) !== cells.indexOf(freeCell) - 4;
        }))[0];
        if (!cand) cand = shuffle(cells.slice(4).filter(function (c) { return !c.el && cells.indexOf(c) - 4 !== col; }))[0];
        if (cand && cand.el) { // move that card into the freed place
          var el = cand.el; el.classList.remove("in"); el.style.transition = "left .35s ease";
          el.style.left = freeCell.x + "px";
          freeCell.el = el; freeCell.kind = cand.kind; freeCell.pair = cand.pair; freeCell.tone = cand.tone; el._cell = freeCell;
          cand.el = null; cand.kind = null; cand.pair = null;
        }
        if (cand) target = cand;
      }
      if (!noConcern) place(cells[col], "c", pr, col, 0);
      place(target, "p", pr, col, 160);
      // v2.70 (Yael 2026-12-13): the new pair must read as new, not as the old cards left behind: both cards flip in
      // with a soft blue glow, and the new product carries a NEW tag for about 1.6 s
      (noConcern ? [null, target.el] : [cells[col].el, target.el]).forEach(function (el, j) {
        if (!el) return;
        el.classList.remove("in"); el.classList.add("fresh"); el.style.animationDelay = (j * 160) + "ms";
        if (j === 1) { var tag = mk("mt-new", "NEW"); el.appendChild(tag); ctx.later(function () { tag.classList.add("out"); }, 1600); ctx.later(function () { tag.remove(); }, 2000); }
        ctx.later(function () { el.classList.remove("fresh"); el.style.animationDelay = ""; }, 1300);
      });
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
      sel.push(cell); fly(cell, cell.kind === "c" ? 0 : 1); refreshOff(); // v2.73: concern always in the left place, product in the right
      if (sel.length === 2) { busy = true; ctx.later(judge, 380); }
    }
    // v2.180 (Yael 2026-12-23): a product place that frees up with nothing to refill (a concern with one product, like
    // Redness) takes a waiting second product at once, so it shows with the other product cards and does not wait until
    // its concern's first pair is matched. Its concern card is already on the board.
    function spare(cell) {
      var waiting = Object.keys(nextOf).filter(function (k) { return cells.some(function (c) { return c.el && c.kind === "c" && c.pair.concern === k; }); });
      if (!waiting.length) return;
      var free = cells.indexOf(cell) - 4;
      var pick = waiting.filter(function (k) { return CONCERNS.indexOf(k) !== free; })[0] || waiting[0];
      var pr = nextOf[pick]; delete nextOf[pick]; refill(pr, cell, true);
    }
    var got = []; // matched products, for the summary (Yael 2026-12-01)
    function judge() {
      var a = sel[0], b = sel[1]; sel = []; refreshOff();
      // v2.180 (Yael 2026-12-23): a concern matches any of its products on the board, not only the one it was dealt with
      if (a.kind !== b.kind && a.pair.concern === b.pair.concern) {
        var won = (a.kind === "p" ? a : b).pair;
        score += POINTS.hit; matched += 1; got.push(won.product || won);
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
          var bottom = a.kind === "p" ? a : b, X = won.concern, col = CONCERNS.indexOf(X), nx = nextOf[X];
          var other = cells.filter(function (c) { return c.el && c.kind === "p" && c.pair.concern === X; })[0];
          countEl.textContent = matched; countBox.classList.remove("bump"); void countBox.offsetWidth; countBox.classList.add("bump");
          ctx.later(function () { // the places stay empty for a moment, then the new cards flip in (v2.70)
            if (!alive) return;
            if (other) { // its second product is already on the board: only the concern comes back
              place(cells[col], "c", other.pair, col, 0); cells[col].el.classList.remove("in"); cells[col].el.classList.add("fresh");
              var ce = cells[col].el; ctx.later(function () { ce.classList.remove("fresh"); }, 1300);
              spare(bottom);
            } else if (nx) { delete nextOf[X]; refill(nx, bottom); }
            else spare(bottom);
            busy = false;
          }, 380);
        }, 520);
      } else {
        score += POINTS.miss; // can go below 0 (Yael, 2026-12-15, option B); the total never does
        ctx.float(W / 2, BAR_T - 40, "−" + Math.abs(POINTS.miss), true);
        [a, b].forEach(function (c) { c.ghost.classList.add("shake"); });
        ctx.later(function () {
          // v2.73 (Yael 2026-12-13): the concern card stays up in its place; only the product goes back, so the player picks another product
          var cs = a.kind === "c" ? a : b, ps = a.kind === "c" ? b : a;
          back(ps); cs.ghost.classList.remove("shake"); sel = [cs]; refreshOff(); busy = false;
          // hint after a wrong try (Yael 2026-12-13): the right product card for the concern just tried glows for about 1 s
          var cc = a.kind === "c" ? a : b, right = cells.filter(function (c) { return c.el && c.kind === "p" && c.pair.concern === cc.pair.concern; })[0];
          if (right) { var el = right.el; el.classList.remove("glow"); void el.offsetWidth; el.classList.add("glow"); ctx.later(function () { el.classList.remove("glow"); }, 1250); }
        }, 520);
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
