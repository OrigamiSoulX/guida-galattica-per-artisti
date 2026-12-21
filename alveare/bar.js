// Il bar dell'alveare: una scena isometrica in pixel art, disegnata dal codice (nessuna immagine da scaricare).
// Dietro il banco c'è il barista: un tipo a posto che conosce tutti. È lui che risponde,
// e si vede da come si muove se sta ascoltando, cercando, o se non ha trovato niente.
// I libri sulla libreria sono le tue fonti; le bottiglie dietro il banco sono quelle dell'alveare.
//
// Stati del barista: idle (attesa), listen (ti ascolta), think (cerca), happy (ha trovato),
//                    unsure (non ha trovato), care (ti sente in difficoltà), sleep (riposa).

const W = 180;
const H = 112;
const OX = 90; // angolo in fondo alla stanza
const OY = 40;
const N = 9; // piastrelle per lato

const C = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return (0xff000000 | ((n & 0xff) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
};
const K = {
  ink: C('#1b1426'), wallL: C('#5a2a63'), wallL2: C('#6f3a78'), wallL3: C('#8a4f93'),
  wallR: C('#1d5c63'), wallR2: C('#27767c'), wallR3: C('#35959a'),
  wood: C('#7a4526'), wood2: C('#96582f'), wood3: C('#b9743d'), woodD: C('#55301c'),
  cream: C('#f4e2b8'), cream2: C('#e6cd98'), coral: C('#e2704f'), coral2: C('#c95a3d'),
  amber: C('#ffb81c'), amber2: C('#f08c00'), amber3: C('#ffe08a'),
  pink: C('#ff5fa2'), pink2: C('#c7387a'), teal: C('#2ec4b6'), teal2: C('#178f86'),
  lime: C('#a4de02'), violet: C('#9b5de5'), red: C('#e23d3d'), red2: C('#a82929'),
  green: C('#3fa34d'), green2: C('#2a7437'), green3: C('#7bd36b'),
  white: C('#ffffff'), steel: C('#d5dde8'), steel2: C('#a3aec0'), steel3: C('#6b768c'),
  screen: C('#14182a'), blue: C('#4aa3ff'), blue2: C('#bfe3ff'), black: C('#0d0a14'),
  apron: C('#23565b'), apron2: C('#17393d'), vest: C('#2b2238'), skin: C('#eab48c'), skin2: C('#c98d68'), hair: C('#3b2417'), hair2: C('#5a3a26'), cat: C('#f29b38'), cat2: C('#c9741b'),
};
const BOTTLES = [K.teal, K.pink, K.lime, K.violet, K.blue, K.red, K.amber, K.green3];
const BOOKS = [K.amber, K.coral, K.teal, K.pink, K.violet, K.lime, K.blue, K.cream];
const LIGHTS = [K.pink, K.amber, K.teal, K.lime, K.violet];

const P = (i, j, z = 0) => [OX + (i - j) * 8, OY + (i + j) * 4 - z];

class Pix {
  constructor() {
    this.img = new ImageData(W, H);
    this.d = new Uint32Array(this.img.data.buffer);
  }
  px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && y >= 0 && x < W && y < H) this.d[y * W + x] = c;
  }
  rect(x, y, w, h, c) {
    for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) this.px(x + a, y + b, c);
  }
  // Riempie un poligono riga per riga, senza sfumature: i bordi restano a pixel netti.
  poly(pts, c) {
    let y0 = Infinity;
    let y1 = -Infinity;
    for (const [, y] of pts) {
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const yc = y + 0.5;
      const xs = [];
      for (let k = 0; k < pts.length; k++) {
        const [ax, ay] = pts[k];
        const [bx, by] = pts[(k + 1) % pts.length];
        if ((ay <= yc && by > yc) || (by <= yc && ay > yc)) xs.push(ax + ((yc - ay) / (by - ay)) * (bx - ax));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x < Math.round(xs[k + 1]); x++) this.px(x, y, c);
    }
  }
  box(i0, j0, i1, j1, z0, z1, top, left, right) {
    this.poly([P(i0, j1, z1), P(i1, j1, z1), P(i1, j1, z0), P(i0, j1, z0)], left);
    this.poly([P(i1, j0, z1), P(i1, j1, z1), P(i1, j1, z0), P(i1, j0, z0)], right);
    this.poly([P(i0, j0, z1), P(i1, j0, z1), P(i1, j1, z1), P(i0, j1, z1)], top);
  }
  // rows: righe di caratteri; pal: carattere -> colore; '.' è trasparente
  sprite(rows, x, y, pal) {
    rows.forEach((row, b) => {
      for (let a = 0; a < row.length; a++) if (pal[row[a]]) this.px(x + a, y + b, pal[row[a]]);
    });
  }
  canvas() {
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    cv.getContext('2d').putImageData(this.img, 0, 0);
    return cv;
  }
}

const FONT = {
  A: ['.#.', '#.#', '###', '#.#', '#.#'], L: ['#..', '#..', '#..', '#..', '###'], V: ['#.#', '#.#', '#.#', '#.#', '.#.'],
  E: ['###', '#..', '##.', '#..', '###'], R: ['##.', '#.#', '##.', '#.#', '#.#'],
};

// ---- fondale: pareti, pavimento, scaffali -------------------------------
function drawBack(p, counts) {
  // pareti
  p.poly([P(0, 0, 36), P(0, N, 36), P(0, N, 0), P(0, 0, 0)], K.wallL);
  p.poly([P(0, 0, 36), P(N, 0, 36), P(N, 0, 0), P(0, 0, 0)], K.wallR);
  for (let t = 0.25; t < N; t += 0.5) {
    for (let z = 12; z < 35; z += 4) {
      const odd = (Math.round(t * 2) + z / 4) % 2;
      const [lx, ly] = P(0, t, z);
      p.px(lx, ly, odd ? K.wallL3 : K.wallL2);
      p.px(lx, ly - 1, K.wallL2);
      const [rx, ry] = P(t, 0, z);
      p.px(rx, ry, odd ? K.wallR3 : K.wallR2);
      p.px(rx, ry - 1, K.wallR2);
    }
  }
  // zoccolo di legno e bordo in alto
  p.poly([P(0, 0, 9), P(0, N, 9), P(0, N, 0), P(0, 0, 0)], K.wood);
  p.poly([P(0, 0, 9), P(N, 0, 9), P(N, 0, 0), P(0, 0, 0)], K.wood2);
  for (let t = 0; t < N; t += 0.125) {
    p.px(...P(0, t, 9), K.wood3);
    p.px(...P(t, 0, 9), K.wood3);
    p.px(...P(0, t, 36), K.ink);
    p.px(...P(t, 0, 36), K.ink);
  }
  for (let z = 0; z <= 36; z++) p.px(OX, OY - z, K.ink);

  // pavimento a scacchi
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < N; j++) {
      const a = (i + j) % 2 === 0;
      p.poly([P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], a ? K.cream : K.coral);
      const [x, y] = P(i, j);
      p.px(x - 1, y + 1, a ? K.cream2 : K.coral2);
      p.px(x, y + 1, a ? K.cream2 : K.coral2);
    }
  }
  // tappeto
  p.poly([P(3.1, 4.5), P(6.5, 4.5), P(6.5, 7.9), P(3.1, 7.9)], K.pink2);
  p.poly([P(3.3, 4.7), P(6.3, 4.7), P(6.3, 7.7), P(3.3, 7.7)], K.teal2);
  for (let t = 3.5; t < 6.2; t += 0.25) {
    p.px(...P(t, 5.2 + (Math.round(t * 4) % 2) * 0.25), K.amber);
    p.px(...P(t, 6.2 + (Math.round(t * 4) % 2) * 0.25), K.pink);
    p.px(...P(t, 7.2 + (Math.round(t * 4) % 2) * 0.25), K.amber);
  }

  // parete destra: due mensole con le bottiglie dell'alveare
  for (const z of [16, 26]) {
    for (let t = 1.1; t < 8.2; t += 0.125) {
      p.px(...P(t, 0, z), K.wood3);
      p.px(...P(t, 0, z - 1), K.woodD);
    }
  }
  const hive = Math.min(counts.hive, 30);
  for (let k = 0; k < hive; k++) {
    const [x, y] = P(1.3 + (k % 15) * 0.45, 0, k < 15 ? 17 : 27);
    const c = BOTTLES[(k * 3 + (k >> 2)) % BOTTLES.length];
    p.rect(x, y - 4, 3, 4, c);
    p.px(x + 1, y - 5, c);
    p.px(x + 1, y - 6, K.cream);
    p.px(x, y - 3, K.white);
  }
  // orologio a cella sulla parete destra
  const [cx, cy] = P(8.5, 0, 27);
  p.rect(cx - 2, cy - 3, 5, 7, K.amber);
  p.rect(cx - 3, cy - 1, 7, 3, K.amber);
  p.rect(cx - 1, cy - 2, 3, 5, K.cream);
  p.px(cx, cy, K.ink);
  p.px(cx, cy - 1, K.ink);
  p.px(cx + 1, cy, K.ink);

  // parete sinistra: insegna al neon
  let nx = 30;
  for (const ch of 'ALVEARE') {
    FONT[ch].forEach((row, b) => {
      for (let a = 0; a < 3; a++) {
        if (row[a] !== '#') continue;
        const x = nx + a;
        const y = 55 - Math.round(x / 2) + b;
        p.px(x, y + 1, K.pink2);
        p.px(x, y, K.pink);
      }
    });
    nx += 4;
  }
  // quadri pop
  const frames = [[7.6, K.amber, K.violet], [6.4, K.teal, K.pink]];
  for (const [t, a, b] of frames) {
    p.poly([P(0, t, 22), P(0, t - 0.9, 22), P(0, t - 0.9, 12), P(0, t, 12)], K.cream);
    p.poly([P(0, t - 0.1, 21), P(0, t - 0.8, 21), P(0, t - 0.8, 13), P(0, t - 0.1, 13)], a);
    const [fx, fy] = P(0, t - 0.45, 17);
    p.rect(fx - 1, fy - 1, 3, 3, b);
    p.px(fx, fy - 2, b);
  }

  // libreria con le tue fonti
  p.box(0, 0.9, 0.7, 3.5, 0, 27, K.wood3, K.woodD, K.wood);
  for (const z of [1, 10, 19]) p.poly([P(0.7, 1.05, z + 7), P(0.7, 3.35, z + 7), P(0.7, 3.35, z), P(0.7, 1.05, z)], K.black);
  const mine = Math.min(counts.mine, 30);
  for (let k = 0; k < mine; k++) {
    const shelf = Math.floor(k / 10);
    const [x, y] = P(0.7, 3.25 - (k % 10) * 0.22, 1 + shelf * 9);
    const c = BOOKS[(k * 5 + shelf) % BOOKS.length];
    const h = 4 + ((k * 7) % 3);
    p.rect(x, y - h, 2, h, c);
    p.px(x, y - h + 1, K.white);
  }

  // pianta in fondo a destra
  plant(p, 8.4, 0.9);
}

function plant(p, i, j) {
  const [x, y] = P(i, j);
  p.rect(x - 3, y - 5, 6, 5, K.coral2);
  p.rect(x - 3, y - 6, 6, 1, K.coral);
  for (const [a, b, c] of [[-4, -10, K.green2], [-1, -13, K.green], [2, -11, K.green2], [-3, -8, K.green3], [1, -8, K.green], [4, -9, K.green3], [-6, -8, K.green], [-1, -16, K.green3]]) {
    p.rect(x + a, y + b, 2, 3, c);
  }
}

// ---- primo piano: banco, sgabelli, tavolino ------------------------------
function drawFront(p) {
  // banco
  p.box(1.4, 1.6, 7.8, 2.6, 0, 12, K.amber, K.wood, K.wood2);
  for (let t = 1.4; t < 7.8; t += 0.125) p.px(...P(t, 2.6, 12), K.amber3);
  for (let t = 1.9; t < 7.8; t += 0.8) {
    for (let z = 2; z < 10; z++) p.px(...P(t, 2.6, z), K.woodD);
    const [hx, hy] = P(t + 0.4, 2.6, 6);
    p.rect(hx - 1, hy - 1, 2, 3, K.amber2);
    p.px(hx - 2, hy, K.amber2);
    p.px(hx + 1, hy, K.amber2);
  }
  // macchina del caffè
  p.box(6.5, 1.75, 7.4, 2.35, 12, 20, K.steel, K.red2, K.red);
  let [x, y] = P(6.9, 2.35, 16);
  p.rect(x - 1, y, 3, 1, K.steel);
  p.px(x, y + 1, K.ink);
  // campana di vetro con la torta
  [x, y] = P(2.1, 2.1, 12);
  p.rect(x - 3, y - 1, 7, 1, K.cream);
  p.rect(x - 2, y - 5, 5, 4, K.blue2);
  p.rect(x - 1, y - 3, 3, 2, K.pink);
  p.px(x, y - 6, K.steel);
  // barattolo di miele
  [x, y] = P(3.2, 2.2, 12);
  p.rect(x - 1, y - 4, 3, 4, K.amber2);
  p.rect(x - 1, y - 5, 3, 1, K.cream);
  p.px(x, y - 2, K.amber3);
  // tazze impilate
  [x, y] = P(5.6, 2.2, 12);
  p.rect(x - 1, y - 2, 3, 2, K.white);
  p.rect(x - 1, y - 5, 3, 2, K.cream2);
  p.px(x + 2, y - 1, K.white);

  // sgabelli
  for (const i of [2.4, 3.9, 5.4, 6.9]) {
    const [sx, sy] = P(i, 3.5);
    p.rect(sx, sy - 7, 1, 7, K.steel3);
    p.rect(sx - 2, sy, 5, 1, K.steel3);
    p.rect(sx - 3, sy - 9, 7, 2, K.red);
    p.rect(sx - 2, sy - 10, 5, 1, K.red);
    p.rect(sx - 3, sy - 7, 7, 1, K.red2);
  }

  // jukebox contro la parete sinistra
  p.box(0, 4.5, 0.8, 5.7, 0, 18, K.violet, K.pink2, K.pink);
  [x, y] = P(0.8, 5.1, 13);
  p.rect(x - 2, y - 2, 5, 4, K.amber3);
  p.rect(x - 2, y + 3, 5, 1, K.teal);
  p.rect(x - 2, y + 5, 5, 1, K.lime);

  // tavolino con libri e tazza
  [x, y] = P(2.1, 6.6);
  p.rect(x, y - 8, 1, 8, K.woodD);
  p.rect(x - 5, y - 10, 11, 2, K.wood3);
  p.rect(x - 4, y - 11, 9, 1, K.wood3);
  p.rect(x - 4, y - 8, 9, 1, K.woodD);
  p.rect(x - 3, y - 13, 4, 1, K.teal);
  p.rect(x - 3, y - 12, 4, 1, K.pink);
  p.rect(x + 2, y - 13, 2, 2, K.white);

  // pianta davanti a sinistra
  plant(p, 0.6, 8.3);

  // lampade a sospensione
  for (const [i, j, z, c] of [[1.8, 3.0, 38, K.pink], [6.4, 6.2, 50, K.teal]]) {
    const [lx, ly] = P(i, j, z);
    for (let k = 1; k < 30; k++) if (ly - k >= 0) p.px(lx, ly - k, K.ink);
    p.rect(lx - 2, ly, 5, 2, c);
    p.rect(lx - 3, ly + 2, 7, 1, c);
    p.rect(lx - 1, ly + 3, 3, 1, K.amber3);
  }
}

// ---- barista -------------------------------------------------------------
const BX = OX + (4.6 - 1.1) * 8; // 118
const BY = OY + (4.6 + 1.1) * 4; // 63 (piedi)
const ICONS = {
  think: ['.....', '.....', '#.#.#', '.....', '.....'],
  happy: ['..#..', '..#..', '..#..', '.....', '..#..'],
  unsure: ['.##..', '...#.', '..#..', '.....', '..#..'],
  care: ['.#.#.', '#####', '#####', '.###.', '..#..'],
  sleep: ['####.', '...#.', '..#..', '.#...', '####.'],
};

function drawBarista(p, state, tick, calm) {
  const beat = calm ? 0 : tick;
  const bob = state === 'sleep' || state === 'listen' ? 1 : 0;
  const hop = state === 'happy' && Math.floor(beat / 2) % 2 === 0 ? -1 : 0;
  const breathe = state === 'idle' && Math.floor(beat / 8) % 2 ? 1 : 0;
  const tilt = state === 'unsure' ? 1 : 0;
  const x = BX;
  const top = BY - 30 + bob + hop;

  // camicia bianca, gilet e grembiule
  p.rect(x - 7, top + 13, 14, 10, K.ink);
  p.rect(x - 6, top + 13 + breathe, 12, 10, K.white);
  p.rect(x - 6, top + 13 + breathe, 2, 10, K.cream2);
  p.rect(x - 4, top + 13 + breathe, 8, 10, K.vest);
  p.rect(x - 1, top + 13 + breathe, 2, 3, K.white);
  p.rect(x - 1, top + 13 + breathe, 2, 1, K.red); // papillon
  p.rect(x - 4, top + 18, 8, 5, K.apron);
  p.rect(x - 1, top + 19, 2, 2, K.amber);
  // strofinaccio sulla spalla
  p.rect(x + 4, top + 12, 3, 5, K.cream);
  p.px(x + 5, top + 14, K.coral);

  // braccia: maniche arrotolate, mani
  const sleeve = (ax, ay, h) => {
    p.rect(ax, ay, 2, Math.min(3, h), K.white);
    if (h > 3) p.rect(ax, ay + 3, 2, h - 3, K.skin2);
  };
  const hand = (hx0, hy0) => p.rect(hx0, hy0, 3, 3, K.skin);
  if (state === 'happy') {
    const w = Math.floor(beat / 2) % 2;
    sleeve(x - 9, top + 7 - w, 8); // saluta
    hand(x - 10 + w, top + 4 - w);
    sleeve(x + 7, top + 14, 6);
  } else if (state === 'unsure') {
    p.rect(x - 11, top + 14, 5, 2, K.white); // allarga le braccia
    hand(x - 13, top + 11);
    p.rect(x + 6, top + 14, 5, 2, K.white);
    hand(x + 10, top + 11);
  } else if (state === 'think') {
    const w = Math.floor(beat / 2) % 2;
    sleeve(x - 9, top + 14, 4);
    p.rect(x - 5 + w, top + 16, 3, 5, K.blue2); // lucida un bicchiere
    p.px(x - 4 + w, top + 17, K.white);
    hand(x - 7 + w, top + 18);
    p.rect(x + 1 - w, top + 17, 4, 2, K.cream);
    hand(x + 4 - w, top + 17);
    sleeve(x + 7, top + 14, 4);
  } else if (state === 'care') {
    sleeve(x - 9, top + 14, 5);
    sleeve(x + 7, top + 14, 5);
    p.rect(x - 3, top + 18, 6, 4, K.white); // ti porge una tazza calda
    p.rect(x - 2, top + 18, 4, 1, K.wood);
    p.px(x + 3, top + 19, K.white);
    hand(x - 6, top + 19);
    const st = Math.floor(beat / 3) % 3;
    p.px(x - 1, top + 16 - st, K.cream);
    p.px(x + 1, top + 15 - ((st + 1) % 3), K.cream);
  } else {
    sleeve(x - 9, top + 14, 7);
    sleeve(x + 7, top + 14, 7);
  }

  // testa
  const hx = x - 6 + tilt;
  const hy = top + (state === 'sleep' ? 2 : 0);
  p.rect(hx + 4, hy + 11, 4, 2, K.skin2); // collo
  p.rect(hx, hy + 1, 12, 11, K.ink);
  p.rect(hx + 1, hy, 10, 13, K.ink);
  p.rect(hx + 1, hy + 2, 10, 10, K.skin);
  p.rect(hx + 1, hy + 2, 2, 10, K.skin2);
  p.px(hx, hy + 6, K.skin2); // orecchie
  p.px(hx + 11, hy + 6, K.skin);
  // capelli con ciuffo
  p.rect(hx + 1, hy, 10, 3, K.hair);
  p.rect(hx + 1, hy + 3, 1, 3, K.hair);
  p.rect(hx + 10, hy + 3, 1, 2, K.hair);
  p.rect(hx + 6, hy - 1, 4, 1, K.hair);
  p.px(hx + 7, hy + 1, K.hair2);
  p.px(hx + 8, hy, K.hair2);
  // barba corta
  p.rect(hx + 2, hy + 10, 8, 2, K.hair2);
  p.rect(hx + 1, hy + 8, 1, 3, K.hair2);
  p.rect(hx + 10, hy + 8, 1, 3, K.hair2);

  // occhi, sopracciglia e bocca
  const blink = !calm && state !== 'happy' && state !== 'sleep' && tick % 34 === 0;
  const lx = hx + 3;
  const rx = hx + 7;
  const ey = hy + 6;
  const eyes = (open) => {
    for (const ex of [lx, rx]) {
      if (open) {
        p.rect(ex, ey - 1, 2, 2, K.white);
        p.px(ex + (state === 'think' ? Math.floor(beat / 8) % 2 : 1), ey, K.ink);
        if (open === 2) p.px(ex, ey - 1, K.ink);
      } else p.rect(ex, ey, 2, 1, K.ink);
    }
  };
  const brows = (l, r) => {
    p.rect(lx, ey - 3 + l, 2, 1, K.hair);
    p.rect(rx, ey - 3 + r, 2, 1, K.hair);
  };
  if (state === 'sleep' || blink) {
    eyes(0);
    brows(1, 1);
    p.rect(hx + 5, hy + 10, 2, 1, K.ink);
  } else if (state === 'happy') {
    for (const ex of [lx, rx]) {
      p.px(ex, ey, K.ink);
      p.px(ex + 1, ey - 1, K.ink);
      p.px(ex + 2, ey, K.ink);
    }
    brows(0, 0);
    p.rect(hx + 4, hy + 9, 4, 2, K.ink); // sorriso aperto
    p.rect(hx + 4, hy + 9, 4, 1, K.white);
    p.px(hx + 2, hy + 8, K.pink);
    p.px(hx + 9, hy + 8, K.pink);
  } else if (state === 'listen') {
    eyes(1);
    brows(-1, -1);
    p.rect(hx + 5, hy + 10, 2, 1, K.ink);
  } else if (state === 'think') {
    eyes(1);
    brows(0, -1);
    p.rect(hx + 6, hy + 10, 2, 1, K.ink);
  } else if (state === 'unsure') {
    eyes(1);
    brows(-1, 1);
    p.rect(hx + 4, hy + 10, 3, 1, K.ink);
    p.px(hx + 7, hy + 9, K.ink);
  } else if (state === 'care') {
    eyes(1);
    p.px(lx, ey - 3, K.hair); // sopracciglia inclinate: è dalla tua parte
    p.px(lx + 1, ey - 4, K.hair);
    p.px(rx, ey - 4, K.hair);
    p.px(rx + 1, ey - 3, K.hair);
    p.rect(hx + 5, hy + 10, 2, 1, K.ink);
    p.px(hx + 4, hy + 9, K.ink);
    p.px(hx + 7, hy + 9, K.ink);
  } else {
    eyes(1);
    brows(0, 0);
    p.rect(hx + 5, hy + 10, 3, 1, K.ink); // mezzo sorriso
    p.px(hx + 8, hy + 9, K.ink);
  }

  // fumetto con l'emozione
  const icon = ICONS[state];
  if (icon) {
    const fx = x + 9;
    const fy = top - 10 - (state === 'sleep' && !calm ? Math.floor(beat / 6) % 2 : 0);
    p.rect(fx + 1, fy, 7, 9, K.ink);
    p.rect(fx, fy + 1, 9, 7, K.ink);
    p.rect(fx + 1, fy + 1, 7, 7, K.white);
    p.px(fx, fy + 8, K.ink);
    p.px(fx + 1, fy + 8, K.white);
    const dots = state === 'think' && !calm ? Math.floor(beat / 3) % 3 : 2;
    const col = state === 'care' ? K.pink : state === 'happy' ? K.amber2 : K.ink;
    icon.forEach((row, b2) => {
      for (let a2 = 0; a2 < 5; a2++) {
        if (row[a2] !== '#') continue;
        if (state === 'think' && a2 / 2 > dots) continue;
        p.px(fx + 2 + a2, fy + 2 + b2, col);
      }
    });
  }
}

function drawCat(p, tick, calm) {
  const [x, y] = P(5.2, 6.3);
  p.rect(x - 4, y - 3, 8, 3, K.cat);
  p.rect(x - 5, y - 2, 1, 2, K.cat);
  p.rect(x + 3, y - 5, 4, 4, K.cat);
  p.px(x + 3, y - 6, K.cat2);
  p.px(x + 6, y - 6, K.cat2);
  p.px(x + 4, y - 3, K.ink);
  p.px(x + 6, y - 3, K.ink);
  p.rect(x - 2, y - 3, 1, 3, K.cat2);
  p.rect(x + 1, y - 3, 1, 3, K.cat2);
  const flick = !calm && Math.floor(tick / 10) % 3 === 0;
  p.rect(x - 7, y - (flick ? 4 : 2), 2, 1, K.cat2);
  p.px(x - 6, y - (flick ? 3 : 1), K.cat2);
}

function drawLights(p, tick, calm) {
  let k = 0;
  for (let t = 0.3; t < N; t += 0.55, k++) {
    const sag = Math.round(Math.sin((t % 1.65) * 1.9) * 1.5);
    for (const [x, y] of [P(0, t, 33 - sag), P(t, 0, 33 - sag)]) {
      const on = calm || (k + Math.floor(tick / 5)) % 3 !== 0;
      p.px(x, y - 1, K.ink);
      p.rect(x, y, 2, 2, on ? LIGHTS[k % LIGHTS.length] : K.ink);
    }
  }
}

// ---- controllo -------------------------------------------------------------
export function createBar(el) {
  const canvas = el.querySelector('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const motionQuery = globalThis.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;

  let state = 'sleep';
  let counts = { mine: 0, hive: 0 };
  let back = null;
  let front = null;
  let tick = 0;
  let stillMode = false;
  let pulseTimer = 0;
  let sleepTimer = 0;
  let loop = 0;

  const calm = () => stillMode || !!(motionQuery && motionQuery.matches);

  function build() {
    const b = new Pix();
    b.d.fill(K.ink);
    drawBack(b, counts);
    back = b.canvas();
    const f = new Pix();
    drawFront(f);
    front = f.canvas();
  }

  function render() {
    const dyn = new Pix();
    drawLights(dyn, tick, calm());
    drawBarista(dyn, state, tick, calm());
    const overlay = new Pix();
    drawCat(overlay, tick, calm());
    ctx.drawImage(back, 0, 0);
    ctx.drawImage(dyn.canvas(), 0, 0);
    ctx.drawImage(front, 0, 0);
    ctx.drawImage(overlay.canvas(), 0, 0);
  }

  function run() {
    clearInterval(loop);
    render();
    if (calm()) return;
    loop = setInterval(() => {
      if (document.hidden) return;
      tick++;
      render();
    }, 125);
  }

  function apply(s) {
    state = s;
    el.dataset.state = s;
    document.documentElement.dataset.barista = s;
    render();
  }

  function scheduleSleep() {
    clearTimeout(sleepTimer);
    sleepTimer = setTimeout(() => state === 'idle' && apply('sleep'), 90000);
  }

  function set(s) {
    clearTimeout(pulseTimer);
    apply(s);
    scheduleSleep();
  }

  function pulse(s, ms = 1600, then = 'idle') {
    clearTimeout(pulseTimer);
    apply(s);
    pulseTimer = setTimeout(() => set(then), ms);
    scheduleSleep();
  }

  function wake() {
    if (state === 'sleep') set('idle');
    else scheduleSleep();
  }

  function still(on) {
    stillMode = !!on;
    el.classList.toggle('still', stillMode);
    run();
  }

  // Quante fonti mostrare: libri (tue) e bottiglie (alveare).
  function setCounts(next) {
    if (next.mine === counts.mine && next.hive === counts.hive) return;
    counts = { ...next };
    build();
    render();
  }

  el.addEventListener('click', () => {
    if (state === 'sleep' || state === 'idle') pulse('happy', 1200);
    if (navigator.vibrate) navigator.vibrate(8);
  });
  if (motionQuery && motionQuery.addEventListener) motionQuery.addEventListener('change', run);

  build();
  el.dataset.state = state;
  run();
  setTimeout(() => set('idle'), 400);

  return { set, pulse, wake, still, setCounts, look() {}, get state() { return state; } };
}
