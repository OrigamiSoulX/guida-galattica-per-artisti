# Il retro del bar: la stessa stanza vista dall'altro angolo. Si parte dalla stanza dipinta, si svuotano i muri e il pavimento, poi si specchia.
import sys; sys.argv=['x']
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps
from scipy import ndimage as nd
from vuoto import lama
W,H=768,1376
b=ImageOps.mirror(Image.open('spr/stanza.png').convert('RGB')); a=np.array(b).astype(float)
def poli(ps): m=Image.new('L',(W,H),0); ImageDraw.Draw(m).polygon(ps,fill=255); return np.array(m)>0
muri=poli([(0,436),(196,372),(376,352),(376,712),(0,932)])|poli([(378,262),(400,140),(560,170),(600,215),(768,310),(768,940),(376,712)])
tapp=poli([(768-222,1084),(768-372,975),(768-616,1122),(768-445,1230)])
cest=poli([(585,700),(650,700),(650,845),(585,845)])|poli([(590,185),(650,215),(650,270),(590,250)])|poli([(350,295),(400,295),(400,365),(350,365)])
K=Image.fromarray(((muri|cest)*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))
F=np.array(lama(b,K)).astype(float)
Image.fromarray(F.astype(np.uint8)).save('sprite/retro-lama.jpg',quality=90)
# pavimento: reticolo specchiato
yy,xx=np.mgrid[0:H,0:W].astype(float); P=(W-176.9,1077.5);U=(-46.6,27.5);T=(-48.4,-28.4); A=np.linalg.inv(np.array([[U[0],T[0]],[U[1],T[1]]]))
u=A[0,0]*(xx-P[0])+A[0,1]*(yy-P[1]); v=A[1,0]*(xx-P[0])+A[1,1]*(yy-P[1]); ch=((np.floor(u)+np.floor(v)).astype(int)%2)==0; bo=np.minimum(np.abs(u-np.round(u)),np.abs(v-np.round(v)))
pav=(yy>707+np.abs(xx-376)*.578)&(yy<1285-np.abs(xx-353)*.575)
np.save('masch/pav-b.npy',pav)
rg=np.random.default_rng(7)
buono=pav&~tapp&~nd.binary_dilation(muri|cest,iterations=14)&(bo>.12)&(yy>780+np.abs(xx-376)*.578); L=a.sum(2)/3; R=F.copy()
for par in (True,False):
    s=buono&(ch==par)&((L>120) if par else (L<92)); g=lambda q:nd.gaussian_filter(q,34)+.03*nd.gaussian_filter(q,150)
    col=np.dstack([g(a[...,c]*s) for c in range(3)])/(g(s.astype(float))[...,None]+1e-9); q=pav&(ch==par); R[q]=col[q]
# ogni piastrella un filo diversa, e un po' di grana: sembra dipinta e non stampata
tess=(np.floor(u)*37+np.floor(v)*91).astype(int); R[pav]*=(1+.06*(rg.random(4000)[tess%4000]-.5))[pav][:,None]
lin=(np.clip(1-bo/.024,0,1)*.5)[...,None]; R[pav]=(R*(1-lin))[pav]
# muri: grana, giunti dei pannelli, battiscopa, spigolo
gr=nd.gaussian_filter(rg.normal(size=(H,W)),(7,2)); gr/=gr.std(); gr2=nd.gaussian_filter(rg.normal(size=(H,W)),40); gr2/=gr2.std()
sxx=707+np.abs(xx-376)*.578; yr=(sxx-340).astype(int).clip(0,H-1); Fb=nd.gaussian_filter(F,(3,14,0)); rif=Fb[yr,xx.astype(int)]
sotto=(yy>yr)&(yy<sxx)&~pav; t=np.clip((yy-yr)/340,0,1)[...,None]; al2=np.clip((yy-yr)/50,0,1)[...,None]
R=np.where(sotto[...,None],R*(1-al2)+rif*(1-.22*t)*al2,R)
mu=((muri|cest)|sotto)&~pav; R[mu]*=(1+.035*gr+.05*gr2)[mu][:,None]
im=Image.fromarray(R.clip(0,255).astype(np.uint8)).convert('RGBA'); o=Image.new('RGBA',(W*2,H*2),(0,0,0,0)); d=ImageDraw.Draw(o)
L2=lambda ps,c,w:d.line([(x*2,y*2) for x,y in ps],fill=c,width=w,joint='curve')
sx=lambda x:707+abs(x-376)*.578
for x in (92,188,284,470,566,662):
    L2([(x,sx(x)-250-(30 if x<376 else 60)),(x,sx(x)-4)],(18,16,24,70),3)
for k,(x0,x1) in enumerate(((0,376),(376,768))):
    L2([(x0,sx(x0)-150),(x1,sx(x1)-150)],(18,16,24,60),3)
    L2([(x0,sx(x0)-16),(x1,sx(x1)-16)],(18,16,24,150),3)
    d.polygon([(x0*2,(sx(x0)-16)*2),(x1*2,(sx(x1)-16)*2),(x1*2,sx(x1)*2),(x0*2,sx(x0)*2)],fill=(22,20,30,110))
    L2([(x0,sx(x0)),(x1,sx(x1))],(16,14,22,255),6)
L2([(376,84),(376,707)],(16,14,22,255),6)
im.alpha_composite(o.resize((W,H),Image.LANCZOS)); im=im.convert('RGB')
im.save('spr/stanza-b.png'); im.save('sprite/retro0.jpg',quality=90)
