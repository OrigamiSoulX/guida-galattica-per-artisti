# Le zone da toccare: per ogni oggetto la sagoma dei pixel che si vedono davvero (quello che gli sta davanti e' tolto),
# allargata di un dito di margine, come clip-path del suo pulsante. Scrive alveare/scena.css.
import json,subprocess,numpy as np,cv2,os
from PIL import Image
A=os.environ.get('ALVEARE','../..')
js="import {MONDO} from './mondo.js';import {ordine,posa} from './giro.js';console.log(JSON.stringify({m:MONDO,o:[0,1,2,3].map(q=>ordine(MONDO,q)),v:MONDO.pezzi.map(p=>!!posa(MONDO,p,0))}))"
D=json.loads(subprocess.run(['node','--input-type=module','-e',js],cwd=A,capture_output=True,text=True,check=True).stdout); P=D['m']['pezzi']; W,H=D['m']['w'],D['m']['h']
MARG=9; MINIMO=164  # 44 punti su un telefono largo 390
def vista(lato,via=()):
    q='adbc'.index(lato); own=np.zeros((H,W),np.int16)-1; idx=[i for i,p in enumerate(P) if p['s']==lato and D['v'][i] and p['n'] not in via and not p['n'].startswith(('lampada','braccio','b-lampada','cavi'))]
    for i in sorted(idx,key=lambda i:D['o'][q][i]):
        p=P[i]; x,y,w,h=p['r']; f=p['f'] if isinstance(p['f'],str) else p['f'][1]; a=np.asarray(Image.open(f'{A}/assets/sprite/{f}.webp').convert('RGBA').getchannel('A').resize((w,h)))
        X0,Y0,X1,Y1=max(x,0),max(y,0),min(x+w,W),min(y+h,H)
        if X1<=X0 or Y1<=Y0: continue
        m=a[Y0-y:Y1-y,X0-x:X1-x]>110; own[Y0:Y1,X0:X1][m]=i
    return own
def zona(own,nome):
    di=np.array([p.get('tocco')==nome for p in P]+[False]); al=np.array([bool(p.get('tocco')) and p.get('tocco')!=nome for p in P]+[False]); mk=di[own].astype(np.uint8); altri=al[own]
    el=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1)); mk=cv2.morphologyEx(mk,cv2.MORPH_CLOSE,el(9)); r=MARG
    while True:
        z=cv2.dilate(mk,el(r)); z[altri]=0; ys,xs=np.where(z)
        if min(np.ptp(xs),np.ptp(ys))>=MINIMO or r>40: break
        r+=3
    cs,_=cv2.findContours(z,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); cs=[c for c in cs if cv2.contourArea(c)>1200]; cs.sort(key=lambda c:-cv2.contourArea(c)); x0,y0,x1,y1=xs.min(),ys.min(),xs.max()+1,ys.max()+1; pts=[]
    for c in cs: q=cv2.approxPolyDP(c,2.6,True)[:,0]; pts+=[*q,q[0]]+([pts[0]] if pts else [])
    vero=(di[own]).sum(); print(f'{nome:8} {len(pts):4} punti  {len(cs)} parti  coperto {z[di[own]].sum()/vero:.3f}  in piu {(z.sum()-vero)/vero:.2f}  {(x1-x0)*421/1536:.0f}x{(y1-y0)*421/1536:.0f} px')
    return f"left: {x0/W*100:.2f}%; top: {y0/H*100:.2f}%; width: {(x1-x0)/W*100:.2f}%; height: {(y1-y0)/H*100:.2f}%; clip-path: polygon("+', '.join(f'{(x-x0)/(x1-x0)*100:.1f}% {(y-y0)/(y1-y0)*100:.1f}%' for x,y in pts)+");"
via=['barista-'+n for n in ('listen','think','happy','unsure','care')]; R=[]
va,vb,vd,vc=vista('a',via),vista('b',['b-cane-dorme']),vista('d'),vista('c'); vn=vista('b',['b-cane'])
for n in ('books','board','neon','panel','dolphin','turn','barista','till','guide'): R.append(f'.spot-{n} {{ {zona(va,n)} }}')
for n in ('den','quiz','spark','back','dog'): R.append(f'.spot-{n} {{ {zona(vb,n)} }}')
R.append(f".stage[data-dog='dorme'] .spot-dog {{ {zona(vn,'dog')} }}")
R.append(f'.spot-hatch {{ {zona(vd,"hatch")} }}'); R.append(f'.spot-door {{ {zona(vc,"door")} }}')
open(A+'/scena.css','w').write("/* Generato da arte/officina/giro/tocchi.py: dove si tocca. Ogni zona segue la sagoma visibile del suo oggetto. */\n"+'\n'.join(R)+'\n')
