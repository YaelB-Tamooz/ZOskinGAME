/* Preview marks (Yael, 2026-11-29). Loaded by preview.html only, never by index.html, so the kiosk build has none of it.
   1. A version watermark stays across the top of every screen until the final build (Yael: clearly visible, at the top; green with WIP so it does not read as part of the design, 2026-11-29).
   2. Only real gaps get a "Placeholder" tag, shown on the screens where the gap is visible.
   Update VERSION on each publish of the preview, and GAPS when a gap is closed. */
(function () {
  "use strict";
  var VERSION = "WIP \u00b7 Preview v1.51 \u00b7 9 Dec 2026";
  var A = window.ZO_APP;
  if (!A) return;

  // key: screen name, or "name:step". Short labels so the marks stay on one line at the bottom edge.
  // Full detail for each gap is in the status page and the Specs.
  var LOWRES = "HD packshots";
  var GAPS = {
    attract: ["Fonts (ZOSkinSans)", "prize copy"],
    register: ["Consent wording, countries, disclaimers"],
    "instruction:1": [LOWRES], "game:1": [LOWRES], "reveal:1": [LOWRES],
    "game:3": [LOWRES], "reveal:3": [LOWRES],
    "game:5": [LOWRES], "reveal:5": [LOWRES], // Protect is step 5 since 2026-12-02
    results: ["Prize copy"]
  };

  var css = document.createElement("style");
  css.textContent =
    "#pv-marks { position: fixed; left: 8px; bottom: 8px; z-index: 50; display: flex; gap: 4px; align-items: center; pointer-events: none; max-width: calc(100vw - 16px); white-space: nowrap; }" +
    "#pv-marks span { overflow: hidden; text-overflow: ellipsis; font: 500 10px/1.3 'Geist Mono', ui-monospace, monospace; letter-spacing: .02em; padding: 3px 7px; border-radius: 6px; }" +
    "#pv-ver { position: fixed; top: 0; left: 0; right: 0; z-index: 50; pointer-events: none; text-align: center; padding: 3px 8px;" +
    " font: 700 clamp(11px, 2.4vw, 16px)/1.2 'Geist Mono', ui-monospace, monospace; letter-spacing: .18em; text-transform: uppercase;" +
    " color: #fff; background: rgba(22, 163, 74, .9); }" +
    "#pv-marks .pv-ph { color: #151515; background: #FFFFFF; border: 1px dashed #151515; min-width: 0; }" +
    "#pv-marks .pv-ph b { font-weight: 700; }";
  document.head.appendChild(css);

  var box = document.createElement("div");
  box.id = "pv-marks"; box.setAttribute("data-uncommentable", "");
  document.body.appendChild(box);
  var ver = document.createElement("div");
  ver.id = "pv-ver"; ver.setAttribute("data-uncommentable", ""); ver.textContent = VERSION;
  document.body.appendChild(ver);

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var last = null;
  function render() {
    var key = A.key(); if (key === last) return; last = key;
    var list = GAPS[key] || [];
    box.innerHTML = (list.length ? '<span class="pv-ph"><b>Placeholder</b> \u00b7 ' + esc(list.join(", ")) + "</span>" : "");
  }
  render();
  new MutationObserver(render).observe(A.stage, { childList: true });

  // 3. Test menu (Yael, 2026-12-09): a small "Jump to" button at the bottom right opens a list of every screen,
  //    so reviewers can go straight to any step. Preview only; the kiosk build has none of it (testMenu stays false).
  var tcss = document.createElement("style");
  tcss.textContent =
    "#pv-test { position: fixed; bottom: 8px; right: 8px; z-index: 60; display: flex; flex-direction: column-reverse; align-items: flex-end; font: 600 12px/1.2 'Geist Mono', ui-monospace, monospace; }" +
    "#pv-test > button { padding: 6px 10px; border-radius: 8px; border: 1px solid #16A34A; background: rgba(255,255,255,.92); color: #15803D; cursor: pointer; font: inherit; letter-spacing: .04em; }" +
    "#pv-test .pv-list { display: none; margin-bottom: 4px; padding: 6px; border-radius: 10px; background: rgba(255,255,255,.97); border: 1px solid #16A34A; box-shadow: 0 6px 20px rgba(0,0,0,.15); width: 170px; }" +
    "#pv-test.open .pv-list { display: grid; gap: 3px; }" +
    "#pv-test .pv-list p { margin: 4px 2px 1px; color: #15803D; font-size: 10px; letter-spacing: .08em; text-transform: uppercase; }" +
    "#pv-test .pv-list button { text-align: left; padding: 6px 8px; border-radius: 6px; border: 0; background: #F0FDF4; color: #151515; cursor: pointer; font: 500 12px/1.2 'Inter', system-ui, sans-serif; }" +
    "#pv-test .pv-list button:hover, #pv-test .pv-list button:focus-visible { background: #DCFCE7; outline: 2px solid #16A34A; }" +
    "#pv-test .pv-row { display: grid; grid-template-columns: repeat(5, 1fr); gap: 3px; }" +
    "#pv-test .pv-row button { text-align: center; padding: 6px 0; }";
  document.head.appendChild(tcss);
  var nums = function (pre) { var h = ""; for (var i = 1; i <= 5; i++) h += '<button type="button" data-k="' + pre + ":" + i + '" aria-label="' + pre + " " + i + '">' + i + "</button>"; return h; };
  var tm = document.createElement("div");
  tm.id = "pv-test"; tm.setAttribute("data-uncommentable", "");
  tm.innerHTML = '<button type="button" aria-expanded="false" aria-controls="pv-list">Jump to ▾</button>' +
    '<div class="pv-list" id="pv-list" role="menu">' +
    '<button type="button" data-k="attract">Screensaver</button><button type="button" data-k="register">Registration</button>' +
    "<p>Step instructions</p><div class=\"pv-row\">" + nums("instruction") + "</div>" +
    "<p>Games</p><div class=\"pv-row\">" + nums("game") + "</div>" +
    "<p>Step summaries</p><div class=\"pv-row\">" + nums("reveal") + "</div>" +
    '<p>End</p><button type="button" data-k="results">Results and leaderboard</button></div>';
  document.body.appendChild(tm);
  var tbtn = tm.firstChild;
  function setOpen(o) { tm.classList.toggle("open", o); tbtn.setAttribute("aria-expanded", String(o)); }
  tbtn.addEventListener("click", function (e) { e.stopPropagation(); setOpen(!tm.classList.contains("open")); });
  tm.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
  tm.addEventListener("click", function (e) {
    var b = e.target.closest("[data-k]"); if (!b) return;
    e.stopPropagation(); setOpen(false); A.open(b.getAttribute("data-k"));
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setOpen(false); });
})();
