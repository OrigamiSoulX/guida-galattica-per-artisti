// Accorda gli oggetti 3D ai disegni: per ognuno prova i versi, lo porta alla misura del disegno e tiene quello che gli somiglia di più.
// Scrive i numeri da mettere in OGGETTI (figure3d.js) e un foglio di confronto: disegno, modello, modello girato.
// Si lancia da arte/officina: NODE_PATH=$(npm root -g) node giro/accorda.cjs <foglio.png> [nomi separati da virgola]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const R = path.resolve(__dirname, '../../..'), T = { '.js': 'text/javascript', '.webp': 'image/webp', '.json': 'application/json' };
(async () => {
  const s = http.createServer((q, r) => { const u = q.url.split('?')[0]; if (u === '/v') return r.writeHead(200, { 'content-type': 'text/html' }), r.end('<body style="margin:0;background:#3f3a55">'); fs.readFile(path.join(R, u), (e, b) => (e ? (r.writeHead(404), r.end()) : (r.writeHead(200, { 'content-type': T[path.extname(u)] || 'application/octet-stream' }), r.end(b)))); }).listen(0);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1260, height: 960 } });
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(`http://localhost:${s.address().port}/v`);
  const out = await p.evaluate(async (solo) => {
    const m = await import('/figure3d.js'), { MONDO } = await import('/mondo.js');
    document.head.insertAdjacentHTML('beforeend', '<base href="/">');
    const motore = await m.createFigure({ lato: 640 }), N = 160, righe = [];
    const tela = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c; };
    const SE = Math.sin(35.264 * Math.PI / 180), CE = Math.cos(35.264 * Math.PI / 180);
    const limiti = (d) => { let x0 = N, y0 = N, x1 = -1, y1 = -1; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (d[(y * N + x) * 4 + 3] > 128) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); } return [x0, y0, x1, y1]; };
    for (const [nome, f] of Object.entries(m.OGGETTI)) {
      if (solo && !solo.includes(nome)) continue;
      const pezzo = MONDO.pezzi.find((q) => q.n === f.ospite), img = new Image(); img.src = `/assets/sprite/${pezzo.f}.webp`; await img.decode();
      const j = await fetch(`/assets/figure/${f.modello}.json`).then((r) => r.json());
      const r = Math.hypot(Math.max(-j.lo[0], j.hi[0]), Math.max(-j.lo[2], j.hi[2])), h = j.hi[1] - j.lo[1];
      const L = Math.max(2 * r, h * CE + 2 * r * SE) * 1.08, piedi = (r * SE + 0.03 * L) / L; // il quadrato che contiene il modello comunque sia girato
      const [px, py, pw, ph] = pezzo.r, k = Math.min(110 / pw, 110 / ph), A = tela(), ca = A.getContext('2d', { willReadFrequently: true }); // disegno al centro, k px per unita'
      ca.drawImage(img, N / 2 - pw * k / 2, N / 2 - ph * k / 2, pw * k, ph * k);
      const da = ca.getImageData(0, 0, N, N).data, la = limiti(da);
      Object.assign(f, { alto: 100, lato: 100 * L, piedi });
      let best = { v: -1 };
      const prova = (verso, fini) => {
        f.verso = verso; const c = tela(); motore.disegna(nome, c, 0); const l = limiti(c.getContext('2d').getImageData(0, 0, N, N).data);
        const wa = la[2] - la[0], ha = la[3] - la[1], wl = l[2] - l[0], hl = l[3] - l[1];
        for (const e of fini) {
          const g = e * Math.sqrt((wa * ha) / (wl * hl)), B = tela(), cb = B.getContext('2d', { willReadFrequently: true });
          const ox = (la[0] + la[2]) / 2 - g * (l[0] + l[2]) / 2, oy = la[3] - g * l[3]; cb.drawImage(c, ox, oy, N * g, N * g);
          const db = cb.getImageData(0, 0, N, N).data; let u = 0, q = 0;
          for (let i = 0; i < da.length; i += 4) { const a = da[i + 3] > 128, z = db[i + 3] > 128; if (a || z) u++; if (a && z) q += 1 - (Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2])) / 765; }
          if (q / u > best.v) best = { v: q / u, verso, g, dx: ox + g * N / 2, dy: oy + g * N * (1 - piedi) };
        }
      };
      for (let a = -180; a < 180; a += 6) prova(a, [1]);
      const c0 = best.verso; for (let a = c0 - 5; a <= c0 + 5; a++) prova(a, [0.96, 1, 1.04]);
      const unita = (best.g * N) / k / L; // quanto vale 1 del modello nella sala
      const sposta = [px + pw / 2 + (best.dx - N / 2) / k - pezzo.k[0], py + ph / 2 + (best.dy - N / 2) / k - pezzo.k[1]];
      righe.push({ nome, somiglia: +best.v.toFixed(3), alto: Math.round(unita), verso: best.verso, lato: Math.round(unita * L), piedi: +piedi.toFixed(3), sposta: sposta.map(Math.round), disegno: [pw, ph] });
      f.verso = best.verso; const d = document.createElement('div'); d.style.cssText = 'float:left;margin:2px;width:206px;height:104px;font:10px sans-serif;color:#fff'; const v2 = tela(); const v1 = tela(); motore.disegna(nome, v1, 0); motore.disegna(nome, v2, 60);
      for (const z of [A, v1, v2]) { z.style.width = '68px'; d.append(z); } d.append(document.createElement('br'), `${nome} ${best.v.toFixed(2)} ${best.verso}°`); document.body.append(d);
    }
    return righe;
  }, process.argv[3] ? process.argv[3].split(',') : null);
  for (const r of out) console.log(JSON.stringify(r));
  await p.screenshot({ path: process.argv[2] }); await b.close(); s.close();
})();
