// Attrezzi comuni: inchiostro, isometria, forme. Tutto il bar è disegnato da qui, a mano, in vettoriale.
export const INK = '#17121f';
const f = (n) => Math.round(n * 10) / 10;
// Isometria: a va a destra lungo il muro di destra, b a sinistra lungo il muro di sinistra, h in alto.
export const C = 0.86, S = 0.505, OX = 384, OY = 720;
export const P = (a, b, h = 0) => [OX + (a - b) * C, OY + (a + b) * S - h];
export const pt = (p) => `${f(p[0])} ${f(p[1])}`;
export const poly = (ps, fill, w = 3, extra = '') => `<path d="M${ps.map(pt).join('L')}Z" fill="${fill}" stroke-width="${w}" ${extra}/>`;
export const line = (ps, w = 2.4, extra = '') => `<path d="M${ps.map(pt).join('L')}" fill="none" stroke-width="${w}" ${extra}/>`;
export const g = (s, extra = '') => `<g ${extra}>${s}</g>`;
export const box = (a0, a1, b0, b1, h0, h1, [top, left, right], w = 3) =>
  poly([P(a0, b1, h1), P(a1, b1, h1), P(a1, b1, h0), P(a0, b1, h0)], left, w) +
  poly([P(a1, b0, h1), P(a1, b1, h1), P(a1, b1, h0), P(a1, b0, h0)], right, w) +
  poly([P(a0, b0, h1), P(a1, b0, h1), P(a1, b1, h1), P(a0, b1, h1)], top, w);
// matrici per disegnare "dritto" su un muro: x lungo il muro, y verso il basso
export const muroD = (a, h, b = 0) => { const p = P(a, b, h); return `transform="matrix(${C} ${S} 0 1 ${f(p[0])} ${f(p[1])})"`; };
export const muroS = (b, h, a = 0) => { const p = P(a, b, h); return `transform="matrix(${C} ${-S} 0 1 ${f(p[0])} ${f(p[1])})"`; }; // x cresce verso l'angolo
export const terra = (a, b, h = 0) => { const p = P(a, b, h); return `transform="matrix(${C} ${S} ${-C} ${S} ${f(p[0])} ${f(p[1])})"`; }; // x=a, y=b
export const RX = 1.216, RY = 0.714;
export const cerchio = (a, b, h, r, fill, w = 3) => { const p = P(a, b, h); return `<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(r * RX)}" ry="${f(r * RY)}" fill="${fill}" stroke-width="${w}"/>`; };
export const cilindro = (a, b, h0, h1, r0, r1, lato, ombra, top, w = 3) => {
  const p = P(a, b, h0), q = P(a, b, h1), X = r0 * RX, Y = r0 * RY, x = r1 * RX, y = r1 * RY;
  return `<path d="M${f(q[0] - x)} ${f(q[1])}L${f(p[0] - X)} ${f(p[1])}A${f(X)} ${f(Y)} 0 0 0 ${f(p[0] + X)} ${f(p[1])}L${f(q[0] + x)} ${f(q[1])}Z" fill="${lato}" stroke-width="${w}"/>` +
    `<path d="M${f(q[0] + x * 0.35)} ${f(q[1] + y * 0.93)}L${f(p[0] + X * 0.35)} ${f(p[1] + Y * 0.93)}A${f(X)} ${f(Y)} 0 0 0 ${f(p[0] + X)} ${f(p[1])}L${f(q[0] + x)} ${f(q[1])}Z" fill="${ombra}" stroke="none"/>` +
    `<path d="M${f(q[0] - x)} ${f(q[1])}L${f(p[0] - X)} ${f(p[1])}A${f(X)} ${f(Y)} 0 0 0 ${f(p[0] + X)} ${f(p[1])}L${f(q[0] + x)} ${f(q[1])}Z" fill="none" stroke-width="${w}"/>` +
    `<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${f(x)}" ry="${f(y)}" fill="${top}" stroke-width="${w}"/>`;
};
export const ombra = (a, b, r, o = 0.35) => { const p = P(a, b, 0); return `<ellipse cx="${f(p[0] + 6)}" cy="${f(p[1] + 3)}" rx="${f(r * RX)}" ry="${f(r * RY)}" fill="#0c0818" opacity="${o}" stroke="none"/>`; };
export const svg = (corpo, [x, y, w, h] = [0, 0, 768, 1376], defs = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}"><defs><filter id="alone" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="8"/></filter>${defs}</defs><g stroke="${INK}" stroke-linejoin="round" stroke-linecap="round">${corpo}</g></svg>`;
export const neon = (d, col, luce, w = 7, extra = '') =>
  `<g fill="none" ${extra}><path d="${d}" stroke="${col}" stroke-width="${w * 2.4}" filter="url(#alone)" opacity=".75"/><path d="${d}" stroke="${INK}" stroke-width="${w + 4}"/><path d="${d}" stroke="${col}" stroke-width="${w}"/><path d="${d}" stroke="${luce}" stroke-width="${w * 0.36}"/></g>`;
// numeri "a caso" sempre uguali
export const dado = (seme) => () => ((seme = (seme * 16807) % 2147483647) - 1) / 2147483646;

// alfabeto del bar: ogni segno sta per una lettera (chi lo decifra trova i messaggi)
export const SEGNI={a:'M0 10L5 0L10 10',b:'M0 0V10H8V5H0',c:'M10 0H0V10H10',d:'M0 0L10 5L0 10Z',e:'M0 0H10M0 5H7M0 10H10',f:'M0 10V0H10',g:'M10 2A5 5 0 1 0 10 8V5H6',h:'M0 0V10M10 0V10M0 5H10',i:'M5 0V10M3 5H7',l:'M0 0V10H10',m:'M0 10V0L5 6L10 0V10',n:'M0 10V0L10 10V0',o:'M5 0L10 5L5 10L0 5Z',p:'M0 10V0H10V6H0',q:'M5 0L10 5L5 10L0 5ZM6 6L10 10',r:'M0 10V0H9L3 5L10 10',s:'M10 0L0 3L10 7L0 10',t:'M0 0H10M5 0V10',u:'M0 0V10H10V0',v:'M0 0L5 10L10 0',z:'M0 0H10L0 10H10','0':'M5 0A5 5 0 1 0 5.1 0M5 4V6','3':'M0 0H10L5 4L10 10H0'};
export const scrivi=(t,x,y,k=1,w=1.6)=>`<g fill="none" transform="translate(${x} ${y}) scale(${k})" stroke-width="${w/k}">`+[...t].map((c,i)=>SEGNI[c]?`<path transform="translate(${i*13.5} 0)" d="${SEGNI[c]}"/>`:'').join('')+'</g>';
