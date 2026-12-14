/* 5 STEP SYSTEM · app skeleton.
   Flow: screensaver → registration → 5 × (instruction → countdown → game → time's up → reveal → next step)
         → results and leaderboard → thank you → screensaver.
   The 5 games are placeholders (tap targets) so the whole flow, timers, scoring and leaderboard can be tested.
   Plain JavaScript, no build step, no network: open index.html in Chrome (kiosk mode at the booth). */
(function () {
  "use strict";
  var C = window.ZO_CONFIG, T = window.ZO_CONTENT;
  var stage = document.getElementById("stage");
  var LOGO = "assets/logos/ZO_Wordmark_Black.svg";

  /* ---------- helpers ---------- */
  function $(sel, root) { return (root || stage).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || stage).querySelectorAll(sel)); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function el(html) { var d = document.createElement("div"); d.innerHTML = html.trim(); return d.firstChild; }
  function ordinal(n) { var s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
  function today() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  // Per-game length (Yael, 2026-12-09: games 1 and 2 last 15 s, the others 20 s): gameSecondsById in config.js
  function gameSeconds() {
    if (fast()) return 6;
    var st = S && T.steps[S.step], by = C.gameSecondsById || {};
    return (st && by[st.id]) || C.gameSeconds;
  }

  function fit() {
    var s = Math.min(window.innerWidth / 2160, window.innerHeight / 3840);
    stage.style.transform = "translate(-50%,-50%) scale(" + s + ")";
  }
  window.addEventListener("resize", fit); fit();

  // Kiosk hygiene: no context menu, no pinch zoom, no text selection.
  ["contextmenu", "gesturestart", "dragstart", "selectstart"].forEach(function (e) { document.addEventListener(e, function (ev) { ev.preventDefault(); }); });
  document.addEventListener("touchmove", function (ev) { if (!ev.target.closest(".opts")) ev.preventDefault(); }, { passive: false });

  /* ---------- timers (all cleared on every screen change) ---------- */
  var timers = [], rafs = [];
  function later(fn, ms) { var id = setTimeout(fn, ms); timers.push(id); return id; }
  function every(fn, ms) { var id = setInterval(fn, ms); timers.push(id); return id; }
  function frame(fn) { var id = requestAnimationFrame(fn); rafs.push(id); return id; }
  function clearTimers() { timers.forEach(function (id) { clearTimeout(id); clearInterval(id); }); rafs.forEach(cancelAnimationFrame); timers = []; rafs = []; }

  /* ---------- storage (local only, survives restarts) ---------- */
  // v2.16 (2026-12-10): a copy in memory as well, so when the browser blocks or loses storage (shared preview pages,
  // private windows, a full disk) the session still counts and the player still finds themself on the leaderboard.
  var mem = {};
  var store = {
    get: function (k, d) {
      if (Object.prototype.hasOwnProperty.call(mem, k)) return JSON.parse(mem[k]);
      try { var v = localStorage.getItem("zo5." + k); return v ? JSON.parse(v) : d; } catch (e) { return d; }
    },
    set: function (k, v) { mem[k] = JSON.stringify(v); try { localStorage.setItem("zo5." + k, mem[k]); } catch (e) { /* storage full or blocked: memory copy kept */ } }
  };
  function fast() { return store.get("fast", false); }

  function saveLead(p) {
    var leads = store.get("leads", {}), key = p.email.toLowerCase(), now = Date.now();
    var l = leads[key] || { email: p.email, firstSeen: now, plays: 0 };
    l.username = p.username; l.country = p.country; l.consent = p.consent; l.lastSeen = now; l.plays += 1;
    leads[key] = l; store.set("leads", leads);
  }
  function logSession(s) { var all = store.get("sessions", []); all.push(s); store.set("sessions", all); }

  // Leaderboard: completed sessions in the current period, one entry per email (best score),
  // ties go to whoever reached the score first.
  function board() {
    var resetAt = store.get("resetAt", 0), day = today(), best = {};
    store.get("sessions", []).forEach(function (s) {
      if (s.status !== "completed" || s.finishedAt < resetAt) return;
      if (C.leaderboardReset === "daily" && s.day !== day) return;
      var k = s.email.toLowerCase(), b = best[k];
      if (!b || s.score > b.score || (s.score === b.score && s.finishedAt < b.finishedAt)) best[k] = s;
    });
    return Object.keys(best).map(function (k) { return best[k]; })
      .sort(function (a, b) { return b.score - a.score || a.finishedAt - b.finishedAt; });
  }

  // Full name (copy review 2026-11-29): stored and exported in full; on screen only first name + last initial ("Sarah M.").
  function pubName(n) {
    var w = String(n || "").trim().split(/\s+/);
    return w.length > 1 ? w[0] + " " + w[w.length - 1].charAt(0).toUpperCase() + "." : w[0] || "";
  }

  // Podium from Yael's leaderboard design (2026-12-09): her white podium photo with today's top 3 names, points
  // and the place numbers on top. Shared by the results screen and the "top 3" screensaver frame.
  // top3 = board entries 0..2, meIdx = the player's index on the board (-1 when not shown).
  // Placeholder players so the podium and the rows are never empty (Yael, 2026-12-09), with the labels from her design:
  // "Username" / "000 points" on the podium, "Example Name" / "0000 Points" in the rows. Never the player, never stored.
  function padBoard(b, n) {
    b = b.slice();
    for (var i = b.length; i < n; i++) b.push({ ph: true, email: "", username: i < 3 ? "Username" : "Example Name", score: i < 3 ? "000" : "0000" });
    return b;
  }
  function shownName(s) { return s.ph ? s.username : pubName(s.username); }
  // Small line trophy above the 1st-place name (Yael, 2026-12-14)
  var TROPHY = '<svg class="ztro" viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M20 8h24v14a12 12 0 0 1-24 0z"/><path d="M20 13H11v4a9 9 0 0 0 9 9"/><path d="M44 13h9v4a9 9 0 0 1-9 9"/>' +
    '<path d="M32 34v10"/><path d="M24 54h16"/><path d="M26 54l2-10h8l2 10"/></svg>';
  function zoPodium(top3, meIdx) {
    top3 = padBoard(top3, 3);
    var h = '<div class="zpod"><img class="zpod-img" src="assets/results/podium.jpg" alt="">';
    [2, 1, 0].forEach(function (k) { // revealed 3rd, 2nd, then 1st
      var s = top3[k];
      h += '<div class="zpod-l zl' + (k + 1) + (k === meIdx ? " me" : "") + (s ? "" : " empty") + '">' + (k === 0 ? TROPHY : "") + '<b>' + (s ? esc(shownName(s)) : "&nbsp;") +
        "</b><span>" + (s ? s.score + " " + esc(T.results.points) : "&nbsp;") + '</span></div><b class="zpod-n zn' + (k + 1) + '"><i>' + (k + 1) + "</i></b>"; // <i>: gradient + moving shine (v2.26)
    });
    return h + "</div>";
  }

  /* ---------- session state ---------- */
  var S = null; // { player, step, total, scores[], times[], startedAt, stepStart }
  var current = "";

  function go(name, arg) {
    clearTimers(); closeOverlays();
    if (name === "attract" && isClosed()) name = "closed"; // closed for the day: the screensaver becomes today's leaderboard
    current = name;
    stage.innerHTML = "";
    screens[name](arg);
    stage.appendChild(cornerEl());
    if (name === "attract" || name === "closed") $$(".band .logo", stage).forEach(bindCloseHold);
    poke();
  }

  /* ---------- closed for the day (client, 2026-12-14) ----------
     Staff hold the ZO SKIN HEALTH logo for closeHoldSeconds on the screensaver: a panel asks "Close the game for today?"
     (cancels itself after closeConfirmSeconds). Closed, the screensaver is replaced by today's leaderboard and nobody can
     start a game. The same hold on the closed screen reopens it. Since v2.104 a staff PIN is asked, and the game never
     closes by itself (client: manual only); closeAt stays possible in config.js but is empty.
     The state is kept with the date, so it survives a reload, and the next day the game is open again by itself. */
  function nowHHMM() { var d = new Date(); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }
  function isClosed() {
    var d = today();
    if (store.get("closedDay", "") === d) return true;
    return !!C.closeAt && nowHHMM() >= C.closeAt && store.get("reopenDay", "") !== d;
  }
  function setClosed(v) {
    store.set("closedDay", v ? today() : "");
    store.set("reopenDay", v ? "" : today());
  }
  var ICON_LOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/></svg>';
  function bindCloseHold(node) {
    var t = 0;
    function stop() { clearTimeout(t); t = 0; }
    node.addEventListener("pointerdown", function (e) {
      if (current !== "attract" && current !== "closed") return;
      e.stopPropagation(); // never starts a game
      stop(); t = setTimeout(function () { t = 0; closeConfirm(); }, (C.closeHoldSeconds || 3) * 1000);
    });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) { node.addEventListener(ev, stop); });
  }
  // v2.104 (client, 2026-12-14): the panel asks for a 4-digit staff PIN (closePin, "1234"); the right PIN closes (or reopens)
  // the game at once, a wrong one shakes and clears. Cancel, or closeConfirmSeconds without a key, keeps things as they are.
  function closeConfirm() {
    if ($("[data-ov]")) return;
    var X = T.closed, closing = current !== "closed", code = "";
    stage.classList.add("sg-on");
    var keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "back"].map(function (k) {
      return k ? '<button class="cp-k' + (k === "back" ? " cp-bk" : "") + '" data-p="' + k + '">' + (k === "back" ? "⌫" : k) + "</button>" : "<span></span>"; }).join("");
    var o = el('<div class="overlay sg" data-ov><div class="sg-card cp"><div class="sg-ic">' + ICON_LOCK + '</div><h2 class="sg-t">' + esc(closing ? X.confirmTitle : X.reopenTitle) +
      '</h2><p class="sg-l">' + esc(X.pinLine) + '</p><div class="cp-dots"><i></i><i></i><i></i><i></i></div><div class="cp-pad">' + keys +
      '</div><div class="sg-btns"><button class="sg-b sg-o" data-s>' + esc(X.cancel) + "</button></div></div></div>");
    stage.appendChild(o);
    var auto = 0;
    function arm() { clearTimeout(auto); auto = setTimeout(cancel, (C.closeConfirmSeconds || 10) * 1000); }
    function cancel() { clearTimeout(auto); closeSafeguard(o); }
    function dots() { $$(".cp-dots i", o).forEach(function (d, i) { d.classList.toggle("on", i < code.length); }); }
    arm();
    o.addEventListener("pointerdown", function (e) {
      e.stopPropagation(); arm();
      var b = e.target.closest("[data-p]"); if (!b) return;
      var k = b.getAttribute("data-p");
      if (k === "back") code = code.slice(0, -1); else if (code.length < 4) code += k;
      dots();
      if (code.length === 4) {
        if (code === String(C.closePin)) { clearTimeout(auto); setClosed(closing); go(closing ? "closed" : "attract"); }
        else { var dd = $(".cp-dots", o); dd.classList.remove("bad"); void dd.offsetWidth; dd.classList.add("bad"); code = ""; setTimeout(dots, 350); }
      }
    });
    $("[data-s]", o).addEventListener("click", cancel);
  }
  // the next morning's reopening (and a closeAt time, if one is ever set), while the screensaver or the closed screen is showing
  setInterval(function () {
    if ($("[data-ov]")) return;
    if (current === "attract" && isClosed()) go("closed");
    else if (current === "closed" && !isClosed()) go("attract");
  }, 15000);

  /* ---------- shared bits ---------- */
  function topbar(withExit) {
    // Same header as the game screens (Yael, 2026-11-24): light band with the logo.
    return '<div class="band"><img class="logo" src="' + LOGO + '" alt="ZO Skin Health"><div class="bandr">' +
      (withExit ? '<button class="exit" data-exit>Exit</button>' : "") + "</div></div>";
  }
  function progress(activeIdx, total, allDone) {
    var d = "";
    for (var i = 0; i < 5; i++) d += '<span class="dot ' + (allDone || i < activeIdx ? "done" : i === activeIdx ? "active" : "") + '"></span>';
    return '<div class="progress"><div class="dots">' + d + '</div><div class="total"><span class="meta">Total</span><b class="num" data-total>' + total + "</b></div></div>";
  }
  function bindExit() {
    var b = $("[data-exit]"); if (!b) return;
    b.addEventListener("click", function (e) { e.stopPropagation(); exitConfirm(); });
  }

  /* ---------- idle watch ---------- */
  var lastTouch = Date.now(), idleOpen = false, paused = false;
  // Idle reset only where a player can really walk away (Yael, 2026-11-26: finishing step 1 sometimes went back to the
  // screensaver). Never during a game: it ends by itself in 20 s and the flow moves on to the next step.
  var IDLE_SCREENS = { register: 1, instruction: 1 };
  function poke() { lastTouch = Date.now(); }
  document.addEventListener("pointerdown", poke, true);
  document.addEventListener("pointermove", poke, true); // dragging in a game counts as activity
  setInterval(function () {
    if (!IDLE_SCREENS[current] || idleOpen || paused) return;
    if (Date.now() - lastTouch > C.idleSeconds * 1000) idleWarning();
  }, 250);

  // Safeguard popups (v2.60, Yael 13 Dec): white card on a dark, blurred veil, two real buttons stacked (safe choice on top).
  var ICON_IDLE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5"/><path d="M9.5 2.5h5"/></svg>';
  var ICON_EXIT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4"/><path d="M15 16l4-4-4-4"/><path d="M19 12H9"/></svg>';
  function safeguard(icon, title, lineHtml, stay, leave) {
    stage.classList.add("sg-on");
    return el('<div class="overlay sg" data-ov><div class="sg-card"><div class="sg-ic">' + icon + '</div><h2 class="sg-t">' + esc(title) +
      '</h2><p class="sg-l" data-n>' + lineHtml + '</p><div class="sg-btns"><button class="sg-b sg-p" data-s>' + esc(stay) +
      '</button><button class="sg-b sg-o" data-q>' + esc(leave) + "</button></div></div></div>");
  }
  function closeSafeguard(o) { o.remove(); if (!$(".sg")) stage.classList.remove("sg-on"); } // v2.99: only another popup keeps the blur, not the open country list (client comment 2026-12-14: screen stayed hazy)

  function idleWarning() {
    idleOpen = true; paused = true;
    var n = C.idleCountdownSeconds;
    function rl(k) { return esc(T.idle.restarting).replace("&lt;b&gt;", "<b>").replace("&lt;/b&gt;", "</b>").replace("{n}", k); }
    var o = safeguard(ICON_IDLE, T.idle.title, rl(n), T.idle.stay, T.idle.restart);
    stage.appendChild(o);
    var iv = setInterval(function () {
      n -= 1;
      if (n <= 0) { clearInterval(iv); idleOpen = false; paused = false; abandon("idle"); return; }
      $("[data-n]", o).innerHTML = rl(n);
    }, 1000);
    function stay() { clearInterval(iv); closeSafeguard(o); idleOpen = false; paused = false; poke(); }
    // Tapping anywhere outside the card still continues, as before.
    o.addEventListener("pointerdown", function (e) { e.stopPropagation(); if (!e.target.closest(".sg-card")) stay(); });
    $("[data-s]", o).addEventListener("click", stay);
    $("[data-q]", o).addEventListener("click", function () { clearInterval(iv); idleOpen = false; paused = false; abandon("restart"); });
  }

  function exitConfirm() {
    paused = true;
    var o = safeguard(ICON_EXIT, T.exit.title, esc(T.exit.line), T.exit.stay, T.exit.quit);
    stage.appendChild(o);
    $("[data-s]", o).addEventListener("click", function () { closeSafeguard(o); paused = false; poke(); });
    $("[data-q]", o).addEventListener("click", function () { paused = false; abandon("quit"); });
  }
  function closeOverlays() { $$("[data-ov]").forEach(function (o) { o.remove(); }); stage.classList.remove("sg-on"); idleOpen = false; paused = false; }

  function abandon(reason) {
    if (S) {
      logSession({ status: "abandoned", reason: reason, email: S.player.email, username: S.player.username, country: S.player.country,
        score: C.keepPartialScore ? S.total : 0, stepScores: S.scores, stepTimes: S.times, stepsDone: S.scores.length,
        startedAt: S.startedAt, finishedAt: Date.now(), day: today(), market: C.market });
    }
    S = null; go("attract");
  }

  /* ---------- hidden admin: 5 taps in the top-left corner within 3 s ---------- */
  var cornerTaps = [];
  function cornerEl() {
    var c = el('<div class="hidden-corner"></div>');
    c.addEventListener("pointerdown", function (e) {
      e.stopPropagation(); var now = Date.now();
      cornerTaps = cornerTaps.filter(function (t) { return now - t < 3000; }); cornerTaps.push(now);
      if (cornerTaps.length >= 5) { cornerTaps = []; adminPin(); }
    });
    return c;
  }

  /* ================= SCREENS ================= */
  var screens = {};

  /* 1 · Screensaver (attract loop): 5 frames × 4 s, live top 3 */
  screens.attract = function () {
    S = null;
    // 4 frames built 1:1 from Yael's Figma (2026-11-26). Positions are Figma px on the 2160x3840 stage.
    function txt(lines) {
      return lines.map(function (p) { return '<span class="' + p[1] + '">' + esc(p[0]).split("|").join("<br>") + "</span>"; }).join("");
    }
    var F = {
      a: '<p class="ss-t ss-a-title">{lines}</p><img class="ss-img" src="assets/attract/a-swatches.png" alt="" style="left:456px;top:1640px;width:1282px;height:1430px"><p class="ss-t ss-a-sub">{sub}</p>',
      // Prize reveal (Yael, 2026-12-09, from her reference clip, in the ZO language): a ZO Blue gift box with a silver
      // ribbon drops in, shakes, its lid pops off and the Peptide Eye jar rises out of it with a burst of confetti.
      // The second blue jar on the left was removed (Yael: irrelevant).
      b: '<p class="ss-t ss-big" style="left:245px;top:1016px;width:1035px">{lines}</p>' +
         '<div class="gift"><div class="gift-glow"></div><div class="gift-rim"></div>' +
         '<div class="gift-out"><img src="assets/attract/b-peptide-eye.png" alt=""></div>' +
         '<div class="gift-body"><i class="rib"></i></div>' +
         '<div class="gift-lid"><i class="rib"></i><i class="tail l"></i><i class="tail r"></i><i class="bow l"></i><i class="bow r"></i><i class="knot"></i></div></div>' +
         '<div class="ss-burst mt-burst" style="left:1080px;top:2000px">' + ZO_FX.html({ n: 60, fan: 240, scale: 1.7, size: 1.5, delay: 1.1 }) /* with the lid, v2.111 */ + "</div>",
      c: '<img class="ss-img" src="assets/attract/c-smear.png" alt="" style="left:219px;top:1311px;width:1941px;height:2393px">' +
         '<p class="ss-t ss-c" style="left:204px;top:1086px;width:1180px">{lines}</p>' +
         '<img class="ss-img" src="assets/attract/c-tube.png" alt="" style="left:296px;top:743px;width:1601px;height:2657px">',
      // Preview of the games instead of the gel (Yael, 2026-12-09, from her mock-up): two cards side by side playing
      // short clips of game 1 and game 5 in action. They rise in once ZO\u00ae PROTOCOL has landed; previewFrame() restarts the clips.
      // Yael, 2026-12-09: two sets of clips, swapping every 2.5 s: games 1 + 5, then games 2 + 3 (attractClipSetSeconds).
      // Yael, 2026-12-14: each clip sits in the game's own thin ZO Blue frame (no shadow), with "STEP n" on top in the
      // place of the game's instruction line; the label swaps with its clip.
      d: '<div class="ss-prev2"><figure class="ssv2"><div class="ssv-hd"><span class="sa">Step 1</span><span class="sb">Step 2</span></div><div class="ssv-clip">' +
         '<video class="sa" src="assets/attract/preview-game1.webm" muted loop playsinline preload="auto"></video>' +
         '<video class="sb" src="assets/attract/preview-game2.webm" muted loop playsinline preload="auto"></video></div></figure>' +
         '<figure class="ssv2"><div class="ssv-hd"><span class="sa">Step 5</span><span class="sb">Step 3</span></div><div class="ssv-clip">' +
         '<video class="sa" src="assets/attract/preview-game5.webm" muted loop playsinline preload="auto"></video>' +
         '<video class="sb" src="assets/attract/preview-game3.webm" muted loop playsinline preload="auto"></video></div></figure></div>' +
         '<p class="ss-t ss-d-kick">{kicker}</p><p class="ss-t ss-d" style="left:336px;top:1167px;width:1487px">{lines}</p>',
      // Copy review (2026-11-29): "Race against the clock" with the game's timer bar running down from 20 s
      // Yael, 2026-12-09: the game's real timer bar running down from 12 s, then the "Time's up!" stamp (stamp layer on top)
      t: '<p class="ss-t ss-d ss-mid">{lines}</p><div class="ss-gtimer">' + timerBar(C.gameSeconds, 1) + '</div><div class="ss-cd" data-sscd></div>',
      // "Rank among today's top 3": today's real top 3 rising on a podium
      // confetti bursts over the podium once the bars are up (Yael, 2026-12-09)
      r: '<p class="ss-t ss-d ss-mid">{lines}</p><div class="ss-pod2">{pod}</div><div class="ss-burst mt-burst" style="left:1080px;top:2000px">' + ZO_FX.html({ n: 56, fan: 240, scale: 1.7, size: 1.5, delay: .9 }) /* confetti earlier with the faster 3 s frame (v2.111) */ + "</div>"
    };
    // Same podium as the results screen (Yael, 2026-12-09)
    var podHtml = zoPodium(board().slice(0, 3), -1);
    var framesHtml = (T.attract || []).map(function (f) {
      return '<div class="frame ssf-' + f.id + '">' + F[f.id].replace("{title}", esc(f.title || "").split("|").join("<br>")).replace("{sub}", esc(f.sub || "")).replace("{kicker}", esc(f.kicker || "")).replace("{lines}", f.lines ? txt(f.lines) : "").replace("{pod}", podHtml) + "</div>";
    }).join("");
    var scr = el('<div class="screen attract ss">' +
      topbar(false) + '<div class="frames">' + framesHtml + "</div>" +
      '<div class="regdots attdots"><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span></div>' +
      '<div class="foot attract-foot"><button class="cta">' + esc(T.tapToPlay) + "</button></div></div>");
    // Testing shortcut (Yael, 2026-11-29): jump straight to any mini-game, skipping registration. Off with testMenu: false.
    if (C.testMenu) {
      var tm = el('<div class="testnav"><span>Test a game</span>' + T.steps.map(function (s, k) { return '<button data-tg="' + k + '">' + (k + 1) + "</button>"; }).join("") + "</div>");
      tm.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
      tm.addEventListener("click", function (e) {
        var b = e.target.closest("[data-tg]"); if (!b) return; e.stopPropagation();
        testGame(+b.getAttribute("data-tg"));
      });
      scr.appendChild(tm);
    }
    // Word-by-word text was tried and removed (Yael, 2026-11-29: not fluid, pixel squares). Text appears with its frame again.
    // Images still enter with their own motion (data-fx) and then float.
    // Back on (Yael, 2026-12-09, kinetic typography reference video): every headline word pops in one by one.
    $$(".frame", scr).forEach(function (f) {
      var n = 0;
      $$(".ss-t", f).forEach(function (t) {
        (function wrap(node) {
          [].slice.call(node.childNodes).forEach(function (c) {
            if (c.nodeType === 1) { if (c.tagName !== "BR") wrap(c); return; }
            if (c.nodeType !== 3 || !c.nodeValue.trim()) return;
            var frag = document.createDocumentFragment();
            c.nodeValue.split(/(\s+)/).forEach(function (w) {
              if (!w) return;
              if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
              var o = document.createElement("span"); o.className = "w";
              var inner = document.createElement("span"); inner.className = "wi"; inner.style.setProperty("--d", n++); inner.innerHTML = esc(w).replace("\u00ae", '<sup class="rm">\u00ae</sup>'); // small ® (Yael, 2026-12-09)
              o.appendChild(inner); frag.appendChild(o);
            });
            node.replaceChild(frag, c);
          });
        })(t);
      });
    });
    stage.appendChild(scr);
    var frames = $$(".frame", scr), i = 0;
    function show() {
      frames.forEach(function (f, k) {
        var was = f.classList.contains("on");
        f.classList.toggle("on", k === i);
        if (was && k !== i) { f.classList.add("out"); later(function () { f.classList.remove("out"); }, 800); } // words leave upwards
      });
    }
    // Frame lengths: 4 s each; the timer frame is longer (attractTimerFrameSeconds) so the timer and the Time's up stamp both show (2026-12-09).
    function frameMs(k) {
      var id = (/\bssf-([a-z])\b/.exec(frames[k].className) || [])[1], by = C.attractFrameSecondsById || {};
      if (by[id]) return by[id] * 1000; // a longer frame for the zoom-through (Yael, 2026-12-09)
      return (id === "t" ? (C.attractTimerFrameSeconds || 3) : C.attractFrameSeconds) * 1000;
    }
    // Zoom-through (Yael, 2026-12-09, from her reference video): on these frames the key word zooms through the screen
    // after the headline is built, and the frame cuts on it.
    (C.attractZoomFrames || []).forEach(function (id) { var f = $(".ssf-" + id, scr); if (f) f.classList.add("zoomthru"); });
    // Zoom-in (Yael, 2026-12-09, second reference clip): the key word starts giant and shrinks into place, then the lead words pop in.
    (C.attractZoomInFrames || []).forEach(function (id) { var f = $(".ssf-" + id, scr); if (f) f.classList.add("zoomin"); });
    // Pull-out (Yael, 2026-12-09, third reference clip): the whole headline starts giant, centred on its key word, and the
    // view pulls back until the full sentence sits in place. The zoom origin is the key word's centre, measured when shown.
    (C.attractPullOutFrames || []).forEach(function (id) { var f = $(".ssf-" + id, scr); if (f) f.classList.add("pullout"); });
    function aimPull(f) {
      var p = $(".ss-t", f), k = p && $(".blue", p); if (!k) return;
      p.style.transformOrigin = (k.offsetLeft + k.offsetWidth / 2) + "px " + (k.offsetTop + k.offsetHeight / 2) + "px";
    }
    function timerFrame(f) {
      // Yael, 2026-12-09: the game's timer bar starts at 12 s and empties smoothly (no steps) to 0 in about 2 s,
      // the number counting down with it, then the game's "Time's up!" stamp lands on it and shakes.
      var cd = $("[data-sscd]", f); if (!cd) return;
      var from = C.attractTimerStart || 12, k = 1 / (C.attractTextSpeed || 1), run = (C.attractTimerDemoSeconds || 2) * 1000 * k, fill = $("[data-fill]", f);
      fill.style.transition = "none"; setTimer(f, from, from / C.gameSeconds, false); cd.innerHTML = ""; f.classList.remove("tzero");
      later(function () {
        if (!f.classList.contains("on")) return;
        void fill.offsetWidth; fill.style.transition = "width " + run + "ms linear"; fill.style.width = "0%";
        var t0 = performance.now();
        (function count() {
          if (!f.classList.contains("on")) return;
          var left = Math.max(0, from * (1 - (performance.now() - t0) / run));
          tickNum(f, String(Math.ceil(left)).padStart(2, "0"));
          if (left > 0) requestAnimationFrame(count); else f.classList.add("tzero"); // ends on a blue 00 (Yael, 2026-12-09)
        })();
      }, 150 * k);
      later(function () {
        if (!f.classList.contains("on")) return;
        cd.innerHTML = '<div class="stamp ss-stamp" data-t="' + esc(T.game.timesUp) + '">' + esc(T.game.timesUp) + "</div>"; slow(cd);
      }, (150 + 100) * k + run);
    }
    // All screensaver text animations run at attractTextSpeed (Yael, 2026-12-09: slower, 1.5x longer): every CSS animation
    // in the frame that just came in gets this playback rate, durations and delays alike.
    var RATE = C.attractTextSpeed || 1;
    function slow(f) { if (RATE === 1 || !f.getAnimations) return; getComputedStyle(f).opacity; f.getAnimations({ subtree: true }).forEach(function (a) { a.playbackRate = RATE; }); }
    // The pair that swaps in starts from its first frame (Yael 2026-12-10: games 2 and 3 used to appear near their end)
    function restartShown(box) {
      $$(box.classList.contains("setb") ? "video.sb" : "video.sa", box).forEach(function (v) { try { v.currentTime = 0; var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} });
    }
    function previewFrame(f, frameLen) {
      $$("video", f).forEach(function (v) { try { v.currentTime = 0; var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} });
      var box = $(".ss-prev2", f); if (!box) return;
      box.classList.remove("setb");
      // first swap 2.5 s after the cards have risen in (1.6 s of CSS, slowed by attractTextSpeed)
      var setMs = (C.attractClipSetSeconds || 2.5) * 1000, rise = 450 / (RATE || 1); // the clip cards start rising at 0.45 s of CSS (v2.107)
      var t = rise + setMs; // no swap in the frame's last second, so the clips never flick just before the next frame
      (function swap(ms) { if (t > frameLen - 1000) return; later(function () { if (!f.classList.contains("on")) return; box.classList.toggle("setb"); restartShown(box); t += setMs; swap(setMs); }, ms); })(t);
    }
    function nextFrame() { if (frames[i].classList.contains("pullout")) aimPull(frames[i]); show(); slow(frames[i]); timerFrame(frames[i]); previewFrame(frames[i], frameMs(i)); later(function () { i = (i + 1) % frames.length; nextFrame(); }, frameMs(i)); }
    nextFrame();
    // The 1 to 5 circles run on their own, slower loop, detached from the frames (Yael, 2026-12-09; before, they
    // restarted with every frame). The current step is solid blue, the steps already passed turn light lilac,
    // the next ones stay white with a blue outline; after step 5 they hold one beat, then start again from 1.
    var dots = $$(".attdots span", scr), dk = -1, stepMs = (C.attractStepperSeconds || 1.2) * 1000;
    function stepDots() {
      dk = (dk + 1) % (dots.length + 1);
      if (dk === dots.length) return; // hold on 5 for one beat
      dots.forEach(function (d, k) { d.className = k < dk ? "done" : k === dk ? "on" : ""; });
    }
    stepDots();
    every(stepDots, stepMs);
    scr.addEventListener("pointerdown", function (e) {
      var r = stage.getBoundingClientRect(), k = 2160 / r.width;
      var rp = el('<div class="ripple"></div>'); rp.style.left = (e.clientX - r.left) * k + "px"; rp.style.top = (e.clientY - r.top) * k + "px";
      stage.appendChild(rp);
      later(function () { go("register"); }, 350);
    }, { once: true });
  };

  /* 2 · Registration: username, email, country, consent, custom keyboard */
  var ICONS = {
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2.5" y="5" width="19" height="14" rx="1.5"/><path d="M3 6l9 7 9-7"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18"/></svg>'
  };
  var BAD = ["fuck", "shit", "bitch", "cunt", "dick", "pussy", "nazi", "merde", "putain", "puta", "cazzo", "scheisse"];
  screens.register = function () {
    var f = { username: "", email: "", country: "", consent: false }, active = "username", shift = false, tried = false;
    var R = T.register;
    var scr = el('<div class="screen">' + topbar(true) +
      // Layout from Yael's design (2026-11-25): 5 step circles, prize line, big title, grey fields with icons, round consent tick.
      '<div class="reg2">' +
        '<div class="regdots"><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span></div>' +
        (R.prize ? '<p class="regprize">' + esc(R.prize) + "</p>" : '<div class="regprize-gap"></div>') +
        '<h1 class="regtitle">' + esc(R.title) + "</h1>" +
        '<div class="rfields">' +
          rfield("username", ICONS.user) + rfield("email", ICONS.mail) + rfield("country", ICONS.globe) +
          '<div class="consent rc" data-consent><div class="box round"></div><div><p class="ctext">' + esc(R.consent) + '</p><p class="disc" data-disc></p></div></div><div class="errmsg" data-e="consent"></div>' +
          (R.required ? '<p class="reqline">' + esc(R.required) + "</p>" : "") +
        "</div>" +
      "</div>" +
      // main button: same full-width ZO Blue button as the rest of the app, right above the keyboard
      '<div class="regfoot"><button class="cta" data-start>' + esc(R.start) + "</button></div>" +
      '<div class="kb" data-kb></div></div>');
    stage.appendChild(scr); bindExit();

    function rfield(k, icon) {
      // Country shows a dropdown arrow (copy review 2026-11-29)
      var chev = k === "country" ? '<span class="chev"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></span>' : "";
      return '<div class="field rf" data-f="' + k + '"><span class="ic">' + icon + '</span><div class="val"></div>' + chev + '</div><div class="errmsg" data-e="' + k + '"></div>';
    }
    function disclaimer() { return T.disclaimers.byCountry[f.country] || T.disclaimers.default || ""; }
    function errors() {
      var e = {};
      var u = f.username.trim();
      if (u.length < C.usernameMin || u.length > C.usernameMax) e.username = R.errors.username;
      else if (BAD.some(function (w) { return u.toLowerCase().indexOf(w) >= 0; })) e.username = R.errors.usernameBad;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email)) e.email = R.errors.email;
      if (!f.country) e.country = R.errors.country;
      if (!f.consent) e.consent = R.errors.consent;
      return e;
    }
    function render() {
      var e = errors();
      $$(".field", scr).forEach(function (fd) {
        var k = fd.getAttribute("data-f"), v = f[k];
        fd.classList.toggle("active", k === active);
        fd.classList.toggle("err", tried && !!e[k]);
        var ph = k === "username" ? R.usernameHint : k === "email" ? R.emailHint : R.countryHint;
        if (k === "country" && listO) { v = q; if (!q && f.country) ph = f.country; } // while typing, the box shows the search text
        $(".val", fd).innerHTML = v ? esc(v) : '<span class="ph">' + esc(ph) + "</span>";
      });
      ["username", "email", "country", "consent"].forEach(function (k) { $('[data-e="' + k + '"]', scr).textContent = tried && e[k] ? e[k] : ""; });
      $(".box", scr).classList.toggle("on", f.consent);
      $("[data-disc]", scr).textContent = disclaimer();
      $("[data-start]", scr).classList.toggle("dim", Object.keys(e).length > 0);
      keyboard();
    }
    function keyboard() {
      var kb = $("[data-kb]", scr);
      if (!active || (active === "country" && !listO)) { kb.style.visibility = "hidden"; return; }
      kb.style.visibility = "visible";
      var h = "";
      if (active === "country") { // typing filters the country list (copy review 2026-11-29)
        ["qwertyuiop", "asdfghjkl", "zxcvbnm"].forEach(function (r, ri) {
          h += '<div class="r">' + r.split("").map(function (c) { return '<button class="key" data-k="' + c + '">' + c + "</button>"; }).join("") +
            (ri === 2 ? '<button class="key w" data-k="back">\u232b</button>' : "") + "</div>";
        });
        h += '<div class="r"><button class="key w sp" data-k="space">space</button><button class="key w blue" data-k="done">Done</button></div>';
        kb.innerHTML = h; return;
      }
      var rows = ["1234567890", "qwertyuiop", "asdfghjkl", "zxcvbnm"];
      rows.forEach(function (r, ri) {
        h += '<div class="r">';
        if (ri === 3 && active === "username") h += '<button class="key w" data-k="shift">' + (shift ? "ABC" : "abc") + "</button>";
        r.split("").forEach(function (c) { var ch = shift && active === "username" ? c.toUpperCase() : c; h += '<button class="key" data-k="' + ch + '">' + ch + "</button>"; });
        if (ri === 3) h += '<button class="key w" data-k="back">⌫</button>';
        h += "</div>";
      });
      h += '<div class="r">' + (active === "email" ? '<button class="key w" data-k="@">@</button><button class="key" data-k=".">.</button><button class="key w" data-k=".com">.com</button><button class="key w xw" data-k="@gmail.com">@gmail.com</button>' +
          '<button class="key" data-k="_">_</button><button class="key" data-k="-">-</button>'
        : '<button class="key" data-k="-">-</button><button class="key w sp" data-k="space">space</button>') + // space bar for the full name (copy review 2026-11-29)
        '<button class="key w blue" data-k="next">Next</button></div>';
      kb.innerHTML = h;
    }
    scr.addEventListener("pointerdown", function (e) {
      var key = e.target.closest("[data-k]");
      if (key) {
        e.preventDefault();
        var k = key.getAttribute("data-k");
        if (active === "country" && listO) { // typing in the country box filters the dropdown under it
          if (k === "done") return closeCountries();
          if (k === "back") q = q.slice(0, -1);
          else if (k === "space") { if (q && q.slice(-1) !== " ") q += " "; }
          else if (q.length < 30) q += (!q || q.slice(-1) === " ") ? k.toUpperCase() : k;
          // a full country name typed out counts as picked
          var exact = T.countries.filter(function (c) { return c.toLowerCase() === q.trim().toLowerCase(); })[0];
          if (exact) f.country = exact;
          render(); return listFilter();
        }
        if (k === "shift") shift = !shift;
        else if (k === "space") { if (active === "username" && f.username && f.username.slice(-1) !== " " && f.username.length < C.usernameMax) f.username += " "; }
        else if (k === "back") f[active] = f[active].slice(0, -1);
        else if (k === "next") active = active === "username" ? "email" : "country";
        else {
          var max = active === "username" ? C.usernameMax : 80;
          if (k.charAt(0) === "@" && f[active].indexOf("@") >= 0) f[active] = f[active].slice(0, f[active].indexOf("@")); // one @ only
          // the name starts each word with a capital letter (copy review 2026-11-29)
          if (active === "username" && /^[a-z]$/.test(k) && (!f.username || f.username.slice(-1) === " ")) k = k.toUpperCase();
          if (f[active].length + k.length <= max) f[active] += active === "email" ? k.toLowerCase() : k;
        }
        if (active === "country") return openCountries();
        return render();
      }
      if (listO) return; // while the list is open, only the keyboard and the list react
      var fd = e.target.closest("[data-f]");
      if (fd) { active = fd.getAttribute("data-f"); if (active === "country") return openCountries(); return render(); }
      if (e.target.closest("[data-consent]")) { f.consent = !f.consent; return render(); }
      if (e.target.closest("[data-start]")) {
        tried = true;
        if (Object.keys(errors()).length) {
          render();
          // Wrong fields (Yael, 2026-12-10): the field outline and its message turn ZO Blue and shake, on every tap of Start
          $$(".field.err, .errmsg:not(:empty)", scr).forEach(function (x) { x.classList.remove("shake"); void x.offsetWidth; x.classList.add("shake"); });
          return;
        }
        var p = { username: f.username.trim(), email: f.email.trim(), country: f.country, consent: true };
        saveLead(p);
        S = { player: p, step: 0, total: 0, scores: [], times: [], startedAt: Date.now() };
        return go("instruction");
      }
    });
    // Country (Yael, 2026-11-29): the field is a typing box. Tapping it opens the keyboard and a dropdown right under
    // the box; each letter typed narrows the dropdown, and a tap on a country picks it and closes the dropdown.
    // Only a tap that starts AND ends inside the dropdown picks a country (2026-11-26), so a scroll never picks one.
    // A tap anywhere else, or Done on the keyboard, closes the dropdown and keeps the country picked before.
    var listO = null, listBg = null, q = "";
    function listFilter() {
      if (!listO) return;
      var n = 0, s = q.trim().toLowerCase();
      $$(".opt", listO).forEach(function (x) {
        var c = x.getAttribute("data-c"), lc = c.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""), /* accents ignored: "cote" finds Côte d'Ivoire (v2.97) */ ok = !s || lc.indexOf(s) === 0 || lc.indexOf(" " + s) >= 0;
        x.style.display = ok ? "" : "none"; if (ok) n++;
        x.classList.toggle("on", c === f.country);
        // the letters typed so far are shown in bold
        var at = s ? (lc.indexOf(s) === 0 ? 0 : lc.indexOf(" " + s) + 1) : -1;
        x.innerHTML = ok && at >= 0 ? esc(c.slice(0, at)) + "<b>" + esc(c.slice(at, at + s.length)) + "</b>" + esc(c.slice(at + s.length)) : esc(c);
      });
      $("[data-none]", listO).style.display = n ? "none" : "";
      listO.scrollTop = 0;
    }
    function closeCountries() {
      if (!listO) return;
      listO.parentNode.removeChild(listO); listBg.parentNode.removeChild(listBg);
      listO = listBg = null; q = ""; active = ""; render();
    }
    function openCountries() {
      if (listO) return;
      q = "";
      var o = el('<div class="dd" data-ov>' +
        T.countries.map(function (c) { return '<div class="opt" data-c="' + esc(c) + '">' + esc(c) + "</div>"; }).join("") +
        '<div class="lnone" data-none style="display:none">' + esc(R.countryNone || "No country found") + "</div></div>");
      listO = o; active = "country"; render();
      // place it right under the country box, down to the top of the keyboard
      var sr = stage.getBoundingClientRect(), sc = sr.height / 3840 || 1;
      var fr = $('[data-f="country"]', scr).getBoundingClientRect(), kbH = $("[data-kb]", scr).offsetHeight;
      o.style.left = Math.round((fr.left - sr.left) / sc) + "px";
      o.style.width = Math.round(fr.width / sc) + "px";
      o.style.top = Math.round((fr.bottom - sr.top) / sc + 16) + "px";
      o.style.maxHeight = Math.max(300, 3840 - kbH - 40 - parseInt(o.style.top, 10)) + "px"; // shrinks to the matches, never under the keyboard
      var bg = el('<div class="listbg"></div>'), bgDown = false;
      bg.addEventListener("pointerdown", function (e) { e.stopPropagation(); bgDown = true; });
      bg.addEventListener("pointerup", function (e) { e.stopPropagation(); if (bgDown) closeCountries(); });
      bg.style.bottom = kbH + "px";
      listBg = bg;
      stage.appendChild(bg); stage.appendChild(o); listFilter();
      var startY = 0, moved = false, down = false;
      o.addEventListener("pointerdown", function (e) { e.stopPropagation(); startY = e.clientY; moved = false; down = true; });
      o.addEventListener("pointermove", function (e) { if (Math.abs(e.clientY - startY) > 12) moved = true; });
      o.addEventListener("pointerup", function (e) {
        if (!down || moved) return; down = false; // only a full tap that started inside the dropdown counts
        var c = e.target.closest("[data-c]"); if (!c) return;
        f.country = c.getAttribute("data-c");
        $$(".opt", o).forEach(function (x) { x.classList.toggle("on", x === c); });
        later(closeCountries, 220);
      });
    }
    render();
  };

  /* Step layout (Yael's design, 2026-11-24): light band with logo, blue step card with the
     step name and 5 numbered circles, a bordered content box with the ZO watermark,
     and one bottom element (START button or timer bar). Used by every screen of a step. */
  function shell(o) {
    var st = T.steps[S.step], c = "";
    for (var i = 0; i < 5; i++) c += '<span class="c' + (i < S.step ? " done" : i === S.step ? " on" : "") + '">' + (i + 1) + "</span>";
    // Header (Yael, 2026-11-26): big short name, a small thin ®, the long name small next to it, tagline below.
    var sub = st.tagline;
    var sn = esc(st.short).replace("®", '<sup class="rmark">®</sup>') +
      (st.short !== st.name ? '<span class="snx">' + esc(st.headName || st.name) + "</span>" : "");
    return '<div class="screen shell">' +
      '<div class="band"><img class="logo" src="' + LOGO + '" alt="ZO Skin Health"><div class="bandr">' +
        '<span class="meta">Total <b class="num" data-total>' + (o.total != null ? o.total : S.total) + "</b></span>" +
        (o.exit ? '<button class="exit" data-exit>Exit</button>' : "") + "</div></div>" +
      '<div class="stepcard"><div class="' + (o.sweep ? "sweep" : "") + '"><div class="sn">' + sn + '</div><div class="sub">' + esc(sub) + "</div></div>" +
        '<div class="circles">' + c + "</div></div>" +
      '<div class="gbox" data-box>' + (o.box || "") + "</div>" +
      '<div class="foot">' + (o.foot || "") + "</div></div>";
  }
  // Goal copy: **word** = bold, a line break = new line on the big instruction. The small header shows it plain.
  function goalRich(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\n/g, "<br>"); }
  // Optional per-step size for the big instruction (step.goalSize, px); the docked header line ignores it.
  function bigSize(st) { return st.goalSize ? ' style="--gs:' + st.goalSize + 'px"' : ""; }
  // Instruction text built word by word (Yael, 2026-12-09): each word in its own span with its index; bold kept.
  function goalWords(s) {
    var n = 0;
    return String(s).split("\n").map(function (line) {
      return line.split(/(\*\*.+?\*\*)/).map(function (seg) {
        var b = /^\*\*.+\*\*$/.test(seg), t = b ? seg.slice(2, -2) : seg;
        var w = t.split(/(\s+)/).map(function (x) { return /^\s*$/.test(x) ? x : '<span class="gw" style="--i:' + (n++) + '">' + esc(x) + "</span>"; }).join("");
        return b ? "<strong>" + w + "</strong>" : w;
      }).join("");
    }).join("<br>");
  }
  function goalPlain(s) { return esc(String(s).replace(/\*\*/g, "").replace(/\s*\n\s*/g, " ")); }
  // The header instruction keeps the same size in every game (50 px) and wraps to 2 lines when it is long
  // (Yael, 2026-11-26; replaces the 2026-11-25 shrink-to-one-line rule).
  function fitHead(scr) {}
  function boxhead(left, right) {
    return '<div class="boxhead"><span>' + left + "</span>" + (right != null ? "<span>" + right + "</span>" : "") + "</div>";
  }
  function timerBar(secs, frac) {
    var n = String(secs).padStart(2, "0");
    return '<div class="timer" data-timer><span class="tnum" data-tn>' + n + '</span><div class="fill" data-fill style="width:' + (frac * 100) + '%"><span class="tnum" data-tn>' + n + "</span></div></div>";
  }
  // Timer number: on 3, 2 and 1 it beats (grows and shrinks) to add intensity as time runs out (Yael, 2026-12-10)
  function tickNum(scope, n) {
    $$("[data-tn]", scope).forEach(function (e) {
      if (e.textContent === n) return;
      e.textContent = n;
      e.classList.remove("beat");
      if (n === "03" || n === "02" || n === "01") { void e.offsetWidth; e.classList.add("beat"); }
    });
  }
  function setTimer(scr, secs, frac, warn) {
    var n = String(secs).padStart(2, "0");
    tickNum(scr, n);
    $("[data-fill]", scr).style.width = Math.max(0, frac * 100) + "%";
    $("[data-timer]", scr).classList.toggle("warn", warn);
  }

  /* 3 · Step instruction (player-paced) */
  screens.instruction = function () {
    var st = T.steps[S.step];
    var hello = ""; // no "Hi {username}" greeting (removed by Yael, 2026-11-25)
    var scr = el(shell({ exit: true, sweep: S.step > 0,
      // Instruction text large, black and centred (Yael, 2026-11-24); it shrinks into the box header when the game starts.
      box: '<div class="bigins words"' + bigSize(st) + '>' + hello + goalWords(st.goal) + "</div>" + ((window.ZO_HINTS || {})[st.id] ? window.ZO_HINTS[st.id](st) :
        '<div class="hand"></div><p class="hintcap">' + esc(st.hint) + '</p><span class="badge boxbadge">Gesture hint placeholder · ' + esc(st.game) + "</span>"),
      foot: '<button class="cta" data-go>Start</button>' }));
    stage.appendChild(scr); bindExit();
    $("[data-go]", scr).addEventListener("click", function () { go("countdown"); });
  };

  /* 4 · Countdown 3, 2, 1, GO! (inside the game box) */
  screens.countdown = function () {
    var st = T.steps[S.step];
    var scr = el(shell({ box: boxhead(goalPlain(st.hint || st.goal), "0 pts").replace('class="boxhead"', 'class="boxhead hide"') +
      '<div class="bigins words still" data-big' + bigSize(st) + '>' + goalWords(st.goal) + '</div><div class="overlay" data-cd></div>', foot: timerBar(gameSeconds(), 1) }));
    scr.classList.add("still"); // same layout as the instruction screen: no slide-in, so the text does not jump
    stage.appendChild(scr); fitHead(scr);
    var o = $("[data-cd]", scr), seq = [];
    for (var n = C.countdownSeconds; n >= 1; n--) seq.push(String(n));
    seq.push("GO!");
    // the big instruction shrinks and moves up into the box header, then the countdown runs
    var big = $("[data-big]", scr), head = $(".boxhead", scr), DOCK = 900;
    // Smooth hand-over (Yael, 2026-11-29): the big text never re-wraps or changes font. It glides up and scales down
    // as one block (transform only) towards the header line, fading out, while the header line fades in under it.
    later(function () {
      var hs = head.firstChild, b = big.getBoundingClientRect(), h = hs.getBoundingClientRect();
      var k = Math.max(0.2, Math.min(1, h.height / b.height)), dx = (h.left + h.width / 2) - (b.left + b.width / 2), dy = h.top - b.top;
      var ez = "cubic-bezier(.45,0,.2,1)", f = stage.getBoundingClientRect().width / stage.offsetWidth || 1;
      big.style.transformOrigin = "50% 0";
      big.animate([{ transform: "translate(0,0) scale(1)", opacity: 1 }, { transform: "translate(" + dx / f + "px," + dy / f + "px) scale(" + k + ")", opacity: 0 }],
        { duration: DOCK - 40, easing: ez, fill: "forwards" });
      head.classList.remove("hide"); head.animate([{ borderBottomColor: "transparent" }, { borderBottomColor: "transparent", offset: 0.4 }, { borderBottomColor: getComputedStyle(head).borderBottomColor }], { duration: DOCK - 40 });
      hs.animate([{ opacity: 0, transform: "translateY(24px)" }, { opacity: 0, offset: 0.55 }, { opacity: 1, transform: "none" }], { duration: DOCK - 40, easing: ez });
      if (hs.nextSibling) hs.nextSibling.animate([{ opacity: 0 }, { opacity: 0, offset: 0.5 }, { opacity: 1 }], { duration: DOCK - 40 });
    }, 40);
    seq.forEach(function (txt, k) { later(function () { o.innerHTML = '<div class="count">' + txt + "</div>"; }, DOCK + k * 800); });
    later(function () { S.stepStart = Date.now(); go("game"); }, DOCK + seq.length * 800);
  };

  /* 5 · Mini-game (placeholder): tap targets for N seconds */
  screens.game = function () {
    var st = T.steps[S.step], dur = gameSeconds() * 1000, left = dur, score = 0, last = performance.now(), spawnAcc = 0;
    var G = (window.ZO_GAMES || {})[st.id], mod = null;
    S.got = null; S.stats = null; // names the player caught or matched, for the summary highlight (Yael 2026-12-01)
    var scr = el(shell({ exit: true,
      box: boxhead(goalPlain(st.hint || st.goal), '<b data-ss>0</b> pts') + (G ? "" : '<span class="badge boxbadge">Game ' + (S.step + 1) + " · " + esc(st.game) + " · placeholder: tap blue +10, grey −5</span>"),
      foot: timerBar(gameSeconds(), 1) }));
    scr.classList.add("still");
    stage.appendChild(scr); bindExit(); fitHead(scr);
    var area = $("[data-box]", scr);

    function floatText(x, y, txt, neg) {
      var f = el('<div class="float' + (neg ? " neg" : "") + '">' + txt + "</div>");
      f.style.left = x + "px"; f.style.top = y + "px"; area.appendChild(f); later(function () { f.remove(); }, 800);
    }
    function spawn() {
      var bad = Math.random() < 0.3, w = area.clientWidth, h = area.clientHeight;
      var t = el('<div class="target' + (bad ? " bad" : "") + '">' + (bad ? "−5" : "+10") + "</div>");
      var x = 220 + Math.random() * (w - 440), y = 520 + Math.random() * (h - 900);
      t.style.left = x + "px"; t.style.top = y + "px"; area.appendChild(t);
      var life = later(function () { t.classList.add("gone"); later(function () { t.remove(); }, 260); }, 1500);
      t.addEventListener("pointerdown", function (e) {
        e.stopPropagation(); if (paused || t.classList.contains("hit")) return;
        clearTimeout(life); t.classList.add("hit"); later(function () { t.remove(); }, 360);
        var pts = bad ? C.scoring.placeholderMiss : C.scoring.placeholderHit;
        score = Math.max(0, score + pts); $("[data-ss]", scr).textContent = score;
        floatText(x, y - 200, (pts > 0 ? "+" : "−") + Math.abs(pts), pts < 0);
      });
    }
    var holdLeft = 0; // a game can hold its own timer for a moment (game 3 "ROUND 2" tag, Yael 2026-12-13)
    if (G) mod = G({ area: area, step: st, duration: dur, later: later, float: floatText,
      isPaused: function () { return paused; }, hold: function (ms) { holdLeft = Math.max(holdLeft, ms); },
      toLocal: function (e) { var r = area.getBoundingClientRect(), k = area.offsetWidth / r.width; return { x: (e.clientX - r.left) * k - 4, y: (e.clientY - r.top) * k - 4 }; } });
    function tick(now) {
      var dt = Math.min(50, now - last); last = now;
      if (!paused) {
        if (holdLeft > 0) holdLeft -= dt; else left -= dt;
        if (mod) {
          mod.tick(dt, dur - left);
          if (mod.finished && mod.finished()) { mod.end(left); score = mod.score(); S.got = mod.got ? mod.got() : null; S.stats = mod.stats ? mod.stats() : null; $("[data-ss]", scr).textContent = score; return timesUp(score, (mod.doneText && mod.doneText()) || T.game.perfect); }
          if (mod.score() !== score) { score = mod.score(); $("[data-ss]", scr).textContent = score; }
        }
        else { spawnAcc += dt; if (spawnAcc > 650) { spawnAcc = 0; spawn(); } }
        setTimer(scr, Math.max(0, Math.ceil(left / 1000)), left / dur, left <= 5000);
        if (left <= 0) { if (mod) { mod.end(); score = mod.score(); S.got = mod.got ? mod.got() : null; S.stats = mod.stats ? mod.stats() : null; $("[data-ss]", scr).textContent = score; } return timesUp(score); }
      }
      frame(tick);
    }
    frame(tick);
  };

  function timesUp(score, msg) {
    current = "timesup"; clearTimers();
    $$(".target").forEach(function (t) { t.style.pointerEvents = "none"; });
    var o = el('<div class="overlay"><div class="stamp" data-t="' + esc(msg || T.game.timesUp) + '">' + esc(msg || T.game.timesUp) + "</div></div>"); // data-t feeds the outline layers of the game tag (2026-12-10)
    $("[data-box]").appendChild(o);
    S.scores.push(score); S.times.push(Date.now() - S.stepStart);
    later(function () { go("reveal", score); }, C.timesUpMs);
  }

  /* 6 · Step reveal: points fly into the total, then the step's products */
  screens.reveal = function (score) {
    var st = T.steps[S.step], before = S.total; S.total += score;
    var last = S.step === 4, label = last ? T.game.seeResults : T.game.nextStep;
    // packshot for each product name, when the step has one (Yael, 2026-11-29: show the real products in the summary)
    var shots = {};
    [].concat.apply([], (st.products || []).map(function (p) { return Array.isArray(p) ? p : [p]; }))
      .concat((st.pairs || []).map(function (p) { return { name: p.product, img: p.img }; }))
      .forEach(function (p) { if (p && p.name && p.img) shots[p.name] = p.img; });
    // Games GSR, Correct and Protect (steps 1, 3 and 5 since 2026-12-02; Yael 2026-12-01): every product is listed, the ones caught or matched are highlighted, the rest dimmed.
    var got = Array.isArray(S.got) ? S.got : null;
    function hl(name) { return got ? (got.indexOf(name) >= 0 ? " got" : " miss") : ""; }
    // All summaries (Yael, 2026-12-10): the products caught or matched come first, then the ones missed (stable order otherwise).
    function gotFirst(list, nameOf) {
      if (!got) return list;
      return list.map(function (x, i) { return { x: x, i: i, m: got.indexOf(nameOf(x)) >= 0 ? 0 : 1 }; })
        .sort(function (a, b) { return a.m - b.m || a.i - b.i; }).map(function (o) { return o.x; });
    }
    // Step 1 summary, Yael's pick of idea A (2026-12-10): points wheel on the left, two tags stacked on its right,
    // then each category's products as badges that land one by one (caught first, then the missed ones dimmed). No journey strip.
    // v2.102 (client comment 2026-12-14): the products fall more than once, so "9 of 9" (each product caught at least once)
    // could show next to missed drops; a second tag now gives the products missed
    if (S.step === 0 && got && Object.keys(shots).length) {
      var all1 = [].concat.apply([], st.reveal.map(function (c) { return c.items; })), n1 = all1.filter(function (n) { return got.indexOf(n) >= 0; }).length, ms = (S.stats && S.stats.missed) || 0;
      // v2.117 (client comment 2026-12-14: "9 of 9 caught" read wrong next to a miss, since products fall more than once):
      // the tags count drops, not product kinds: every product caught (repeats included) and every product missed
      var nc = (S.stats && S.stats.caught != null) ? S.stats.caught : n1;
      return revealBadges(st, score, before, label, last, shots, got, gotFirst, { tags: ["<b>" + nc + "</b> " + (nc === 1 ? "product" : "products") + " caught"].concat(ms ? ["<b>" + ms + "</b> missed"] : []) });
    }
    // Step 2 summary in the same design (Yael, 2026-12-10): the wheel fills to the coverage reached, the tags give the
    // coverage and the time bonus, and the badges are the products applied (first), then any not used (dimmed).
    if (S.step === 1 && got && Object.keys(shots).length) {
      var cv = S.stats || { pct: 0, bonus: 0 };
      return revealBadges(st, score, before, label, last, shots, got, gotFirst, { frac: cv.pct / 100,
        tags: ["<b>" + cv.pct + "%</b> skin covered"].concat(cv.bonus ? ["<b>+" + cv.bonus + "</b> time bonus"] : []) });
    }
    // Step 3 summary in the same design (Yael, 2026-12-10): the wheel fills to the pairs matched, the tags give the pairs
    // and the time bonus, and each product is a badge with its concern above its name (matched first, then missed).
    if (S.step === 2 && got && (st.pairs || []).length) {
      var mb = (S.stats && S.stats.bonus) || 0, prs = st.pairs, nm = prs.filter(function (q) { return got.indexOf(q.product) >= 0; }).length;
      var sub = {}; prs.forEach(function (q) { sub[q.product] = q.concern; });
      // v2.103 (client comment 2026-12-14): the summary follows the client order, the same as the cards in the game
      // (Anti-Aging, Brightening, Acne, Redness); v2.105 (Yael): matched pairs first, then the missed ones, each group in that order
      var cOrd = []; prs.forEach(function (q) { if (cOrd.indexOf(q.concern) < 0) cOrd.push(q.concern); });
      var byC = prs.slice().sort(function (a, b) { return cOrd.indexOf(a.concern) - cOrd.indexOf(b.concern) || prs.indexOf(a) - prs.indexOf(b); });
      return revealBadges({ reveal: [{ title: "Concern \u2192 product", items: byC.map(function (q) { return q.product; }) }] }, score, before, label, last, shots, got, gotFirst,
        { frac: nm / prs.length, sub: sub, cls: "bpairs", duo: prs.map(function (q) { return q.product; }),
          tags: ["<b>" + nm + " of " + prs.length + "</b> pairs matched"].concat(mb ? ["<b>+" + mb + "</b> time bonus"] : []) });
    }
    // Steps 4 and 5 in the same design (Yael, 2026-12-10): the wheel fills to the products matched or caught, the tags
    // give that count only (the ranges and glow bonus tags were removed in v2.94, client comments), then the products as badges.
    if (S.step === 3 && got && Object.keys(shots).length) {
      var s4 = S.stats || { ranges: 0, bonus: 0 };
      // round 2 products only when the player reached round 2 (Yael 2026-12-13)
      // v2.72 (Yael 2026-12-13): no "Round 2" label: the round 2 products join the Optimize range shelf
      st = { products: st.products, reveal: [{ title: st.reveal[0].title, items: [].concat.apply([], st.reveal.filter(function (c) { return !c.round2 || s4.round2; }).map(function (c) { return c.items; })) }] };
      var all4 = [].concat.apply([], st.reveal.map(function (c) { return c.items; })), n4 = all4.filter(function (n) { return got.indexOf(n) >= 0; }).length;
      return revealBadges(st, score, before, label, last, shots, got, gotFirst, {
        cls: s4.round2 ? "bwrap bwrap4" : undefined,
        tags: ["<b>" + n4 + " of " + all4.length + "</b> products matched"] }); // no "n ranges completed" tag since v2.94 (client comment 2026-12-14)
    }
    if (S.step === 4 && got && Object.keys(shots).length) {
      var s5 = S.stats || { bonus: 0 }, n5 = st.reveal[0].items.filter(function (n) { return got.indexOf(n) >= 0; }).length;
      return revealBadges(st, score, before, label, last, shots, got, gotFirst, { cls: "bwrap",
        tags: ["<b>" + n5 + " of " + st.reveal[0].items.length + "</b> products caught"] }); // glow bonus removed v2.94 (client comment 2026-12-14)
    }
    var cats = st.reveal.map(function (c, ci) {
      if (c.pairs) return '<div class="cat"><h4>' + esc(c.title) + '</h4><div class="pairs">' + gotFirst(st.pairs || [], function (p) { return p.product; }).map(function (p, k) {
        return '<div class="prow' + hl(p.product) + '" style="animation-delay:' + (0.6 + k * 0.08) + 's"><span class="pc">' + esc(p.concern.toUpperCase()) + '</span><span class="pa">\u2192</span>' +
          (p.img ? '<img class="chipimg" src="' + esc(p.img) + '" alt="">' : "") + '<span class="pp">' + esc(p.product) + "</span></div>";
      }).join("") + "</div></div>";
      return '<div class="cat"><h4>' + esc(c.title) + '</h4><div class="chips">' +
        gotFirst(c.items, function (it) { return it; }).map(function (it, k) {
          var pic = shots[it] ? '<img class="chipimg" src="' + esc(shots[it]) + '" alt="">' : (Object.keys(shots).length ? "" : "<i></i>"); // no grey box next to the solar threats
          return '<div class="chip' + (shots[it] ? " withimg" : "") + hl(it) + '" style="animation-delay:' + (0.6 + ci * 0.3 + k * 0.08) + 's">' + pic + esc(it) + "</div>";
        }).join("") + "</div></div>";
    }).join("");
    var scr = el(shell({ total: before,
      box: boxhead("Step " + (S.step + 1) + " completed", "+" + score + " pts") + '<div class="reveal"><div class="earned num">+' + score + ' points</div><div class="cats">' + cats + "</div></div>",
      foot: '<button class="cta autobar" data-next style="--d:' + C.stepRevealSeconds + 's">' + esc(label) + "</button>" }));
    stage.appendChild(scr);
    var tEl = $("[data-total]", scr), t0 = performance.now();
    function count(now) { var k = Math.min(1, (now - t0 - 500) / 700); if (k > 0) tEl.textContent = Math.round(before + score * k); if (k < 1) frame(count); }
    frame(count);
    function next() { if (last) { finish(); } else { go("nextstep"); } }
    $("[data-next]", scr).addEventListener("click", next);
    later(next, C.stepRevealSeconds * 1000);
  };

  // Step summary as badges (idea A, Yael 2026-12-10). Timeline: the wheel fills and the points count up together,
  // the two tags slide in, then the caught products land as badges one by one, then the missed ones fade in dimmed.
  function revealBadges(st, score, before, label, last, shots, got, gotFirst, opt) {
    opt = opt || {};
    var all = [].concat.apply([], st.reveal.map(function (c) { return c.items || []; }));
    var nGot = all.filter(function (n) { return got.indexOf(n) >= 0; }).length, frac = opt.frac != null ? opt.frac : (all.length ? nGot / all.length : 0);
    var R = 200, CIRC = 2 * Math.PI * R, t0 = 0.35, ringDur = 1.4, gotAt = t0 + ringDur + 0.35, step = 0.32, k = 0, missAt;
    var order = [];
    st.reveal.forEach(function (c, ci) { (opt.keepOrder ? (c.items || []) : gotFirst(c.items || [], function (n) { return n; })).forEach(function (n) { order.push({ c: ci, n: n, g: got.indexOf(n) >= 0 }); }); });
    order.filter(function (o) { return o.g; }).forEach(function (o) { o.d = gotAt + (k++) * step; });
    missAt = gotAt + k * step + 0.1; k = 0;
    order.filter(function (o) { return !o.g; }).forEach(function (o) { o.d = missAt + (k++) * 0.12; });
    var shelves = st.reveal.map(function (c, ci) {
      var items = order.filter(function (o) { return o.c === ci; }), g = items.filter(function (o) { return o.g; }).length;
      // c.noLabel (v2.101, client comment 2026-12-14): no category line when it only repeats the step name (game 2 "Strength")
      return '<div class="bshelf">' + (c.noLabel ? "" : '<div class="blab"><span>' + esc(c.title) + "</span><em>" + g + " / " + items.length + "</em></div>") + '<div class="brow">' +
        items.map(function (o) {
          // Step 3 (idea C, Yael 2026-12-10): each pair is one tile, the concern card art on the left, the product on the right
          if (opt.duo) { var tk = opt.duo.indexOf(o.n) % 4;
            return '<div class="bduo ' + (o.g ? "got" : "miss") + '" style="--d:' + o.d.toFixed(2) + 's"><div class="bduo-c tone' + tk + '">' + esc(opt.sub[o.n] || "") + '</div>' +
              '<div class="bduo-p"><img src="' + esc(shots[o.n]) + '" alt=""><span>' + esc(o.n) + "</span></div>" + (o.g ? '<i class="bchk"></i>' : "") + "</div>"; }
          return '<div class="badge2 ' + (o.g ? "got" : "miss") + '" style="--d:' + o.d.toFixed(2) + 's"><img src="' + esc(shots[o.n]) + '" alt="">' +
            (opt.sub && opt.sub[o.n] ? '<em class="bsub">' + esc(opt.sub[o.n]) + "</em>" : "") + "<span>" + esc(o.n) + "</span>" +
            (o.g ? '<i class="bchk"></i>' : "") + "</div>";
        }).join("") + "</div></div>";
    }).join("");
    var ring = '<div class="bwheel" style="--t0:' + t0 + "s;--rd:" + ringDur + 's"><svg viewBox="0 0 480 480"><defs><linearGradient id="bwg" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#000B41"/><stop offset=".55" stop-color="#002C8E"/><stop offset="1" stop-color="#4A66CF"/></linearGradient></defs>' +
      '<circle class="bw-track" cx="240" cy="240" r="' + R + '"/><circle class="bw-arc" cx="240" cy="240" r="' + R + '" style="--c:' + CIRC.toFixed(1) + ";--f:" + (CIRC * (1 - frac)).toFixed(1) + '"/>' +
      '</svg><div class="bw-in"><b class="num" data-pts>+0</b><span>' + esc(T.results.points || "points") + "</span></div></div>";
    var tags = '<div class="btags">' + (opt.tags || ["<b>" + nGot + " of " + all.length + "</b> products caught"]).map(function (t, j) {
      return '<span class="btag" style="--d:' + (t0 + 0.5 + j * 0.25) + 's">' + t + "</span>";
    }).join("") + "</div>"; // the "Step 1 of 5" tag was removed (Yael, 2026-12-10)
    var scr = el(shell({ total: before,
      box: '<div class="reveal rbadges' + (opt.cls ? " " + opt.cls : "") + '"><div class="btop">' + ring + tags + '</div><div class="bshelves">' + shelves + "</div></div>",
      foot: '<button class="cta autobar" data-next style="--d:' + C.stepRevealSeconds + 's">' + esc(label) + "</button>" }));
    stage.appendChild(scr);
    var tEl = $("[data-total]", scr), pEl = $("[data-pts]", scr), start = performance.now();
    function ease(x) { return 1 - Math.pow(1 - x, 3); }
    function count(now) {
      var x = Math.max(0, Math.min(1, (now - start - t0 * 1000) / (ringDur * 1000))), e = ease(x);
      pEl.textContent = "+" + Math.round(score * e); tEl.textContent = Math.round(before + score * e);
      // the dot at the end of the arc was removed in v2.69 (Yael 2026-12-13)
      if (x < 1) frame(count); else scr.querySelector(".bwheel").classList.add("done");
    }
    frame(count);
    function next() { if (last) { finish(); } else { go("nextstep"); } }
    $("[data-next]", scr).addEventListener("click", next);
    later(next, C.stepRevealSeconds * 1000);
  }

  // Preview menu only (2026-12-10): a sample of caught products so a summary opened from the menu shows caught and missed,
  // like after a real game (every 4th product of a group missed, so step 1 matches idea A: 7 of 9).
  function sampleGot(i) {
    var st = T.steps[i], names = [];
    if (i === 2) S.stats = { bonus: 0 };
    if (i === 1) { S.stats = { pct: 100, bonus: 12 }; return (st.products || []).map(function (p) { return p.name; }); } // game 2: both products applied, full cover
    if (i === 3) { S.stats = S.stats || { ranges: 1, bonus: 20 }; return (st.products || []).map(function (p) { return p.name; }); } // game 4: the range completed once
    if (i === 4) S.stats = S.stats || { bonus: 10 };
    if ([0, 2, 4].indexOf(i) < 0) return null; // games 1, 3 and 5 report what was caught or matched
    if (st.pairs && st.pairs.length) return st.pairs.filter(function (p, k) { return k % 3 !== 2; }).map(function (p) { return p.product; });
    (st.reveal || []).forEach(function (c) { (c.items || []).forEach(function (n, k) { if ((k + 1) % 4 !== 0 && !(c.items.length === 3 && k === 1)) names.push(n); }); });
    return st.products && st.products.length ? names : null;
  }

  /* 7 · Next step transition: the next circle fills, the next step name sweeps in */
  screens.nextstep = function () {
    S.step += 1;
    var scr = el(shell({ sweep: true, foot: '<button class="cta" style="opacity:.25">Start</button>' }));
    stage.appendChild(scr);
    later(function () { go("instruction"); }, C.nextStepMs);
  };

  function finish() {
    var s = { status: "completed", email: S.player.email, username: S.player.username, country: S.player.country, score: S.total,
      stepScores: S.scores, stepTimes: S.times, stepsDone: 5, startedAt: S.startedAt, finishedAt: Date.now(), day: today(), market: C.market };
    logSession(s);
    go("results", s);
  }

  /* 8 · Results and leaderboard (one screen), Yael's design (2026-12-09):
     header band, 5 step circles, "Regime completed", score and rank pills, the podium photo with today's top 3,
     then 5 rows around the player. Animation: the top 3 rise on the podium (3rd, 2nd, 1st), the rows come in
     one by one, then the player's row lights up in ZO Blue. Tap anywhere or wait to go back to the screensaver. */
  screens.results = function (me) {
    var b = board(), key = me.email.toLowerCase();
    var idx = b.findIndex(function (s) { return s.email.toLowerCase() === key; });
    // Review only (Yael, 2026-12-09): opened from the preview test menu, the tester is not on the board, so put a demo
    // player at rank 07 so the position animation plays as in her design (rows 04 to 08, row 07 lights up in ZO Blue).
    if (idx < 0 && me.test) { b = padBoard(b, 6).slice(0, 6); b.push({ ph: true, email: key, username: "Example Name", score: me.score }); idx = 6; }
    // The player is always on their own results (v2.16): if their session is missing from the board, put it in by score.
    if (idx < 0) {
      idx = b.filter(function (s) { return s.score >= me.score; }).length;
      b.splice(idx, 0, me);
    }
    var rank = idx + 1, R = T.results;
    b = padBoard(b, 5); // placeholders fill the podium and the rows when the board is still short (Yael, 2026-12-09)
    // 5 rows centred on the player (Yael, 2026-12-10): 2 above, the player highlighted, 2 below (67th: 65 66 [67] 68 69).
    // At the top or bottom of the board the window shifts so it still shows 5 rows with the player in it; a player in
    // the top 3 is highlighted in these rows (01, 02 or 03), never on the podium.
    var from = Math.max(0, Math.min(idx - 2, b.length - 5)), rows = "", n = 0, meRow = -1;
    for (var i = from; i < Math.min(b.length, from + 5); i++, n++) {
      if (i === idx) meRow = n;
      rows += '<div class="zrow' + (i === idx ? " me" : "") + (b[i].ph ? " ph" : "") + '" style="--k:' + n + '"><span class="rk">' + String(i + 1).padStart(2, "0") +
        '</span><span class="av"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4.2"/><path d="M4.5 21c0-4.2 3.4-6.6 7.5-6.6s7.5 2.4 7.5 6.6z"/></svg></span>' +
        '<span class="nm">' + esc(shownName(b[i])) + '</span><span class="pt">'  + b[i].score + " " + esc(R.Points) + "</span>" + (i === idx ? '<span class="shine"></span>' : "") + "</div>";
    }
    var circles = "";
    // v2.17 (Yael, 2026-12-10): the 5 steps complete one by one like badges (number -> check, ZO Blue fill, a ring burst)
    // while "Regime completed" writes itself in letter by letter over the same time.
    for (var ci = 0; ci < 5; ci++) circles += '<span style="--k:' + ci + '"><em>' + (ci + 1) + "</em><i class=\"zsn\">" + (ci + 1) + "</i></span>" /* v2.30: numbers, not checks (Yael 2026-12-10) */;
    var scr = el('<div class="screen results3' + "" + '">' +
      '<div class="band"><img class="logo" src="' + LOGO + '" alt="ZO Skin Health"></div>' +
      // v2.76 (Yael 2026-12-13): the screensaver stepper and its animation instead of the badge circles
      '<div class="regdots attdots zsteps"><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span></div>' +
      // v2.23 (Yael, 2026-12-10): bold capitals in the screensaver gradient, zooming in like screensaver frame 1 (was letter by letter)
      '<h1 class="ztitle zt3" aria-label="' + esc(R.title) + '"><span class="zg">' + esc(R.title) + "</span></h1>" +
      '<div class="zpill zp1"><span>' + esc(R.scored) + ' <b><span data-count>0</span> ' + esc(R.points) + "</b>!</span></div>" +
      '<div class="zpill zp2"><span>' + esc(R.ranked) + " <b>" + ordinal(rank) + " " + esc(R.place) + "</b> " + esc(R.onBoard) + "</span></div>" +
      zoPodium(b.slice(0, 3), -1) /* podium names never highlighted (Yael, 2026-12-10) */ +
      '<div class="zrows" style="--me:' + meRow + '">' + rows + "</div></div>");
    stage.appendChild(scr);
    // v2.76: the 1-5 circles fill one by one exactly like the screensaver stepper (attractStepperSeconds per step);
    // the steps passed turn lilac, and the last one stays ZO Blue with its pulsing rings.
    var zd = $$(".zsteps span", scr), zk = -1, zMs = (C.attractStepperSeconds || 1.2) * 1000;
    (function zstep() { zk += 1; zd.forEach(function (d, k) { d.className = k < zk ? "done" : k === zk ? "on" : ""; }); if (zk < zd.length - 1) later(zstep, zMs); })();
    var c = $("[data-count]", scr), t0 = performance.now() + 3200; // counts once its pill is in (v2.17; slower timeline v2.19)
    function count(now) { var k = Math.max(0, Math.min(1, (now - t0) / 1800)); c.textContent = Math.round(me.score * k); if (k < 1) frame(count); }
    frame(count);
    // The Thank you screen was removed (copy review 2026-11-29): results go straight back to the screensaver.
    scr.addEventListener("click", function () { go("attract"); });
    later(function () { go("attract"); }, C.resultsSeconds * 1000);
  };

  /* Closed for the day: today's leaderboard only (top 3 on the podium, then 04 to 10). No game can start. */
  screens.closed = function () {
    S = null;
    var b = padBoard(board(), 10), R = T.results, X = T.closed, rows = "";
    for (var i = 3; i < 10; i++) {
      rows += '<div class="zrow' + (b[i].ph ? " ph" : "") + '" style="--k:' + (i - 3) + '"><span class="rk">' + String(i + 1).padStart(2, "0") +
        '</span><span class="av"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4.2"/><path d="M4.5 21c0-4.2 3.4-6.6 7.5-6.6s7.5 2.4 7.5 6.6z"/></svg></span>' +
        '<span class="nm">' + esc(shownName(b[i])) + '</span><span class="pt">' + b[i].score + " " + esc(R.Points) + "</span></div>";
    }
    stage.appendChild(el('<div class="screen closedday">' +
      '<div class="band"><img class="logo" src="' + LOGO + '" alt="ZO Skin Health"></div>' +
      '<h1 class="cl-t">' + esc(X.title) + '</h1><p class="cl-l">' + esc(X.line) + "</p>" +
      zoPodium(b.slice(0, 3), -1) + '<div class="zrows">' + rows + "</div></div>"));
  };

  /* 9 · Thank you, then back to the screensaver */
  screens.thanks = function (me) {
    var n = C.thankYouSeconds;
    var scr = el('<div class="screen">' + topbar(false) +
      '<div class="intro" style="justify-content:center;text-align:center;align-items:center">' +
      '<h1 class="h1">' + esc(T.thanks.title) + ", " + esc(pubName(me.username)) + '</h1><p class="h3">' + esc(T.thanks.line) + "</p>" +
      (T.thanks.gift ? '<p class="body">' + esc(T.thanks.gift) + "</p>" : "") +
      '<p class="meta" data-n>Back to start in ' + n + " s</p></div></div>");
    stage.appendChild(scr);
    every(function () { n -= 1; $("[data-n]", scr).textContent = "Back to start in " + Math.max(0, n) + " s"; if (n <= 0) go("attract"); }, 1000);
    S = null;
  };

  /* ================= ADMIN ================= */
  function adminPin() {
    paused = true;
    var code = "";
    var keys = [1, 2, 3, 4, 5, 6, 7, 8, 9, "×", 0, "⌫"].map(function (k) { return '<button class="key" data-p="' + k + '">' + k + "</button>"; }).join("");
    var o = el('<div class="overlay veil" data-ov><div class="panel" style="align-items:center"><p class="meta">Admin · enter PIN</p><div class="pin">' +
      "<span></span><span></span><span></span><span></span></div><div class=\"pad\">" + keys + "</div></div></div>");
    stage.appendChild(o);
    o.addEventListener("pointerdown", function (e) {
      e.stopPropagation();
      var b = e.target.closest("[data-p]"); if (!b) return;
      var k = b.getAttribute("data-p");
      if (k === "×") { o.remove(); paused = false; poke(); return; }
      if (k === "⌫") code = code.slice(0, -1); else code += k;
      $$(".pin span", o).forEach(function (s, i) { s.classList.toggle("on", i < code.length); });
      if (code.length === 4) {
        if (code === String(C.adminPin)) { o.remove(); adminPanel(); }
        else { code = ""; later(function () { $$(".pin span", o).forEach(function (s) { s.classList.remove("on"); }); }, 250); }
      }
    });
  }

  function csv(rows) {
    return rows.map(function (r) { return r.map(function (v) { v = v == null ? "" : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(","); }).join("\n");
  }
  function download(name, text) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" })); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
  }

  // Jump straight to a mini-game with a "tester" player (screensaver pill when testMenu is on, or the admin panel).
  function testGame(k) {
    S = { player: { username: "tester", email: "tester@test", country: "Other", test: true }, step: k, total: 0, scores: [], times: [], startedAt: Date.now() };
    go("instruction");
  }
  function adminPanel() {
    paused = true;
    var sessions = store.get("sessions", []), leads = store.get("leads", {}), d = today();
    var todayS = sessions.filter(function (s) { return s.day === d; });
    var done = todayS.filter(function (s) { return s.status === "completed"; }).length;
    var o = el('<div class="overlay veil" data-ov><div class="panel">' +
      '<h2 class="h3">Admin</h2>' +
      '<div class="stats">Players (all time): ' + Object.keys(leads).length + "<br>Sessions today: " + todayS.length + " · completed " + done + " · abandoned " + (todayS.length - done) +
      "<br>Leaderboard: " + (C.leaderboardReset === "daily" ? "resets daily" : "whole congress") + " · market " + esc(C.market) +
      "<br>Game today: " + (isClosed() ? "closed" : "open") + (C.closeAt ? " · closes by itself at " + esc(C.closeAt) : "") + "</div>" +
      // Client, 2026-12-01: right after 16:30 the team needs today's top 3 (name, email, score) to invite them at 17:00.
      '<button class="btn" data-a="top3">Today\u2019s top 3 (show + CSV)</button>' +
      '<button class="btn" data-a="leads">Export players (CSV)</button>' +
      '<button class="btn" data-a="sessions">Export sessions (CSV)</button>' +
      '<button class="btn" data-a="demo">Add 8 test players</button>' +
      // Test a game (Yael, 2026-11-30): moved here from the screensaver so the client never sees it.
      '<div class="admtest">Test a game ' + T.steps.map(function (s, k) { return '<button class="btn" data-tg="' + k + '">' + (k + 1) + "</button>"; }).join("") + "</div>" +
      '<div class="toggle" data-a="fast"><div class="box' + (fast() ? " on" : "") + '"></div>Fast test mode (6 s games)</div>' +
      '<button class="btn" data-a="reset">Reset leaderboard</button>' +
      '<button class="btn" data-a="wipe">Delete all data</button>' +
      '<p class="small" data-msg></p>' +
      '<button class="btn primary" data-a="close">Close</button></div></div>');
    stage.appendChild(o);
    var armed = "";
    o.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
    o.addEventListener("click", function (e) {
      var tg = e.target.closest("[data-tg]");
      if (tg) { o.remove(); paused = false; testGame(+tg.getAttribute("data-tg")); return; }
      var b = e.target.closest("[data-a]"); if (!b) return;
      var a = b.getAttribute("data-a"), msg = $("[data-msg]", o);
      if (a === "close") { o.remove(); paused = false; poke(); if (current === "attract") go("attract"); return; }
      if (a === "top3") {
        var t3 = board().filter(function (s) { return s.day === d; }).slice(0, 3), r3 = [["rank", "full_name", "email", "country", "score", "finished"]];
        t3.forEach(function (s, i) { r3.push([i + 1, s.username, s.email, s.country, s.score, new Date(s.finishedAt).toISOString()]); });
        msg.innerHTML = t3.length ? t3.map(function (s, i) { return (i + 1) + ". " + esc(s.username) + " \u00b7 " + esc(s.email) + " \u00b7 " + s.score + " pts"; }).join("<br>") : "No completed games today yet.";
        if (t3.length) download("zo5-top3-" + d + ".csv", csv(r3));
        return;
      }
      if (a === "leads") {
        var rows = [["email", "username", "country", "consent", "plays", "first_seen", "last_seen"]];
        Object.keys(leads).forEach(function (k) { var l = leads[k]; rows.push([l.email, l.username, l.country, l.consent, l.plays, new Date(l.firstSeen).toISOString(), new Date(l.lastSeen).toISOString()]); });
        download("zo5-players-" + d + ".csv", csv(rows)); msg.textContent = "Players exported to the Downloads folder.";
      }
      if (a === "sessions") {
        var r2 = [["status", "reason", "email", "username", "country", "market", "score", "step_scores", "step_times_ms", "steps_done", "started", "finished"]];
        sessions.forEach(function (s) { r2.push([s.status, s.reason || "", s.email, s.username, s.country, s.market, s.score, s.stepScores.join("|"), s.stepTimes.join("|"), s.stepsDone, new Date(s.startedAt).toISOString(), new Date(s.finishedAt).toISOString()]); });
        download("zo5-sessions-" + d + ".csv", csv(r2)); msg.textContent = "Sessions exported to the Downloads folder.";
      }
      if (a === "demo") {
        var names = ["DrMartin", "SkinPro", "Derm_Lea", "Aesthetica", "DrRossi", "ClinicaSol", "Dr_Weber", "GlowMD"], all = store.get("sessions", []), now = Date.now();
        names.forEach(function (n, i) { all.push({ status: "completed", email: "test" + i + "@example.com", username: n, country: "France", score: 120 + Math.round(Math.random() * 400), stepScores: [], stepTimes: [], stepsDone: 5, startedAt: now - 300000, finishedAt: now - 1000 * (i + 1), day: d, market: C.market, test: true }); });
        store.set("sessions", all); sessions = all; msg.textContent = "8 test players added to today's leaderboard.";
      }
      if (a === "fast") { store.set("fast", !fast()); $(".box", b).classList.toggle("on", fast()); }
      if (a === "reset" || a === "wipe") {
        if (armed !== a) { armed = a; msg.textContent = "Tap the same button again to confirm."; return; }
        if (a === "reset") { store.set("resetAt", Date.now()); msg.textContent = "Leaderboard reset. Player data is kept."; }
        else { ["sessions", "leads", "resetAt"].forEach(function (k) { delete mem[k]; try { localStorage.removeItem("zo5." + k); } catch (x) { /* ignore */ } }); sessions = []; leads = {}; msg.textContent = "All data deleted."; }
      }
      armed = "";
    });
  }

  // Hooks for the review layer of the online prototype (js/review.js, loaded only by the preview, never on the kiosk):
  // which screen is showing, freeze the game and idle timers while someone comments, and open any screen directly.
  var STEP_SCREENS = { instruction: 1, countdown: 1, game: 1, reveal: 1, nextstep: 1, timesup: 1 };
  window.ZO_APP = {
    stage: stage,
    key: function () { return current + (S && STEP_SCREENS[current] ? ":" + (S.step + 1) : ""); },
    // While a reviewer comments: games and idle stop (paused); screens that move on by themselves stop their timers,
    // and start again from the beginning when comment mode ends.
    setPaused: function (v) {
      paused = !!v;
      if (v && current !== "game") { clearTimers(); return "stopped"; }
      if (!v) poke();
    },
    // o (optional, for screen captures): { total: score before this step, score: points shown on the step summary, got: names to highlight }
    open: function (key, o) {
      o = o || {};
      var m = /^([a-z]+)(?::(\d))?$/.exec(key || ""); if (!m) return false;
      var name = m[1] === "countdown" || m[1] === "timesup" || m[1] === "nextstep" ? "instruction" : m[1];
      if (!screens[name]) return false;
      closeOverlays();
      var tester = { username: "reviewer", email: "reviewer@test", country: "Other", test: true };
      if (m[2]) S = { player: tester, step: Math.max(0, Math.min(4, +m[2] - 1)), total: o.total || 0, scores: [], times: [], startedAt: Date.now() };
      if (name === "reveal") { if (S) { S.stats = o.stats || null; S.got = o.got || sampleGot(S.step); } go("reveal", o.score != null ? o.score : 60); return true; }
      if (name === "results" || name === "thanks") {
        S = { player: tester, step: 4, total: 290, scores: [60, 70, 50, 55, 55], times: [20, 20, 20, 20, 20], startedAt: Date.now() };
        var me = o.me || { username: "reviewer", score: 290, email: "reviewer@test", test: true };
        go(name, me); return true;
      }
      if (name === "attract" || name === "register") S = name === "attract" ? null : S;
      go(name); return true;
    }
  };

  var devStep = /dev-step=(\d)/.exec(location.hash);
  if (devStep) { S = { player: { username: "test", email: "test@test", country: "Other", test: true }, step: Math.max(0, Math.min(4, +devStep[1] - 1)), total: 0, scores: [], times: [], startedAt: Date.now() }; go("instruction"); }
  else go("attract");
})();
