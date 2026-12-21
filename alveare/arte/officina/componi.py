import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
W,H=768,1376
O=np.array(Image.open('/home/user/guida-galattica-per-artisti/alveare/assets/bar.webp').convert('RGB')).astype(float)
V=np.array(Image.open('sprite/vuoto.png').convert('RGB').resize((W,H))).astype(float)
def M(n): return np.array(Image.open(f'masch/{n}.png').convert('L')).astype(float)/255
# --- pavimento: riquadri rifatti sul reticolo, colori presi dai riquadri veri vicini
via=np.zeros((H,W))
for n in ('losco','delfino','vasca','tavolino','gatto','sgabello4'): via=np.maximum(via,M(n))
via=nd.binary_dilation(via>.15,iterations=9)
yy,xx=np.mgrid[0:H,0:W].astype(float)
P=np.array((176.9,1077.5));U=np.array((46.6,27.5));T=np.array((48.4,-28.4))
A=np.linalg.inv(np.stack([U,T],1)); u=A[0,0]*(xx-P[0])+A[0,1]*(yy-P[1]); v=A[1,0]*(xx-P[0])+A[1,1]*(yy-P[1])
chiaro=((np.floor(u)+np.floor(v)).astype(int)%2)==0
du=np.abs(u-np.round(u));dv=np.abs(v-np.round(v)); bordo=np.minimum(du,dv)
# area pavimento: sotto il muro/libreria, sopra il bordo della pedana
pav=(yy> 905-(xx)*0.50)&(yy>845)&(yy<1052+xx*0.578)&(xx<380)
pav&=~((xx<136)&(yy<912-xx*0.47))
from PIL import ImageDraw
_t=Image.new('L',(W,H),0); ImageDraw.Draw(_t).polygon([(222,1084),(372,980),(612,1122),(445,1224)],fill=255); tappeto=np.array(_t)>0
pav&=~tappeto
buono=pav&~via&(bordo>.12)
lum=O.sum(2)/3
R=V.copy()
for par in (True,False):
    s=buono&(chiaro==par)
    s&=(lum>95) if par else (lum<105)
    num=np.stack([nd.gaussian_filter(O[...,c]*s,22) for c in range(3)],-1); den=nd.gaussian_filter(s.astype(float),22)[...,None]
    num2=np.stack([nd.gaussian_filter(O[...,c]*s,70) for c in range(3)],-1); den2=nd.gaussian_filter(s.astype(float),70)[...,None]
    col=(num+num2*.02)/(den+den2*.02+1e-9)
    q=pav&via&(chiaro==par); R[q]=col[q]
rng=np.random.default_rng(3); gr=nd.gaussian_filter(rng.normal(size=(H,W)),2.2); gr/=gr.std()
q=pav&via
lin=np.clip(1-bordo/.022,0,1)*.45
R[q]=(R*(1-lin[...,None])+(gr*2.2)[...,None])[q]
a=nd.gaussian_filter((pav&via).astype(float),1.0)[...,None]
R=V*(1-a)+R*a
R=R.clip(0,255)
# bancone: via le ombre orfane, copiando il piano pulito li' accanto
def copia(poly,dx,dy,sf=1.6):
    t=Image.new('L',(W,H),0); ImageDraw.Draw(t).polygon(poly,fill=255)
    a=nd.gaussian_filter((np.array(t)>0).astype(float),sf)[...,None]
    s2=np.roll(R,(-dy,-dx),(0,1)); return R*(1-a)+s2*a
R=copia([(494,796),(512,792),(545,806),(545,826),(515,828),(494,812)],46,27)
R=copia([(600,800),(660,834),(660,856),(628,846),(600,826)],-34,4)
_i=Image.fromarray(R.clip(0,255).astype(np.uint8)); ImageDraw.Draw(_i).line([(462,725),(560,775),(662,833)],fill=(26,22,22),width=2); R=np.array(_i).astype(float)
Image.fromarray(R.astype(np.uint8)).save('spr/base.png')
# --- ritagli puliti
def pulisci(m,soglia=.35):
    k=m>soglia; lab,n=nd.label(k)
    if n: 
        s=nd.sum(k,lab,range(1,n+1)); k=np.isin(lab,1+np.where(s>max(40,s.max()*.02))[0])
    return k
def rgba(src,m,pieno=True,soglia=.35):
    k=pulisci(m,soglia)
    if pieno: 
        f=nd.binary_fill_holes(k); lab,n=nd.label(f&~k)
        for i in range(1,n+1):
            if (lab==i).sum()<260: k|=lab==i
    a=np.where(nd.binary_erosion(k,iterations=2),1,np.where(nd.binary_dilation(k),np.clip(nd.gaussian_filter(k.astype(float),.7)*1.15-.08,0,1),0))
    return np.dstack([src,a*255]).clip(0,255).astype(np.uint8)
if __name__=='__main__':
    out={}
    for n in ('losco','vasca','delfino','tavolino','gatto','cassa','tazza','lampada1','lampada2','sgabello4','barista'):
        out[n]=rgba(O,M(n))
    for n in ('listen','think','happy','unsure','care'):
        s=np.array(Image.open(f'spr/src-{n}.png').convert('RGB')).astype(float); out['b-'+n]=rgba(s,M('b-'+n))
        if n=='unsure':
            g=Image.new('RGBA',(W,H),(0,0,0,0)); dd=ImageDraw.Draw(g); y0=590
            q=[(360+a/2,y0+b/2) for a,b in ((446,378),(604,415),(604,492),(446,400))]; dd.polygon(q,fill=(38,34,44,255)); dd.line([q[1],q[2]],fill=(18,16,22,255),width=2)
            g.alpha_composite(Image.fromarray(out['b-unsure'],'RGBA')); out['b-unsure']=np.array(g)
    for n,x in out.items(): Image.fromarray(x,'RGBA').save(f'spr/{n}.png')
    base=Image.open('spr/base.png').convert('RGBA'); L=Image.new('RGB',(W*3,H))
    c=base.copy(); L.paste(c.convert('RGB'),(0,0))
    for n in ('barista','tazza','cassa','lampada1','lampada2','losco','vasca','delfino','tavolino','gatto','sgabello4'): c.alpha_composite(Image.fromarray(out[n],'RGBA'))
    L.paste(c.convert('RGB'),(W,0)); L.paste(Image.fromarray(O.astype(np.uint8)),(2*W,0)); L.save('sprite/comp.jpg',quality=88)
    L2=Image.new('RGB',(408*5,520))
    for i,n in enumerate(('listen','think','happy','unsure','care')):
        c=base.copy(); 
        for k in ('b-'+n,'cassa')+(('tazza',) if n!='care' else ()): c.alpha_composite(Image.fromarray(out[k],'RGBA'))
        L2.paste(c.convert('RGB').crop((360,440,768,960)),(408*i,0))
    L2.save('sprite/comp2.jpg',quality=90)
