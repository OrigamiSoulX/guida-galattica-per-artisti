# Misura la composizione dei due lati: chi copre chi, dove cade il peso, quanto pavimento resta vuoto, cosa si vede sul telefono.
import json, sys, numpy as np
from PIL import Image
A='/home/user/guida-galattica-per-artisti/alveare/assets/sprite/'; W,H=1536,2752; pos=json.load(open(sys.argv[1] if len(sys.argv)>1 else 'pos4.json'))
L={'a':['banco','barista-idle','cassa','tazza','mancia','guida','ampolla','a-freccia','tavolino','tappeto','gatto'],'b':['b-losco','b-tavolo','b-sgabello1','b-robot','b-leggio','b-sgabello2','b-globo','b-freccia']}
if len(sys.argv)>2: L=json.loads(sys.argv[2])
def masch(n):
    m=np.zeros((H,W),bool); x,y,w,h=[int(v) for v in pos[n]]; a=np.array(Image.open(A+n+'.webp').convert('RGBA').resize((w,h)))[...,3]>128; x0,y0=max(0,x),max(0,y); m[y0:min(H,y+h),x0:min(W,x+w)]=a[y0-y:min(H,y+h)-y,x0-x:min(W,x+w)-x]; return m
sg=np.array(Image.open('masch/piano-stanza.png').convert('L').resize((W,H)))>127
yy,xx=np.mgrid[0:H,0:W]
for lato,nomi in L.items():
    nomi=[n for n in nomi if n in pos]; M={n:masch(n) for n in nomi}; print('== lato',lato)
    fl=(sg if lato=='a' else sg[:,::-1])&(yy>1420+np.abs(xx-768)*.58)&(yy<2560-np.abs(xx-(829 if lato=='a' else 707))*.6); occ=np.zeros((H,W),bool); peso=np.zeros((H,W))
    for i,n in enumerate(nomi):
        cop=np.zeros((H,W),bool); chi=[]
        for k in nomi[i+1:]:
            o=(M[n]&M[k]).sum()/M[n].sum()
            if o>.02: chi.append(f'{k} {o:.0%}')
            cop|=M[k]
        q=(M[n]&cop).sum()/M[n].sum(); occ|=M[n]; peso+=M[n]
        v=(xx[M[n]]<56).mean()+(xx[M[n]]>1480).mean(); print(f'{n:14s} coperto {q:4.0%} {", ".join(chi):40s} fuori dal telefono {v:.0%}')
    ys,xs=np.where(occ); print('baricentro x %.2f y %.2f'%(xs.mean()/W,ys.mean()/H))
    for nome,z in (('dietro',yy<1850),('mezzo',(yy>=1850)&(yy<2150)),('davanti',yy>=2150)):
        print(' ',nome,' '.join(f'{lr}: {((occ&fl&z&s).sum()/max(1,(fl&z&s).sum())):.0%}' for lr,s in (('sinistra',xx<W/3),('centro',(xx>=W/3)&(xx<W*2/3)),('destra',xx>=W*2/3))))
