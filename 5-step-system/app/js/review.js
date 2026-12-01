/* Review layer for the online prototype only (Yael, 2026-11-29). NOT loaded by index.html, so it never runs on the kiosk.
   It plugs the app into the claude.ai comment mode: a reviewer turns comment mode on, taps any text, image or button
   on any screen, and writes a comment. Each comment remembers the screen (for example "Step 2 Strength \u00b7 Game"),
   the exact element and its text, so whoever reads it sees what it is about. Opening a comment from the list jumps to
   that screen and points at the element. While comment mode is on, the game timer and the idle reset are frozen. */
(function () {
  "use strict";
  var A = window.ZO_APP, T = window.ZO_CONTENT;
  if (!A || !window.claude || !window.claude.use) return;

  var NAMES = { attract: "Screensaver", register: "Registration", instruction: "Instructions", countdown: "Countdown", game: "Game",
    timesup: "Time's up", reveal: "Step summary", nextstep: "Next step", results: "Results and leaderboard", thanks: "Thank you" };
  function screenLabel(key) {
    var m = /^([a-z]+)(?::(\d))?$/.exec(key || ""); if (!m) return key;
    var st = m[2] && T.steps[+m[2] - 1];
    return (st ? "Step " + m[2] + " " + st.name + " \u00b7 " : "") + (NAMES[m[1]] || m[1]);
  }
  // Every top-level block on the stage gets an id named after its screen (for example "rv-game-s2-0"), so a comment's
  // anchor, whether made by this layer or by the shell's own comment mode, names the screen it was made on and its pin
  // only shows there. Old comments made before this have no screen in their anchor: they stay in the list, without a pin.
  function screenId(key) { return "rv-" + String(key).replace(":", "-s"); }
  function tag() {
    var base = screenId(A.key());
    [].forEach.call(A.stage.children, function (c, i) { if (!c.id) c.id = base + "-" + i; });
  }
  function keyOf(anchor) {
    var m = /^#rv-([a-z]+)(?:-s(\d))?-\d+(?![\w-])/.exec(anchor || ""); return m ? m[1] + (m[2] ? ":" + m[2] : "") : null;
  }
  tag();
  new MutationObserver(tag).observe(A.stage, { childList: true });
  function pick(t) {
    while (t && t.ownerSVGElement) t = t.ownerSVGElement.parentElement || t.ownerSVGElement; // a shape inside a drawing: take the drawing's holder
    if (t && t.tagName === "svg") t = t.parentElement;
    return t && A.stage.contains(t) && t !== A.stage ? t : null;
  }
  function describe(el) {
    if (el.parentElement === A.stage) return "Whole screen";
    if (el.tagName === "IMG") return 'Image "' + (el.getAttribute("src") || "").split("/").pop() + '"';
    var img = el.querySelector && el.querySelector("img"), txt = (el.innerText || el.textContent || "").replace(/\s+/g, " ").trim();
    if (txt) return '"' + (txt.length > 70 ? txt.slice(0, 67) + "..." : txt) + '"' + (img ? " with image" : "");
    if (img) return 'Image "' + (img.getAttribute("src") || "").split("/").pop() + '"';
    return "Element (" + (String(el.className && el.className.baseVal != null ? el.className.baseVal : el.className) || el.tagName.toLowerCase()) + ")";
  }
  function point(el) { var r = el.getBoundingClientRect(); return { x: r.left + r.width / 2 + window.scrollX, y: r.top + r.height / 2 + window.scrollY }; }

  var css = document.createElement("style");
  css.textContent = ".rv-on #stage * { cursor: crosshair !important; } .rv-hover { outline: 6px solid #002C8E !important; outline-offset: 4px; }";
  document.head.appendChild(css);

  claude.use("comments").then(function (cm) {
    if (!cm || !cm.customAnchors) return;
    var on = false, stopped = false, threads = [], hover = null, api = null;

    function place() {
      if (!api) return;
      var key = A.key(), map = {};
      threads.forEach(function (t) {
        var el = null;
        if (keyOf(t.anchor) === key) { try { el = document.querySelector(t.anchor); } catch (e) { el = null; } }
        map[t.id] = el ? point(el) : null;
      });
      api.placed(map);
    }
    var pend = 0;
    function soon() { if (!pend) pend = setTimeout(function () { pend = 0; place(); }, 120); }
    new MutationObserver(soon).observe(A.stage, { childList: true });
    window.addEventListener("resize", soon);

    function block(e) { if (on) { e.preventDefault(); e.stopPropagation(); } }
    ["pointerdown", "pointerup", "mousedown", "mouseup", "touchstart", "touchend"].forEach(function (n) { window.addEventListener(n, block, true); });
    window.addEventListener("pointermove", function (e) {
      if (!on) return;
      var t = pick(e.target);
      if (t !== hover) { if (hover) hover.classList.remove("rv-hover"); hover = t; if (t) t.classList.add("rv-hover"); }
    }, true);
    window.addEventListener("click", function (e) {
      if (!on) return;
      e.preventDefault(); e.stopPropagation();
      var t = pick(e.target); if (!t || !api) return;
      tag();
      var key = A.key(), what = describe(t), da = api.domAnchor(t);
      api.compose(da[0], t, { label: (screenLabel(key) + " \u00b7 " + what).slice(0, 120), detail: ("Screen: " + screenLabel(key) + ". Element: " + what + ".").slice(0, 500) })
        .catch(function () { /* the composer did not open: nothing to do */ });
    }, true);

    cm.customAnchors({
      mode: function (v) {
        on = v; document.documentElement.classList.toggle("rv-on", v);
        if (!v && hover) { hover.classList.remove("rv-hover"); hover = null; }
        if (v) { stopped = A.setPaused(true) === "stopped"; }
        else { A.setPaused(false); if (stopped) A.open(A.key()); stopped = false; }
      },
      threads: function (list) { threads = list || []; place(); },
      reveal: function (id) {
        var t = threads.filter(function (x) { return x.id === id; })[0]; if (!t) return;
        var key = keyOf(t.anchor); if (!key) return;
        if (key !== A.key()) { A.open(key); if (on) A.setPaused(true); }
        setTimeout(function () { place(); var el = null; try { el = document.querySelector(t.anchor); } catch (e) {} if (el && el.scrollIntoView) el.scrollIntoView({ block: "center" }); }, 700);
      }
    }).then(function (a) { api = a; place(); }).catch(function () { /* custom anchors not offered here: the shell's own comment mode still works */ });
  });
})();
