import sys; sys.argv=['x']
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
from vuoto import lama
W,H=768,1376
b=Image.open('spr/base.png').convert('RGB'); a=np.array(b).astype(float)
def poli(ps): m=Image.new('L',(W*2,H*2),0); ImageDraw.Draw(m).polygon([(x*2,y*2) for x,y in ps],fill=255); return np.array(m.resize((W,H),Image.BOX)).astype(float)/255
M=lambda n:np.array(Image.open(f'masch/{n}.png').convert('L')).astype(float)/255
# banco: sagoma a mano + ritaglio + sgabelli
bp=poli([(462,722),(560,776),(661,833),(661,806),(668,803),(727,836),(730,856),(768,882),(768,1062),(716,1100),(712,1100),(700,1082),(690,1110),(676,1108),(676,1078),(640,1058),(560,1010),(470,955),(405,915),(403,825),(371,802),(370,781),(384,772),(394,776),(392,764)])
sg=np.maximum.reduce([M(f'sgabello{i}') for i in (1,2,3)]); banco=np.clip(np.maximum.reduce([bp,(M('banco')>.6)*(np.arange(H)[:,None]>770)*1.0*(bp>0),(sg>.35)*1.0]),0,1)
Image.fromarray((banco*255).astype(np.uint8)).save('masch/piano-banco.png')
k=Image.fromarray(((nd.binary_dilation(banco>.1,iterations=6))*255).astype(np.uint8)); f=lama(b,k); F=np.array(f).astype(float)
# pavimento sotto il banco e la macchia dello sgabello che non c'e' piu': riquadri dal reticolo
yy,xx=np.mgrid[0:H,0:W].astype(float); P=(176.9,1077.5);U=(46.6,27.5);T=(48.4,-28.4); A=np.linalg.inv(np.array([[U[0],T[0]],[U[1],T[1]]]))
u=A[0,0]*(xx-P[0])+A[0,1]*(yy-P[1]); v=A[1,0]*(xx-P[0])+A[1,1]*(yy-P[1]); ch=((np.floor(u)+np.floor(v)).astype(int)%2)==0; bo=np.minimum(np.abs(u-np.round(u)),np.abs(v-np.round(v)))
pav=(yy>705+np.abs(xx-392)*.0+ (xx-400)*.58)&(yy<1285-np.abs(xx-415)*.575)&(xx>300)
tapp=poli([(222,1084),(372,980),(612,1122),(445,1224)])>0
macchia=(poli([(270,1130),(330,1120),(395,1165),(415,1215),(360,1240),(255,1180)])>0)
via=(np.array(k)>0)|macchia; pav2=(pav|macchia)&~tapp; buono=pav2&~via&(bo>.1); L=a.sum(2)/3; R=F.copy(); R[~(np.array(k)>0)]=a[~(np.array(k)>0)]
for par in (True,False):
    s=buono&(ch==par)&((L>95) if par else (L<105)); g=lambda q:nd.gaussian_filter(q,30)+.01*nd.gaussian_filter(q,90)
    col=np.dstack([g(a[...,c]*s) for c in range(3)])/(g(s.astype(float))[...,None]+1e-9); q=pav2&via&(ch==par); R[q]=col[q]*np.where(macchia[...,None],np.array([.66,.66,.80]),1)[q]
lin=(np.clip(1-bo/.022,0,1)*.45)[...,None]; q=pav2&via; R[q]=(R*(1-lin))[q]
al=nd.gaussian_filter((pav2&via).astype(float),1)[...,None]; base0=np.where((np.array(k)>0)[...,None],F,a); R=base0*(1-al)+R*al
Image.fromarray(R.clip(0,255).astype(np.uint8)).save('spr/stanza.png'); Image.fromarray(((pav2&macchia)*255).astype(np.uint8)).save('masch/macchia.png')
# sagoma della stanza (il cielo diventa un piano suo): contorno a mano, cavi per luminosita'
st=poli([(0,263),(384,49),(768,266),(768,1119),(416,1323),(0,1086)])
z=(xx<250)&(yy>1080+xx*.0)&(yy<1240); cav=z&(a.max(2)>62)&(yy>1086+xx*.57-2); lab,n=nd.label(nd.binary_closing(cav,iterations=2)); s=nd.sum(cav,lab,range(1,n+1)); cav=np.isin(lab,1+np.where(s>150)[0]); cav=nd.binary_dilation(cav,iterations=2)
st=np.maximum(st,cav); Image.fromarray((st*255).astype(np.uint8)).save('masch/piano-stanza.png')
S=Image.new('RGB',(W*3,H),(255,0,255)); S.paste(Image.open('spr/stanza.png'),(0,0),Image.open('masch/piano-stanza.png')); S.paste(b,(W,0),Image.open('masch/piano-banco.png')); S.paste(Image.open('spr/stanza.png'),(2*W,0)); S.save('sprite/piani.jpg',quality=86)
