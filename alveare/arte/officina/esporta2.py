# Livelli finali dei due lati della stanza: ogni pezzo e' un'immagine ritagliata; scena.css dice dove sta e a che profondita'.
import os,glob,shutil,sys
from pittura import *
import numpy as np; from PIL import ImageDraw,ImageFilter
from ingrandisci_box import B,PO
W,H=768,1376; A='/home/user/guida-galattica-per-artisti/alveare/assets'
shutil.rmtree(A+'/sprite',ignore_errors=True); os.makedirs(A+'/sprite'); os.makedirs(A+'/bisca',exist_ok=True)
Z=dict(**{'a-freccia':.85,'b-stanza':0,'b-sgabello1':.6,'b-sgabello2':.6,'b-muro':.03,'b-arredo':.16,'b-losco':.4,'b-losco-palpebre':.4,'b-tavolo':.5,'b-luce':.5,'b-lampada':1.1,'b-robot':.42,'b-leggio':.5,'b-globo':.8,'b-freccia':.9},insegna=.12,stanza=0,cartelli=.03,banco=.34,cassa=.36,tazza=.38,mancia=.44,losco=.62,ampolla=.7,delfino=.7,cassetta=.82,gatto=.72,tavolino=.92,lampada1=1.15,lampada2=1.0,pianeta=-.5)
z=lambda n:.34 if n.startswith('barista') else Z[n]
pos={}
M=lambda n:np.array(Image.open(f'spr/{n}.png').getchannel('A')).astype(float)/255
def al(m,b,z=2):
    x,y,X,Y=b; k=Image.fromarray((m[y:Y,x:X]*255).astype(np.uint8)).resize(((X-x)*z,(Y-y)*z),Image.BICUBIC); return np.clip((nd.gaussian_filter(np.array(k).astype(float)/255,z*.55)-.5)*2.6+.5,0,1)
met=lambda rgb,a:Image.fromarray(np.dstack([np.array(rgb.convert('RGB')),(a*255).astype(np.uint8)]),'RGBA')
def salva(n,im,b=(0,0),d=(0,0),q=88):
    bb=im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox(); im=im.crop(bb); im.save(f'{A}/sprite/{n}.webp',quality=q,method=5,alpha_quality=92); pos[n]=(b[0]+bb[0]/2+d[0],b[1]+bb[1]/2+d[1],im.width/2,im.height/2)
taglio=lambda n,src,m,b,d=(0,0):salva(n,met(Image.open(f'su/{src}.png'),al(m,b)),b,d)
due=lambda f:np.array(Image.open(f).convert('L').resize((W*2,H*2),Image.BICUBIC)).astype(float)/255
# stanza e banco
S0=np.array(Image.open('su/base.png').convert('RGB')).astype(float); r1=np.array(Image.open('spr/base.png').convert('RGB')).astype(float); r2=np.array(Image.open('spr/stanza.png').convert('RGB')).astype(float)
cam=nd.gaussian_filter(nd.binary_dilation(np.abs(r1-r2).max(2)>3,iterations=2).astype(float),1); cam=np.array(Image.fromarray((cam*255).astype(np.uint8)).resize((W*2,H*2),Image.BICUBIC)).astype(float)[...,None]/255
S2=np.array(Image.fromarray(r2.astype(np.uint8)).resize((W*2,H*2),Image.LANCZOS).filter(ImageFilter.UnsharpMask(2,70,2))).astype(float)
bordo=lambda f:np.clip((nd.gaussian_filter(due(f),1.1)-.5)*2.6+.5,0,1)
salva('stanza',met(Image.fromarray((S0*(1-cam)+S2*cam).clip(0,255).astype(np.uint8)),bordo('masch/piano-stanza.png')),q=80)
salva('banco',met(Image.open('su/base.png'),bordo('masch/piano-banco.png')),q=84)
# barista
taglio('barista-idle','barista',M('barista'),B['barista'])
for n,b in PO.items():
    im=met(Image.open(f'su/b-{n}.png'),al(M('b-'+n),b))
    if n=='unsure':
        g=Image.new('RGBA',im.size,(0,0,0,0)); d=ImageDraw.Draw(g); q=[((360+a/2-b[0])*2,(590+c/2-b[1])*2) for a,c in ((446,378),(604,415),(604,492),(446,400))]
        d.polygon(q,fill=(38,34,44,255)); d.line([q[1],q[2]],fill=(18,16,22,255),width=4); g.alpha_composite(im); im=g
    salva('barista-'+n,im,b)
taglio('cassa','cassa',M('cassa'),B['cassa']); taglio('tazza','cassa',M('tazza'),B['cassa']); taglio('gatto','gatto',M('gatto'),B['gatto'],(8,4))
mt=M('tavolino'); o=Image.new('L',(W*4,H*4),0); ImageDraw.Draw(o).polygon([(560+a,3280+c) for a,c in ((484,508),(518,462),(524,462),(580,484),(576,492),(543,500),(549,530),(536,528),(533,505),(490,515))],fill=255)
taglio('tavolino','delf',np.maximum(mt,np.array(o.resize((W,H),Image.BOX)).astype(float)/255),B['delf'],(74,10))
for n,(cx,top) in dict(lampada1=(565,190),lampada2=(713,275)).items():
    b=B[n]; top-=40; bulbo=met(Image.open(f'su/{n}.png'),al(M(n),b)); L=Image.new('RGBA',((b[2]-b[0])*2,(b[3]-top)*2),(0,0,0,0)); yb=(b[1]-top)*2; bb=bulbo.getchannel('A').point(lambda v:255 if v>120 else 0).getbbox()
    x=int(np.where(np.array(bulbo.getchannel('A'))[bb[1]+3]>120)[0].mean()); ImageDraw.Draw(L).line([(x,0),(x,yb+bb[1]+5)],fill=(24,21,28,255),width=6); L.alpha_composite(bulbo,(0,yb)); salva(n,L,(b[0],top))
# delfino con la visiera: testa sopra il bordo, il corpo sta dentro l'ampolla
b=B['delf']; D=Image.open('su/delf.png').convert('RGBA'); v=Image.open('vet/visore.png').convert('RGBA').resize((320,320),Image.LANCZOS); t=Image.new('RGBA',D.size,(0,0,0,0)); t.paste(v.crop((0,(b[1]-820)*2,320,320)),((140-b[0])*2,0)); D.alpha_composite(t)
visa=np.zeros((H,W)); visa[820:980,140:300]=np.array(v.getchannel('A').resize((160,160)))>127
P=Image.new('L',(W,H),0); ImageDraw.Draw(P).polygon([(144,820),(290,820),(290,900),(262,905),(251,931),(239,921),(222,922),(205,928),(176,928),(174,968),(163,972),(154,960),(146,925),(146,905),(144,880)],fill=255)
testa=nd.binary_fill_holes((np.array(P)>0)&((M('delfino')>.5)|(visa>0))); lab,n=nd.label(testa); testa=lab==1+np.argmax(nd.sum(testa,lab,range(1,n+1)))
salva('delfino',met(D,al(testa.astype(float),b)),b,(46,-48))
par={'ampolla':(1,.55,.80,.10,(.93,.95,.93)),'insegna':(23,.5,.95,0,(1,1,1)),'mancia':(31,1,.8,.1,(.92,.9,.86)),'cartelli':(41,1,.8,.05,(.62,.62,.62))}
for n,(s,f,sa,l,ti) in par.items(): salva(n,dipingi(Image.open(f'det/{n}.png'),s,f,sa,l,ti),q=90,d=(-26,0) if n=='insegna' else (0,0))
# i pezzi grandi del retro e le frecce: seconda mano, più cupa e con il volume, per stare accanto alla stanza dipinta
P2={'b-muro':dict(seme=71,sat=.72,tinta=(.74,.74,.82),volume=.2,cupo=.9),'b-arredo':dict(seme=73,sat=.62,tinta=(.78,.74,.8),volume=.4,cupo=.82),'b-losco':dict(seme=9,sat=.6,tinta=(.80,.80,.88),volume=.5,cupo=.95),
 'b-losco-palpebre':dict(seme=9,sat=.6,tinta=(.80,.80,.88),volume=0,cupo=.95),'b-tavolo':dict(seme=75,sat=.66,tinta=(.84,.82,.84),volume=.4,cupo=.85),'b-robot':dict(seme=79,sat=.62,tinta=(.74,.76,.84),volume=.5,cupo=.84),
 'b-leggio':dict(seme=81,sat=.66,tinta=(.82,.78,.8),volume=.4,cupo=.82),'b-globo':dict(seme=83,sat=.85,tinta=(.9,.86,.98),volume=.3,cupo=.92),'b-freccia':dict(seme=61,sat=.85,tinta=(.9,.88,.9),volume=.3,cupo=.9),
 'a-freccia':dict(seme=61,sat=.85,tinta=(.9,.88,.9),volume=.3,cupo=.9),'b-lampada':dict(seme=77,sat=.75,tinta=(.9,.9,.88),volume=.35,cupo=.9)}
for n,k in P2.items(): salva(n,dipingi2(Image.open(f'det/{n}.png'),**k),q=90)
# gli sgabelli del retro sono quelli veri del banco, ritagliati dalla stanza dipinta e spostati
for n,src,(tx,ty) in (('b-sgabello1','sgabello3',(197,1076)),('b-sgabello2','sgabello1',(545,1046))):
    m=M(src) if False else np.array(Image.open(f'masch/{src}.png').convert('L')).astype(float)/255; ys,xs=np.where(m>.5); bx=(max(0,xs.min()-6),max(0,ys.min()-6),xs.max()+7,ys.max()+7)
    im=met(Image.open('su/base.png').crop((bx[0]*2,bx[1]*2,bx[2]*2,bx[3]*2)),al(m,bx)); salva(n,im,bx,(tx-(xs.min()+xs.max())/2,ty-ys.max()))
salva('b-luce',Image.open('det/b-luce.png').convert('RGBA'),q=80)
from PIL import ImageOps
Sb=Image.open('spr/stanza-b.png').convert('RGB').resize((W*2,H*2),Image.LANCZOS).filter(ImageFilter.UnsharpMask(2,60,2))
salva('b-stanza',met(Sb,bordo('masch/piano-stanza.png')[:,::-1]),q=80)
for n in ('pianeta','navetta'): dipingi(Image.open(f'det/{n}.png'),5,.8,.8,.1,(.9,.9,.95)).save(f'{A}/sprite/{n}.webp',quality=86)
# cielo
h,w=1600,1000; rg=np.random.default_rng(3); neb=nd.gaussian_filter(rg.normal(size=(h,w)),90); neb/=neb.std(); ne2=nd.gaussian_filter(rg.normal(size=(h,w)),40); ne2/=ne2.std()
ci=np.array([8,10,24.])+np.clip(neb,0,3)[...,None]*np.array([5,9,20])+np.clip(-neb+.3*ne2,0,3)[...,None]*np.array([9,3,16])+np.clip(ne2,0,3)[...,None]*np.array([1.5,2.5,5])
st=np.zeros((h,w)); 
for _ in range(620): st[rg.integers(2,h-2),rg.integers(2,w-2)]=rg.random()**3*1.0+.15
for _ in range(34):
    y,x=rg.integers(9,h-9),rg.integers(9,w-9); st[y,x]=5; 
glow=nd.gaussian_filter(st,.75)*5.2+nd.gaussian_filter(st,3)*9
Image.fromarray((ci+glow.clip(0,1)[...,None]*np.array([225,232,255])).clip(0,255).astype(np.uint8)).save(A+'/cielo.webp',quality=82,method=6)
css=['/* Generato da arte/esporta2.py: dove sta ogni livello sulla stanza (768x1376) e quanto e\' vicino (--z). */']
for n,(x,y,ww,hh) in pos.items(): css.append(f'.s-{n} {{ left: {x/W*100:.3f}%; top: {y/H*100:.3f}%; width: {ww/W*100:.3f}%; --z: {z(n)}; }}')
css.append('/* una lampadina del banco, appesa anche nel retro */\n.s-b-lampada2 { left: 71.200%; top: 13.000%; width: 3.971%; --z: 1.05; }')
open(A+'/../scena.css','w').write('\n'.join(css)+'\n')
if os.path.exists(A+'/bar.webp'): os.remove(A+'/bar.webp')
# bisca: il losco grande
for n in ('losco','losco-palpebre'):
    i=dipingi2(Image.open(f'det/{n}-grande.png'),seme=9,forza=1.6,sat=.62,tinta=(.84,.84,.9),volume=.5 if n=='losco' else 0,cupo=.95); i.save(f'{A}/bisca/{n}.webp',quality=88,method=6)
dipingi2(Image.open('det/robot-grande.png'),seme=79,forza=1.5,sat=.62,tinta=(.74,.76,.84),volume=.5,cupo=.86).save(f'{A}/bisca/robot.webp',quality=88,method=6)
i=Image.open('su/den4x.png').convert('RGB').resize((600,1290),Image.LANCZOS); i.save(A+'/bisca/fondo.webp',quality=76,method=6)
dipingi(Image.open('vet/tavolo.png'),51,1.1,.8,.0,(.82,.82,.84)).save(A+'/bisca/tavolo.webp',quality=82,method=6)
LA=('insegna','stanza','cartelli','banco','barista-idle','cassa','tazza','mancia','ampolla','delfino','a-freccia','gatto','tavolino','lampada1','lampada2')
LB=('b-stanza','b-muro','b-arredo','b-losco','b-tavolo','b-luce','b-sgabello1','b-robot','b-leggio','b-sgabello2','b-globo','b-freccia','b-lampada')
def comp(L,px=0,py=0):
    C=Image.open(A+'/cielo.webp').convert('RGBA').resize((W*2,round(1600*W*2/1000))).crop((0,0,W*2,H*2)); C=Image.alpha_composite(Image.new('RGBA',C.size,(8,10,24,255)),C)
    for n in L:
        x,y,*_=pos[n]; X,Y=round((x+px*z(n))*2),round((y+py*z(n))*2); im=Image.open(f'{A}/sprite/{n}.webp').convert('RGBA'); t=Image.new('RGBA',C.size,(0,0,0,0)); t.paste(im,(X,Y)); C.alpha_composite(t)
    return C.convert('RGB')
F=Image.new('RGB',(1536,1376)); F.paste(comp(LA).resize((768,1376),Image.LANCZOS),(0,0)); F.paste(comp(LB).resize((768,1376),Image.LANCZOS),(768,0)); F.save('sprite/z3.jpg',quality=90)
import json; json.dump(pos,open('pos.json','w'))
