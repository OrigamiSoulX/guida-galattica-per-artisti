# Ridisegna il pavimento sul reticolo trovato: colori e luce restano quelli dipinti, le file sfasate spariscono.
import numpy as np, sys
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from scipy.optimize import minimize
im=Image.open('gen/banco-stanza.png').convert('RGB'); a=np.array(im).astype(float); H,W=a.shape[:2]; yy,xx=np.mgrid[0:H,0:W].astype(float)
L=a.mean(2); loc=(nd.maximum_filter(nd.gaussian_filter(L,3),130)+nd.minimum_filter(nd.gaussian_filter(L,3),130))/2; loc=nd.gaussian_filter(loc,40)
def uv(p,x,y): ux,uy,vx,vy,ox,oy=p; d=ux*vy-uy*vx; X,Y=x-ox,y-oy; return (X*vy-Y*vx)/d,(-X*uy+Y*ux)/d
p=np.load('gen/griglia.npy'); S=np.tanh((L-loc)/12); Z=(slice(1500,2400,3),slice(60,760,3)); q=(xx[Z]>300)|(yy[Z]>1830); q&=yy[Z]<2030+xx[Z]*.596
f=lambda p:(lambda uv_:-np.mean((S[Z]*np.sin(np.pi*uv_[0])*np.sin(np.pi*uv_[1]))[q]))(uv(p,xx[Z],yy[Z]))
for _ in range(3): m=minimize(f,p,method='Nelder-Mead',options=dict(maxiter=4000,maxfev=4000,xatol=.001,fatol=1e-8)); p=m.x
print(m.fun,p)
P=Image.new('L',(W*2,H*2),0); ImageDraw.Draw(P).polygon([(2*x,2*y) for x,y in [(0,1802),(250,1689),(264,1682),(264,1642),(300,1652),(336,1634),(340,1530),(556,1414),(651,1466),(842,1357),(1136,1504),(1138,1622),(1166,1624),(1530,1825),(1530,2118),(826,2537),(0,2040)]],fill=255); reg=np.array(P.resize((W,H),Image.LANCZOS)).astype(float)/255
u,v=uv(p,xx,yy); par=((np.floor(u)+np.floor(v)).astype(int)%2)==0
chi=(L>loc+8)&(reg>.9); scu=(L<loc-8)&(L>30)&(reg>.9); g=lambda q:nd.gaussian_filter(q,38)+.02*nd.gaussian_filter(q,160)
C=[np.dstack([g(a[...,c]*k)/(g(k.astype(float))+1e-9) for c in range(3)]) for k in (chi,scu)]
Image.fromarray((reg*255).astype(np.uint8)).save('masch/pavimento-a.png'); print('segno',np.mean(S[(reg>.9)&par]))
if np.mean(S[(reg>.9)&(xx<700)&par])<0: par=~par
R=np.where(par[...,None],C[0],C[1])
du=np.hypot(p[0],p[1])*abs(p[0]*p[3]-p[1]*p[2])/(np.hypot(p[0],p[1])*np.hypot(p[2],p[3]))/np.hypot(p[0],p[1])
bo=np.minimum(np.abs(u-np.round(u)),np.abs(v-np.round(v)))*88; t=np.clip((bo-1.1)/1.4,0,1)[...,None]
R=R*t+np.array([24,21,26.])*(1-t); R=R*(1-.10*np.clip(1-bo/9,0,1)[...,None])
R=np.dstack([nd.gaussian_filter(R[...,c],.6) for c in range(3)]); o=a*(1-reg[...,None])+R*reg[...,None]
Image.fromarray(o.clip(0,255).astype(np.uint8)).save('gen/banco-stanza2.png'); Image.fromarray(o.clip(0,255).astype(np.uint8)).crop((0,1300,1530,2620)).resize((1020,880),Image.LANCZOS).save('gen/v18.jpg',quality=90)
