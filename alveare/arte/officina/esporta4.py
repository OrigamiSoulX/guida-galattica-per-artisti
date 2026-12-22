# Livelli della stanza, versione definitiva: i due lati vengono da immagini dipinte nello stesso stile (../sorgenti).
# Ogni pezzo e' ritagliato con la sua sagoma; scena.css dice dove sta e quanto e' vicino, tocchi.json dove si tocca.
import os, json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageOps
from scipy import ndimage as nd
from scipy.spatial import ConvexHull
W,H=1536,2752; FW,FH=1530,2720; A='/home/user/guida-galattica-per-artisti/alveare/assets'; os.makedirs(A+'/sprite',exist_ok=True)
Z={'stanza':0,'insegna':.12,'banco':.34,'cassa':.36,'tazza':.38,'mancia':.44,'guida':.46,'a-freccia':.62,'ampolla':.7,'tappeto':.76,'tavolino':.74,'lampada1':1.15,'lampada2':1.0,
   'b-stanza':0,'b-losco':.4,'b-robot':.42,'b-tavolo':.5,'b-leggio':.5,'b-sgabello1':.6,'b-sgabello2':.6,'b-globo':.8,'b-freccia':.9,'b-lampada':1.1}
z=lambda n:.34 if n.startswith('barista') else Z[n]
arr=lambda i:np.array(i.convert('RGB')).astype(float); su=lambda p:Image.open(p).convert('RGB').resize((W,H),Image.LANCZOS); m1=lambda n:np.array(Image.open(f'masch/{n}.png').convert('L')).astype(float)/255
met=lambda rgb,a:Image.fromarray(np.dstack([np.clip(rgb,0,255),np.clip(a,0,1)*255]).astype(np.uint8),'RGBA')
pos={}; fatti=set()
def salva(n,im,d=(0,0),q=90):
    b=im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox(); c=im.crop(b); c.save(f'{A}/sprite/{n}.webp',quality=q,method=5,alpha_quality=92); pos[n]=(b[0]+d[0],b[1]+d[1],c.width,c.height); fatti.add(n)
def poli(ps,s=1,dim=(W,H)):
    m=Image.new('L',(dim[0]*2,dim[1]*2),0); ImageDraw.Draw(m).polygon([(x*2*s,y*2*s) for x,y in ps],fill=255); return np.array(m.resize(dim,Image.LANCZOS)).astype(float)/255
def pulisci(a,quota=.04,buchi=True):
    b=nd.binary_closing(a>.5,iterations=2); b=nd.binary_fill_holes(b) if buchi else b; lab,k=nd.label(b); s=nd.sum(b,lab,range(1,k+1)); b=np.isin(lab,1+np.where(s>s.max()*quota)[0]); return np.maximum(a*b,nd.gaussian_filter(nd.binary_erosion(b,iterations=2).astype(float),1.2))
def pieno(im,x,y):  # da un riquadro dell'immagine 1530x2720 alla scena intera
    F=Image.new(im.mode,(FW,FH)); F.paste(im,(x,y)); return F.resize((W,H),Image.LANCZOS)
B=arr(Image.open('gen/banco-su.png')); G=arr(Image.open('gen/bancone-su.png'))
# ---- lato A: bancone (con sgabelli), poi le cose che ci stanno sopra
o=(700,1350); P=lambda ps:poli([(x+o[0],y+o[1]) for x,y in ps])
bm=np.maximum.reduce([P([(86,180),(228,102),(612,323),(612,288),(645,269),(755,330),(753,366),(790,384),(812,404),(816,454),(837,466),(837,797),(732,859),(108,500),(108,300),(60,274),(40,242),(38,222),(50,207),(86,198)]),P([(55,424),(66,416),(108,430),(108,500),(84,480),(84,517),(54,517)]),P([(646,790),(684,810),(684,879),(646,879)])]+[pulisci(m1('sam-'+n),.03,False) for n in ('sga','sgb','sgc')])
# tra le gambe degli sgabelli e sotto la sbarra di sinistra si deve vedere il pavimento della stanza
bm*=1-P([(84,300),(108,312),(108,428),(84,414)])*(1-m1('sam-sga'))
salva('banco',met(G,bm))
bq={}
for n in ('idle','listen','think','happy','unsure','care'):
    im=Image.open('gen/banco2.png').convert('RGB').crop((506,880,1530,1904)) if n=='idle' else Image.open(f'gen/p-{n}.png').convert('RGB'); a=pieno(Image.open(f'masch/n-q-{n}.png').convert('L'),506,880); bq[n]=np.array(a).astype(float)/255; salva('barista-'+n,met(arr(pieno(im,506,880)),bq[n]))
salva('cassa',met(B,m1('n-cassa'))); salva('tazza',met(B,m1('n-tazza'))); salva('mancia',met(B,m1('n-mancia')),(-95,-54))
g=Image.open('gen/guida.png').convert('RGBA'); g=g.crop(g.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox()); gw=158; g=g.resize((gw,round(gw*g.height/g.width)),Image.LANCZOS); g.save(f'{A}/sprite/guida.webp',quality=92,method=5); GP=(1128,1800-g.height); pos['guida']=(*GP,g.width,g.height); fatti.add('guida')
im=m1('n-insegna'); I=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(I)
for x in (962,1160,1358):
    y=int(np.where(im[:,x]>.5)[0].max()); d.rectangle([x-7,y-12,x+7,y+46+(x-962)*.04],fill=(58,62,76,255),outline=(16,14,22,255),width=3)
I.alpha_composite(met(B,im)); salva('insegna',I)
am=np.array(pieno(Image.fromarray((pulisci(m1('sam-ampolla3'))*255).astype(np.uint8)),0,1440)).astype(float)/255; salva('ampolla',met(arr(pieno(Image.open('gen/ampolla3.png').convert('RGB'),0,1440)),am)); salva('a-freccia',met(B,m1('n-freccia')))
# il tavolino sta dietro al rotolo del tappeto, accanto all'ampolla: un po' piu' piccolo perche' e' piu' lontano
T=met(B,m1('n-tavolino')); T=T.crop(T.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox()); T=T.resize((round(T.width*.84),round(T.height*.84)),Image.LANCZOS); TP=(664-T.width//2,2154-T.height); T.save(f'{A}/sprite/tavolino.webp',quality=90,method=5); pos['tavolino']=(*TP,T.width,T.height); fatti.add('tavolino')
for n,cx,top,y1 in (('lampada1',1130,372,834),('lampada2',1423,548,968)):
    L=met(B,m1('n-'+n)); K=Image.new('RGBA',(W,H),(0,0,0,0)); ImageDraw.Draw(K).line([(cx,top-70),(cx,y1)],fill=(24,21,28,255),width=6); K.alpha_composite(L); salva(n,K)
ta=pieno(Image.open('gen/tappeto.png').convert('RGB'),320,1600); tm=np.array(pieno(Image.fromarray((pulisci(m1('sam-tappeto'),.01)*255).astype(np.uint8)),320,1600)).astype(float)/255; salva('tappeto',met(arr(ta),tm))
# stanza: muri arredati, pavimento esatto, ombre morbide sotto le cose
S=arr(su('gen/arredo-a.png')); F=arr(su('gen/banco-stanza2.png')); r=np.array(Image.open('masch/pavimento-a.png').resize((W,H),Image.LANCZOS)).astype(float)[...,None]/255; S=S*(1-r)+F*r
om=Image.new('L',(W,H),0); d=ImageDraw.Draw(om); el=lambda x,y,a,b,v:d.ellipse([x-a,y-b,x+a,y+b],fill=v)
el(478,2140,205,72,150); el(178,2098,62,26,140); el(664,2128,108,40,150)
for x,y in ((838,1965),(1022,2084),(1222,2210)): el(x-6,y,88,40,120)
d.polygon([(780,1838),(1440,2216),(1400,2262),(740,1872)],fill=140)
sh=nd.gaussian_filter(np.array(om).astype(float)/255,13); sh=np.maximum(sh,.62*nd.gaussian_filter(np.roll(np.roll(tm,16,0),-12,1),9)); S=S*(1-(sh*r[...,0])[...,None]*np.array([.62,.60,.50]))
bordo=lambda f:np.clip((nd.gaussian_filter(np.array(Image.open(f).convert('L').resize((W,H),Image.BICUBIC)).astype(float)/255,1.1)-.5)*2.6+.5,0,1)
sg=bordo('masch/piano-stanza.png').copy(); yy,xx=np.mgrid[0:H,0:W]
def cavi(im,dx):
    q=(xx>1036)&(yy>2168+(W-xx)*.57)&(yy<2490) if dx else (xx<500)&(yy>2168+xx*.57)&(yy<2490); c=q&(im.max(2)>62); lab,k=nd.label(nd.binary_closing(c,iterations=3)); s=nd.sum(c,lab,range(1,k+1)); return nd.gaussian_filter(nd.binary_dilation(np.isin(lab,1+np.where(s>350)[0]),iterations=3).astype(float),1)
base=np.where(yy>2160,0,1); sg=np.maximum(np.maximum(sg*(base|(sg>0)&(yy<2170+xx*.6)*1),0),cavi(S,False)); salva('stanza',met(S,sg),q=84)
# ---- lato B: stanza arredata; luci e ombre delle cose vengono dal confronto fra stanza piena e stanza vuota
NB=['b-losco','b-tavolo','b-sgabello1','b-robot','b-leggio','b-sgabello2','b-globo','b-freccia','b-lampada']
R=arr(Image.open('gen/retro-su.png')); V=arr(Image.open('gen/vuoto-su.png')); N=arr(su('gen/arredo-b.png')); mk={n:m1(n) for n in NB}; e=Image.new('L',(W,H),0); d=ImageDraw.Draw(e); d.ellipse([1058,1293,1094,1329],fill=255); d.rectangle([1070,1320,1083,1352],fill=255); mk['b-robot']=np.maximum(mk['b-robot'],nd.gaussian_filter(np.array(e).astype(float)/255,1)*(np.array(Image.open('gen/diff.png')).astype(float)/255>.4)); cose=np.maximum.reduce(list(mk.values()))
D0=nd.binary_dilation(np.array(Image.open('gen/diff.png'))>127,iterations=4); t=nd.gaussian_filter((D0&~nd.binary_dilation(cose>.15,iterations=6)).astype(float),2.5)[...,None]
rap=np.dstack([nd.gaussian_filter(R[...,c],8)/(nd.gaussian_filter(V[...,c],8)+4) for c in range(3)]).clip(.35,1.9); sb=np.maximum(bordo('masch/piano-stanza.png')[:,::-1],cavi(N,True)); salva('b-stanza',met(N*(1+(rap-1)*t),sb),q=84)
liscia=lambda a:np.clip((nd.gaussian_filter(a,1.8)-.52)*2.2+.5,0,1)   # bordi netti ma senza dentini
for n in NB: salva(n,met(R,liscia(mk[n])))
for n in ('tris','latta2'): Image.open(f'gen/{n}.png').convert('RGB').resize((1080,1920),Image.LANCZOS).save(f'{A}/bisca/{n[:5]}.webp',quality=84,method=6)
for f in os.listdir(A+'/sprite'):
    if f[:-5] not in fatti and f not in ('pianeta.webp','navetta.webp'): os.remove(f'{A}/sprite/{f}'); print('tolto',f)
css=['/* Generato da arte/officina/esporta4.py: dove sta ogni livello sulla stanza (768x1376) e quanto e\' vicino (--z). */']+[f'.s-{n} {{ left: {x/W*100:.3f}%; top: {y/H*100:.3f}%; width: {w/W*100:.3f}%; --z: {z(n)}; }}' for n,(x,y,w,h) in pos.items()]
open(A+'/../scena.css','w').write('\n'.join(css)+'\n')
def giro(ms,d=(0,0)):
    m=np.maximum.reduce(ms)>.5; ys,xs=np.where(m^nd.binary_erosion(m)); p=np.c_[xs,ys][::7].astype(float); h=p[ConvexHull(p).vertices]; c=h.mean(0); h=(c+(h-c)*1.05+np.array(d))/2; h=h[::max(1,len(h)//22)]; x0,y0=h.min(0); x1,y1=h.max(0)
    return dict(d='M'+' L'.join(f'{x:.0f} {y:.0f}' for x,y in h)+' Z',spot=(x0/768*100,y0/1376*100,(x1-x0)/768*100,(y1-y0)/1376*100))
gm=np.zeros((H,W)); gm[GP[1]:GP[1]+g.height,GP[0]:GP[0]+g.width]=np.array(g.getchannel('A'))/255
json.dump({'den':giro([mk['b-losco'],mk['b-tavolo']]),'quiz':giro([mk['b-robot'],mk['b-leggio']]),'spark':giro([mk['b-globo']]),'back':giro([mk['b-freccia']]),'curio':giro([am]),'turn':giro([m1('n-freccia')]),'till':giro([m1('n-cassa')]),'talk':giro([bq['idle']]),'guide':giro([gm]),'nap':giro([tm])},open('tocchi.json','w'))
json.dump(pos,open('pos4.json','w'))
LA=['insegna','stanza','banco','barista-idle','cassa','tazza','mancia','guida','ampolla','a-freccia','tavolino','tappeto','lampada1','lampada2']; LB=['b-stanza','b-losco','b-tavolo','b-sgabello1','b-robot','b-leggio','b-sgabello2','b-globo','b-freccia','b-lampada']
def comp(L):
    C=Image.open(A+'/cielo.webp').convert('RGBA').resize((1720,H)).crop((0,0,W,H))
    for n in L: C.alpha_composite(Image.open(f'{A}/sprite/{n}.webp').convert('RGBA'),tuple(int(v) for v in pos[n][:2]))
    return C.convert('RGB')
F=Image.new('RGB',(W*2,H)); F.paste(comp(LA),(0,0)); F.paste(comp(LB),(W,0)); F.save('gen/finale.png'); F.resize((1536,1376),Image.LANCZOS).save('sprite/z6.jpg',quality=91)
