// Il retro del Bar 3000 (l'altro lato della stanza): tavoli, personaggi e muri. Coordinate della stanza 768x1376.
import fs from 'node:fs';
const D='/home/user/guida-galattica-per-artisti/alveare/arte/disegni/';
const { svg, neon, scrivi, INK } = await import(D+'base.mjs');
const tutto=(n)=>fs.readFileSync(D+n,'utf8'); const dentro=(n)=>tutto(n).replace(/^[\s\S]*?<svg[^>]*>/,'').replace(/<defs>[\s\S]*?<\/defs>/,'').replace(/<\/svg>\s*$/,''); const defs=(n)=>(/<defs>([\s\S]*?)<\/defs>/.exec(tutto(n))||[,''])[1];
const OX=376, OY=707, C=.86, S=.5, f=(n)=>Math.round(n*10)/10;
const P=(a,b,h=0)=>[OX+(a-b)*C, OY+(a+b)*S-h], pt=(p)=>`${f(p[0])} ${f(p[1])}`;
const poly=(ps,fill,w=3.4,x='')=>`<path d="M${ps.map(pt).join('L')}Z" fill="${fill}" stroke-width="${w}" ${x}/>`;
const box=(a0,a1,b0,b1,h0,h1,[top,left,right],w=3.4)=>poly([P(a0,b1,h1),P(a1,b1,h1),P(a1,b1,h0),P(a0,b1,h0)],left,w)+poly([P(a1,b0,h1),P(a1,b1,h1),P(a1,b1,h0),P(a1,b0,h0)],right,w)+poly([P(a0,b0,h1),P(a1,b0,h1),P(a1,b1,h1),P(a0,b1,h1)],top,w);
const mS=(b0,h1)=>`matrix(${-C} ${S} 0 1 ${f(OX-C*b0)} ${f(OY+S*b0-h1)})`;                 // muro di sinistra: x verso lo spigolo opposto
const mD=(a0,h1,b=0)=>`matrix(${C} ${S} 0 1 ${f(OX+C*(a0-b))} ${f(OY+S*(a0+b)-h1)})`;      // muro di destra e facce parallele
const ell=(a,b,h,r,fill,w=3.4,x='')=>{const p=P(a,b,h);return `<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(r*1.216)}" ry="${f(r*.707)}" fill="${fill}" stroke-width="${w}" ${x}/>`;};
const ombra=(a,b,r,o=.4)=>{const p=P(a,b);return `<ellipse cx="${f(p[0]+5)}" cy="${f(p[1]+3)}" rx="${f(r*1.216)}" ry="${f(r*.707)}" fill="#0a0714" opacity="${o}" stroke="none"/>`;};
// tavolo tondo: colonna, gonna e piano
const tondo=(a,b,h,r,piano,bordo,scuro)=>{const [x,y]=P(a,b,h),rx=r*1.216,ry=r*.707,[,yf]=P(a,b);return ombra(a,b,r*.8)+
 `<ellipse cx="${f(x)}" cy="${f(yf)}" rx="${f(rx*.42)}" ry="${f(ry*.42)}" fill="${scuro}" stroke-width="3.4"/><path d="M${f(x-9)} ${f(y)}V${f(yf-4)}H${f(x+9)}V${f(y)}Z" fill="${scuro}" stroke-width="3.4"/>`+
 `<path d="M${f(x-rx)} ${f(y)}V${f(y+13)}A${f(rx)} ${f(ry)} 0 0 0 ${f(x+rx)} ${f(y+13)}V${f(y)}Z" fill="${scuro}" stroke-width="3.4"/><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${bordo}" stroke-width="3.4"/><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx*.87)}" ry="${f(ry*.87)}" fill="${piano}" stroke-width="2.6"/>`;};
const sgabello=(a,b,col,scuro)=>{const [x,y]=P(a,b,60),[,yf]=P(a,b);return ombra(a,b,22,.35)+`<g stroke-width="5.500" stroke="${INK}"><path d="M${f(x-13)} ${f(y+4)}L${f(x-19)} ${f(yf-2)}M${f(x+13)} ${f(y+4)}L${f(x+19)} ${f(yf-2)}M${f(x)} ${f(y+8)}V${f(yf+6)}"/></g><g stroke-width="2.600" stroke="#6f5a3a"><path d="M${f(x-13)} ${f(y+4)}L${f(x-19)} ${f(yf-2)}M${f(x+13)} ${f(y+4)}L${f(x+19)} ${f(yf-2)}M${f(x)} ${f(y+8)}V${f(yf+6)}"/></g>`+
 `<path d="M${f(x-24)} ${f(y)}V${f(y+8)}A24 14 0 0 0 ${f(x+24)} ${f(y+8)}V${f(y)}Z" fill="${scuro}" stroke-width="3.2"/><ellipse cx="${f(x)}" cy="${f(y)}" rx="24" ry="14" fill="${col}" stroke-width="3.2"/>`;};
// ---- il robot del quiz: fratello grande del robottino delle mance (stessa latta, stessi occhi gialli, stessa antenna rossa)
const braccio=(d)=>`<path d="${d}" fill="none" stroke-width="15"/><path d="${d}" fill="none" stroke="#7d8e96" stroke-width="8.500"/>`;
const ROBOT=`<g stroke-width="4.200">
<path d="M80 30V10" stroke-width="4"/><circle cx="80" cy="8" r="7.500" fill="#d9473c" stroke-width="3.400"/><circle cx="78" cy="6" r="2" fill="#ffb3a8" stroke="none"/>
${braccio('M34 132C16 140 10 160 14 196')}
<path d="M30 118H130L138 250H22Z" fill="#8fa0a8"/><path d="M104 118H130L138 250H112Z" fill="#62737b" stroke="none"/><path d="M30 118H130L138 250H22Z" fill="none"/>
<path d="M36 126H124" stroke-width="2.400" opacity=".5"/><g fill="#5b6a72" stroke="none"><circle cx="38" cy="240" r="2.600"/><circle cx="122" cy="240" r="2.600"/><circle cx="38" cy="130" r="2.200"/><circle cx="122" cy="130" r="2.200"/></g>
<path d="M50 138H110V184H50Z" fill="#c9a24a" stroke-width="3.400"/><path d="M96 138H110V184H96Z" fill="#9a7630" stroke="none"/><path d="M50 138H110V184H50Z" fill="none" stroke-width="3.400"/>
<path d="M70 153C70 142 90 142 90 153C90 161 80 160 80 169" fill="none" stroke-width="5"/><circle cx="80" cy="177" r="3" stroke="none" fill="${INK}"/>
<g stroke-width="2.600"><circle cx="58" cy="202" r="6" fill="#d9473c"/><circle cx="80" cy="202" r="6" fill="#ffc94d"/><circle cx="102" cy="202" r="6" fill="#6fd08c"/></g><path d="M52 222H108M52 232H108" stroke-width="2.600" opacity=".55"/>
<path d="M68 104H92V120H68Z" fill="#4d5a62" stroke-width="3.400"/><path d="M80 114L60 104V126ZM80 114L100 104V126Z" fill="#d9473c" stroke-width="3.400"/><circle cx="80" cy="114" r="5" fill="#a8322c" stroke-width="3"/>
<path d="M50 30H110C122 30 128 38 128 50V86C128 98 122 106 110 106H50C38 106 32 98 32 86V50C32 38 38 30 50 30Z" fill="#a9b9bf"/><path d="M104 30H110C122 30 128 38 128 50V86C128 98 122 106 110 106H104C112 84 112 52 104 30Z" fill="#73848c" stroke="none"/><path d="M50 30H110C122 30 128 38 128 50V86C128 98 122 106 110 106H50C38 106 32 98 32 86V50C32 38 38 30 50 30Z" fill="none"/>
<path d="M30 60C24 12 136 12 130 60" fill="none" stroke-width="10"/><path d="M30 60C24 12 136 12 130 60" fill="none" stroke="#2f2a3a" stroke-width="5"/><path d="M20 52H33V86H20ZM127 52H140V86H127Z" fill="#2f2a3a" stroke-width="3.400"/><path d="M20 60H33M20 78H33M127 60H140M127 78H140" stroke="#ff9a3c" stroke-width="2.600"/>
<path d="M46 44H114V90H46Z" fill="#16202a" stroke-width="3.400"/>
<circle cx="64" cy="62" r="10" fill="#ffd36b" stroke-width="3"/><circle cx="96" cy="62" r="10" fill="#ffd36b" stroke-width="3"/><circle cx="66.500" cy="62" r="3.400" fill="${INK}" stroke="none"/><circle cx="98.500" cy="62" r="3.400" fill="${INK}" stroke="none"/><circle cx="61" cy="58.500" r="2" fill="#fff" stroke="none"/><circle cx="93" cy="58.500" r="2" fill="#fff" stroke="none"/>
<path d="M62 81H98" stroke="#6fd08c" stroke-width="3.400"/><path d="M68 77V85M74 77V85M80 77V85M86 77V85M92 77V85" stroke="#6fd08c" stroke-width="1.800"/>
${braccio('M126 132C146 132 154 116 150 92')}
<g transform="rotate(8 150 70)"><path d="M132 44H170V90H132Z" fill="#efe6d0" stroke-width="3.400"/><path d="M137 49H165V78H137Z" fill="#3f6f9a" stroke-width="2"/><path d="M137 78L147 64L154 72L159 67L165 78Z" fill="#c9a24a" stroke-width="1.600"/><circle cx="158" cy="56" r="3.500" fill="#ffd36b" stroke-width="1.400"/></g>
<path d="M143 86C140 92 146 100 154 98C160 96 160 88 156 84" fill="#7d8e96" stroke-width="3.400"/></g>`;
const out={};
// ---- muri: finestra sull'attracco, tabellone delle partenze, cartelli da area di sosta, insegna della bisca
const stelle=[[30,40],[62,28],[150,36],[176,70],[120,52],[44,96],[96,30],[168,120],[24,130]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%3?1.3:2.1}" fill="#eef" stroke="none"/>`).join('');
const finestra=`<g transform="${mS(46,398)} scale(.9 .8)"><path d="M26 0H184C200 0 210 10 210 26V164C210 180 200 190 184 190H26C10 190 0 180 0 164V26C0 10 10 0 26 0Z" fill="#6b7488" stroke-width="4.500"/><path d="M26 0H184C200 0 210 10 210 26V40C150 20 60 20 0 40V26C0 10 10 0 26 0Z" fill="#8f98ab" stroke="none"/>
<clipPath id="vf"><rect x="15" y="15" width="180" height="160" rx="15"/></clipPath><rect x="15" y="15" width="180" height="160" rx="15" fill="url(#spz)" stroke-width="3.600"/>
<g clip-path="url(#vf)">${stelle}<circle cx="186" cy="196" r="78" fill="#b0623f" stroke-width="3"/><path d="M118 168C140 150 176 140 200 142" fill="none" stroke="#7d3f34" stroke-width="7"/><path d="M15 150H120V175H15Z" fill="#3b4256" stroke-width="3"/><path d="M15 150H120" stroke="#ffc94d" stroke-width="3" stroke-dasharray="9 7"/>
<path d="M40 104C40 78 62 62 88 62C112 62 126 78 126 104V132H40Z" fill="#c9d3da" stroke-width="3.400"/><path d="M104 66C118 72 126 86 126 104V132H108Z" fill="#8f9aa5" stroke="none"/><path d="M40 104C40 78 62 62 88 62C112 62 126 78 126 104V132H40Z" fill="none" stroke-width="3.400"/><path d="M40 112H126" stroke="#d9473c" stroke-width="7"/><path d="M40 112H126" fill="none" stroke-width="0"/>
<path d="M54 100C54 84 66 76 80 76V100Z" fill="#8fd6d8" stroke-width="2.800"/><circle cx="100" cy="92" r="8" fill="#8fd6d8" stroke-width="2.800"/><path d="M48 132V146M118 132V146M40 146H56M110 146H126" stroke-width="3.400"/><path d="M126 96L140 86V124L126 120" fill="#e08a3c" stroke-width="3"/>
<path d="M152 98H176V150H152Z" fill="#d9473c" stroke-width="3.200"/><path d="M157 104H171V118H157Z" fill="#16202a" stroke-width="2.200"/><path d="M152 126C140 126 144 108 132 110" fill="none" stroke-width="5.500"/><path d="M152 126C140 126 144 108 132 110" fill="none" stroke="#3b3b3b" stroke-width="2.400"/></g>
<rect x="15" y="15" width="180" height="160" rx="15" fill="none" stroke-width="3.600"/><path d="M28 26C60 18 100 18 130 22" fill="none" stroke="#fff" stroke-width="3" opacity=".25"/>
<g fill="#434b5e" stroke="none"><circle cx="8" cy="50" r="2.600"/><circle cx="8" cy="95" r="2.600"/><circle cx="8" cy="140" r="2.600"/><circle cx="202" cy="50" r="2.600"/><circle cx="202" cy="95" r="2.600"/><circle cx="202" cy="140" r="2.600"/><circle cx="60" cy="7" r="2.600"/><circle cx="105" cy="7" r="2.600"/><circle cx="150" cy="7" r="2.600"/><circle cx="60" cy="183" r="2.600"/><circle cx="105" cy="183" r="2.600"/><circle cx="150" cy="183" r="2.600"/></g></g>`;
const righe=[['marte','0300','#6fd08c'],['vega','0330','#6fd08c'],['sirio','3000','#d9473c'],['luna','0303','#ffc94d'],['terra','3300','#6fd08c']];
const tabellone=`<g transform="${mD(222,356)}"><path d="M20 -18V0M170 -18V0" stroke-width="4"/><path d="M0 0H190V112H0Z" fill="#1b1a24" stroke-width="4.500"/><path d="M0 0H190V17H0Z" fill="#c9a24a" stroke-width="3.400"/><g stroke="#2a1f08">${scrivi('partenze',52,4.5,.62,1.900)}</g><path d="M14 4L24 8.500L14 13Z" fill="#2a1f08" stroke="none"/>
${righe.map(([d,o,c],i)=>`<g stroke="#ffc94d">${scrivi(d,10,24+i*17.500,.74,1.700)}</g><g stroke="#e9e2cf">${scrivi(o,108,24+i*17.500,.74,1.700)}</g><circle cx="174" cy="${28+i*17.500}" r="4.200" fill="${c}" stroke-width="1.600"/>`).join('')}
<g stroke="#34323f" stroke-width="1.400">${[38.5,56,73.5,91].map((y)=>`<path d="M4 ${y}H186"/>`).join('')}</g></g>`;
const segn=(x,ico)=>`<g transform="translate(${x} 0)"><path d="M0 0H42V42H0Z" fill="#2f6fb0" stroke-width="3.400"/><path d="M3 3H39V39H3Z" fill="none" stroke="#e9f1fb" stroke-width="1.600"/><g stroke="#f3f7fc" fill="none" stroke-width="3">${ico}</g></g>`;
const cartelli=`<g transform="${mD(238,224)}">${segn(0,'<path d="M12 16H28V26C28 34 12 34 12 26ZM28 19C35 19 35 27 28 27M15 11C15 8 18 9 18 6M23 11C23 8 26 9 26 6"/>')}${segn(52,'<path d="M11 33V11H25V33ZM8 33H28M14 15H22V20H14ZM25 16L32 20V30"/>')}${segn(104,'<path d="M21 7C28 14 28 24 26 30H16C14 24 14 14 21 7ZM16 26L10 34M26 26L32 34M21 30V36"/><circle cx="21" cy="18" r="3"/>')}</g>`;
const marchio=`<g transform="${mS(268,352)}">${neon('M10 0H62Q72 0 72 10V88Q72 98 62 98H10Q0 98 0 88V10Q0 0 10 0Z','#49e0d0','#e8fffb',5)}${neon('M12 49C24 30 48 30 60 49C48 68 24 68 12 49Z','#ff5fb0','#ffe3f1',5)}${neon('M36 41A8 8 0 1 0 36.100 41','#ffc94d','#fff6d6',5)}<path d="M20 -16V0M52 -16V0" stroke-width="3.400"/></g>`;
out['b-muro']=svg(finestra+tabellone+cartelli+marchio,undefined,'<linearGradient id="spz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1030"/><stop offset="1" stop-color="#24204a"/></linearGradient>');
// ---- distributore e valigie: siamo pur sempre in un'area di sosta
const merci=[['#e8b23c','c'],['#d9473c','r'],['#6fd08c','t'],['#b06fd0','c'],['#4fc3d9','r'],['#f0834f','t'],['#efe6d0','c'],['#d9473c','t'],['#ffc94d','r'],['#6fd08c','c'],['#f0834f','r'],['#b06fd0','t']];
const scaff=merci.map(([c,t],i)=>{const x=12+(i%3)*17,y=24+Math.floor(i/3)*30;return t==='c'?`<circle cx="${x+6}" cy="${y+8}" r="6.500" fill="${c}" stroke-width="1.800"/>`:t==='r'?`<path d="M${x} ${y}H${x+12}V${y+16}H${x}Z" fill="${c}" stroke-width="1.800"/>`:`<path d="M${x+6} ${y}L${x+13} ${y+16}H${x-1}Z" fill="${c}" stroke-width="1.800"/>`;}).join('');
const distr=ombra(160,60,60,.35)+box(112,202,0,58,0,238,['#7c3b3f','#b3443f','#6b2b33'])+`<g transform="${mD(112,238,58)}"><path d="M0 0H105V18H0Z" fill="#ffc94d" stroke-width="3"/><g stroke="#2a1f08">${scrivi('cibo',27,4.500,.72,2)}</g><path d="M6 20H68V146H6Z" fill="#15202b" stroke-width="3.400"/>${scaff}<g stroke="#5d6780" stroke-width="2.400"><path d="M6 48H68M6 78H68M6 108H68"/></g><path d="M10 24L22 24L10 60Z" fill="#fff" opacity=".12" stroke="none"/>
<path d="M76 30H98V72H76Z" fill="#2a2430" stroke-width="2.800"/><g fill="#ffc94d" stroke="none">${[0,1,2,3,4,5].map((i)=>`<rect x="${80+(i%2)*9}" y="${35+Math.floor(i/2)*10}" width="5.500" height="5.500"/>`).join('')}</g><path d="M82 84H92" stroke-width="5"/><path d="M82 84H92" stroke="#c9a24a" stroke-width="2"/><circle cx="87" cy="100" r="6" fill="#6fd08c" stroke-width="2.400"/>
<path d="M10 164H64V196H10Z" fill="#15121a" stroke-width="3.400"/><path d="M14 168H60V180H14Z" fill="#3a2a30" stroke-width="2"/><path d="M0 214H105" stroke-width="2.400" opacity=".5"/></g>`;
const valigia=(a,b,w,d,h,c,c2,c3)=>box(a,a+w,b,b+d,0,h,[c,c2,c3],3)+`<g transform="${mD(a,h,b+d)}"><path d="M${w*.2} ${h*.3}H${w*.8}M${w*.2} ${h*.62}H${w*.8}" stroke-width="2.200" opacity=".55"/><circle cx="${w*.72}" cy="${h*.45}" r="5" fill="#ffc94d" stroke-width="1.800"/><path d="M${w*.14} ${h*.72}l9 3l-2 8l-9-3Z" fill="#4fc3d9" stroke-width="1.600"/></g>`;
const valigie=ombra(44,150,46,.35)+valigia(18,66,118,156,40,'#a8703c','#8a5a2e','#5f3c20')+box(24,60,122,150,40,56,['#3f7f86','#356b72','#234a52'],3)+`<path d="M${pt(P(35,150,56))}v-9h14v9" fill="none" stroke-width="3.400"/>`;
out['b-arredo']=svg(distr+valigie);
// ---- il losco al suo tavolo
const LT='translate(148 618) scale(.46)';
out['b-losco']=svg(`<g transform="${LT}">${dentro('losco.svg')}</g>`,undefined,defs('losco.svg'));
out['b-losco-palpebre']=svg(`<g transform="${LT}">${dentro('losco-palpebre.svg')}</g>`);
const carta=(x,y,r,c)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(1 .6)"><path d="M-11 -15H11V15H-11Z" fill="#efe6d0" stroke-width="2.400"/><path d="M-7.500 -11H7.500V7H-7.500Z" fill="${c}" stroke-width="1.400"/></g>`;
const mazzo=(x,y)=>[8,6,4,2,0].map((k)=>`<g transform="translate(${x} ${y-k}) rotate(-28) scale(1 .6)"><path d="M-12 -16H12V16H-12Z" fill="#7a2e4f" stroke-width="2.400"/><path d="M-7 -11H7V11H-7Z" fill="none" stroke="#f0c46a" stroke-width="1.600"/><path d="M0 -6L5 0L0 6L-5 0Z" fill="#f0c46a" stroke="none"/></g>`).join('');
const pila=(x,y,n)=>Array.from({length:n},(_,k)=>`<ellipse cx="${x}" cy="${y-k*4}" rx="9" ry="5" fill="#f0c040" stroke-width="2"/>`).join('');
const [tx,ty]=P(150,330,78);
out['b-tavolo']=svg(tondo(150,330,78,95,'url(#fel)','#7a4d2a','#4a2c18')+mazzo(tx-52,ty+6)+carta(tx+4,ty+22,-14,'#3f6f9a')+carta(tx+34,ty+14,10,'#d98a3c')+carta(tx+62,ty-2,30,'#6f9a4f')+pila(tx-10,ty-22,4)+pila(tx+10,ty-28,2)+pila(tx-78,ty-18,3),undefined,
 '<radialGradient id="fel" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="#3f9268"/><stop offset=".55" stop-color="#24634a"/><stop offset="1" stop-color="#113a30"/></radialGradient>');
// lampada verde da bisca, e il suo cono di luce
out['b-lampada']=svg(`<path d="M221 96V540" stroke-width="5"/><path d="M211 548L179 592A42 12 0 0 0 263 592L231 548Z" fill="#2f7a55" stroke-width="4"/><path d="M236 556L263 592C258 596 250 598 242 599Z" fill="#1d5a3d" stroke="none"/><ellipse cx="221" cy="592" rx="42" ry="12" fill="#ffe9a8" stroke-width="3.600"/><ellipse cx="221" cy="547" rx="11" ry="5" fill="#4d5a62" stroke-width="3"/><ellipse cx="221" cy="596" rx="11" ry="7" fill="#fff6d6" stroke="none"/>`);
out['b-luce']=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 768 1376"><defs><linearGradient id="lc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".3"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></linearGradient><filter id="sf"><feGaussianBlur stdDeviation="7"/></filter></defs><path d="M186 596L88 880H354L256 596Z" fill="url(#lc)" filter="url(#sf)"/></svg>`;
// ---- il robot del quiz dietro il suo leggio
out['b-robot']=svg(ombra(270,80,44)+`<g transform="translate(${f(539-80*.94)} ${f(882-250*.94)}) scale(.94)">${ROBOT}</g>`);
const [lx,ly]=P(340,150,92);
out['b-leggio']=svg(ombra(345,155,62,.35)+box(300,380,110,190,0,92,['#8a5d33','#6b4426','#4a2c18'])+`<g transform="${mD(300,92,190)}"><path d="M9 10H71V80H9Z" fill="#2a2430" stroke-width="3"/>${neon('M30 34C30 20 50 20 50 34C50 46 40 44 40 56','#ffc94d','#fff6d6',4.5)}${neon('M40 66V67','#ffc94d','#fff6d6',5)}</g>`+
 `<ellipse cx="${f(lx)}" cy="${f(ly+4)}" rx="21" ry="12" fill="#4d5a62" stroke-width="3"/><path d="M${f(lx-16)} ${f(ly)}A16 15 0 0 1 ${f(lx+16)} ${f(ly)}A16 9 0 0 1 ${f(lx-16)} ${f(ly)}Z" fill="#d9473c" stroke-width="3"/><path d="M${f(lx-9)} ${f(ly-8)}C${f(lx-4)} ${f(ly-12)} ${f(lx+2)} ${f(ly-12)} ${f(lx+5)} ${f(ly-11)}" fill="none" stroke="#ffb3a8" stroke-width="2.600"/>`);
// ---- il globo delle idee: la scintilla sta lì dentro
const [gx,gy]=P(330,400,70);
out['b-globo']=svg(tondo(330,400,70,46,'#6b4f8a','#3d2c55','#2a1f3d')+`<circle cx="${f(gx)}" cy="${f(gy-52)}" r="56" fill="#b46bff" opacity=".35" filter="url(#alone)" stroke="none"/><path d="M${f(gx-24)} ${f(gy+2)}L${f(gx-16)} ${f(gy-16)}H${f(gx+16)}L${f(gx+24)} ${f(gy+2)}A24 11 0 0 1 ${f(gx-24)} ${f(gy+2)}Z" fill="#3b3348" stroke-width="3.400"/>
<circle cx="${f(gx)}" cy="${f(gy-52)}" r="40" fill="url(#glo)" stroke-width="3.600"/><g fill="none" stroke-linecap="round" transform="translate(${f(gx)} ${f(gy-52)})"><g stroke="#ff8ad8" stroke-width="3.400"><path d="M0 4L-9 -8L-5 -14L-17 -27"/><path d="M0 4L11 -3L13 -13L26 -18"/><path d="M0 4L-12 9L-20 4L-33 10"/><path d="M0 4L8 14L18 15L25 26"/></g><g stroke="#fff3fb" stroke-width="1.300"><path d="M0 4L-9 -8L-5 -14L-17 -27"/><path d="M0 4L11 -3L13 -13L26 -18"/><path d="M0 4L-12 9L-20 4L-33 10"/><path d="M0 4L8 14L18 15L25 26"/></g><circle cy="4" r="7" fill="#fff3fb" stroke="#ff8ad8" stroke-width="2.600"/><path d="M-27 -19C-19 -30 -6 -34 6 -33" stroke="#fff" stroke-width="3.400" opacity=".5"/></g>`,undefined,
 '<radialGradient id="glo" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#7a3fc0"/><stop offset=".6" stop-color="#3a1f6a"/><stop offset="1" stop-color="#170f2e"/></radialGradient>');
// ---- le frecce al neon: di qua si gira la stanza
const freccia=(x,y,v)=>ombra(0,0,0,0).replace(/<ellipse[^>]*>/,'')+`<g transform="translate(${x} ${y})"><ellipse cx="4" cy="3" rx="26" ry="13" fill="#0a0714" opacity=".4" stroke="none"/><ellipse cx="0" cy="0" rx="20" ry="10" fill="#3b3348" stroke-width="3.400"/><path d="M0 0V-120" stroke-width="9"/><path d="M0 0V-120" stroke="#5d6780" stroke-width="4.500"/><g transform="translate(0 -150) scale(${v} 1)"><path d="M-44 -30H44V30H-44Z" fill="#1b1a24" stroke-width="4"/>${neon('M-28 0H24M8 -16L26 0L8 16','#ff9a3c','#fff0d6',5.5)}</g></g>`;
out['b-freccia']=svg(freccia(646,1112,1)); out['a-freccia']=svg(freccia(88,1046,-1));
fs.mkdirSync('det',{recursive:true});
const { createRequire }=await import('node:module'); const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:768,height:1376},deviceScaleFactor:2});
for(const [n,s] of Object.entries(out)){await p.setContent('<style>body{margin:0}svg{display:block;width:768px;height:1376px}</style>'+s);await p.screenshot({path:`det/${n}.png`,omitBackground:true});}
fs.writeFileSync(D+'robot.svg',svg(ROBOT,[-4,-4,186,262]).replace('<svg ','<svg width="744" height="1048" '));
await p.setViewportSize({width:372,height:524}); await p.setContent('<style>body{margin:0}svg{display:block;width:372px;height:524px}</style>'+svg(ROBOT,[-4,-4,186,262])); await p.screenshot({path:'det/robot-grande.png',omitBackground:true});
await b.close();
