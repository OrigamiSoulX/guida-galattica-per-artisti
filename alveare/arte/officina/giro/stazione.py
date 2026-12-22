# Si lancia da arte/officina: python giro/stazione.py && python giro/tocchi.py (servono numpy, scipy, pillow, opencv).
import sys; sys.path.insert(0,'giro')
from monta import *
from scipy.spatial import ConvexHull
ma=lambda n:np.asarray(Image.open(f'giro/m/{n}.png')).astype(np.float32)/255
def guscio(n,apri=0):
    a=ma(n)>.5; a=nd.binary_opening(a,iterations=apri) if apri else a; ys,xs=np.where(a); h=ConvexHull(np.c_[xs,ys]); p=[tuple(map(float,(xs[i],ys[i]))) for i in h.vertices]; q,o=poli(p); Z=np.zeros((H,WW),np.float32); Z[o[1]:o[1]+q.shape[0],o[0]:o[0]+q.shape[1]]=q; return Z
def pieno(ps): q,o=poli(ps); Z=np.zeros((H,WW),np.float32); Z[o[1]:o[1]+q.shape[0],o[0]:o[0]+q.shape[1]]=q; return Z
g8=lambda a:Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8))
Image.fromarray((guscio('porta-pista',4)*255).astype(np.uint8)).save('giro/m/pp.png'); Image.fromarray((guscio('porta-bar',2)*255).astype(np.uint8)).save('giro/m/pb.png')
def prima(n): return Image.open(f'giro/sprite-prima/{n}.webp').convert('RGBA')
def tieni(n,i=None,q=90): i=i or prima(n); lavori.append(lambda:i.save(SP+n+'.webp',quality=q,method=4,alpha_quality=92)); return i
def allunga(n,px=70): # sotto, dove il mobile lo copriva, il corpo continua in ombra: si vede solo mentre si gira
    i=prima(n); a=np.asarray(i).astype(np.float32); h,w=a.shape[:2]; o=np.zeros((h+px,w,4),np.float32); o[:h]=a; op=a[...,3]>200
    for x in range(w):
        y=np.where(op[:,x])[0]
        if len(y) and y[-1]>h*.62 and (not n.startswith('barista') or a[y[-1]-6:y[-1]-2,x,:3].max()<92): b=y[-1]-3; k=np.arange(px); o[b:b+px,x,:3]=a[b,x,:3]*(.8-.5*k/px)[:,None]; o[b:b+px,x,3]=255
    j=Image.fromarray(o.astype(np.uint8),'RGBA'); tieni(n,j); r=riq(n); return [r[0],r[1],w,h+px]
# ================= A: il bar
Na=im('Na'); muro('a-muro-sx',Na,'a','x',luci=[('luce-bacheca','bacheca'),('luce-nido','nido')]); muro('a-muro-dx',Na,'a','y')
tp=np.asarray(prima('tappeto'))[...,3].astype(np.float32)/255; tr=riq('tappeto')
def om_tappeto(x0,y0,h,w): Z=np.zeros((h,w),np.float32); X,Y=tr[0]+M-x0-10,tr[1]-y0+14; Z[Y:Y+tp.shape[0],X:X+tp.shape[1]]=tp; return .6*nd.gaussian_filter(Z,9)
SG=[(1107,1962),(1285,2068),(1486,2190)]
pavimento('a-pavimento',Na,'a',[(154+M,1986,50,20,150)]+[(x-6,y,88,40,120) for x,y in SG]+[([(1010,1840),(1690,2215),(1660,2262),(985,1880)],135),([(236,1880),(530,1712),(590,1740),(290,1910)],120),([(921,1486),(1110,1375),(1160,1400),(960,1512)],110),([(1412,1650),(1852,1900),(1810,1922),(1376,1672)],110),(560,1660,52,24,120)],extra=om_tappeto); struttura('a')
A_=im('a')
lib=np.maximum(ma('libreria')*(np.mgrid[0:H,0:WW][0]>1000),np.maximum(ma('libreria')*(1-guscio('gabbia'))*(1-guscio('cupola')),0)); su=[(131,913),(232,968),(540,786),(474,744)]; lib=np.maximum(lib,pieno(su))
# il piano della libreria, dove c'erano gabbia e cupola, torna legno
a2=arr(A_); k=np.maximum(guscio('gabbia'),guscio('cupola')); k=nd.binary_dilation(k>.05,iterations=5)*pieno([(140,913),(232,963),(530,786),(474,750)]); leg=np.array([92,62,52.])+nd.gaussian_filter(np.random.default_rng(3).normal(0,1,(H,WW)),(1,10))[...,None]*14; a2=a2*(1-k[...,None])+leg*k[...,None]
scatola('libreria','a',Image.fromarray(a2.astype(np.uint8)),g8(lib),(240,1876),[(232,900),(232,968),(243,1880)],su,lambda X,Y:(0,X,590,Y,908))
def dipinta(n,s,img,mk,piede,z,b,q=90,**kw): r=salva(n,arr(img),mk,(DX[s],0),q=q); return figura(n,s,(piede[0]-M+DX[s],piede[1]),z,b,r=r,**kw)
dipinta('gabbia','a',A_,guscio('gabbia'),(308,850),908,(40,45,140)); dipinta('cupola','a',A_,guscio('cupola'),(420,790),908,(35,35,170))
nero=arr(A_).max(2); tu=ma('tubi')*(1-nd.binary_opening((nero<62)&(ma('tubi')>.3),iterations=3))
pan=np.maximum(ma('pannello'),pieno([(826,939),(889,976),(1068,862),(1010,834)])); pan*=1-pieno([(880,560),(1090,560),(1000,850),(985,866),(955,880),(905,905),(880,900)])*(1-pieno([(826,939),(889,976),(1068,862),(1010,834)]))
scatola('pannello','a',A_,g8(pan),(921,1481),[(889,976),(884,1139),(889,1197),(947,1318),(921,1322),(921,1481)],[(826,939),(889,976),(1068,862),(1010,834)],lambda X,Y:(0,X,10,Y,505))
dipinta('tubi','a',A_,tu,(935,890),505,(30,40,330))
scatola('scaffale','a',A_,g8(np.maximum(ma('scaffale'),0)),(1852,1892),[(1852,0),(1852,2700)],[(1412,785),(1852,1040),(1940,990),(1505,738)],lambda X,Y:(X-440,X,0,Y,850))
scatola('bancone','a',im('Nbancone'),g8(ma('bancone')),(1690,2205),[(1690,0),(1690,2700)],[(1052,1533),(1190,1457),(1836,1835),(1690,1922)],lambda X,Y:(X-638,X,Y-145,Y,283),retro=True)
BA=(1218,1826)
for n in ('idle','listen','think','happy','unsure','care'): figura('barista-'+n,'a',BA,0,(60,50,760),r=allunga('barista-'+n),c=f's-barista-{n} posa',posa=n)
def vecchia(n,s,piede,z=0,b=(20,20,300),**kw): tieni(n); d=DX['b'] if s=='b' else 0; r=riq(n); return figura(n,s,(piede[0]+d,piede[1]),z,b,r=[r[0]+d,*r[1:]],c=kw.pop('c',f's-{n}'),**kw)
vecchia('cassa','a',(945,1545),283,(50,45,230)); vecchia('tazza','a',(1029,1630),283,(14,14,70)); vecchia('mancia','a',(1109,1678),283,(14,14,80)); vecchia('guida','a',(1207,1775),283,(28,20,190))
sg=[nuova(f'sgabello{j+1}',c,h) for j,(c,h) in enumerate(zip(ritagli('sgabelli',9000),(282,282,282,238)))]
for j,(x,y) in enumerate(SG): posa_su(f'sgabello{j+1}','a',sg[j],(x-M,y),24,b=(38,38,250))
posa_su('sgabello4','a',sg[3],(296,1650),16,b=(26,26,220))
vecchia('a-freccia','a',(154,1985),0,(20,20,300)); vecchia('ampolla','a',(440,2105),0,(112,112,520),piu=['visore']); vecchia('tavolino','a',(650,2140),0,(16,16,330)); vecchia('gatto','a',(552,2330),0,(100,55,120))
tieni('tappeto'); kx=(552+M,2200); X,Y=terra('a',*kx); pezzo('tappeto','a','z',tr,kx,(X,Y,0),(330,1010,480,1040,0,.5),c='s-tappeto',piu=['pancia','zzz'])
# insegna sul muro di destra; da dietro si vede solo il telaio al buio
i=prima('insegna'); tieni('insegna',i); d=np.asarray(i).astype(np.float32); g=d[...,:3].mean(2,keepdims=True); bu=np.dstack([np.array([30,32,42.])*(.55+.45*g/255),d[...,3:]*(g>0)]); tieni('insegna-dietro',Image.fromarray(np.clip(bu,0,255).astype(np.uint8),'RGBA'))
r=riq('insegna'); r[1]-=16; K=sch('a',300,-25,ALT)
for n,q in (('insegna',{}),('insegna-dietro',dict(retro=1))): pezzo(n,'a','y',r,K,(300,-25,ALT),(80,640,-30,-20,ALT+3,ALT+400),c='s-'+n,**q)
def lampada(n,s,X,Y,cima,fil=6): # lampada appesa a un braccetto che esce dal muro
    i=prima(n); rr=riq(n); d=DX['b'] if s=='b' else 0; t=int(cima-rr[1]); j=i.crop((0,t,i.width,i.height)) if t>0 else i; tieni(n,j); r=[rr[0]+d,rr[1]+max(t,0),j.width,j.height]; x,y=sch(s,X,Y,ALT); print(n,'cavo a',x-M,y,'sprite',r); pezzo(n,s,'f',r,(x,y),(X,Y,ALT),(X-8,X+8,Y-8,Y+8,560 if s=='b' else 760,ALT),c='s-'+n)
def braccio(n,s,t,p0,p1): # barra di metallo
    a,b=sch(s,*p0),sch(s,*p1); lastra(n,s,t,[(a[0],a[1]-7),(b[0],b[1]-7),(b[0],b[1]+7),(a[0],a[1]+7)],a,p0,(min(p0[0],p1[0])-3,max(p0[0],p1[0])+3,min(p0[1],p1[1])-3,max(p0[1],p1[1])+3,ALT-9,ALT+1),1.2)
lampada('lampada1','a',421,60,418); braccio('braccio1','a','x',(421,0,ALT-4),(421,64,ALT-4)); lampada('lampada2','a',784,130,668); braccio('braccio2','a','x',(784,0,ALT-4),(784,134,ALT-4))
def cavi(n,s,t,zona,k,p,b):
    a=arr(A_ if s=='a' else im('b')); yy,xx=np.mgrid[0:H,0:WW]; q=zona(xx,yy)&(a[...,:2].max(2)>58); lab,c=nd.label(nd.binary_closing(q,iterations=3)); z=nd.sum(q,lab,range(1,c+1)); mk=nd.gaussian_filter(nd.binary_dilation(np.isin(lab,1+np.where(z>420)[0]),iterations=3).astype(np.float32),1); pezzo(n,s,t,salva(n,a,mk,(DX[s],0)),k,p,b)
X1,Y1=DIM['a']; cavi('cavi-a','a','y',lambda x,y:(x>310)&(x<770)&(y>sch('a',0,Y1)[1]+m*(x-sch('a',0,Y1)[0])+FA+10)&(y<2540),sch('a',500,Y1-6),(500,Y1-6,0),(200,800,Y1-9,Y1-3,-300,-FA))
# ================= B: la bisca
B_=im('b'); Nb=im('Nb'); muro('b-muro-sx',Nb,'b','x'); muro('b-muro-dx',Nb,'b','y')
b7=lambda x,y,*r:(x+M+7,y,*r)
gl=lambda x0,y0,h,w:np.zeros((h,w),np.float32)
pavimento('b-pavimento',Nb,'b',[b7(444,1890,170,70,150),b7(366,2130,84,38,130),b7(1092,2082,84,38,120),b7(620,2338,100,38,140),b7(1290,2226,58,24,130),([(1200,1880),(1352,1970),(1480,1890),(1440,2010),(1300,2030),(1170,1920)],110),([(765,1660),(905,1750),(1140,1615),(1165,1640),(915,1785),(745,1690)],120),([(1105,1610),(1265,1700),(1360,1650),(1330,1720),(1230,1740)],100),b7(1300,1850,70,28,90)]); struttura('b')
di=np.maximum(guscio('distributore'),0); a3=arr(B_); va=ma('valigie')>.3; yy,xx=np.mgrid[1540:1720,1090:1200]; sel=nd.binary_dilation(va,iterations=4)[yy,xx]; off=60; a3[1540:1720,1090:1200][sel]=arr(B_)[np.clip(yy+int(off*m),0,H-1),xx+off][sel]
scatola('distributore','b',Image.fromarray(a3.astype(np.uint8)),g8(di),(1263,1686),[(1267,1195),(1290,1240),(1294,1360),(1265,1425),(1263,1690)],[(1107,1108),(1267,1195),(1362,1142),(1212,1050)],lambda X,Y:(X-160,X,4,Y,490))
dipinta('valigie','b',B_,ma('valigie'),(945,1650),0,(85,95,330)); dipinta('vaso','b',B_,np.maximum(np.maximum(ma('vaso'),guscio('casco')*0),pieno([(1520,1755),(1628,1755),(1612,1822),(1595,1833),(1550,1833),(1534,1822)])),(1572,1815),0,(28,28,190))
r=allunga('b-losco'); figura('b-losco','b',(447,1700),0,(60,60,560),r=[r[0]+7,*r[1:]],c='s-b-losco'); vecchia('b-tavolo','b',(444,1868),0,(105,105,240)); vecchia('b-sgabello1','b',(372,2122),0,(38,38,250)); vecchia('b-sgabello2','b',(1098,2072),0,(38,38,250))
r=allunga('b-robot'); figura('b-robot','b',(1102,1735),0,(45,45,560),r=[r[0]+7,*r[1:]],c='s-b-robot')
L=Image.new('RGBA',(WW,H),(0,0,0,0)); lr=riq('b-leggio'); L.alpha_composite(prima('b-leggio'),(lr[0]+M,lr[1])); scatola('b-leggio','b',L.convert('RGB'),L.getchannel('A'),(1350,1962),[(1350,0),(1350,2700)],[(1203,1718),(1350,1797),(1481,1716),(1350,1640)],lambda X,Y:(X-130,X,Y-147,Y,165),q=90)
vecchia('b-globo','b',(628,2330),0,(60,60,380)); vecchia('b-cane','b',(934,2335),0,(50,50,300)); vecchia('b-cane-dorme','b',(958,2325),0,(110,70,160),piu=['zzz']); vecchia('b-freccia','b',(1296,2225),0,(20,20,320))
lampada('b-lampada','b',212,531,678); braccio('braccio-b','b','y',(0,531,ALT-4),(216,531,ALT-4))
X1,Y1=DIM['b']; cavi('cavi-b','b','x',lambda x,y:(x>1290)&(x<1700)&(y>sch('b',X1,0)[1]-m*(x-sch('b',X1,0)[0])+FA+14)&(y<2540),sch('b',X1-6,500),(X1-6,500,0),(X1-9,X1-3,200,800,-300,-FA))
# ================= D: la pista
Np=im('Npista'); muro('d-muro-sx',Np,'d','x',scala=.85); muro('d-muro-dx',Np,'d','y',porta='pp',scala=.85,luci=[('luce-porta-pista','pp')])
OG=ritagli('ogg',9000); print('oggetti',len(OG)); og=[nuova(n,c,h) for n,c,h in zip(('pompa','bidone','colonnina','telescopio','tavola','petunie'),OG,(400,250,240,500,250,310))]
NP=(768,1965); PO=(340,1960); BI=(1235,1985); C1=(190,2160); C2=(1000,2330)
pavimento('d-pavimento',Np,'d',[(NP[0]+M,NP[1],270,120,170),(PO[0]+M,PO[1],78,34,140),(BI[0]+M,BI[1],80,34,140),(C1[0]+M,C1[1],46,20,130),(C2[0]+M,C2[1],46,20,130)],scala=.85); struttura('d')
nv=ritagli('nave',60000); print('viste',[v.size for v in nv]); rgb,al=chiave(im('nave')); lab,k=nd.label(nd.binary_dilation(al>.35,iterations=6)); obs=sorted([o for j,o in enumerate(nd.find_objects(lab)) if (lab[o]==j+1).sum()>60000],key=lambda o:o[1].start)
fr=[]; TW,TH,KY=960,900,1049; 
for j,o in enumerate(obs):
    c=nv[j]; F=Image.new('RGBA',(TW,TH),(0,0,0,0)); F.paste(c,(TW//2-c.width//2,TH-170-(KY-o[0].start))); F=F.resize((round(TW*.8),round(TH*.8)),Image.LANCZOS); n=f'nave{j+1}'; lavori.append(lambda F=F,n=n:F.save(SP+n+'.webp',quality=90,method=5,alpha_quality=92)); fr.append(n)
figura('nave','d',NP,0,(205,205,420),f=fr,r=[NP[0]-384,NP[1]-round((TH-170)*.8),768,720],c='s-nave')
posa_su('pompa','d',og[0],PO,30,b=(38,38,380)); posa_su('bidone','d',og[1],BI,30,b=(48,48,230)); posa_su('colonnina','d',og[2],C1,18,b=(24,24,220)); pezzi.append(dict(pezzi[-1])); pezzi.pop(); figura('colonnina2','d',C2,0,(24,24,220),f='colonnina',r=[C2[0]-og[2].width//2,C2[1]+18-240,og[2].width,240])
# ================= C: la terrazza
Nt=im('Nterrazza'); muro('c-muro-sx',Nt,'c','x',scala=.85); muro('c-muro-dx',Nt,'c','y',porta='pb',scala=.85,luci=[('luce-porta-bar','pb')])
TE=(470,2010); TA=(860,2230); PE=(215,1880)
pavimento('c-pavimento',Nt,'c',[(TE[0]+M,TE[1],90,38,130),(TA[0]+M,TA[1],140,60,160),(PE[0]+M,PE[1],80,34,140)],scala=.85); struttura('c')
posa_su('telescopio','c',og[3],TE,28,b=(60,60,480)); posa_su('tavola','c',og[4],TA,50,b=(85,85,200)); posa_su('petunie','c',og[5],PE,30,b=(42,42,290))
# ---- quello che si tocca: pezzo -> zona
ZONE=dict(books=['libreria-x','libreria-y','libreria-z'],board=['luce-bacheca'],neon=['luce-nido'],panel=['pannello-x','pannello-y','pannello-z','tubi'],till=['cassa'],barista=['barista-'+n for n in ('idle','listen','think','happy','unsure','care')],guide=['guida'],dolphin=['ampolla'],turn=['a-freccia'],den=['b-losco','b-tavolo'],quiz=['b-robot','b-leggio-x','b-leggio-y','b-leggio-z'],spark=['b-globo'],dog=['b-cane','b-cane-dorme'],back=['b-freccia'],hatch=['luce-porta-pista'],door=['luce-porta-bar'])
di={n:z for z,l in ZONE.items() for n in l}; assert set(di)<={p['n'] for p in pezzi},set(di)-{p['n'] for p in pezzi}
for p in pezzi:
    if p['n'] in di: p['tocco']=di[p['n']]
# ---- scrittura
with ThreadPoolExecutor(4) as ex: list(ex.map(lambda f:f(),lavori))
usati={f for p in pezzi for f in ([p['f']] if isinstance(p['f'],str) else p['f'])}|{'pianeta','navetta','cane-nuota1','cane-nuota2'}
for f in os.listdir(SP):
    if f[:-5] not in usati: os.remove(SP+f); print('tolto',f)
for p in pezzi:
    p.setdefault('c','s-'+p['n']); p.pop('n')if False else None
    if p['n'].startswith('cavi'): p['sempre']=0
dati=dict(w=W,h=H,m=m,muro=MU,alto=ALT,perno={k:[v[0]-M,v[1]] for k,v in PER.items()},pezzi=pezzi)
open(A+'mondo.js','w').write("// Generato da arte/officina/giro/stazione.py: dove sta ogni pezzo della stazione (vedi giro.js).\nexport const MONDO = {\n"+''.join(f"  {k}: {json.dumps(v)},\n" for k,v in dati.items() if k!='pezzi')+"  pezzi: [\n"+''.join('    '+json.dumps(p,separators=(', ',': '))+',\n' for p in pezzi)+"  ],\n};\n")
tot=sum(os.path.getsize(SP+f) for f in os.listdir(SP)); print(len(pezzi),'pezzi',len(os.listdir(SP)),'file',tot//1024,'KB')
