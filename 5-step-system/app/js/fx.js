/* One confetti language for the whole app (Yael, 2026-12-14): the game 3 match celebration — small pieces in ZO
   colours that burst out, drift, fall a little and fade, with four-point sparkles twinkling among them.
   ZO_FX.burst(parent, x, y, opts) plays it once at (x, y) in parent.
   ZO_FX.html(opts) returns the same burst as markup for the screensaver, where it plays each time its frame comes on.
   opts: n (pieces, default 30), sparks (default about a quarter), scale (distance, default 1), size (piece size, default 1),
         fan (angle range in degrees around straight up; default 360 = all around), delay (s, screensaver only). */
(function () {
  var CONF = ["#002C8E", "#000B41", "#C3D5FF", "#E3E3E3", "#4A66CF"];
  function pieces(o) {
    o = o || {};
    var n = o.n || 30, sp = o.sparks != null ? o.sparks : Math.round(n * 0.27), sc = o.scale || 1, fan = (o.fan || 360) * Math.PI / 180, out = [];
    for (var i = 0; i < n; i++) {
      var a = fan >= 2 * Math.PI ? Math.random() * Math.PI * 2 : -Math.PI / 2 + (Math.random() - 0.5) * fan;
      var d = (280 + Math.random() * 340) * sc, isSp = i < sp;
      out.push({ cls: isSp ? "sp" : "cf", style: "--dx:" + (Math.cos(a) * d).toFixed(0) + "px;--dy:" + (Math.sin(a) * d * 0.8 - 60 * sc).toFixed(0) + "px;--r:" +
        (Math.random() * 720 - 360).toFixed(0) + "deg;--d:" + (Math.random() * 0.12 + (o.delay || 0)).toFixed(2) + "s;--s:" + ((0.7 + Math.random() * 0.6) * (o.size || 1)).toFixed(2) +
        (isSp ? "" : ";background:" + CONF[i % CONF.length]) });
    }
    return out;
  }
  function burst(parent, x, y, o, later) {
    var box = document.createElement("div"); box.className = "mt-burst"; box.style.left = x + "px"; box.style.top = y + "px";
    pieces(o).forEach(function (p) { var el = document.createElement("i"); el.className = p.cls; el.style.cssText = p.style; box.appendChild(el); });
    parent.appendChild(box);
    (later || setTimeout)(function () { box.remove(); }, 1500 + ((o && o.delay) || 0) * 1000);
    return box;
  }
  function html(o) {
    return pieces(o).map(function (p) { return '<i class="' + p.cls + '" style="' + p.style + '"></i>'; }).join("");
  }
  window.ZO_FX = { burst: burst, html: html };
})();
