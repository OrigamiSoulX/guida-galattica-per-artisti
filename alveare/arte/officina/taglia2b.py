# Seconda parte: pulisce le sagome di SAM (buchi chiusi, niente sbavature lontane) e mette in ordine chi sta davanti a chi.
import numpy as np, sys
from PIL import Image
from scipy import ndimage as nd
r=Image.open('gen/retro-su.png').convert('RGB'); D=np.array(Image.open('gen/diff.png'))>127; D=nd.binary_dilation(D,iterations=26)
N=['b-losco','b-tavolo','b-lampada','b-sgabello1','b-globo','b-robot','b-leggio','b-sgabello2','b-freccia']; out={}
for n in N:
    a=np.array(Image.open(f'masch/sam-{n}.png')).astype(float)/255; b=nd.binary_fill_holes(nd.binary_closing(a>.5,iterations=3))
    lab,k=nd.label(b&D); 
    if k>1: s=nd.sum(b,lab,range(1,k+1)); b=np.isin(lab,1+np.where(s>s.max()*.04)[0])
    else: b=b&D
    out[n]=np.maximum(a*b,nd.gaussian_filter(nd.binary_erosion(b,iterations=2).astype(float),1.2))
for dietro,davanti in (('b-losco',('b-tavolo',)),('b-tavolo',('b-sgabello1','b-globo')),('b-robot',('b-leggio',)),('b-leggio',('b-sgabello2','b-freccia')),('b-globo',('b-sgabello1',))):
    for f in davanti: out[dietro]=out[dietro]*(1-out[f])
D0=nd.binary_dilation(np.array(Image.open('gen/diff.png'))>127,iterations=3); c=np.zeros_like(out['b-lampada']); c[150:1100,440:472]=D0[150:1100,440:472]; out['b-lampada']=np.maximum(out['b-lampada'],nd.gaussian_filter(c.astype(float),1))
P=np.array(r); tot=np.zeros(P.shape[:2])
for n,a in out.items(): Image.fromarray((a*255).astype(np.uint8)).save(f'masch/{n}.png'); tot=np.maximum(tot,a)
V=(P*tot[...,None]+np.array((255,0,255))*(1-tot[...,None])).astype(np.uint8); Image.fromarray(V).crop((150,1000,1450,2300)).resize((1000,1000)).save('gen/v4.jpg',quality=88)
