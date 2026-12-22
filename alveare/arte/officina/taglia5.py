# Pulisce le sagome del lato banco e prepara i pezzi (stesse regole di taglia2b).
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
W,H=1536,2752; r=np.array(Image.open('gen/banco-su.png').convert('RGB')).astype(float)
def pulisci(a,quota=.04,buchi=True):
    b=nd.binary_closing(a>.5,iterations=3); b=nd.binary_fill_holes(b) if buchi else b; lab,k=nd.label(b); s=nd.sum(b,lab,range(1,k+1)); b=np.isin(lab,1+np.where(s>s.max()*quota)[0])
    return np.maximum(a*b,nd.gaussian_filter(nd.binary_erosion(b,iterations=2).astype(float),1.2))
def poli(ps,dim=(W,H)): m=Image.new('L',(dim[0]*2,dim[1]*2),0); ImageDraw.Draw(m).polygon([(x*2,y*2) for x,y in ps],fill=255); return np.array(m.resize(dim,Image.LANCZOS)).astype(float)/255
S=lambda n:np.array(Image.open(f'masch/sam-{n}.png').convert('L')).astype(float)/255
out={n:pulisci(S('n-'+n)) for n in ('ampolla','freccia','tavolino','gatto','cassa','tazza','mancia','insegna')}
yy,xx=np.mgrid[0:H,0:W]
# lampadine: togli la bottiglia presa per sbaglio, poi aggiungi il filo fino al soffitto
for n,cx,top in (('lampada1',None,None),('lampada2',None,None)):
    a=pulisci(S('n-'+n),.2); ys,xs=np.where(a>.5); y0=ys.min(); c=int(np.median(xs[ys<y0+14])); a=a*(np.abs(xx-c)<(26 if n=='lampada1' else 27)); out[n]=a; print(n,'filo x',c,'attacco y',y0)
np.savez('gen/fili.npz',**{n:out[n] for n in ('lampada1','lampada2')})
# le pose nel loro riquadro da 1024 (x 506-1530, y 880-1904 dell'immagine da 1530x2720)
for n in ('idle','listen','think','happy','unsure','care'):
    a=S('q-'+n); k=np.ones_like(a)
    if n!='care': k[640:760,470:560]=0                       # la tazza sul banco ha un livello suo
    a=pulisci(a*k,.03); Image.fromarray((a*255).astype(np.uint8)).save(f'masch/n-q-{n}.png')
for n,a in out.items(): Image.fromarray((a*255).astype(np.uint8)).save(f'masch/n-{n}.png')
