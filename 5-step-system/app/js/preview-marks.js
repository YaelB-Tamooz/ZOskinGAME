/* Preview marks (Yael, 2026-11-29). Loaded by preview.html only, never by index.html, so the kiosk build has none of it.
   1. A version watermark stays across the top of every screen until the final build (Yael: clearly visible, at the top; green with WIP so it does not read as part of the design, 2026-11-29).
   2. Only real gaps get a "Placeholder" tag, shown on the screens where the gap is visible.
   Update VERSION on each publish of the preview, and GAPS when a gap is closed. */
(function () {
  "use strict";
  var VERSION = "WIP \u00b7 Preview v0.86 \u00b7 29 Nov 2026";
  var A = window.ZO_APP;
  if (!A) return;

  // key: screen name, or "name:step". Short labels so the marks stay on one line at the bottom edge.
  // Full detail for each gap is in the status page and the Specs.
  var LOWRES = "HD packshots";
  var OPT = "Optimize products and packshots";
  var GAPS = {
    attract: ["Fonts (ZOSkinSans, Schengen A)", "prize"],
    register: ["Consent wording, countries, disclaimers"],
    "instruction:1": [LOWRES], "game:1": [LOWRES], "reveal:1": [LOWRES],
    "game:3": [LOWRES], "reveal:3": [LOWRES],
    "game:4": [LOWRES], "reveal:4": [LOWRES],
    "instruction:5": [OPT], "game:5": [OPT], "reveal:5": [OPT],
    results: ["Prize, leaderboard reset"]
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
})();
