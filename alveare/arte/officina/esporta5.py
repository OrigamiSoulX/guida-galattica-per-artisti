# Livelli della stanza, versione definitiva: i due lati vengono da immagini dipinte nello stesso stile (../sorgenti).
# Ogni pezzo e' ritagliato con la sua sagoma; scena.css dice dove sta e quanto e' vicino, tocchi.json dove si tocca.
import os, json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageOps
from scipy import ndimage as nd
from scipy.spatial import ConvexHull
W,H=1536,2752; FW,FH=1530,2720; A='/home/user/guida-galattica-per-artisti/alveare/assets'; os.makedirs(A+'/sprite',exist_ok=True)
Z={'stanza':0,'insegna':.12,'banco':.34,'cassa':.36,'tazza':.38,'mancia':.44,'guida':.46,'a-freccia':.6,'tappeto':.68,'ampolla':.7,'tavolino':.7,'gatto':.7,'b-cane':.86,'b-cane-dorme':.86,'lampada1':1.15,'lampada2':1.0,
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
am=np.array(pieno(Image.fromarray((pulisci(m1('sam-ampolla3'))*255).astype(np.uint8)),0,1440)).astype(float)/255; AD=(-40,-28); AI=arr(pieno(Image.open('gen/ampolla3.png').convert('RGB'),0,1440))
# dove il cartello copriva il vetro si copia la spalla destra, specchiata: l'ampolla e' simmetrica
cx=480; my,mx=np.mgrid[1700:1900,215:330]; sp=2*cx-mx; buco=(am[my,mx]<.5)&(am[my,sp]>.5); f_=nd.binary_dilation(buco,iterations=5)&(am[my,sp]>.02)
AI[my[f_],mx[f_]]=AI[my[f_],sp[f_]]; am[my[f_],mx[f_]]=am[my[f_],sp[f_]]; print('spalla rifatta',int(f_.sum())); salva('ampolla',met(AI,am),AD)
def messo(im,k,piede):   # ritaglia, scala e appoggia: piede = punto a terra (centro in basso)
    c=im.crop(im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox()); c=c.resize((round(c.width*k),round(c.height*k)),Image.LANCZOS); return c,(round(piede[0]-c.width/2),round(piede[1]-c.height))
def posa(n,im,k,piede,q=90):
    c,p=messo(im,k,piede); c.save(f'{A}/sprite/{n}.webp',quality=q,method=5,alpha_quality=92); pos[n]=(*p,c.width,c.height); fatti.add(n); return c,p
fr,frp=posa('a-freccia',met(B,m1('n-freccia')),.82,(154,1996))
T,TP=posa('tavolino',met(B,m1('n-tavolino')),.78,(650,2166)); gt,gp=posa('gatto',met(B,m1('n-gatto')),.97,(552,2352))
for n,cx,top,y1 in (('lampada1',1130,372,834),('lampada2',1423,548,968)):
    L=met(B,m1('n-'+n)); K=Image.new('RGBA',(W,H),(0,0,0,0)); ImageDraw.Draw(K).line([(cx,top-70),(cx,y1)],fill=(24,21,28,255),width=6); K.alpha_composite(L); salva(n,K)
TS=(30,18); ta=Image.open('gen/tappeto2.png').convert('RGB'); tm=np.array(pieno(Image.fromarray((pulisci(m1('sam-tappeto2'),.004)*255).astype(np.uint8)),0,1480)).astype(float)/255; salva('tappeto',met(arr(pieno(ta,0,1480)),tm),TS); tm=np.roll(np.roll(tm,TS[1],0),TS[0],1)
t_=Image.open(f'{A}/sprite/tappeto.webp').convert('RGBA'); x0,y0,_,_=pos['tappeto']; o2=Image.new('L',t_.size,0); d=ImageDraw.Draw(o2)
for x,y,a,b,v in ((430,2118,178,66,165),(644,2138,104,38,165),(548,2300,150,58,120)): d.ellipse([x-a-x0,y-b-y0,x+a-x0,y+b-y0],fill=v)
o2=nd.gaussian_filter(np.array(o2).astype(float)/255,11)[...,None]*np.array([.62,.62,.5]); ar=np.array(t_).astype(float); ar[...,:3]*=1-o2; Image.fromarray(ar.astype(np.uint8),'RGBA').save(f'{A}/sprite/tappeto.webp',quality=90,method=5,alpha_quality=92)
# stanza: muri arredati, pavimento esatto, ombre morbide sotto le cose
S=arr(su('gen/arredo-a.png')); F=arr(su('gen/banco-stanza2.png')); r=np.array(Image.open('masch/pavimento-a.png').resize((W,H),Image.LANCZOS)).astype(float)[...,None]/255; S=S*(1-r)+F*r
om=Image.new('L',(W,H),0); d=ImageDraw.Draw(om); el=lambda x,y,a,b,v:d.ellipse([x-a,y-b,x+a,y+b],fill=v)
el(154,1986,50,20,150)
for x,y in ((838,1965),(1022,2084),(1222,2210)): el(x-6,y,88,40,120)
d.polygon([(780,1838),(1440,2216),(1400,2262),(740,1872)],fill=140)
sh=nd.gaussian_filter(np.array(om).astype(float)/255,13); sh=np.maximum(sh,.62*nd.gaussian_filter(np.roll(np.roll(tm,14,0),-10,1),9)); S=S*(1-(sh*r[...,0])[...,None]*np.array([.62,.60,.50]))
bordo=lambda f:np.clip((nd.gaussian_filter(np.array(Image.open(f).convert('L').resize((W,H),Image.BICUBIC)).astype(float)/255,1.1)-.5)*2.6+.5,0,1)
sg=bordo('masch/piano-stanza.png').copy(); yy,xx=np.mgrid[0:H,0:W]
def cavi(im,dx):
    q=(xx>1036)&(yy>2168+(W-xx)*.57)&(yy<2490) if dx else (xx<500)&(yy>2168+xx*.57)&(yy<2490); c=q&(im[...,:2].max(2)>62); lab,k=nd.label(nd.binary_closing(c,iterations=3)); s=nd.sum(c,lab,range(1,k+1)); return nd.gaussian_filter(nd.binary_dilation(np.isin(lab,1+np.where(s>350)[0]),iterations=3).astype(float),1)
base=np.where(yy>2160,0,1); sg=np.maximum(np.maximum(sg*(base|(sg>0)&(yy<2170+xx*.6)*1),0),cavi(S,False)); salva('stanza',met(S,sg),q=84)
# ---- lato B: stanza arredata; luci e ombre delle cose vengono dal confronto fra stanza piena e stanza vuota
NB=['b-losco','b-tavolo','b-sgabello1','b-robot','b-leggio','b-sgabello2','b-globo','b-freccia','b-lampada']
R2=arr(Image.open('gen/retro2-su.png'))
R=arr(Image.open('gen/retro-su.png')); V=arr(Image.open('gen/vuoto-su.png')); N=arr(su('gen/arredo-b.png')); mk={n:m1(n) for n in NB}; e=Image.new('L',(W,H),0); d=ImageDraw.Draw(e); d.ellipse([1058,1293,1094,1329],fill=255); d.rectangle([1070,1320,1083,1352],fill=255); mk['b-robot']=np.maximum(mk['b-robot'],nd.gaussian_filter(np.array(e).astype(float)/255,1)*(np.array(Image.open('gen/diff.png')).astype(float)/255>.4)); mk['b-tavolo']=pulisci(m1('sam-b-tavolo2')); mk['b-leggio']=pulisci(m1('sam-b-leggio2')); fermi=('b-losco','b-tavolo','b-robot','b-leggio','b-lampada'); cose=np.maximum.reduce([mk[n] for n in fermi])
for dietro,davanti in (('b-losco','b-tavolo'),('b-robot','b-leggio')): mk[dietro]=np.maximum(mk[dietro],0)*(1-mk[davanti])
D0=nd.binary_dilation(nd.gaussian_filter(np.abs(R2-V).max(2),2)>26,iterations=4); t=nd.gaussian_filter((D0&~nd.binary_dilation(cose>.15,iterations=6)).astype(float),2.5)[...,None]
rap=np.dstack([nd.gaussian_filter(R2[...,c],8)/(nd.gaussian_filter(V[...,c],8)+4) for c in range(3)]).clip(.35,1.9); sb=np.maximum(bordo('masch/piano-stanza.png')[:,::-1],cavi(N,True)); NN=N*(1+(rap-1)*t); PB={'b-sgabello1':(372,2142),'b-sgabello2':(1098,2092),'b-globo':(628,2352),'b-freccia':(1296,2240),'b-cane':(934,2352)}
om=Image.new('L',(W,H),0); d=ImageDraw.Draw(om)
for (x,y),a,b in ((PB['b-sgabello1'],84,38),(PB['b-sgabello2'],84,38),(PB['b-globo'],100,38),(PB['b-freccia'],58,24)): d.ellipse([x-a-8,y-b-14,x+a-8,y+b-14],fill=150)
vis=np.clip(1-cose,0,1); sh=nd.gaussian_filter(np.array(om).astype(float)/255,12); NN=NN*(1-sh[...,None]*np.array([.62,.60,.50])); gx,gy=PB['b-globo']; al=np.exp(-(((xx-gx)/250)**2+((yy-gy+20)/120)**2))[...,None]; NN=NN+al*np.array([46,10,64])*(NN.mean(2,keepdims=True)/140).clip(0,1); salva('b-stanza',met(NN,sb),q=84)
liscia=lambda a:np.clip((nd.gaussian_filter(a,1.8)-.52)*2.2+.5,0,1)   # bordi netti ma senza dentini
for n in fermi: salva(n,met(R2,liscia(mk[n])))
for n in ('b-sgabello1','b-sgabello2','b-globo','b-freccia'): posa(n,met(R,liscia(mk[n])),1,PB[n])
# il cane va e viene: la sua ombra sta nel suo livello, non sul pavimento
def con_ombra(n,f,k,piede,a,b,dx=0):
    c,p=messo(Image.open(f).convert('RGBA'),k,piede); m=70; F=Image.new('RGBA',(c.width+2*m,c.height+2*m),(0,0,0,0)); e=Image.new('L',F.size,0); X,Y=F.width/2+dx,m+c.height-b*.75; ImageDraw.Draw(e).ellipse([X-a,Y-b,X+a,Y+b],fill=150)
    F.paste((10,7,20),(0,0,*F.size),Image.fromarray(nd.gaussian_filter(np.array(e).astype(float),11).astype(np.uint8))); F.alpha_composite(c,(m,m)); bb=F.getchannel('A').point(lambda v:255 if v>6 else 0).getbbox(); F=F.crop(bb); F.save(f'{A}/sprite/{n}.webp',quality=91,method=5,alpha_quality=92); pos[n]=(p[0]-m+bb[0],p[1]-m+bb[1],F.width,F.height); fatti.add(n)
con_ombra('b-cane','gen/cane.png',292/690,PB['b-cane'],128,42,16); con_ombra('b-cane-dorme','gen/dorme.png',.325,(958,2352),150,50)
# la nuotata: due fotogrammi allineati sul casco, stesso ritaglio
a1,a2=[Image.open(f'gen/nuota{k}.png').convert('RGBA') for k in (1,2)]; grg=lambda i:np.array(i.convert('RGBA')).astype(float)[40:480:2,680:1090:2,:3].mean(2)*(np.array(i)[40:480:2,680:1090:2,3]>20)
F1=np.fft.fft2(grg(a1)); F2=np.fft.fft2(grg(a2)); cc=np.fft.ifft2(F1*np.conj(F2)).real; dy,dx=np.unravel_index(cc.argmax(),cc.shape); dy,dx=[2*(v-n if v>n/2 else v) for v,n in ((dy,cc.shape[0]),(dx,cc.shape[1]))]; print('fotogrammi: scarto',dx,dy)
b2=Image.new('RGBA',a1.size,(0,0,0,0)); b2.paste(a2,(dx,dy)); P1,P2=[np.array(i).astype(float)/255 for i in (a1,b2)]; tt=np.clip((np.arange(P1.shape[0])-478)/12,0,1)[:,None,None]*np.clip((np.arange(P1.shape[1])[None,:]-np.where(np.arange(P1.shape[0])[:,None]<600,262,205))/20,0,1)[...,None]   # sopra il primo, sotto le zampe del secondo
Al=P1[...,3:]*(1-tt)+P2[...,3:]*tt; Co=(P1[...,:3]*P1[...,3:]*(1-tt)+P2[...,:3]*P2[...,3:]*tt)/np.maximum(Al,1e-4); b2=Image.fromarray((np.concatenate([Co,Al],2)*255).clip(0,255).astype(np.uint8),'RGBA'); ba,bb=a1.getbbox(),b2.getbbox(); bx=(min(ba[0],bb[0]),min(ba[1],bb[1]),max(ba[2],bb[2]),max(ba[3],bb[3]))
for k,i in ((1,a1),(2,b2)): c=i.crop(bx); c.resize((420,round(420*c.height/c.width)),Image.LANCZOS).save(f'{A}/sprite/cane-nuota{k}.webp',quality=90,method=5); fatti.add(f'cane-nuota{k}')
pos.pop('cane-nuota1',None)
for n in ('tris','latta2'): Image.open(f'gen/{n}.png').convert('RGB').resize((1080,1920),Image.LANCZOS).save(f'{A}/bisca/{n[:5]}.webp',quality=84,method=6)
for f in os.listdir(A+'/sprite'):
    if f[:-5] not in fatti and f not in ('pianeta.webp','navetta.webp'): os.remove(f'{A}/sprite/{f}'); print('tolto',f)
css=['/* Generato da arte/officina/esporta5.py: dove sta ogni livello sulla stanza (768x1376) e quanto e\' vicino (--z). */']+[f'.s-{n} {{ left: {x/W*100:.3f}%; top: {y/H*100:.3f}%; width: {w/W*100:.3f}%; --z: {z(n)}; }}' for n,(x,y,w,h) in pos.items()]
open(A+'/../scena.css','w').write('\n'.join(css)+'\n')
def giro(ms,d=(0,0)):
    m=np.maximum.reduce(ms)>.5; ys,xs=np.where(m^nd.binary_erosion(m)); p=np.c_[xs,ys][::7].astype(float); h=p[ConvexHull(p).vertices]; c=h.mean(0); h=(c+(h-c)*1.05+np.array(d))/2; h=h[::max(1,len(h)//22)]; x0,y0=h.min(0); x1,y1=h.max(0)
    return dict(d='M'+' L'.join(f'{x:.0f} {y:.0f}' for x,y in h)+' Z',spot=(x0/768*100,y0/1376*100,(x1-x0)/768*100,(y1-y0)/1376*100))
gm=np.zeros((H,W)); gm[GP[1]:GP[1]+g.height,GP[0]:GP[0]+g.width]=np.array(g.getchannel('A'))/255
def intera(n):
    m=np.zeros((H,W)); x,y,w,h=[int(v) for v in pos[n]]; a=np.array(Image.open(f'{A}/sprite/{n}.webp').convert('RGBA').resize((w,h)))[...,3]/255; X0,Y0=max(0,x),max(0,y); m[Y0:y+h,X0:x+w]=a[Y0-y:,X0-x:]; return m
json.dump({'den':giro([mk['b-losco'],mk['b-tavolo']]),'quiz':giro([mk['b-robot'],mk['b-leggio']]),'spark':giro([intera('b-globo')]),'back':giro([intera('b-freccia')]),'curio':giro([intera('ampolla')]),'turn':giro([intera('a-freccia')]),'dog':giro([intera('b-cane')]),'nap':giro([intera('b-cane-dorme')]),'till':giro([m1('n-cassa')]),'talk':giro([bq['idle']]),'guide':giro([gm]),'nap':giro([tm])},open('tocchi.json','w'))
json.dump(pos,open('pos5.json','w'))
LA=['insegna','stanza','banco','barista-idle','cassa','tazza','mancia','guida','a-freccia','tappeto','ampolla','tavolino','gatto','lampada1','lampada2']; LB=['b-stanza','b-losco','b-tavolo','b-sgabello1','b-robot','b-leggio','b-sgabello2','b-freccia','b-globo','b-cane','b-lampada']
def comp(L):
    C=Image.open(A+'/cielo.webp').convert('RGBA').resize((1720,H)).crop((0,0,W,H))
    for n in L: C.alpha_composite(Image.open(f'{A}/sprite/{n}.webp').convert('RGBA'),tuple(int(v) for v in pos[n][:2]))
    return C.convert('RGB')
F=Image.new('RGB',(W*2,H)); F.paste(comp(LA),(0,0)); F.paste(comp(LB),(W,0)); F.save('gen/finale.png'); F.resize((1536,1376),Image.LANCZOS).save('sprite/z8.jpg',quality=91)
