/* Game 4 · Optimize · Shadow match (step 4 since 2026-12-02; Specs section 5, game 5; built 2026-11-29).
   A light poster at the top shows 4 Optimize products as black shadows. A tray below shows the same products as
   cards (packshot + name), shuffled. The player drags a card onto its shadow.
   Correct drop: the shadow turns into the real product with a soft glow, +10. Wrong drop: the card flies back to the
   tray with a small shake, no points lost. Poster completed: it shines, +20, and the next poster (another layout)
   slides in. The game ends when time runs out.
   2026-11-30: real products and Yael's photo. With step.photo, the poster is that photo in its shadow version and each
   matched product turns into its real cut-out; completed, the full photo shows, then the poster starts again.
   Without step.photo, the older drawn posters (step.posters) are used. */
(function () {
  "use strict";
  window.ZO_GAMES = window.ZO_GAMES || {};
  window.ZO_HINTS = window.ZO_HINTS || {};

  var CATCH = 40; // v2.182: how far outside its dashed outline a shadow still catches a product, in stage px
  var POINTS = { hit: 10, poster: 20, bonusPerSec: 3 }; // bonusPerSec: finishing both rounds early, like games 2 and 3 (Yael, 2026-12-15, v2.145)

  // Placeholder packshots, 4 clearly different shapes so every shadow is unique (Specs: key design rule).
  var SHAPES = {
    mist: '<svg viewBox="0 0 120 340"><rect x="50" y="4" width="20" height="26" rx="4" fill="#9DA1A8"/><rect x="34" y="28" width="52" height="40" rx="8" fill="#C9CCD1"/><rect x="18" y="66" width="84" height="270" rx="16" fill="#E6E8EC"/><rect x="18" y="150" width="84" height="90" fill="#DCDCF0"/></svg>',
    jar: '<svg viewBox="0 0 260 180"><rect x="16" y="4" width="228" height="56" rx="10" fill="#C9CCD1"/><rect x="6" y="58" width="248" height="118" rx="18" fill="#E6E8EC"/><rect x="6" y="96" width="248" height="40" fill="#DCDCF0"/></svg>',
    pot: '<svg viewBox="0 0 170 230"><rect x="20" y="4" width="130" height="70" rx="12" fill="#C9CCD1"/><path d="M10 72 H160 L150 222 a8 8 0 0 1 -8 6 H28 a8 8 0 0 1 -8 -6 Z" fill="#E6E8EC"/><rect x="14" y="120" width="142" height="44" fill="#DCDCF0"/></svg>',
    tube: '<svg viewBox="0 0 120 330"><path d="M8 8 H112 L100 250 H20 Z" fill="#E6E8EC"/><rect x="6" y="2" width="108" height="14" rx="4" fill="#C9CCD1"/><rect x="26" y="248" width="68" height="78" rx="10" fill="#9DA1A8"/><rect x="20" y="110" width="80" height="60" fill="#DCDCF0"/></svg>'
  };

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function mk(cls, html) { var d = document.createElement("div"); d.className = cls; if (html != null) d.innerHTML = html; return d; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pack(p) { return p.img ? '<img src="' + esc(p.img) + '" alt="">' : (SHAPES[p.shape] || SHAPES.tube); }

  // Instruction screen: a finger drags a product card from the tray onto its shadow, which turns into the product.
  window.ZO_HINTS.optimize = function (st) {
    var pr = st.products || [], a = pr[0], b = pr[1];
    if (!a || !b) return "";
    if (st.photo) [st.photo.shadow, st.photo.real].concat(st.photo.slots.map(function (s) { return s.cut; }).concat([].concat.apply([], st.photo.slots.map(function (s) { return Object.keys(s.alt || {}).map(function (k) { return s.alt[k].cut; }); }))), pr.map(function (p) { return p.img; })).forEach(function (u) { if (u) new Image().src = u; }); // preload
    // With the photo (Yael, 2026-12-09): the demo uses the same realistic poster as the game (shadows, cream, drops),
    // cropped to its top; the Soothing Hydro Mist card is dragged onto its shadow, which turns into the real photo.
    // Since v2.10 (Yael, 2026-12-10) the dragged product is Recovery Crème, on the same lavender card as the game tray.
    var DP = 2; a = pr[DP] || a;
    var ps = st.photo && st.photo.slots.filter(function (s) { return s.p === DP; })[0];
    if (ps) {
      var pct = function (v) { return (v * 100).toFixed(2) + "%"; };
      return '<div class="sh-hint"><div class="sh-demo photo"><div class="sh-dposter ph"><div class="sh-dwin">' +
        '<img class="sh-dbg" src="' + esc(st.photo.shadow) + '" alt="">' +
        '<img class="sh-dcut" src="' + esc(ps.cut) + '" alt="" style="left:' + pct(ps.x) + ";top:" + pct(ps.y) + ";width:" + pct(ps.w) + ";height:" + pct(ps.h) + '">' +
        '</div></div><div class="sh-dcard tray"><div class="sh-pk">' + pack(a) + '</div><span>' + esc(a.name) + '</span></div><div class="sh-dprod">' + pack(a) + '</div><div class="sh-dfinger"></div></div>' +
        '<p class="sh-cap">' + esc(st.hint) + "</p></div>";
    }
    return '<div class="sh-hint"><div class="sh-demo">' +
      '<div class="sh-dposter"><div class="sh-dslot s1">' + pack(a) + '</div><div class="sh-dslot s2"><div class="sh-real">' + pack(b) + '</div><div class="sh-sil">' + pack(b) + "</div></div></div>" +
      '<div class="sh-dcard">' + pack(b) + "</div><div class=\"sh-dfinger\"></div></div>" +
      '<p class="sh-cap">' + esc(st.hint) + "</p></div>";
  };

  window.ZO_GAMES.optimize = function (ctx) {
    var area = ctx.area, st = ctx.step, products = st.products || [], posters = st.posters || [];
    var W = area.clientWidth, H = area.clientHeight;
    var PAD = 105, TOP = 340, TRAY_H = 560, GAP = 40;
    var PH = H - TOP - TRAY_H - 140, PW = W - 2 * PAD; // poster box
    var score = 0, alive = true, pi = -1, left = 0, slots = [], cards = [], drag = null;
    var matched = {}, ranges = 0, allDone = false, tbonus = 0; // summary data (Yael, 2026-12-10); allDone/tbonus: early finish (v2.145)

    var poster = mk("sh-poster"); poster.style.cssText = "left:" + PAD + "px;top:" + TOP + "px;width:" + PW + "px;height:" + PH + "px";
    area.appendChild(poster);

    var ph = st.photo;
    // Round 2 (Yael 2026-12-13): photo, then photo2, then photo again...
    var phs = ph ? [ph].concat(st.photo2 ? [st.photo2] : []) : [], phi = -1, reached2 = false;
    if (st.photo2) [st.photo2.shadow, st.photo2.real].concat(st.photo2.slots.map(function (s) { return s.cut; })).forEach(function (u) { new Image().src = u; }); // preload
    if (ph) { TRAY_H = 440; PH = H - TOP - TRAY_H - 100; }
    // The photo poster fills the same margins as the tray (Yael, 2026-12-09): the box is full width and the photo
    // covers it, enlarged and cropped evenly; the slots sit on the photo itself, so they stay on their shadows.
    var pw = null;
    if (ph) {
      poster.style.cssText = "left:" + PAD + "px;top:" + TOP + "px;width:" + PW + "px;height:" + PH + "px";
      var cw = Math.max(PW, PH * ph.ratio), ch = cw / ph.ratio;
      pw = { l: (PW - cw) / 2, t: (PH - ch) / 2, w: cw, h: ch };
      poster.classList.add("photo");
    }
    var tray = mk(ph ? "sh-tray ph" : "sh-tray"); tray.style.cssText = "left:" + PAD + "px;top:" + (H - TRAY_H - 60) + "px;width:" + PW + "px;height:" + TRAY_H + "px";
    area.appendChild(tray);
    function nextPhoto() {
      phi = (phi + 1) % phs.length; ph = phs[phi]; if (phi === 1) reached2 = true;
      poster.innerHTML = '<div class="sh-pw" style="left:' + pw.l + "px;top:" + pw.t + "px;width:" + pw.w + "px;height:" + pw.h + 'px">' +
        '<img class="sh-bg" src="' + esc(ph.shadow) + '" alt=""><img class="sh-full" src="' + esc(ph.real) + '" alt=""></div>';
      var pwEl = poster.firstChild;
      tray.innerHTML = ""; slots = []; cards = [];
      poster.classList.remove("done"); void poster.offsetWidth; poster.classList.add("enter");
      ph.slots.forEach(function (s) {
        var el = mk("sh-slot cut", '<img src="' + esc(s.cut) + '" alt="">');
        el.style.cssText = "left:" + (s.x * 100) + "%;top:" + (s.y * 100) + "%;width:" + (s.w * 100) + "%;height:" + (s.h * 100) + "%";
        pwEl.appendChild(el); 
        // v2.182 (Yael 2026-12-23): the dashed line follows the product's shape instead of its box
        var pts = s.out ? s.out.split(" ").map(function (q) { q = q.split(","); return { x: q[0] / 1000 * pw.w, y: q[1] / 1000 * pw.h }; }) : null, line = null;
        if (pts) {
          line = mk("sh-line", '<svg viewBox="0 0 ' + pw.w + " " + pw.h + '"><polygon points="' + pts.map(function (q) { return q.x.toFixed(1) + "," + q.y.toFixed(1); }).join(" ") + '"/></svg>');
          pwEl.appendChild(line);
        }
        slots.push({ el: el, line: line, pts: pts, p: s.p, done: false, cut: true, w: s.w, h: s.h, src: s.cut, alt: s.alt || {} });
      });
      left = ph.slots.length;
      var CW = Math.floor((PW - (left - 1) * GAP) / left);
      shuffle(ph.slots.map(function (s) { return s.p; })).forEach(function (k, i) {
        var c = mk("sh-card" + (products[k].wide ? " wide" : ""), '<div class="sh-pk">' + pack(products[k]) + '</div><span>' + esc(products[k].name) + "</span>");
        c.style.cssText = "left:" + (i * (CW + GAP)) + "px;width:" + CW + "px";
        c.addEventListener("pointerdown", function (e) { start(e, c, k); });
        tray.appendChild(c); cards.push(c);
        // long names (round 2) shrink until they fit 3 lines
        var sp = c.querySelector("span");
        for (var fs = parseFloat(getComputedStyle(sp).fontSize); fs > 30 && sp.offsetHeight > fs * 1.15 * 3 + 2; fs -= 2) sp.style.fontSize = (fs - 2) + "px";
      });
      // every name in the tray at the same (smallest) size
      var min = Math.min.apply(null, cards.map(function (c) { return parseFloat(getComputedStyle(c.querySelector("span")).fontSize); }));
      cards.forEach(function (c) { c.querySelector("span").style.fontSize = min + "px"; });
    }
    function next() {
      if (ph) return nextPhoto();
      pi = (pi + 1) % posters.length;
      var layout = posters[pi];
      poster.innerHTML = ""; tray.innerHTML = ""; slots = []; cards = [];
      poster.classList.remove("done"); void poster.offsetWidth; poster.classList.add("enter");
      layout.forEach(function (s) {
        var p = products[s.p], el = mk("sh-slot", '<div class="sh-real">' + pack(p) + '</div><div class="sh-sil">' + pack(p) + "</div>");
        el.style.cssText = "left:" + (s.x * PW) + "px;top:" + (s.y * PH) + "px;height:" + (s.h * PH) + "px;transform:translate(-50%,-50%)";
        // give the slot a real width from the packshot's proportions, so its shadow shows at the right size
        var hh = s.h * PH, svg = el.querySelector("svg"), im = el.querySelector("img");
        if (svg) { var vb = svg.viewBox.baseVal; el.style.width = (hh * vb.width / vb.height) + "px"; }
        else if (im) { var fit = function () { el.style.width = (hh * im.naturalWidth / im.naturalHeight) + "px"; }; if (im.complete && im.naturalWidth) fit(); else im.addEventListener("load", fit); }
        poster.appendChild(el); slots.push({ el: el, p: s.p, done: false });
      });
      left = layout.length;
      var CW = Math.floor((PW - (layout.length - 1) * GAP) / layout.length);
      shuffle(layout.map(function (s) { return s.p; })).forEach(function (k, i) {
        var c = mk("sh-card", '<div class="sh-pk">' + pack(products[k]) + '</div><span>' + esc(products[k].name) + "</span>");
        c.style.cssText = "left:" + (i * (CW + GAP)) + "px;width:" + CW + "px";
        c.addEventListener("pointerdown", function (e) { start(e, c, k); });
        tray.appendChild(c); cards.push(c);
      });
    }

    function start(e, card, k) {
      if (!alive || ctx.isPaused() || drag || card.classList.contains("used")) return;
      e.preventDefault();
      var ghost = mk("sh-ghost", '<div class="sh-pk">' + pack(products[k]) + "</div>");
      area.appendChild(ghost);
      drag = { card: card, k: k, ghost: ghost };
      card.classList.add("lift");
      move(e);
    }
    function move(e) {
      if (!drag) return;
      var p = ctx.toLocal(e); drag.x = p.x; drag.y = p.y;
      drag.ghost.style.transform = "translate(" + (p.x - 170) + "px," + (p.y - 230) + "px)";
      over(pick(p, drag.k));
    }
    function over(t) { slots.forEach(function (s) { (s.line || s.el).classList.toggle("over", s === t); }); }
    // Distance from the finger to a shadow: 0 inside its outline, Infinity when too far to catch
    function dist(s, p) {
      if (!s.pts) return hit(s, p) ? 0 : Infinity;
      var x = p.x - PAD - pw.l, y = p.y - TOP - pw.t, inside = false, d = Infinity;
      for (var i = 0, j = s.pts.length - 1; i < s.pts.length; j = i++) {
        var a = s.pts[i], b = s.pts[j], dx = b.x - a.x, dy = b.y - a.y;
        if ((a.y > y) !== (b.y > y) && x < dx * (y - a.y) / dy + a.x) inside = !inside;
        var t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy)));
        d = Math.min(d, Math.hypot(a.x + t * dx - x, a.y + t * dy - y));
      }
      return inside ? 0 : d <= CATCH ? d : Infinity;
    }
    // v2.182 (Yael 2026-12-23): only the nearest shadow catches the product, and it is the one with the dashed line
    // (before, big boxes overlapped and the lower jar could take a product dropped on the upper one)
    function pick(p, k) {
      var best = null, bd = Infinity;
      slots.forEach(function (s) {
        if (s.done) return;
        var d = dist(s, p);
        if (d < bd || (d === bd && d < Infinity && !fits(best.p, k) && fits(s.p, k))) { best = s; bd = d; }
      });
      return best;
    }
    function hit(s, p) { // drawn posters (no photo): the shadow's box
      var r = s.el.getBoundingClientRect(), a = area.getBoundingClientRect(), k = a.width / W;
      var x0 = (r.left - a.left) / k - 60, y0 = (r.top - a.top) / k - 60, x1 = x0 + r.width / k + 120, y1 = y0 + r.height / k + 120;
      return p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1;
    }
    // Products with the same shape (same: "jar", Yael 2026-12-13) fit each other's shadows: the shadows cannot tell them apart.
    function fits(slotP, k) { var a = products[slotP], b = products[k]; return slotP === k || !!(a && b && a.same && a.same === b.same); }
    function drop() {
      if (!drag) return;
      var d = drag; drag = null;
      over(null);
      var target = d.x != null ? pick({ x: d.x, y: d.y }, d.k) : null;
      d.ghost.remove(); d.card.classList.remove("lift");
      if (target && fits(target.p, d.k)) {
        // v2.100 (client comment 2026-12-14): a look-alike dropped on its twin's shadow (Recovery Crème on the Renewal
        // Crème jar) still counts, but the product that shows is the one dropped: its own place in the photo turns real,
        // and the twin's shadow stays for the other jar (before, the twin's photo showed, the wrong crème)
        // v2.123/v2.124 (Yael 2026-12-14): look-alikes of the same shape (the 3 Peptide Lip tubes, the 2 Crème jars) stay where the
        // player put them: the 2 shadows swap products (and cut-outs), so the dropped tube shows in that very shadow.
        if (target.p !== d.k) {
          var own = slots.filter(function (s) { return !s.done && s.p === d.k; })[0];
          if (own && own.cut && target.cut && Math.abs(own.w / target.w - 1) < 0.06 && Math.abs(own.h / target.h - 1) < 0.06) { // v2.124: the 2 Crème jars too, each with a cut-out of the twin turned and sized to fit its shadow
            // each shadow shows the product now in it: its own fitted cut-out when the photo has one (alt), else the twin's
            var tp = target.p, tsrc = target.el.querySelector("img").getAttribute("src"), osrc = own.el.querySelector("img").getAttribute("src");
            var put = function (sl, a, src) { // a fitted cut-out has its own box (v2.125); a same-size twin just takes the other's image
              sl.el.querySelector("img").src = a ? a.cut : src;
              if (a) sl.el.style.cssText = "left:" + (a.x * 100) + "%;top:" + (a.y * 100) + "%;width:" + (a.w * 100) + "%;height:" + (a.h * 100) + "%";
            };
            put(target, target.alt[d.k], osrc); put(own, own.alt[tp], tsrc);
            own.p = tp; target.p = d.k;
          } else if (own) target = own;
        }
        target.done = true; target.el.classList.add("on"); d.card.classList.add("used");
        matched[products[d.k].name] = 1; // for the summary (v2.11)
        score += POINTS.hit; ctx.float(d.x, d.y - 120, "+" + POINTS.hit);
        if (--left === 0) {
          score += POINTS.poster; poster.classList.add("done"); ranges += 1;
          ctx.float(PAD + PW / 2, TOP + PH / 2, "Range complete +" + POINTS.poster);
          // v2.145 (Yael, 2026-12-15): both rounds done (photo, then photo2) ends the game early with +3 per second left, like games 2 and 3
          var last = phs.length > 1 && ranges >= phs.length;
          ctx.later(function () { if (alive) { if (last) allDone = true; else next(); } }, ph ? 1800 : 1100);
        }
      } else if (target) {
        d.card.classList.remove("shake"); void d.card.offsetWidth; d.card.classList.add("shake"); // no points lost
      }
    }
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerup", drop); area.addEventListener("pointercancel", drop); area.addEventListener("pointerleave", drop);

    next();
    return {
      tick: function () {},
      end: function (leftMs) { alive = false; if (drag) { drag.ghost.remove(); drag = null; } if (allDone) tbonus = POINTS.bonusPerSec * Math.max(0, Math.ceil((leftMs || 0) / 1000)); },
      score: function () { return score + tbonus; },
      finished: function () { return allDone; }, doneText: function () { return "All matched!"; },
      got: function () { return Object.keys(matched); },
      stats: function () { return { ranges: ranges, bonus: ranges * POINTS.poster, round2: reached2, tbonus: tbonus }; }
    };
  };
})();
