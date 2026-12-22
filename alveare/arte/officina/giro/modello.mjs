// Dal modello del generatore (.glb) a quello che usa l'app: un .json con la forma e un .webp con i colori.
//   node modello.mjs entrata.glb cartella nome facce
// Meno facce, colori a 1024, numeri compatti (posizioni e colori a 16 bit, normali a 8). Le normali sono lisciate:
// servono solo al contorno nero, che altrimenti si aprirebbe lungo le cuciture.
import fs from 'node:fs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, simplify } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
const [,, da, cartella, nome, facce] = process.argv;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const d = await io.read(da);
await MeshoptSimplifier.ready;
const prims = () => d.getRoot().listMeshes().flatMap((m) => m.listPrimitives());
const prima = prims().reduce((n, p) => n + p.getIndices().getCount() / 3, 0);
await d.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: facce / prima, error: 0.004 }));
if (prims().length !== 1) throw new Error('mi aspetto un pezzo solo');
const p = prims()[0];
const M = d.getRoot().listNodes().find((n) => n.getMesh()).getWorldMatrix();
const P = p.getAttribute('POSITION'), U = p.getAttribute('TEXCOORD_0'), I = p.getIndices().getArray(), n = P.getCount();
const pos = [];
for (let i = 0, v = []; i < n; i++) { v = P.getElement(i, []); pos.push([0, 1, 2].map((r) => M[r] * v[0] + M[4 + r] * v[1] + M[8 + r] * v[2] + M[12 + r])); }
const lo = [0, 1, 2].map((k) => Math.min(...pos.map((v) => v[k]))), hi = [0, 1, 2].map((k) => Math.max(...pos.map((v) => v[k])));
const nor = new Map(), key = (v) => v.map((x) => Math.round(x * 5000)).join();
for (let t = 0; t < I.length; t += 3) {
  const [a, b, c] = [pos[I[t]], pos[I[t + 1]], pos[I[t + 2]]], e = b.map((x, k) => x - a[k]), f = c.map((x, k) => x - a[k]);
  const g = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
  for (const v of [a, b, c]) { const k = key(v), s = nor.get(k) || [0, 0, 0]; g.forEach((x, j) => (s[j] += x)); nor.set(k, s); }
}
const pq = new Uint16Array(n * 3), uq = new Uint16Array(n * 2), nq = new Int8Array(n * 3);
pos.forEach((v, i) => {
  v.forEach((x, k) => (pq[i * 3 + k] = Math.round(((x - lo[k]) / (hi[k] - lo[k])) * 65535)));
  const u = U.getElement(i, []); uq[i * 2] = Math.round(Math.min(1, Math.max(0, u[0])) * 65535); uq[i * 2 + 1] = Math.round(Math.min(1, Math.max(0, u[1])) * 65535);
  const s = nor.get(key(v)), l = Math.hypot(...s) || 1; s.forEach((x, k) => (nq[i * 3 + k] = Math.round((x / l) * 127)));
});
const b64 = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64');
fs.writeFileSync(`${cartella}/${nome}.json`, JSON.stringify({ vertici: n, facce: I.length / 3, lo: lo.map((x) => +x.toFixed(5)), hi: hi.map((x) => +x.toFixed(5)), pos: b64(pq), uv: b64(uq), nor: b64(nq), idx: b64(Uint16Array.from(I)) }));
await sharp(Buffer.from(p.getMaterial().getBaseColorTexture().getImage())).resize(1024, 1024).webp({ quality: 88 }).toFile(`${cartella}/${nome}.webp`);
console.log(nome, 'vertici', n, 'facce', I.length / 3, 'misure', hi.map((x, k) => +(x - lo[k]).toFixed(3)));
if (n > 65535) throw new Error('troppi vertici');
