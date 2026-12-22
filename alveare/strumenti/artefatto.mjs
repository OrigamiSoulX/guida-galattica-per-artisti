// Prepara la copia dell'app da pubblicare come pagina di prova (un «artefatto» di Claude), dove non c'è un nodo:
//   node strumenti/artefatto.mjs /cartella/di/uscita
// La pagina incorniciata ha regole sue: niente service worker, niente rete verso altri siti, niente nodo.
// Per questo la copia usa il nodo di prova che gira nel browser (nodo-prova.js) e lascia fuori il modello sul telefono.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.resolve(process.argv[2] || 'artefatto');
const sw = fs.readFileSync(path.join(app, 'sw.js'), 'utf8');
const lista = (nome) => JSON.parse(sw.match(new RegExp(`const ${nome} = (\\[[^\\]]*\\])`))[1].replace(/'/g, '"'));
const file = [
  ...lista('CORE').filter((f) => !['./', 'manifest.webmanifest', 'llm-worker.js'].includes(f)),
  ...lista('SPRITE').map((n) => `assets/sprite/${n}.webp`),
  ...lista('BISCA').map((n) => `assets/bisca/${n}`),
  ...lista('OPERE').map((n) => `assets/opere/${n}.webp`),
];

fs.rmSync(out, { recursive: true, force: true });
for (const f of file) {
  fs.mkdirSync(path.dirname(path.join(out, f)), { recursive: true });
  fs.copyFileSync(path.join(app, f), path.join(out, f));
}

const CERCA = 'Bar 3000 è la prova di un’app per chi studia arte: un bar di alieni disegnato in isometria che gira a 360 gradi e in cui ogni oggetto è un comando. Si fanno domande al barista, che risponde dalle fonti caricate, si gioca a riconoscere opere famose e a metterle in ordine nel tempo, si tengono un diario di lavoro e le scadenze dei bandi. Assistente di studio, flash card, gioco illustrato.';
let html = fs.readFileSync(path.join(app, 'index.html'), 'utf8');
const togli = (re) => {
  if (!re.test(html)) throw new Error(`index.html è cambiato: non trovo ${re}`);
  html = html.replace(re, '');
};
togli(/\s*<meta http-equiv="Content-Security-Policy"[^>]*>/); // le regole le mette chi ospita la pagina
togli(/\s*<link rel="manifest"[^>]*>/);
html = html.replace(/<title>([^<]*)<\/title>/, (t) => `${t}\n  <meta name="claude:search" content="${CERCA}">\n  <meta name="alveare:prova" content="1">`);
if (!html.includes('alveare:prova')) throw new Error('index.html è cambiato: non trovo il titolo');
fs.writeFileSync(path.join(out, 'index.html'), html);

const peso = file.reduce((n, f) => n + fs.statSync(path.join(out, f)).size, 0);
console.log(JSON.stringify({ cartella: out, file: file.length, kb: Math.round(peso / 1024) }));
// l'elenco serve a chi pubblica
fs.writeFileSync(path.join(out, '..', path.basename(out) + '.json'), JSON.stringify(file.map((f) => ({ as: f, path: path.join(out, f) }))));
