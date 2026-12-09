/* Game 3 · Correct · Find the match (Specs section 5, game 3; Yael 2026-11-26, easier board 2026-12-09).
   All 6 concern cards on top (2 rows of 3) and all 6 product cards below (2 rows of 3), each half shuffled.
   The player taps a concern and the product that treats it (either order). Each tapped card flies into the
   match bar (2 slots). After the first tap, all cards of the same kind turn inactive (dimmed).
   Correct pair: the two cards merge, glow and fly to the pairs counter; their places stay empty.
   Wrong pair: both cards shake and fly back. 25 s (gameSecondsById.correct).
   Scoring: correct +10, wrong −5 (never below 0); all 6 matched ends the game early with +3 per second left. */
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

  // Instruction screen: a finger taps a concern, then its product; both fly up and merge with a check.
  window.ZO_HINTS.correct = function (st) {
    var p = st.pairs[0];
    return '<div class="mt-hint"><div class="mt-demo"><div class="mt-dslot" style="left:430px"></div><div class="mt-dslot" style="left:780px"></div>' +
      '<div class="mt-card c d1">' + cardHtml("c", p) + "</div>" +
      '<div class="mt-card p d2">' + cardHtml("p", p) + "</div>" +
      '<div class="mt-ok">✓</div><div class="mt-finger"></div></div>' +
      '<p class="mt-cap">' + esc(st.hint) + "</p></div>";
  };

  window.ZO_GAMES.correct = function (ctx) {
    var area = ctx.area, pairs = shuffle(ctx.step.pairs), total = pairs.length;
    var W = area.clientWidth, H = area.clientHeight;
    var PAD = 105, GAP = 50, BAR_T = 350, SLOT_W = 400, SLOT_H = 290;
    // Easier board (Yael, 2026-12-09): all 6 concerns on top (2 rows of 3), all 6 products below (2 rows of 3),
    // each half shuffled. A matched pair leaves its two places empty; nothing new is dealt.
    var GRID_T = BAR_T + SLOT_H + 110, COLS = 3, CW = Math.floor((W - 2 * PAD - (COLS - 1) * GAP) / COLS);
    var RG = 36, SEC = 80, CHC = 240, CHP = 410;
    var gridH = 2 * CHC + 2 * CHP + 2 * RG + SEC;
    var gridTop = GRID_T + Math.max(0, Math.floor((H - 90 - GRID_T - gridH) / 2));
    var score = 0, matched = 0, next = 0, alive = true, busy = false, bonus = 0;
    var sel = []; // up to 2 cells

    // match bar
    var bar = mk("mt-bar");
    bar.style.top = BAR_T + "px"; bar.style.left = PAD + "px"; bar.style.right = PAD + "px"; bar.style.height = SLOT_H + "px";
    bar.innerHTML = '<div class="mt-slot"></div><span class="mt-plus">+</span><div class="mt-slot"></div>' +
      '<div class="mt-count"><span class="k">Matches</span><b class="num"><i data-m>0</i>/' + total + "</b></div>";
    area.appendChild(bar);
    var slots = bar.querySelectorAll(".mt-slot"), countEl = bar.querySelector("[data-m]"), countBox = bar.querySelector(".mt-count");

    // 12 places: 0-5 concerns (top half), 6-11 products (bottom half)
    var cells = [];
    for (var i = 0; i < 12; i++) {
      var prod = i >= 6, j = i % 6, col = j % COLS, row = Math.floor(j / COLS), h = prod ? CHP : CHC;
      var y = gridTop + (prod ? 2 * (CHC + RG) - RG + SEC : 0) + row * (h + RG);
      cells.push({ x: PAD + col * (CW + GAP), y: y, w: CW, h: h, el: null, kind: null, pair: null });
    }
    function place(cell, kind, pair, delay) {
      var c = mk("mt-card " + kind + " in", cardHtml(kind, pair));
      c.style.left = cell.x + "px"; c.style.top = cell.y + "px"; c.style.width = cell.w + "px"; c.style.height = cell.h + "px";
      c.style.animationDelay = (delay || 0) + "ms";
      cell.el = c; cell.kind = kind; cell.pair = pair;
      c.addEventListener("pointerdown", function (e) { e.stopPropagation(); tap(cell); });
      area.appendChild(c);
    }
    // deal: every concern on top, every product below, each half in its own random order
    var oc = shuffle(pairs), op = shuffle(pairs);
    for (var k = 0; k < 6 && k < total; k++) {
      place(cells[k], "c", oc[k], k * 70);
      place(cells[6 + k], "p", op[k], 300 + k * 70);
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
        ctx.later(function () {
          var cr = countBox.getBoundingClientRect(), r0 = area.getBoundingClientRect(), k = area.offsetWidth / r0.width;
          [a, b].forEach(function (c) {
            var g = c.ghost; g.classList.add("gone");
            g.style.transform = "translate(" + ((cr.left - r0.left) * k - c.x) + "px," + ((cr.top - r0.top) * k - c.y) + "px) scale(.12)";
            ctx.later(function () { g.remove(); }, 450);
            c.el.remove(); c.el = null; c.ghost = null;
          });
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

    function tick() {}
    function end(leftMs) {
      alive = false;
      if (matched >= total) bonus = POINTS.bonusPerSec * Math.max(0, Math.ceil((leftMs || 0) / 1000));
    }
    return { tick: tick, end: end, score: function () { return score + bonus; }, got: function () { return got.slice(); },
      finished: function () { return matched >= total && !busy; }, doneText: function () { return "All matched!"; } };
  };
})();
