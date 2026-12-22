// Prova 3D: Zio Tris come disegno piatto e come modello vero, uno accanto all'altro, sotto la stessa lampada.
// Un dito gira attorno ai due, due dita avvicinano. Il modello viene da un'immagine-a-3D (Tripo) fatta dai disegni
// approvati; il contorno nero glielo ridà questa pagina, perché il modello da solo lo perde.
import * as T from './vendor/tre.js';

const tela = document.getElementById('tela');
const stato = document.getElementById('stato');
const render = new T.WebGLRenderer({ canvas: tela, antialias: true, alpha: true });
render.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
render.outputColorSpace = T.SRGBColorSpace;
const scena = new T.Scene();
const ALZO = Math.atan(1 / Math.SQRT2); // la stessa altezza dell'occhio dei disegni: isometria vera
const camera = new T.OrthographicCamera(-1, 1, 1, -1, -20, 40);
let giro = 0.6; // attorno alla scena, in radianti
let vicino = 1;

// ---- il pavimento a scacchi e la lampada --------------------------------------
function scacchi() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const x = c.getContext('2d');
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
    x.fillStyle = (i + j) % 2 ? '#e4dcc6' : '#1b1924';
    x.fillRect(i * 64, j * 64, 64, 64);
  }
  // la luce della lampada: chiaro al centro, buio ai bordi
  const g = x.createRadialGradient(256, 256, 40, 256, 256, 256);
  g.addColorStop(0, 'rgb(255 190 110 / 0.18)');
  g.addColorStop(0.55, 'rgb(23 20 48 / 0.35)');
  g.addColorStop(1, 'rgb(23 20 48 / 1)');
  x.fillStyle = g;
  x.fillRect(0, 0, 512, 512);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
const pavimento = new T.Mesh(new T.CircleGeometry(2.3, 64), new T.MeshBasicMaterial({ map: scacchi(), transparent: true }));
pavimento.rotation.x = -Math.PI / 2;
scena.add(pavimento);

const ombra = (x) => {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const k = c.getContext('2d');
  const g = k.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgb(0 0 0 / 0.55)');
  g.addColorStop(1, 'rgb(0 0 0 / 0)');
  k.fillStyle = g;
  k.fillRect(0, 0, 128, 128);
  const m = new T.Mesh(new T.CircleGeometry(0.55, 32), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, 0.004, 0);
  scena.add(m);
};
ombra(-0.85);
ombra(0.85);

// ---- a sinistra: il disegno piatto, che guarda sempre chi guarda e cambia lato a scatti ----
const carica = new T.TextureLoader();
const disegni = ['b-losco', 'b-losco-lato', 'b-losco-schiena'].map((n) => {
  const t = carica.load(`assets/sprite/${n}.webp`);
  t.colorSpace = T.SRGBColorSpace;
  return t;
});
const piatto = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: disegni[0], transparent: true, alphaTest: 0.4, side: T.DoubleSide }));
const ALTO = 1.18; // quanto è alto Zio Tris, in unità della prova
piatto.position.set(-0.85, ALTO / 2, 0);
scena.add(piatto);
const LARGHI = [325 / 487, 339 / 487, 276 / 487]; // larghezza su altezza di ogni disegno

// ---- a destra: il modello ---------------------------------------------------------
// Il contorno: una copia del modello appena più gonfia, nera, vista da dentro.
const contorno = new T.ShaderMaterial({
  side: T.BackSide,
  uniforms: { spesso: { value: 0.011 } },
  vertexShader: 'uniform float spesso; void main() { vec3 p = position + normalize(normal) * spesso; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
  fragmentShader: 'void main() { gl_FragColor = vec4(0.05, 0.04, 0.04, 1.0); }',
});
let modello = null;
new T.GLTFLoader().load('assets/modelli/zio-tris.glb', (g) => {
  const m = g.scene;
  const box = new T.Box3().setFromObject(m);
  const alto = box.max.y - box.min.y;
  const k = ALTO / alto;
  m.scale.setScalar(k);
  m.position.set(0.85 - ((box.min.x + box.max.x) / 2) * k, -box.min.y * k, -((box.min.z + box.max.z) / 2) * k);
  const gusci = [];
  m.traverse((o) => {
    if (!o.isMesh) return;
    // i colori sono già dipinti con le loro ombre: niente luci, come nei disegni
    o.material = new T.MeshBasicMaterial({ map: o.material.map });
    const guscio = new T.Mesh(o.geometry, contorno);
    guscio.position.copy(o.position);
    guscio.quaternion.copy(o.quaternion);
    guscio.scale.copy(o.scale);
    gusci.push([o.parent, guscio]);
  });
  for (const [dove, guscio] of gusci) dove.add(guscio);
  contorno.uniforms.spesso.value = 0.011 / k;
  modello = new T.Group();
  modello.add(m);
  scena.add(modello);
  stato.textContent = '';
  tela.dataset.pronto = '1';
}, undefined, () => (stato.textContent = 'Il modello non si è caricato.'));

// ---- camera e gesti --------------------------------------------------------------------
function misura() {
  const w = tela.clientWidth, h = tela.clientHeight;
  render.setSize(w, h, false);
  const mezzo = (w < h ? 1.55 : Math.max(1.55, (1.25 * w) / h)) / vicino; // i due personaggi ci stanno sempre, in piedi o di traverso
  camera.left = -mezzo;
  camera.right = mezzo;
  camera.top = (mezzo * h) / w;
  camera.bottom = (-mezzo * h) / w;
  camera.updateProjectionMatrix();
}
function disegna() {
  const d = 10;
  camera.position.set(Math.sin(giro) * Math.cos(ALZO) * d, Math.sin(ALZO) * d + 0.55, Math.cos(giro) * Math.cos(ALZO) * d);
  camera.lookAt(0, 0.55, 0);
  // il disegno piatto si volta verso chi guarda, e mostra il lato giusto un quarto di giro alla volta
  piatto.rotation.y = giro;
  const q = (((Math.round(giro / (Math.PI / 2)) % 4) + 4) % 4);
  const lato = [0, 1, 2, 1][q];
  piatto.material.map = disegni[lato];
  piatto.scale.set(ALTO * LARGHI[lato] * (q === 1 ? -1 : 1), ALTO, 1);
  render.render(scena, camera);
  // le targhette seguono ognuna il suo personaggio
  for (const [id, x] of [['sx', -0.85], ['dx', 0.85]]) {
    const v = new T.Vector3(x, -0.12, 0).project(camera);
    const t = document.querySelector(`.targa.${id}`);
    t.style.left = `${((v.x + 1) / 2) * 100}%`;
    t.style.top = `${((1 - v.y) / 2) * 100}%`;
  }
}
addEventListener('resize', () => (misura(), disegna()));

const dita = new Map();
let velocita = 0;
let ultimo = 0;
let base = null;
const distanza = () => {
  const [a, b] = [...dita.values()];
  return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
};
tela.addEventListener('pointerdown', (e) => {
  try { tela.setPointerCapture(e.pointerId); } catch {}
  dita.set(e.pointerId, [e.clientX, e.clientY]);
  velocita = 0;
  if (dita.size === 2) base = { d: distanza(), vicino };
});
tela.addEventListener('pointermove', (e) => {
  if (!dita.has(e.pointerId)) return;
  const prima = dita.get(e.pointerId);
  dita.set(e.pointerId, [e.clientX, e.clientY]);
  if (dita.size === 2 && base) {
    vicino = Math.max(0.7, Math.min(2.6, (base.vicino * distanza()) / base.d));
    misura();
  } else if (dita.size === 1) {
    const dx = e.clientX - prima[0];
    giro -= dx * 0.008;
    velocita = -dx * 0.008;
  }
  disegna();
});
const via = (e) => {
  dita.delete(e.pointerId);
  base = null;
};
tela.addEventListener('pointerup', via);
tela.addEventListener('pointercancel', via);
addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') giro += 0.2;
  else if (e.key === 'ArrowRight') giro -= 0.2;
  else return;
  disegna();
});
tela.addEventListener('wheel', (e) => {
  e.preventDefault();
  vicino = Math.max(0.7, Math.min(2.6, vicino * (e.deltaY < 0 ? 1.08 : 0.93)));
  misura();
  disegna();
}, { passive: false });

// Lasciato andare, continua a girare un poco e poi si ferma; da fermo gira piano da solo, per far vedere i lati.
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
function passo(t) {
  const dt = Math.min(50, t - ultimo);
  ultimo = t;
  if (!dita.size) {
    if (Math.abs(velocita) > 0.0004) {
      giro += velocita;
      velocita *= 0.94;
    } else if (!calmo) giro += dt * 0.00022;
    disegna();
  }
  requestAnimationFrame(passo);
}
misura();
disegna();
requestAnimationFrame(passo);
