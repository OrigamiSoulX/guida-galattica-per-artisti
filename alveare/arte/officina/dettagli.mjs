// pezzi nuovi, disegnati e poi "dipinti" da pittura.py. Coordinate della stanza 768x1376.
import fs from 'node:fs';
const D='/home/user/guida-galattica-per-artisti/alveare/arte/disegni/';
const { svg, SEGNI, scrivi } = await import(D+'base.mjs');
const tutto=(n)=>fs.readFileSync(D+n,'utf8'); const dentro=(n)=>tutto(n).replace(/^[\s\S]*?<svg[^>]*>/,'').replace(/<defs>[\s\S]*?<\/defs>/,'').replace(/<\/svg>\s*$/,''); const defs=(n)=>/<defs>([\s\S]*?)<\/defs>/.exec(tutto(n))[1];
// alfabeto del bar: ogni segno sta per una lettera (chi lo decifra trova i messaggi)
const out={};
out.ampolla=svg(`<g transform="translate(46 -48)">${dentro('ampolla.svg')}</g>`,undefined,defs('ampolla.svg'));
// il losco: intero, seduto dietro la cassetta
out.losco=svg(`<g transform="translate(22 846) scale(.44)">${dentro('losco.svg')}</g>`,undefined,defs('losco.svg'));
out['losco-palpebre']=svg(`<g transform="translate(22 846) scale(.44)">${dentro('losco-palpebre.svg')}</g>`);
const cass=fs.readFileSync('vet/cassetta.svg','utf8').replace(/^[\s\S]*?<svg[^>]*>/,'').replace(/<\/svg>\s*$/,'');
out.cassetta=svg(`<g transform="translate(26 -8)">${cass}</g>`);
const ins=fs.readFileSync('vet/insegna.svg','utf8'); out.insegna=svg(ins.replace(/^[\s\S]*?<\/defs>/,'').replace(/<\/svg>\s*$/,''),undefined,/<defs>([\s\S]*?)<\/defs>/.exec(ins)[1]);
// barattolo delle mance: un robottino di latta sul banco
out.mancia=svg(`<g transform="translate(604 876) scale(.55)" stroke-width="4.200"><ellipse cx="2" cy="4" rx="27" ry="10" fill="#0c0818" opacity=".4" stroke="none"/><path d="M-20 0V-34H20V0C14 8 -14 8 -20 0Z" fill="#8fa0a8"/><path d="M8 -34V6C14 5 18 3 20 0V-34Z" fill="#5f7078" stroke="none"/><path d="M-20 0V-34H20V0C14 8 -14 8 -20 0Z" fill="none"/><path d="M-13 -24H13V-8H-13Z" fill="#c9a24a" stroke-width="3"/><path d="M-24 -26l-9 14M24 -26l9 14" stroke-width="7"/><path d="M-22 -36C-26 -74 26 -74 22 -36C12 -30 -12 -30 -22 -36Z" fill="#a9b9bf"/><path d="M8 -63C20 -60 23 -50 22 -36C16 -33 10 -32 6 -32C12 -42 12 -54 8 -63Z" fill="#6f8088" stroke="none"/><path d="M-22 -36C-26 -74 26 -74 22 -36C12 -30 -12 -30 -22 -36Z" fill="none"/><path d="M-12 -61H12" stroke-width="6"/><circle cx="-9" cy="-47" r="7" fill="#ffd36b" stroke-width="3"/><circle cx="9" cy="-47" r="7" fill="#ffd36b" stroke-width="3"/><circle cx="-7" cy="-47" r="2.200" fill="#17121f" stroke="none"/><circle cx="11" cy="-47" r="2.200" fill="#17121f" stroke="none"/><path d="M0 -65V-78" stroke-width="3.500"/><circle cy="-81" r="4.500" fill="#d9473c" stroke-width="3"/><g transform="translate(0 -16)">${scrivi('mance',-11,-3.5,.34,1.6)}</g></g>`);
// carte e cartelli sui muri: cartellone del varietà intergalattico, divieto, calendario dell'anno 3000
const mS=(x,y,k=1)=>`matrix(${.86*k} ${-.5*k} 0 ${k} ${x} ${y})`, mD=(x,y,k=1)=>`matrix(${.86*k} ${.505*k} 0 ${k} ${x} ${y})`;
out.cartelli=svg(
 `<g transform="${mD(448,566)}" stroke-width="2.200"><path d="M0 0L58 1L57 74L1 72Z" fill="#cdbb8d"/><path d="M5 5H53V18H5Z" fill="#a8433a" stroke-width="1.600"/><g stroke="#f3e6c4">${scrivi('bar',10,7.500,.8,1.700)}</g>${scrivi('3000',9,23,.72,1.700)}<g stroke-width="1.100" opacity=".8"><path d="M6 36H52M6 45H52M6 54H52M6 63H52M17 36V68M29 36V68M41 36V68"/></g><path d="M31 47l8 5M39 47l-8 5" stroke="#a8433a" stroke-width="2.200"/></g>`+
 `<g transform="${mD(528,628,.8)}" stroke-width="2.200"><path d="M0 0H44V52H0Z" fill="#c9a24a"/><circle cx="22" cy="21" r="14" fill="#e8dcc0" stroke="#a8322c" stroke-width="4.500"/><path d="M15 27C15 14 29 14 29 27M18 18l-4 -5M26 18l4 -5" fill="none" stroke-width="2.400"/><path d="M12 11L32 31" stroke="#a8322c" stroke-width="4"/>${scrivi('no umani',2.5,41,.36,1.300)}</g>`);
fs.mkdirSync('det',{recursive:true});
const { createRequire }=await import('node:module'); const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:768,height:1376},deviceScaleFactor:2});
for(const [n,s] of Object.entries(out)){await p.setContent('<style>body{margin:0}svg{display:block;width:768px;height:1376px}</style>'+s);await p.screenshot({path:`det/${n}.png`,omitBackground:true});}
await p.setViewportSize({width:480,height:660}); for(const n of ['losco','losco-palpebre']){await p.setContent('<style>body{margin:0}svg{display:block;width:480px;height:660px}</style>'+tutto(n+'.svg'));await p.screenshot({path:`det/${n}-grande.png`,omitBackground:true});}
await b.close();
