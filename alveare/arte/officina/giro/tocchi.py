# Le zone da toccare: per ogni oggetto la sagoma dei pixel che si vedono davvero (quello che gli sta davanti e' tolto),
# allargata di un dito di margine, come clip-path del suo pulsante. Scrive alveare/scena.css.
import json,subprocess,numpy as np,cv2,os
from PIL import Image
A=os.environ.get('ALVEARE','../..')
TRE=json.load(open('giro/tre/dove.json')) if os.environ.get('TRE') else {} # con le figure 3D: le sagome sono quelle fotografate da figure.cjs, e il css vale solo con .stage.tre
js="import {MONDO} from './mondo.js';const T=%s;for(const p of MONDO.pezzi){if(T[p.n])delete p.viste;if(Object.values(T).some(t=>t.via.includes(p.n)))p.via=true}"%json.dumps(TRE)+"import {ordine,posa,presenza,inquadra,angoloDi} from './giro.js';console.log(JSON.stringify({m:MONDO,o:[0,1,2,3].map(q=>ordine(MONDO,q)),q:[0,1,2,3].map(q=>inquadra(MONDO,q*90,1536,2752)),v:[0,1,2,3].map(q=>MONDO.pezzi.map(p=>{const g=q*90-angoloDi(p.s);return presenza(p,g)>.5?posa(MONDO,p,g):null}))}))"
D=json.loads(subprocess.run(['node','--input-type=module','-e',js],cwd=A,capture_output=True,text=True,check=True).stdout); P=D['m']['pezzi']; W,H=D['m']['w'],D['m']['h']
LATI='adbc'; F=1300 # la vista di lato e' piu' larga della scena: margine attorno
def figura(p,q): # il disegno che si vede da quel lato, e dove sta
    if p['n'] in TRE: r=TRE[p['n']]['r']; return np.asarray(Image.open(f"giro/tre/{p['n']}-{(q-(2 if p['s']=='b' else 0))%4}.png").getchannel('A').resize((round(r[2]),round(r[3])))),r
    v=p['viste'][(q-(2 if p['s']=='b' else 0))%4] if 'viste' in p else p; r=v['r']; a=np.asarray(Image.open(f"{A}/assets/sprite/{v['f']}.webp").convert('RGBA').getchannel('A').resize((round(r[2]),round(r[3])))); return (a[:,::-1].copy() if v.get('sp') else a),r
def vista(lato,via=()): # chi si vede in ogni punto, e quanto sarebbe grande ogni pezzo se niente lo coprisse
    q=LATI.index(lato); own=np.full((H+2*F,W+2*F),-1,np.int16); cx,cy=D['q'][q]['x'],D['q'][q]['y']; intero={}
    idx=[i for i,p in enumerate(P) if D['v'][q][i] and p['n'] not in via and not p['n'].startswith(('lampada','braccio','b-lampada','cavi','insegna'))]
    for i in sorted(idx,key=lambda i:D['o'][q][i]):
        p=P[i]; a,b,c,d,x,y=D['v'][q][i]; al,r=figura(p,q); kx,ky=r[0]-p['k'][0],r[1]-p['k'][1]; M=np.float32([[a,c,a*kx+c*ky+x+cx+F],[b,d,b*kx+d*ky+y+cy+F]]); m=cv2.warpAffine(al,M,(W+2*F,H+2*F),flags=cv2.INTER_LINEAR)>110; own[m]=i
        if p.get('tocco'): intero[p['tocco']]=intero.get(p['tocco'],0)+m.sum()
    return own,intero,D['q'][q]['s']
MARG=9; MINIMO=164  # 44 punti su un telefono largo 390
def zona(own,nome,minimo=MINIMO,marg=MARG):
    di=np.array([p.get('tocco')==nome for p in P]+[False]); al=np.array([bool(p.get('tocco')) and p.get('tocco')!=nome for p in P]+[False]); mk=di[own].astype(np.uint8); altri=al[own]
    el=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1)); mk=cv2.morphologyEx(mk,cv2.MORPH_CLOSE,el(9)); r=marg
    while True:
        z=cv2.dilate(mk,el(r)); z[altri]=0; ys,xs=np.where(z)
        if min(np.ptp(xs),np.ptp(ys))>=minimo or r>40: break
        r+=3
    cs,_=cv2.findContours(z,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); cs=[c for c in cs if cv2.contourArea(c)>1200]; cs.sort(key=lambda c:-cv2.contourArea(c)); x0,y0,x1,y1=xs.min(),ys.min(),xs.max()+1,ys.max()+1; pts=[]
    for c in cs: q=cv2.approxPolyDP(c,2.6,True)[:,0]; pts+=[*q,q[0]]+([pts[0]] if pts else [])
    vero=(di[own]).sum(); print(f'{nome:8} {len(pts):4} punti  {len(cs)} parti  coperto {z[di[own]].sum()/vero:.3f}  in piu {(z.sum()-vero)/vero:.2f}  {(x1-x0)*421/1536:.0f}x{(y1-y0)*421/1536:.0f} px')
    return f"left: {(x0-F)/W*100:.2f}%; top: {(y0-F)/H*100:.2f}%; width: {(x1-x0)/W*100:.2f}%; height: {(y1-y0)/H*100:.2f}%; clip-path: polygon("+', '.join(f'{(x-x0)/(x1-x0)*100:.1f}% {(y-y0)/(y1-y0)*100:.1f}%' for x,y in pts)+");"
via=['barista-'+n for n in ('listen','think','happy','unsure','care')]; R=[]
NOMI=['books','board','neon','panel','barista','till','guide','dolphin','turn','den','quiz','spark','dog','back']; INUTILI={'a':['back'],'b':['turn']} # la freccia che porta dove sei gia'
def lato(l):
    R=[]; dire=[]
    own,intero,sc=vista(l,via+['b-cane-dorme']); dire.append(f'--- {l}'); dentro=np.zeros_like(own,bool); mx=0 if l in 'ab' else 900; dentro[F:F+H,F-mx:F+W+mx]=True; own=np.where(dentro,own,-1); notte=np.where(dentro,vista(l,via+['b-cane'])[0],-1)
    for n in NOMI:
        ids=[i for i,p in enumerate(P) if p.get('tocco')==n]; v=np.isin(own,ids).sum(); tot=intero.get(n,0)
        if n in INUTILI.get(l,()) or v<9000 or v<.4*tot: R.append(f".stage[data-side='{l}'] .spot-{n} {{ display: none; }}"); dire.append(f'{n:8} non si tocca ({v}/{tot})'); continue
        k=dict(minimo=MINIMO,marg=MARG) if l in 'ab' else dict(minimo=230,marg=16)
        R.append(f".stage[data-side='{l}'] .spot-{n} {{ {zona(own,n,**k)} }}")
        if n=='dog': R.append(f".stage[data-side='{l}'][data-dog='dorme'] .spot-dog {{ {zona(notte,n,**k)} }}")
    return R,dire
from multiprocessing import Pool
if __name__=='__main__':
    with Pool(4) as p:
        for r,d in p.map(lato,LATI): R+=r; print('\n'.join(d))
    R=[x.replace('.stage[','.stage.tre[') for x in R] if TRE else R
    open(A+('/scena3d.css' if TRE else '/scena.css'),'w').write("/* Generato da arte/officina/giro/tocchi.py: dove si tocca"+(' con le figure 3D' if TRE else '')+". Ogni zona segue la sagoma visibile del suo oggetto. */\n"+'\n'.join(R)+'\n')
