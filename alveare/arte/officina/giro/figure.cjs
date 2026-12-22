// Fotografa personaggi e oggetti 3D fermi, da quattro lati (giro/tre/<pezzo>-<quarto>.png): servono a tocchi.py per le sagome.
// Si lancia da arte/officina, con Playwright: node giro/figure.cjs && TRE=1 python giro/tocchi.py
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const APP = path.resolve(__dirname, '../../..'), T = { '.js': 'text/javascript', '.webp': 'image/webp', '.json': 'application/json' };
(async () => {
  const s = http.createServer((q, r) => (q.url === '/' ? (r.writeHead(200, { 'content-type': 'text/html' }), r.end('<!doctype html>')) : fs.readFile(path.join(APP, q.url), (e, b) => (e ? (r.writeHead(404), r.end()) : (r.writeHead(200, { 'content-type': T[path.extname(q.url)] || 'application/octet-stream' }), r.end(b)))))).listen(0);
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto(`http://localhost:${s.address().port}/`);
  const out = await p.evaluate(async () => {
    const m = await import('/figure3d.js'), { MONDO } = await import('/mondo.js'), f = await m.createFigure(), out = {};
    for (const [n, x] of Object.entries(m.TUTTE)) {
      const o = MONDO.pezzi.find((q) => q.n === x.ospite), R = m.latoDi(x), [sx, sy] = x.sposta || [0, 0];
      for (let q = 0; q < 4; q++) {
        const c = document.createElement('canvas');
        c.width = c.height = 640;
        f.disegna(n, c, q * 90, {});
        out[`${x.ospite}-${q}`] = c.toDataURL();
      }
      out[x.ospite] = { r: [o.k[0] + sx - R / 2, o.k[1] + sy - R * (1 - (x.piedi || m.PIEDI)), R, R], via: x.via };
    }
    return out;
  });
  fs.mkdirSync(path.join(__dirname, 'tre'), { recursive: true });
  const dove = {};
  for (const [n, v] of Object.entries(out)) typeof v === 'string' ? fs.writeFileSync(path.join(__dirname, 'tre', `${n}.png`), Buffer.from(v.split(',')[1], 'base64')) : (dove[n] = v);
  fs.writeFileSync(path.join(__dirname, 'tre', 'dove.json'), JSON.stringify(dove));
  await b.close();
  s.close();
})();
