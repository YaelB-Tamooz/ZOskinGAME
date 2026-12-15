const puppeteer = require('puppeteer-core'); const fs = require('fs'); const path = require('path');
const [url, out, waitMs, preJs] = process.argv.slice(2);
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'], headless: true });
  const p = await b.newPage(); await p.setViewport({ width: 2160, height: 3840 });
  await p.goto(url, { waitUntil: 'networkidle0' });
  if (preJs) await p.evaluate(preJs);
  await new Promise(r => setTimeout(r, +waitMs || 6000));
  await p.evaluate(() => document.getAnimations().forEach(a => a.pause()));
  await p.screenshot({ path: out.replace(/\.svg$/, '-ref.png') });
  const ops = await p.evaluate(fs.readFileSync(path.join(__dirname, 'walk.js'), 'utf8'));
  // rasters: isolate each element (no children), transparent background
  await p.addStyleTag({ content: '.__iso *{visibility:hidden!important} .__iso [data-rid].__on{visibility:visible!important} .__iso [data-rid].__on *{visibility:hidden!important} html.__iso,html.__iso body,html.__iso #stage{background:transparent!important}' });
  for (const o of ops.filter(o => o.t === 'raster')) {
    await p.evaluate((id) => { document.documentElement.classList.add('__iso'); document.querySelectorAll('.__on').forEach(e => e.classList.remove('__on')); document.querySelector('[data-rid="' + id + '"]').classList.add('__on'); }, String(o.rid));
    const x = Math.max(0, o.x - o.pad), y = Math.max(0, o.y - o.pad), w = Math.min(2160 - x, o.w + 2 * o.pad), h = Math.min(3840 - y, o.h + 2 * o.pad);
    const buf = await p.screenshot({ clip: { x, y, width: w, height: h }, omitBackground: true });
    Object.assign(o, { t: 'img', src: 'data:image/png;base64,' + Buffer.from(buf).toString('base64'), x, y, w, h, op: 1 });
  }
  // images to data URIs
  for (const o of ops.filter(o => o.t === 'img' && !o.src.startsWith('data:'))) {
    const fp = path.join(process.env.APPDIR, decodeURIComponent(new URL(o.src).pathname));
    const ext = path.extname(fp).slice(1).replace('jpg', 'jpeg').replace('svg', 'svg+xml');
    o.src = `data:image/${ext};base64,` + fs.readFileSync(fp).toString('base64');
  }
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const FONTS=[['ZOSkinSans','300','zo-skin-sans-300'],['ZOSkinSans','400','zo-skin-sans-400'],['Inter','300','inter-latin-300-normal'],['Inter','400','inter-latin-400-normal'],['Inter','500','inter-latin-500-normal'],['Inter','600','inter-latin-600-normal'],['Geist Mono','100 449','geist-mono-300'],['Geist Mono','450 900','geist-mono-500']];
  const ff=FONTS.map(([n,w,fn])=>`@font-face{font-family:"${n}";font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(process.env.APPDIR,'assets/fonts',fn+'.woff2')).toString('base64')}) format("woff2");}`).join('');
  let s = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="2160" height="3840" viewBox="0 0 2160 3840"><style>'+ff+'</style><rect id="Background" width="2160" height="3840" fill="#FFFFFF"/>', cid = 0;
  const f = n => (+n).toFixed(2);
  for (const o of ops) {
    const oa = o.op != null && o.op < 0.999 ? ` opacity="${f(o.op)}"` : '';
    if (o.t === 'push') { if (o.clip) { cid++; s += `<clipPath id="c${cid}"><rect x="${f(o.clip.x)}" y="${f(o.clip.y)}" width="${f(o.clip.w)}" height="${f(o.clip.h)}" rx="${f(o.clip.rx)}"/></clipPath><g id="${esc(o.name)}" clip-path="url(#c${cid})">`; } else s += `<g id="${esc(o.name)}">`; }
    else if (o.t === 'pop') s += '</g>';
    else if (o.t === 'rect') s += `<rect x="${f(o.x + (o.stroke ? o.sw / 2 : 0))}" y="${f(o.y + (o.stroke ? o.sw / 2 : 0))}" width="${f(o.w - (o.stroke ? o.sw : 0))}" height="${f(o.h - (o.stroke ? o.sw : 0))}" rx="${f(Math.max(0, o.rx - (o.stroke ? o.sw / 2 : 0)))}" fill="${o.fill}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="${f(o.sw)}"` + (o.dash ? ` stroke-dasharray="${o.sw * 3} ${o.sw * 2}"` : '') : ''}${oa}/>`;
    else if (o.t === 'img') s += `<image x="${f(o.x)}" y="${f(o.y)}" width="${f(o.w)}" height="${f(o.h)}" preserveAspectRatio="${o.bg === 'cover' ? 'xMidYMid slice' : 'xMidYMid meet'}" xlink:href="${o.src}"${oa}/>`;
    else if (o.t === 'svg') s += oa ? `<g${oa}>${o.html}</g>` : o.html;
    else if (o.t === 'text') s += `<text x="${f(o.x)}" y="${f(o.y)}" font-family="${esc(o.font)}" font-size="${f(o.size)}" font-weight="${o.weight}" fill="${o.color}"${o.ls ? ` letter-spacing="${f(o.ls)}"` : ''}${oa} xml:space="preserve">${esc(o.s)}</text>`;
  }
  s += '</svg>'; fs.writeFileSync(out, s);
  await p.goto('file://' + out); await p.screenshot({ path: out.replace(/\.svg$/, '-check.png') });
  await b.close(); console.log('ok', ops.length, (s.length / 1e6).toFixed(2) + 'MB');
})();
