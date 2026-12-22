import numpy as np, sys
from PIL import Image
from scipy import ndimage as nd
from scipy.optimize import minimize
W,H,M=1536,2752,264; WW=W+2*M
def registra(n,ref,f=(250,1200,620,2500)):
    """porta l'immagine n (formato 3:4) sopra ref: scala e spostamento cercati sui bordi"""
    a=Image.open(n).convert('RGB'); r=np.array(ref.convert('L')).astype(float)
    g=lambda x:nd.gaussian_filter(np.hypot(nd.sobel(x,0),nd.sobel(x,1)),2.2)
    k=3; R=g(r[::k,::k]); A0=np.array(a.convert('L')).astype(float); s0=WW/a.width
    A1=g(np.array(a.convert('L').resize((WW//k,H//k),Image.LANCZOS)).astype(float))
    yy,xx=np.mgrid[f[1]//k*0+80:R.shape[0]-60:2,(M+30)//k:(M+W-30)//k:2].astype(float)
    def c(p):
        s,t,dx,dy=p; v=nd.map_coordinates(A1,[(yy-dy)*t,(xx-dx)*s],order=1); q=R[yy.astype(int),xx.astype(int)]; v=v-v.mean(); q=q-q.mean(); return -(v*q).sum()/np.sqrt((v*v).sum()*(q*q).sum())
    best=min(((c((1,1,dx,dy)),dx,dy) for dx in range(-8,9,2) for dy in range(-8,9,2)))
    m=minimize(c,(1,1,best[1],best[2]),method='Nelder-Mead',options=dict(initial_simplex=np.array([[1,1,best[1],best[2]],[1.006,1,best[1],best[2]],[1,1.006,best[1],best[2]],[1,1,best[1]+2,best[2]],[1,1,best[1],best[2]+2]]),maxiter=400))
    s,t,dx,dy=m.x; print(n,'corr',round(-m.fun,3),m.x.round(4))
    sx=a.width/WW; sy=a.height/H
    return a.transform((WW,H),Image.AFFINE,(s*sx,0,-dx*k*s*sx,0,t*sy,-dy*k*t*sy),Image.BICUBIC)
if __name__=='__main__':
    for n in 'ab':
        base=Image.open(f'in/largo-{n}.png').convert('RGBA'); L=registra(f'giro/l{n}.png',base)
        # l'originale resta al centro, ai lati la parte nuova, con passaggio morbido
        o=np.array(base.convert('RGB')).astype(float); l=np.array(L).astype(float); x=np.arange(WW)[None,:,None]; t=np.clip(np.minimum((x-(M+22))/26,((M+W-22)-x)/26),0,1); u=o*t+l*(1-t)
        Image.fromarray(u.clip(0,255).astype(np.uint8)).save(f'giro/{n}.png')
    F=Image.new('RGB',(1720,1146))
    for k,n in enumerate('ab'): F.paste(Image.open(f'giro/{n}.png').resize((860,1146)),(860*k,0))
    F.save('giro/v2.jpg',quality=88)
