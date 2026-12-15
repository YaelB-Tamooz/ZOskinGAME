// Runs in the page: returns a list of draw ops in stage pixels (page is 2160x3840, scale 1).
(function () {
  const ops = []; let rid = 0;
  const vis = (cs) => cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0.01;
  function effOpacity(el) { let o = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity); return o; }
  const cv = document.createElement('canvas').getContext('2d');
  function walk(el) {
    const cs = getComputedStyle(el);
    if (!vis(cs)) return;
    const r = el.getBoundingClientRect();
    if (r.width < 0.5 || r.height < 0.5) { if (cs.overflow !== 'visible') return; }
    const op = effOpacity(el);
    const tag = el.tagName.toLowerCase();
    const name = (el.className && typeof el.className === 'string' ? el.className.split(' ')[0] : '') || tag;
    const bgImg = cs.backgroundImage;
    const pseudo = ['::before', '::after'].some(ps => { const c = getComputedStyle(el, ps); return c.content !== 'none' && c.display !== 'none' && (c.backgroundImage !== 'none' || c.backgroundColor !== 'rgba(0, 0, 0, 0)' || c.boxShadow !== 'none' || parseFloat(c.borderTopWidth) > 0); });
    const raster = pseudo || (bgImg && bgImg.includes('gradient')) || cs.boxShadow !== 'none' || cs.filter !== 'none';
    if (raster && r.width > 0) { el.dataset.rid = ++rid; ops.push({ t: 'raster', rid, x: r.left, y: r.top, w: r.width, h: r.height, name, pad: 120 }); }
    else if (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(cs.borderTopWidth) > 0) {
      ops.push({ t: 'rect', x: r.left, y: r.top, w: r.width, h: r.height, rx: parseFloat(cs.borderTopLeftRadius) || 0, fill: cs.backgroundColor, stroke: parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== 'none' ? cs.borderTopColor : null, sw: parseFloat(cs.borderTopWidth), dash: cs.borderTopStyle === 'dashed', op, name });
    }
    if (bgImg && bgImg.startsWith('url(')) ops.push({ t: 'img', src: bgImg.slice(5, -2), x: r.left, y: r.top, w: r.width, h: r.height, op, name, bg: cs.backgroundSize });
    if (tag === 'img') { ops.push({ t: 'img', src: el.currentSrc || el.src, x: r.left, y: r.top, w: r.width, h: r.height, op, name }); return; }
    if (tag === 'canvas') { ops.push({ t: 'img', src: el.toDataURL('image/png'), x: r.left, y: r.top, w: r.width, h: r.height, op, name }); return; }
    if (tag === 'video') { const c = document.createElement('canvas'); c.width = el.videoWidth; c.height = el.videoHeight; c.getContext('2d').drawImage(el, 0, 0); ops.push({ t: 'img', src: c.toDataURL('image/png'), x: r.left, y: r.top, w: r.width, h: r.height, op, name }); return; }
    if (tag === 'svg') {
      const clone = el.cloneNode(true);
      const src = el.querySelectorAll('*'), dst = clone.querySelectorAll('*');
      const DEF = { fill: 'rgb(0, 0, 0)', stroke: 'none', 'stroke-width': '1px', 'stroke-dasharray': 'none', 'stroke-linecap': 'butt', 'stroke-linejoin': 'miter', opacity: '1', 'fill-opacity': '1', 'stroke-opacity': '1', display: 'inline', visibility: 'visible', 'stop-color': 'rgb(0, 0, 0)', 'stop-opacity': '1' };
      const props = ['stop-color', 'stop-opacity', 'fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin', 'opacity', 'fill-opacity', 'stroke-opacity', 'display', 'visibility'];
      src.forEach((s, i) => { const c = getComputedStyle(s); props.forEach(p => { const v = c.getPropertyValue(p); if (v && (v !== DEF[p] || s.hasAttribute(p))) dst[i].setAttribute(p, v.replace('currentcolor', c.color).replace(/url\("?[^#"]*(#[^")]+)"?\)/, 'url($1)')); }); dst[i].removeAttribute('class'); dst[i].removeAttribute('style'); });
      clone.removeAttribute('class'); clone.removeAttribute('style');
      if (!clone.getAttribute('viewBox')) clone.setAttribute('viewBox', '0 0 ' + r.width + ' ' + r.height);
      clone.setAttribute('x', r.left.toFixed(2)); clone.setAttribute('y', r.top.toFixed(2)); clone.setAttribute('width', r.width.toFixed(2)); clone.setAttribute('height', r.height.toFixed(2));
      clone.setAttribute('color', cs.color);
      ops.push({ t: 'svg', html: clone.outerHTML.replace(/currentColor/g, cs.color), op, name }); return;
    }
    ops.push({ t: 'push', name, clip: cs.overflow === 'hidden' ? { x: r.left, y: r.top, w: r.width, h: r.height, rx: parseFloat(cs.borderTopLeftRadius) || 0 } : null });
    for (const n of el.childNodes) {
      if (n.nodeType === 3 && n.textContent.trim()) {
        const words = n.textContent.split(/(\s+)/); let off = 0; const lines = [];
        for (const w of words) { if (w.trim()) { const rg = document.createRange(); rg.setStart(n, off); rg.setEnd(n, off + w.length); const rc = rg.getClientRects()[0]; if (rc) { let L = lines.find(l => Math.abs(l.top - rc.top) < 2); if (!L) { L = { top: rc.top, left: rc.left, words: [] }; lines.push(L); } L.words.push(w); L.left = Math.min(L.left, rc.left); } } off += w.length; }
        cv.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        const k = el.offsetWidth ? r.width / el.offsetWidth : 1;
        const asc = cv.measureText('Hg').fontBoundingBoxAscent * k;
        const tt = cs.textTransform;
        lines.forEach(L => { let s = L.words.join(' '); if (tt === 'uppercase') s = s.toUpperCase(); ops.push({ t: 'text', s, x: L.left, y: L.top + asc, font: cs.fontFamily, size: parseFloat(cs.fontSize) * k, weight: cs.fontWeight, color: cs.webkitTextFillColor && cs.webkitTextFillColor !== cs.color && !cs.webkitTextFillColor.includes(', 0)') ? cs.webkitTextFillColor : cs.color, ls: cs.letterSpacing === 'normal' ? 0 : parseFloat(cs.letterSpacing), op }); });
      } else if (n.nodeType === 1) walk(n);
    }
    ops.push({ t: 'pop' });
  }
  walk(document.getElementById('stage'));
  return ops;
})();
