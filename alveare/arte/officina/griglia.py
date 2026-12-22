# Trova il reticolo del pavimento e lo ridisegna esatto: stessi colori e stessa luce, ma piastrelle regolari.
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.optimize import minimize
im=Image.open('gen/banco-stanza.png').convert('RGB'); a=np.array(im).astype(float); H,W=a.shape[:2]; yy,xx=np.mgrid[0:H,0:W].astype(float)
L=a.mean(2); loc=nd.gaussian_filter(L,55); S=np.tanh((L-loc)/14)
Z=(slice(1420,2150,3),slice(120,1000,3))   # zona sicuramente giusta
def uv(p,x,y): ux,uy,vx,vy,ox,oy=p; d=ux*vy-uy*vx; X,Y=x-ox,y-oy; return (X*vy-Y*vx)/d,(-X*uy+Y*ux)/d
def costo(p): u,v=uv(p,xx[Z],yy[Z]); return -np.mean(S[Z]*np.sin(np.pi*u)*np.sin(np.pi*v))
best=None
for du in np.arange(88,98,1.5):
    for r in (.565,.575,.585):
        for ox in np.arange(0,2*du,16):
            for oy in np.arange(0,2*du*r,14):
                p=(du,du*r,du,-du*r,500+ox,1700+oy); c=costo(p)
                if best is None or c<best[0]: best=(c,p)
m=minimize(costo,best[1],method='Nelder-Mead',options=dict(xatol=.001,fatol=1e-7,maxiter=6000,maxfev=6000)); p=m.x; print(best[0],m.fun,p); np.save('gen/griglia.npy',p)
