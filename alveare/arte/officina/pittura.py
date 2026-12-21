# Dà ai pezzi disegnati la mano del resto della scena: linea che trema un poco, colore a pennellate, luce dall'alto.
import numpy as np
from PIL import Image
from scipy import ndimage as nd
def rum(sh,s,seme): r=nd.gaussian_filter(np.random.default_rng(seme).normal(size=sh),s); return r/(r.std()+1e-9)
def dipingi(im,seme=1,forza=1.0,sat=.82,luce=0.0,tinta=(1,1,1)):
    a=np.array(im.convert('RGBA')).astype(float); h,w=a.shape[:2]; al=a[...,3:]/255
    ys,xs=np.where(al[...,0]>.02); y0,y1,x0,x1=max(0,ys.min()-6),ys.max()+7,max(0,xs.min()-6),xs.max()+7
    c=a[y0:y1,x0:x1]; H,W=c.shape[:2]; pre=np.dstack([c[...,:3]*c[...,3:]/255,c[...,3]])
    yy,xx=np.mgrid[0:H,0:W].astype(float); dy,dx=rum((H,W),16,seme)*1.5*forza,rum((H,W),16,seme+1)*1.5*forza
    pre=np.dstack([nd.map_coordinates(pre[...,k],[yy+dy,xx+dx],order=1,mode='constant') for k in range(4)])
    A=pre[...,3:]; rgb=pre[...,:3]/np.maximum(A/255,1e-3)
    n=rum((H,W),22,seme+2)*.055+rum((H,W),(2.2,13),seme+3)*.035+nd.rotate(rum((2*H,2*W),(1.4,16),seme+4),35,reshape=False)[H//2:H//2+H,W//2:W//2+W]*.035
    g=1+(n*forza)+luce*(0.5-yy/H); L=rgb.mean(2,keepdims=True); scuro=np.clip((L-28)/60,0,1)   # l'inchiostro resta inchiostro
    v=(L+(rgb-L)*sat)*np.array(tinta); v=v*(1+(g[...,None]-1)*scuro)
    # ombra dipinta: più fredda in basso a sinistra, più calda in alto a destra
    k=((xx/W)-(yy/H))[...,None]*.10*forza*scuro; v=v*(1+k*np.array([1.1,.7,-.2]))
    out=np.zeros_like(a); out[y0:y1,x0:x1]=np.dstack([v.clip(0,255),A]); return Image.fromarray(out.clip(0,255).astype(np.uint8),'RGBA')

# Seconda mano, per i pezzi grandi: volume (luce da una parte, ombra dall'altra), ombra vicino alle linee,
# luce calda e ombra viola come nella stanza dipinta. Serve a far stare i disegni nuovi accanto a quelli vecchi.
def dipingi2(im,seme=1,forza=1.1,sat=.7,tinta=(.86,.84,.9),volume=.42,neon=(1.0,.55,.9),cupo=.9):
    b=dipingi(im,seme,forza,sat,0.12,tinta); a=np.array(b).astype(float); al=a[...,3]/255; rgb=a[...,:3]
    ys,xs=np.where(al>.02); y0,y1,x0,x1=max(0,ys.min()-8),ys.max()+9,max(0,xs.min()-8),xs.max()+9
    A=al[y0:y1,x0:x1]; C=rgb[y0:y1,x0:x1]; L=C.mean(2); ink=(L<46)&(A>.5)
    # volume: la sagoma, sfumata, fa da cuscino; la luce viene dall'alto a destra
    s=nd.gaussian_filter(A,14); gy,gx=np.gradient(s); lum=(-gx*.75+gy*.65)*-1; lum=nd.gaussian_filter(lum,3); lum/=(np.abs(lum).max()+1e-6)
    # anche i pezzi dentro (delimitati dall'inchiostro) prendono un po' di tondo
    dentro=nd.gaussian_filter((~ink&(A>.5)).astype(float),7); g2y,g2x=np.gradient(dentro); l2=nd.gaussian_filter((g2x*.75-g2y*.65),2); l2/=(np.abs(l2).max()+1e-6)
    sh=1+volume*(.75*lum+.45*l2)
    occ=1-.30*np.clip(nd.gaussian_filter(ink.astype(float),6)*1.6,0,1)      # ombra accanto alle linee
    chiaro=np.clip((L-40)/70,0,1)[...,None]
    v=C*(1+((sh*occ)[...,None]-1)*chiaro)*cupo
    # ombre viola-blu, luci calde; un filo di neon sul bordo in alto a sinistra
    t=np.clip((sh-1)/max(volume,1e-6),-1,1)[...,None]; v=v*(1+chiaro*np.where(t>0,t*np.array([.10,.05,-.08]),-t*np.array([-.10,-.08,.06])))
    bordo=np.clip(nd.gaussian_filter(A,5)-nd.gaussian_filter(np.roll(np.roll(A,7,0),7,1),5),0,1)[...,None]
    v=v+bordo*chiaro*np.array(neon)*46
    gr=rum(A.shape,1.1,seme+9)*.03+rum(A.shape,(1,9),seme+10)*.03; v=v*(1+gr[...,None]*chiaro)
    a[y0:y1,x0:x1,:3]=v.clip(0,255); return Image.fromarray(a.astype(np.uint8),'RGBA')
