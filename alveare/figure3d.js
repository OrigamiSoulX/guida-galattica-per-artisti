// I personaggi in 3D: barista, Zio Tris, Prof. Latta, l'Agente Sonar e Briciola sono modelli veri, disegnati dal
// dispositivo con WebGL e messi al posto dei loro disegni piatti. La sala attorno resta quella dipinta (giro.js):
// ogni figura è una tela che sta nel punto della pianta dove stava il disegno, e prende la sua stessa profondità.
//
// Una sola tela WebGL disegna tutti, uno alla volta, e ognuno si copia nella sua. Niente luci: i colori hanno già
// le ombre dipinte. Il contorno a inchiostro è una copia nera appena più gonfia, vista da dentro.
// Dove WebGL non c'è restano i disegni piatti: l'app è la stessa.

const RAD = Math.PI / 180;

// ospite: il pezzo della sala che tiene la figura · via: i pezzi che la figura sostituisce
// alto: altezza in unità della sala · verso: di quanti gradi è girata verso sinistra quando la si guarda dal suo lato
// occhio: da quanti gradi sopra la si guarda (meno dell'isometria vera: così sono disegnati anche i personaggi piatti)
// collo: a che altezza (0-1) comincia la testa, e quanto è morbido il passaggio · perno: dove gira la testa, in pianta
// testone: quanto si ingrandisce la testa (il generatore la fa più piccola dei nostri disegni) · tinta e forza: colore e contrasto
export const FIGURE = {
  barista: { modello: 'barista', ospite: 'barista-idle', via: ['barista-listen', 'barista-think', 'barista-happy', 'barista-unsure', 'barista-care', 'barista-schiena'], alto: 716, verso: 26, occhio: 11, collo: [0.68, 0.06], perno: [0, 0], testone: 1.2, tinta: [0.95, 0.96, 0.95], forza: 1.16 },
  tris: { modello: 'zio-tris', ospite: 'b-losco', via: [], alto: 474, verso: 0, occhio: 9, collo: [0.6, 0.12], perno: [0, 0], testone: 1.14, tinta: [1, 1, 1], forza: 1.14 },
  latta: { modello: 'latta', ospite: 'b-robot', via: [], alto: 486, verso: 0, occhio: 11, collo: [0.61, 0.03], perno: [0, 0], testone: 1.08, tinta: [0.96, 0.98, 0.98], forza: 1.18 },
  sonar: { modello: 'delfino', ospite: 'ampolla', via: [], alto: 520, verso: -42, occhio: 11, collo: [0.55, 0.25], perno: [0, 0], testone: 1.06, su: 100, tinta: [0.85, 0.87, 0.85], forza: 1.35, vetro: ['ampolla-dietro', 'ampolla-davanti'] },
  briciola: { modello: 'briciola', ospite: 'b-cane', via: [], alto: 392, verso: 0, occhio: 15, collo: [0.56, 0.12], perno: [0.06, 0], testone: 1.04, tinta: [1, 1, 1], forza: 1.06, ombra: 0.34 },
};

// Gli oggetti: fermi, visti dall'alto come la sala (isometria vera). Misure e verso vengono dal confronto col disegno
// (arte/officina/giro/accorda.cjs). sposta: di quanto l'appoggio cade più in là del disegno, a quadro fermo. sfera: una palla è uguale
// da ogni lato, quindi si usa quella dipinta. foto: i colori, quando più oggetti hanno la stessa forma.
const ogg = (modello, ospite, alto, verso = 0, altro = {}) => ({ modello, ospite, via: [], alto, verso, occhio: 35.264, collo: [9, 0.1], perno: [0, 0], testone: 1, tinta: [1, 1, 1], forza: 1, fermo: true, ...altro });
export const OGGETTI = {
  sgabello1: ogg('sgabello', 'sgabello1', 230, -45, { foto: 'sgabello-blu', lato: 328, piedi: 0.205, sposta: [0, -23] }),
  sgabello2: ogg('sgabello', 'sgabello2', 232, -45, { foto: 'sgabello-verde', lato: 331, piedi: 0.205, sposta: [0, -23] }),
  sgabello3: ogg('sgabello', 'sgabello3', 230, -45, { foto: 'sgabello-rosso', lato: 328, piedi: 0.205, sposta: [0, -23] }),
  sgabello5: ogg('sgabello', 'b-sgabello1', 224, -45, { foto: 'sgabello-bruno', lato: 319, piedi: 0.205, sposta: [0, -25] }),
  sgabello6: ogg('sgabello', 'b-sgabello2', 224, -45, { foto: 'sgabello-blu', lato: 319, piedi: 0.205, sposta: [0, -25] }),
  tavolino: ogg('tavolino', 'tavolino', 323, 109, { lato: 481, piedi: 0.169, sposta: [0, -7] }),
  tavolo: ogg('tavolo-bisca', 'b-tavolo', 227, -91, { lato: 693, piedi: 0.297, sposta: [0, 22] }),
  tazza: ogg('tazza', 'tazza', 69, 94, { lato: 119, piedi: 0.26, sposta: [7, -5], filo: 2.2 }),
  robottino: ogg('robottino', 'mancia', 109, 0, { lato: 147, piedi: 0.182, sposta: [0, 0], filo: 2.2 }),
  cartello1: ogg('cartello-tavoli', 'a-freccia', 331, 0, { lato: 384, piedi: 0.142, sposta: [0, -15] }),
  cartello2: ogg('cartello-banco', 'b-freccia', 416, 0, { lato: 483, piedi: 0.142, sposta: [0, -18] }),
  globo: ogg('globo', 'b-globo', 310, 76, { lato: 515, piedi: 0.211, sposta: [2, -20], sfera: { da: 'b-globo', c: [115, 82, 80], z: 0.91, r: 0.25 } }),
  cassa: ogg('cassa', 'cassa', 186, -46, { lato: 294, piedi: 0.235, sposta: [-3, -3] }),
  guida: ogg('guida', 'guida', 146, -37, { lato: 243, piedi: 0.249, sposta: [5, -10], filo: 2.6 }),
  gatto: ogg('gatto', 'gatto', 279, -24, { lato: 367, piedi: 0.297, sposta: [-2, -38] }),
  petunie: ogg('petunie', 'vaso', 170, 3, { lato: 249, piedi: 0.215, sposta: [1, -8], filo: 2.6 }),
  valigie: ogg('valigie', 'valigie', 312, -49, { lato: 452, piedi: 0.273, sposta: [8, 3] }),
  dorme: ogg('briciola-dorme', 'b-cane-dorme', 295, -2, { lato: 390, piedi: 0.297, sposta: [0, -32], ombra: 0.4 }),
};
export const TUTTE = { ...FIGURE, ...OGGETTI };

// I gesti: per ogni stato, come si muove la testa (gradi: volta, abbassa, inclina) e il corpo, al secondo t.
// Non c'è uno scheletro: si piega la testa sul collo, si respira e ci si sposta appena.
const s = (t, giri, fase = 0) => Math.sin((t * giri + fase) * Math.PI * 2);
export const GESTI = {
  idle: (t) => ({ testa: [s(t, 0.07) * 16 + s(t, 0.031) * 8, s(t, 0.11) * 2, s(t, 0.05) * 2], salto: 0 }),
  sleep: (t) => ({ testa: [0, 13 + s(t, 0.12) * 2, 5], salto: 0 }),
  listen: (t) => ({ testa: [-20, 4 + s(t, 0.35) * 1.5, 9], salto: 0 }),
  think: (t) => ({ testa: [24 + s(t, 0.13) * 5, -11, -6 + s(t, 0.21) * 2], salto: 0 }),
  happy: (t) => ({ testa: [-12, s(t, 1.6) * 7, s(t, 0.8) * 5], salto: Math.abs(s(t, 0.8)) * 0.018 }),
  unsure: (t) => ({ testa: [s(t, 0.75) * 17, 5, 3], salto: 0 }),
  care: (t) => ({ testa: [-20, 11, 10 + s(t, 0.2) * 2], salto: 0 }),
};
const ALTRI = {
  tris: (t) => ({ testa: [s(t, 0.043) * 12, 2 + s(t, 0.09) * 3, s(t, 0.06) * 4], salto: 0 }),
  latta: (t) => ({ testa: [Math.round(s(t, 0.09) * 1.4) * 14, 0, 0], salto: 0 }), // il robot gira la testa a scatti
  sonar: (t) => ({ testa: [s(t, 0.08) * 12, s(t, 0.17) * 4, s(t, 0.11) * 4], salto: s(t, 0.22) * 0.02 }),
  briciola: (t) => ({ testa: [s(t, 0.13) * 20, s(t, 0.19) * 3, s(t, 0.17) * 11], salto: 0 }),
};

const VERTICI = `
attribute vec3 pos; attribute vec2 uv; attribute vec3 nor;
uniform vec3 lo, hi; uniform mat4 vista; uniform vec3 testa; uniform vec2 collo, perno; uniform float gonfia, respiro, testone;
varying vec2 u;
mat3 gx(float a) { float c = cos(a), s = sin(a); return mat3(1., 0., 0., 0., c, s, 0., -s, c); }
mat3 gy(float a) { float c = cos(a), s = sin(a); return mat3(c, 0., -s, 0., 1., 0., s, 0., c); }
mat3 gz(float a) { float c = cos(a), s = sin(a); return mat3(c, s, 0., -s, c, 0., 0., 0., 1.); }
void main() {
  vec3 p = mix(lo, hi, pos) + normalize(nor + 1e-5) * gonfia;
  p.y -= lo.y;
  float k = smoothstep(collo.x - collo.y, collo.x + collo.y, p.y);
  vec3 c = vec3(perno.x, collo.x, perno.y);
  // il davanti del modello guarda +x: si volta attorno a y, annuisce attorno a z, si inclina attorno a x
  p = c + gy(testa.x * k) * gz(testa.y * k) * gx(testa.z * k) * ((p - c) * mix(1., testone, k));
  p.xz *= 1. + respiro * smoothstep(.2, .5, p.y) * (1. - k);
  p.y *= 1. + respiro * .4;
  u = uv;
  gl_Position = vista * vec4(p, 1.);
}`;
const COLORI = `
precision mediump float; varying vec2 u; uniform sampler2D foto; uniform vec4 inchiostro; uniform vec3 tinta; uniform float forza;
void main() { gl_FragColor = inchiostro.a > .5 ? vec4(inchiostro.rgb, 1.) : vec4((texture2D(foto, u).rgb - .5) * forza * tinta + .5 * tinta, 1.); }`;

const byte = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

// La vista di una figura: dai punti del modello allo schermo, in unità della sala, poi al quadrato della tela.
// Restituisce una matrice 4x4 (per colonne). gradi: quanto è girata la sala · R: mezzo lato della tela, in unità.
export function vistaDi(f, gradi, R, salto = 0) {
  const a = -(f.verso + gradi + 90) * RAD; // il modello guarda +x: a 0 gradi si porta verso chi guarda, poi gira con la sala
  const e = f.occhio * RAD, c = Math.cos(a), n = Math.sin(a), k = f.alto / R;
  const se = Math.sin(e), ce = Math.cos(e);
  // giro attorno a y: x' = x·c + z·n, z' = −x·n + z·c; poi l'occhio sale di e
  const base = -1 + 2 * (f.piedi || PIEDI) + ((f.su || 0) + salto * f.alto) / R;
  return new Float32Array([
    k * c, k * n * se, k * n * ce * 0.3, 0,
    0, k * ce, -k * se * 0.3, 0,
    k * n, -k * c * se, -k * c * ce * 0.3, 0,
    0, base, 0, 1,
  ]);
}
export const latoDi = (f) => f.lato || f.alto * LATO; // lato della tela, in unità della sala
export const PIEDI = 0.16; // a che altezza della tela sta il punto d'appoggio (0 in basso, 1 in alto)
export const LATO = 1.5; // lato della tela rispetto all'altezza della figura

async function carica(gl, nome, colori = nome) {
  const [m, foto] = await Promise.all([
    fetch(`assets/figure/${nome}.json`).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`manca ${nome}`)))),
    new Promise((ok, no) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = no;
      i.src = `assets/figure/${colori}.webp`;
    }),
  ]);
  const metti = (tipo, dati) => {
    const b = gl.createBuffer();
    gl.bindBuffer(tipo, b);
    gl.bufferData(tipo, dati, gl.STATIC_DRAW);
    return b;
  };
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, foto);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  return { lo: m.lo, hi: m.hi, n: m.facce * 3, foto: t, pos: metti(gl.ARRAY_BUFFER, byte(m.pos)), uv: metti(gl.ARRAY_BUFFER, byte(m.uv)), nor: metti(gl.ARRAY_BUFFER, byte(m.nor)), idx: metti(gl.ELEMENT_ARRAY_BUFFER, byte(m.idx)) };
}

function programma(gl) {
  const p = gl.createProgram();
  for (const [tipo, testo] of [[gl.VERTEX_SHADER, VERTICI], [gl.FRAGMENT_SHADER, COLORI]]) {
    const sh = gl.createShader(tipo);
    gl.shaderSource(sh, testo);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
    gl.attachShader(p, sh);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  gl.useProgram(p);
  const u = {};
  for (const n of ['lo', 'hi', 'vista', 'testa', 'collo', 'perno', 'gonfia', 'respiro', 'foto', 'inchiostro', 'tinta', 'forza', 'testone']) u[n] = gl.getUniformLocation(p, n);
  const a = {};
  for (const n of ['pos', 'uv', 'nor']) gl.enableVertexAttribArray((a[n] = gl.getAttribLocation(p, n)));
  return { u, a };
}

// Prepara tutto. Restituisce null se il dispositivo non può; altrimenti { misura, disegna(nome, tela, gradi, gesto) }.
export async function createFigure({ lato = 640 } = {}) {
  const tela = document.createElement('canvas');
  tela.width = tela.height = lato;
  const gl = tela.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: false });
  if (!gl) return null;
  let morto = false;
  tela.addEventListener('webglcontextlost', () => (morto = true));
  const { u, a } = programma(gl);
  const modelli = {};
  await Promise.all(Object.entries(TUTTE).map(async ([n, f]) => (modelli[n] = await carica(gl, f.modello, f.foto))));
  const vetri = {};
  await Promise.all(Object.values(TUTTE).flatMap((f) => f.vetro || (f.sfera ? [f.sfera.da] : [])).map(async (n) => {
    const i = new Image();
    i.src = `assets/sprite/${n}.webp`;
    await i.decode();
    vetri[n] = i;
  }));
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.uniform1i(u.foto, 0);

  function disegna(nome, qui, gradi, { testa = [0, 0, 0], salto = 0, respiro = 0 } = {}) {
    const f = TUTTE[nome], m = modelli[nome];
    if (morto || !qui.width) return false;
    const px = Math.min(lato, qui.width);
    gl.viewport(0, lato - px, px, px);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    for (const [n, tipo, k, norma] of [['pos', gl.UNSIGNED_SHORT, 3, true], ['uv', gl.UNSIGNED_SHORT, 2, true], ['nor', gl.BYTE, 3, true]]) {
      gl.bindBuffer(gl.ARRAY_BUFFER, m[n]);
      gl.vertexAttribPointer(a[n], k, tipo, norma, 0, 0);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.idx);
    gl.bindTexture(gl.TEXTURE_2D, m.foto);
    gl.uniform3fv(u.lo, m.lo);
    gl.uniform3fv(u.hi, m.hi);
    gl.uniform2fv(u.collo, f.collo);
    gl.uniform2fv(u.perno, f.perno);
    gl.uniform3fv(u.tinta, f.tinta);
    gl.uniform1f(u.forza, f.forza);
    gl.uniform1f(u.testone, f.testone);
    gl.uniform3f(u.testa, testa[0] * RAD, -testa[1] * RAD, testa[2] * RAD);
    gl.uniform1f(u.respiro, respiro);
    gl.uniformMatrix4fv(u.vista, false, vistaDi(f, gradi, latoDi(f) / 2, salto));
    // prima il contorno (le facce di spalle della copia gonfiata), poi i colori
    gl.cullFace(gl.FRONT);
    gl.uniform1f(u.gonfia, (f.filo || 3.3) / f.alto);
    gl.uniform4f(u.inchiostro, 0.07, 0.06, 0.07, 1);
    gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
    gl.cullFace(gl.BACK);
    gl.uniform1f(u.gonfia, 0);
    gl.uniform4f(u.inchiostro, 0, 0, 0, 0);
    gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);

    const c = qui.getContext('2d'), w = qui.width;
    c.clearRect(0, 0, w, w);
    const unita = w / latoDi(f); // pixel per unità della sala
    const vetro = (n) => { const v = vetri[n]; c.drawImage(v, w / 2 - 250 * unita, w * (1 - (f.piedi || PIEDI)) - 588 * unita, 499 * unita, 621 * unita); };
    if (f.ombra) {
      c.save();
      c.translate(w / 2, w * (1 - (f.piedi || PIEDI)));
      c.scale(1, 0.42);
      const r = f.ombra * f.alto * unita, g = c.createRadialGradient(0, 0, r * 0.2, 0, 0, r);
      g.addColorStop(0, 'rgb(0 0 0 / 0.55)');
      g.addColorStop(1, 'rgb(0 0 0 / 0)');
      c.fillStyle = g;
      c.fillRect(-r, -r, 2 * r, 2 * r);
      c.restore();
    }
    if (f.vetro) vetro(f.vetro[0]);
    c.drawImage(tela, 0, 0, px, px, 0, 0, w, w);
    if (f.vetro) vetro(f.vetro[1]);
    if (f.sfera) {
      const { da, c: [sx, sy, sr], z, r } = f.sfera, y = w * (1 - (f.piedi || PIEDI)) - z * f.alto * Math.cos(f.occhio * RAD) * unita, q = r * f.alto * unita;
      c.save();
      c.beginPath();
      c.arc(w / 2, y, q, 0, 7);
      c.clip();
      c.drawImage(vetri[da], sx - sr, sy - sr, 2 * sr, 2 * sr, w / 2 - q, y - q, 2 * q, 2 * q);
      c.restore();
    }
    return true;
  }
  return { disegna, get morto() { return morto; } };
}

// Come sta una figura adesso: il barista segue lo stato della scena, gli altri vivono per conto loro.
export function gestoDi(nome, stato, t) {
  if (nome in OGGETTI) return {};
  const g = nome === 'barista' ? (GESTI[stato] || GESTI.idle)(t) : ALTRI[nome](t);
  return { ...g, respiro: 0.012 * s(t, nome === 'barista' ? 0.22 : 0.19, nome.length / 7) };
}
