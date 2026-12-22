# L'ampolla vuota, in due strati: il vetro dietro e il vetro davanti. In mezzo ci sta il delfino vero (3D).
# Viene dai due disegni con il delfino dentro: ai lati il vetro e' gia' libero, il centro si riempie riga per riga; bordo e acqua si ridisegnano.
import numpy as np,cv2,os
import scipy.ndimage as nd
from PIL import Image
A=os.environ.get('ALVEARE','../..'); SP=A+'/assets/sprite/'; K=2
op=lambda n:np.asarray(Image.open(SP+n+'.webp').convert('RGBA').resize((998,1242),Image.LANCZOS)).astype(np.float32)
D,F=op('ampolla-schiena'),op('ampolla'); H,W=1242,998; s=1.38 # coordinate prese sul disegno alto 900 -> 1242
Y,X=np.mgrid[0:H,0:W].astype(np.float32); x9,y9=X/s,Y/s
# larghezza libera a sinistra (disegno di schiena) e a destra (disegno di fronte)
C=D[...,:3].copy(); sx,dx=168,546
righe=range(int(236*s),int(752*s)); b=int(dx*s); L_,R_=[],[]
for y in righe:
    a=int((150 if y/s<400 else sx if y/s<590 else 168+(y/s-590)*.3)*s); a=int(112*s) if y/s<335 else a
    L_.append(D[y,a-8:a+1,:3].mean(0)); R_.append(F[y,b:b+9,:3].mean(0))
L_,R_=[nd.gaussian_filter1d(nd.median_filter(np.array(v),(121,1),mode='nearest'),22,axis=0) for v in (L_,R_)] # le bolle ai lati non devono lasciare strisce
m=np.zeros((H,W),bool)
for y,l,r in zip(righe,L_,R_):
    a=int((150 if y/s<400 else sx if y/s<590 else 168+(y/s-590)*.3)*s); a=int(112*s) if y/s<335 else a
    t=np.linspace(0,1,b-a)[:,None]; C[y,a:b]=l*(1-t)+r*t; C[y,b:]=F[y,b:,:3]; m[y,a:b]=1
g=nd.gaussian_filter(C,(14,6,0)); C[m]=g[m]; e=nd.gaussian_filter(m.astype(np.float32),9)[...,None]; g2=nd.gaussian_filter(C,(5,5,0)); band=(e>.05)&(e<.95); C=np.where(band,C*.5+g2*.5,C)
al=np.where(x9<363,D[...,3],F[...,3]); al=np.where((y9>150),al,0) # la coda sporge a destra in un disegno e a sinistra nell'altro: di ognuno si tiene il lato pulito
# la sagoma del vetro: cerchio schiacciato ricalcato sul contorno, sotto il bordo
ink=(20,30,38)
def ell(img,c,ax,a0,a1,col,th): cv2.ellipse(img,(int(c[0]*s*8),int(c[1]*s*8)),(int(ax[0]*s*8),int(ax[1]*s*8)),0,a0,a1,col,th,cv2.LINE_AA,3)
def strato(): return np.zeros((H,W,4),np.float32)
def metti(L,rgb,a): # stende un colore con la sua trasparenza
    a=a[...,None]; o=L[...,3:]/255; n=a+o*(1-a); L[...,:3]=(np.asarray(rgb,np.float32)*a+L[...,:3]*o*(1-a))/np.maximum(n,1e-4); L[...,3:]=n*255
def tratto(f,n=1):
    q=np.zeros((H,W),np.uint8); f(q); return q.astype(np.float32)/255
c=(363,229); R=(277,71); T=(247,55) # bordo: fuori e dentro
sotto=np.where(al>40,1.,0.)*np.clip((y9-229)/3,0,1); sotto*=~((x9<20)&(y9<229))
pelo=(363,262); RP=(262,58) # il pelo dell'acqua
# --- dietro
L=strato(); corpo=np.clip(al/255,0,1)*np.clip((y9-232)/2,0,1); metti(L,C,corpo)
dentro=tratto(lambda q:ell(q,c,T,0,360,255,-1)); metti(L,(150,178,186),dentro)
acqua=tratto(lambda q:ell(q,pelo,RP,0,360,255,-1))*tratto(lambda q:ell(q,(c[0],c[1]+8),(T[0]-2,T[1]+4),0,360,255,-1)); metti(L,(92,190,196),acqua*np.clip((y9-214)/10,0,1))
for yy,xx,ww in ((236,250,60),(244,420,80),(228,470,40),(250,330,50)): metti(L,(196,238,236),tratto(lambda q:ell(q,(xx,yy),(ww/2,3),0,360,255,-1))*.7)
for ax,th,col in ((R,int(17*s),(168,214,214)),): metti(L,col,tratto(lambda q:ell(q,(c[0],c[1]),((R[0]+T[0])/2,(R[1]+T[1])/2),180,360,255,th)))
metti(L,(222,244,240),tratto(lambda q:ell(q,c,((R[0]+T[0])/2+3,(R[1]+T[1])/2+3),195,345,255,int(4*s)))*.8)
for ax in (R,T): metti(L,ink,tratto(lambda q:ell(q,c,ax,178,362,255,int(4*s))))
dietro=L
# --- davanti
L=strato(); vel=corpo*np.clip((y9-292)/6,0,1); dist=nd.distance_transform_edt(corpo>.5)/s; lum=C.mean(-1); luce=np.clip((lum-178)/40,0,1)*(dist<190)
base=np.clip((y9-800)/3,0,1); a=np.clip(.27+.73*np.clip(1-(dist-3)/7,0,1)+.5*luce,0,1); a=np.maximum(a,base); metti(L,C,vel*a)
onda=lambda dy:np.array([[(105+t*516/60)*s*8,(300+dy+42*np.sqrt(max(0,1-((t-30)/30)**2))+3*np.sin(t*.42+dy))*s*8] for t in range(61)],np.int32)
for dy,th,k in ((0,4,.9),(16,2,.55)): metti(L,(205,242,240),tratto(lambda q:cv2.polylines(q,[onda(dy)],False,255,int(th*s),cv2.LINE_AA,3))*k)
metti(L,(178,222,222),tratto(lambda q:ell(q,c,((R[0]+T[0])/2,(R[1]+T[1])/2),0,180,255,int(17*s)))*.94)
metti(L,(232,248,244),tratto(lambda q:ell(q,c,((R[0]+T[0])/2,(R[1]+T[1])/2-2),12,168,255,int(5*s)))*.85)
for ax in (R,T): metti(L,ink,tratto(lambda q:ell(q,c,ax,-2,182,255,int(4*s))))
davanti=L
for n,L in (('ampolla-dietro',dietro),('ampolla-davanti',davanti)): Image.fromarray(np.clip(L,0,255).astype(np.uint8),'RGBA').resize((499,621),Image.LANCZOS).save(SP+n+'.webp',quality=90,method=5,alpha_quality=94)
