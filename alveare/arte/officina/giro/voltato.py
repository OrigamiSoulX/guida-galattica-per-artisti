"""Il barista di schiena, portato sulle misure e sui colori di quello di fronte: testa piu' grande, maniche di pelle, pantaloni blu scuro."""
import numpy as np,cv2
import scipy.ndimage as nd
def ritocca(a,K=1.16): # a = figura ritagliata (RGBA); le quote sono frazioni della figura
    h,w=a.shape[:2]; P=lambda *l:np.array([[x*w,y*h] for x,y in l],np.int32); X,Y=np.meshgrid(np.arange(w)/w,np.arange(h)/h)
    lab=cv2.cvtColor(a[...,:3],cv2.COLOR_RGB2LAB).astype(np.float32); L,A,B=(lab[...,i] for i in range(3))
    def zona(*l): m=np.zeros((h,w),np.uint8); cv2.fillPoly(m,[P(*l)],1); return m>0
    # maniche: beige -> pelle marrone (il celeste delle mani resta fuori: ha B basso)
    man=(zona((0,.31),(.17,.315),(.29,.34),(.33,.40),(.33,.44),(.22,.50),(0,.52))|zona((.905,.31),(1,.30),(1,.45),(.90,.44)))&(B>128)
    o=lab.copy(); f=nd.gaussian_filter(man.astype(np.float32),1.2)[...,None]; q=lab.copy(); q[...,0]*=.62; q[...,1]=q[...,1]*.4+(128+12)*.6; q[...,2]=q[...,2]*.4+(128+19)*.6; o=o*(1-f)+q*f
    # pantaloni: verde scuro -> blu carbone
    pan=zona((.24,.585),(.86,.585),(.92,.93),(.60,.93),(.52,.935),(.25,.935))&(A<131)&(L<110); f=nd.gaussian_filter(pan.astype(np.float32),1)[...,None]; q=o.copy(); q[...,0]*=.93; q[...,1]=128; q[...,2]=128-4; o=o*(1-f)+q*f
    b=np.dstack([cv2.cvtColor(np.clip(o,0,255).astype(np.uint8),cv2.COLOR_LAB2RGB),a[...,3]])
    # testa: cio' che sta sopra il colletto, ingrandito attorno al collo e rimesso dietro al colletto
    giu=zona((0,.285),(.36,.283),(.40,.274),(.455,.253),(.50,.2445),(.71,.2445),(.735,.256),(.77,.285),(1,.285),(1,1),(0,1))
    te=b.astype(np.float32); te[...,3]*=~giu; te[...,:3]*=te[...,3:]/255; su=int(h*.06); la=int(w*.06); cx,cy=.56*w,.215*h
    M=np.float32([[K,0,cx*(1-K)+la],[0,K,cy*(1-K)+su]]); T=cv2.warpAffine(te,M,(w+2*la,h+su),flags=cv2.INTER_AREA if K<1 else cv2.INTER_CUBIC); T=np.clip(T,0,255)
    C=np.zeros_like(T); C[su:,la:la+w]=b*1.; C[su:,la:la+w,3]*=nd.gaussian_filter(giu.astype(np.float32),.7); al=C[...,3:]/255; ta=T[...,3:]/255
    A_=al+ta*(1-al); rgb=(C[...,:3]*al+T[...,:3]*(1-al))/np.maximum(A_,1e-3); r=np.clip(np.dstack([rgb,A_*255]),0,255).astype(np.uint8); k=r[...,3]>40; ys,xs=np.where(k); return r[ys.min():ys.max()+1,xs.min():xs.max()+1]
