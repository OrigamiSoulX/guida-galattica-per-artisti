# Si lancia da arte/officina: python giro/stazione.py && python giro/tocchi.py (servono numpy, scipy, pillow, opencv).
import sys; sys.path.insert(0,'giro')
from monta import *
from scipy.spatial import ConvexHull
ma=lambda n:np.asarray(Image.open(f'giro/m/{n}.png')).astype(np.float32)/255
def guscio(n,apri=0):
    a=ma(n)>.5; a=nd.binary_opening(a,iterations=apri) if apri else a; ys,xs=np.where(a); h=ConvexHull(np.c_[xs,ys]); p=[tuple(map(float,(xs[i],ys[i]))) for i in h.vertices]; q,o=poli(p); Z=np.zeros((H,WW),np.float32); Z[o[1]:o[1]+q.shape[0],o[0]:o[0]+q.shape[1]]=q; return Z
def pieno(ps): q,o=poli(ps); Z=np.zeros((H,WW),np.float32); Z[o[1]:o[1]+q.shape[0],o[0]:o[0]+q.shape[1]]=q; return Z
g8=lambda a:Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8))
def prima(n): return Image.open(f'giro/sprite-prima/{n}.webp').convert('RGBA')
pronti={} # i disegni finiti, di fronte
def tieni(n,i=None,q=90): i=i or prima(n); pronti[n]=i; lavori.append(lambda:i.save(SP+n+'.webp',quality=q,method=4,alpha_quality=92)); return i
# La meta' di sotto di chi stava dietro un mobile: disegnata a parte (foglio «intere»), messa a registro sul busto originale, che resta sopra.
import cv2
_rgb,_al=chiave(Image.open('giro/intere.webp').convert('RGB')); _fo=np.dstack([_rgb,_al*255]); _lab,_=nd.label(_al>.4); _ob=[o for k,o in enumerate(nd.find_objects(_lab)) if (_lab[o]==k+1).sum()>60000]; _ob.sort(key=lambda o:o[1].start)
def registro(n,o): # scala e spostamento che fanno combaciare il foglio col busto
    b=np.asarray(prima(n)).astype(np.float32); h=int(b.shape[0]*.62); g=lambda a:np.where(a[...,3:]>128,a[...,:3],128).mean(2).astype(np.float32); y0,x0=o[0].start-40,max(o[1].start-20,0); src=_fo[max(y0,0):o[0].stop+20,x0:o[1].stop+20]; best=(-1,)
    for f in np.arange(.44,.485,.0015):
        t=cv2.resize(src,None,fx=f,fy=f,interpolation=cv2.INTER_AREA); P=60; q=np.full((t.shape[0]+2*P,t.shape[1]+2*P),128,np.float32); q[P:-P,P:-P]=g(t); r=cv2.matchTemplate(q,g(b[:h]),cv2.TM_CCOEFF_NORMED); _,v,_,l=cv2.minMaxLoc(r)
        if v>best[0]: best=(v,f,l[0]-P,l[1]-P,t)
    print(n,'registro',[round(float(v),3) for v in best[:4]]); return best[4],best[2],best[3]
def sotto(busto,giu,dx,dy,sfuma=8): # busto sopra, meta' nuova sotto; il taglio del busto sfuma
    h,w=busto.shape[:2]; x0,y0=min(0,-dx),min(0,-dy); W_,H_=max(w,giu.shape[1]-dx)-x0,max(h,giu.shape[0]-dy)-y0; Z=np.zeros((H_,W_,4),np.float32); Z[-dy-y0:-dy-y0+giu.shape[0],-dx-x0:-dx-x0+giu.shape[1]]=giu
    B=np.zeros_like(Z); B[-y0:-y0+h,-x0:-x0+w]=busto; a=B[...,3:]/255; g=Z[...,3:]/255
    q=np.zeros(a.shape[:2]); q[-y0+int(h*.72):]=1; dentro=nd.distance_transform_edt(B[...,3]>128); k=np.where((q>0)&(g[...,0]>.9),np.clip(dentro/sfuma,0,1),1)[...,None]; a=a*k
    al=a+g*(1-a); return np.dstack([(B[...,:3]*a+Z[...,:3]*g*(1-a))/np.maximum(al,1e-3),al*255]),x0,y0
def accorcia(g,dy,tratti): # stringe in altezza dei tratti (righe del busto) senza toccare la larghezza: [(da,a,quanto resta)]
    out=[g[:tratti[0][0]+dy]]
    for a,b,q in tratti: t=g[a+dy:b+dy if b else g.shape[0]]; out.append(cv2.resize(t,(t.shape[1],max(1,round(t.shape[0]*q))),interpolation=cv2.INTER_AREA))
    return np.concatenate(out)
def intera(n,giu,dx,dy):
    o,x0,y0=sotto(np.asarray(prima(n)).astype(np.float32),giu,dx,dy); ys,xs=np.where(o[...,3]>8); o=o[ys.min():ys.max()+1,xs.min():xs.max()+1]; r=riq(n); tieni(n,Image.fromarray(np.clip(o,0,255).astype(np.uint8),'RGBA')); return [int(r[0]+x0+xs.min()),int(r[1]+y0+ys.min()),o.shape[1],o.shape[0]]
# ================= A: il bar
# i muri lunghi della sala: dopo l'angolo dipinto, un tratto con la porta e uno con il murale (o l'oblo')
Np,Nt=im('Npista'),im('Nterrazza'); Dx,Dy,Cx,Cy=piano(Np,'d','x'),piano(Np,'d','y'),piano(Nt,'c','x'),piano(Nt,'c','y')
tratto('a-muro-sx2','a','x',Dx[:,70:275][:,::-1],ML,1); tratto('b-muro-sx2','b','x',Dx[:,275:480][:,::-1],ML,1)
tratto('a-muro-dx2','a','y',Dx[:,275:480],ML,1); tratto('b-muro-dx2','b','y',Dx[:,70:275],ML,1)
Na=im('Na'); muro('a-muro-sx',Na,'a','x',luci=[('luce-bacheca','bacheca'),('luce-nido','nido')]); muro('a-muro-dx',Na,'a','y')
tp=np.asarray(prima('tappeto'))[...,3].astype(np.float32)/255; tr=riq('tappeto')
def om_tappeto(x0,y0,h,w): Z=np.zeros((h,w),np.float32); X,Y=tr[0]+M-x0-10,tr[1]-y0+14; Z[Y:Y+tp.shape[0],X:X+tp.shape[1]]=tp; return .6*nd.gaussian_filter(Z,9)
SG=[(1107,1962),(1285,2068),(1486,2190)]
pavimento('a-pavimento',Na,'a',[(154+M,1986,50,20,150)]+[(x-6,y,88,40,120) for x,y in SG]+[([(1010,1840),(1690,2215),(1660,2262),(985,1880)],135),([(236,1880),(530,1712),(590,1740),(290,1910)],120),([(921,1486),(1110,1375),(1160,1400),(960,1512)],110),([(1412,1650),(1852,1900),(1810,1922),(1376,1672)],110),(560,1660,52,24,120)],extra=om_tappeto); struttura('a')
A_=im('a')
lib=np.maximum(ma('libreria')*(np.mgrid[0:H,0:WW][0]>1000),np.maximum(ma('libreria')*(1-guscio('gabbia'))*(1-guscio('cupola')),0)); su=[(131,913),(232,968),(540,786),(474,744)]; lib=np.maximum(lib,pieno(su))
# il piano della libreria, dove c'erano gabbia e cupola, torna legno
a2=arr(A_); k=np.maximum(guscio('gabbia'),guscio('cupola')); k=nd.binary_dilation(k>.05,iterations=5)*pieno([(140,913),(232,963),(530,786),(474,750)]); leg=np.array([92,62,52.])+nd.gaussian_filter(np.random.default_rng(3).normal(0,1,(H,WW)),(1,10))[...,None]*14; a2=a2*(1-k[...,None])+leg*k[...,None]
scatola('libreria','a',Image.fromarray(a2.astype(np.uint8)),g8(lib),(240,1876),[(232,900),(232,968),(243,1880)],su,lambda X,Y:(0,X,590,Y,908),muro='x')
def dipinta(n,s,img,mk,piede,z,b,q=90,**kw): r=salva(n,arr(img),mk,(DX[s],0),q=q); return figura(n,s,(piede[0]-M+DX[s],piede[1]),z,b,r=r,**kw)
dipinta('gabbia','a',A_,guscio('gabbia'),(308,850),908,(40,45,140),muro='x'); dipinta('cupola','a',A_,guscio('cupola'),(420,790),908,(35,35,170),muro='x')
nero=arr(A_).max(2); tu=ma('tubi')*(1-nd.binary_opening((nero<62)&(ma('tubi')>.3),iterations=3))
pan=np.maximum(ma('pannello'),pieno([(826,939),(889,976),(1068,862),(1010,834)])); pan*=1-pieno([(880,560),(1090,560),(1000,850),(985,866),(955,880),(905,905),(880,900)])*(1-pieno([(826,939),(889,976),(1068,862),(1010,834)]))
scatola('pannello','a',A_,g8(pan),(921,1481),[(889,976),(884,1139),(889,1197),(947,1318),(921,1322),(921,1481)],[(826,939),(889,976),(1068,862),(1010,834)],lambda X,Y:(0,X,10,Y,505),muro='x')
dipinta('tubi','a',A_,tu,(935,890),505,(30,40,330),muro='x')
scatola('scaffale','a',A_,g8(np.maximum(ma('scaffale'),0)),(1852,1892),[(1852,0),(1852,2700)],[(1412,785),(1852,1040),(1940,990),(1505,738)],lambda X,Y:(X-440,X,0,Y,850),muro='y')
scatola('bancone','a',im('Nbancone'),g8(ma('bancone')),(1690,2205),[(1690,0),(1690,2700)],[(1052,1533),(1190,1457),(1836,1835),(1690,1922)],lambda X,Y:(X-638,X,Y-145,Y,283))
BA=(1218,1826)
g_,dx_,dy_=registro('barista-idle',_ob[0]); ri=riq('barista-idle')
# le gambe senza le mani: dove c'e' pelle azzurra tornano i pantaloni
yy_,xx_=np.mgrid[0:g_.shape[0],0:g_.shape[1]]; op_=g_[...,3]>128; pelle=op_&(g_[...,2]-g_[...,0]>22)&(g_[...,2]>95); pelle=nd.binary_dilation(pelle,iterations=5)
vita=dy_+int(ri[3]*.80); piedi=int(np.where(op_.any(1))[0][-1]); gam=g_.copy(); gam[:vita]=0
gam[~nd.binary_erosion(op_,iterations=2)&(yy_>=vita),:3]=(24,25,30); i8=np.clip(gam[...,:3],0,255).astype(np.uint8); i8=cv2.inpaint(i8,(pelle&(yy_>=vita)).astype(np.uint8)*255,7,cv2.INPAINT_TELEA); gam[...,:3]=i8
# la mano fuori dai pantaloni sparisce del tutto: si tiene solo cio' che sta fra i fianchi e gli stivali
lato=np.zeros_like(op_); non=nd.binary_opening(op_&~pelle,iterations=5)
for y in range(vita,piedi+1):
    x=np.where(non[y])[0]
    if len(x): lato[y,x[0]:x[-1]+1]=1
gam[...,3]*=nd.binary_dilation(lato,iterations=1)
q_=nd.label(gam[...,3]>60); q_=np.isin(q_[0],1+np.where(nd.sum(gam[...,3]>60,q_[0],range(1,q_[1]+1))>4000)[0]); gam[...,3]*=nd.binary_dilation(q_,iterations=1)
mano=g_.copy(); mano[...,3]*=(xx_<dx_+3)&(yy_>dy_+ri[3]*.6)&(yy_<dy_+ri[3]*.9) # la mano sinistra intera, dove il disegno originale era tagliato
for n in ('idle','listen','think','happy','unsure','care'):
    r=riq('barista-'+n); al=np.asarray(prima('barista-'+n))[...,3]; c=ri[0]-r[0]; z=slice(int(ri[3]*.6),int(ri[3]*.9)); taglio=(al[z,c+2]>200).sum()>12 and (c==0 or (al[z,c-3]>60).sum()<4)
    giu=gam.copy()
    if taglio: giu=np.where(mano[...,3:]>0,mano,giu)
    print(n,'mano tagliata' if taglio else 'mano intera'); figura('barista-'+n,'a',BA,0,(60,50,760),r=intera('barista-'+n,giu,dx_-c,dy_-(ri[1]-r[1])),c=f's-barista-{n} posa',posa=n)
def vecchia(n,s,piede,z=0,b=(20,20,300),**kw): tieni(n); d=DX['b'] if s=='b' else 0; r=riq(n); return figura(n,s,(piede[0]+d,piede[1]),z,b,r=[r[0]+d,*r[1:]],c=kw.pop('c',f's-{n}'),**kw)
vecchia('cassa','a',(945,1545),283,(50,45,230)); vecchia('tazza','a',(1029,1630),283,(14,14,70)); vecchia('mancia','a',(1109,1678),283,(14,14,80)); vecchia('guida','a',(1207,1775),283,(28,20,190))
sg=[nuova(f'sgabello{j+1}',c,h) for j,(c,h) in enumerate(zip(ritagli('sgabelli',9000),(282,282,282,238)))]
for j,(x,y) in enumerate(SG): posa_su(f'sgabello{j+1}','a',sg[j],(x-M,y),24,b=(38,38,250))
posa_su('sgabello4','a',sg[3],(296,1650),16,b=(26,26,220))
vecchia('a-freccia','a',(154,1985),0,(20,20,300)); vecchia('ampolla','a',(440,2105),0,(112,112,520),piu=['visore']); vecchia('tavolino','a',(650,2140),0,(16,16,330)); vecchia('gatto','a',(552,2330),0,(100,55,120))
tieni('tappeto'); kx=(552+M,2200); X,Y=terra('a',*kx); pezzo('tappeto','a','z',tr,kx,(X,Y,0),(330,1010,480,1040,0,.5),c='s-tappeto',piu=['pancia','zzz'])
# insegna sul muro di destra
i=prima('insegna'); tieni('insegna',i)
r=riq('insegna'); r[1]-=16; pezzo('insegna','a','y',r,sch('a',300,-25,ALT),(300,-25,ALT),(80,LX,-30,-20,ALT+3,ALT+400),c='s-insegna')
def lampada(n,s,X,Y,cima,fil=6): # lampada appesa a un braccetto che esce dal muro
    i=prima(n); rr=riq(n); d=DX['b'] if s=='b' else 0; t=int(cima-rr[1]); j=i.crop((0,t,i.width,i.height)) if t>0 else i; tieni(n,j); r=[rr[0]+d,rr[1]+max(t,0),j.width,j.height]; x,y=sch(s,X,Y,ALT); print(n,'cavo a',x-M,y,'sprite',r); pezzo(n,s,'f',r,(x,y),(X,Y,ALT),(X-8,X+8,Y-8,Y+8,560 if s=='b' else 760,ALT),c='s-'+n,muro='x' if s=='b' else 'y')
def braccio(n,s,t,p0,p1): # barra di metallo
    a,b=sch(s,*p0),sch(s,*p1); lastra(n,s,t,[(a[0],a[1]-7),(b[0],b[1]-7),(b[0],b[1]+7),(a[0],a[1]+7)],a,p0,(max(0,min(p0[0],p1[0])-3),max(p0[0],p1[0])+3,max(0,min(p0[1],p1[1])-3),max(p0[1],p1[1])+3,ALT-9,ALT),1.2,muro=t if False else ('x' if s=='b' else 'y'))
lampada('lampada1','a',421,60,418); braccio('braccio1','a','x',(421,0,ALT-4),(421,64,ALT-4)); lampada('lampada2','a',784,130,668); braccio('braccio2','a','x',(784,0,ALT-4),(784,134,ALT-4))
def cavi(n,s,t,zona,k,p,b):
    a=arr(A_ if s=='a' else im('b')); yy,xx=np.mgrid[0:H,0:WW]; q=zona(xx,yy)&(a[...,:2].max(2)>58); lab,c=nd.label(nd.binary_closing(q,iterations=3)); z=nd.sum(q,lab,range(1,c+1)); mk=nd.gaussian_filter(nd.binary_dilation(np.isin(lab,1+np.where(z>420)[0]),iterations=3).astype(np.float32),1); pezzo(n,s,t,salva(n,a,mk,(DX[s],0)),k,p,b)
X1,Y1=VEC['a']; cavi('cavi-a','a','y',lambda x,y:(x>310)&(x<770)&(y>sch('a',0,Y1)[1]+m*(x-sch('a',0,Y1)[0])+FA+10)&(y<2540),sch('a',500,Y1-6),(500,LY-6,0),(200,800,LY-9,LY-3,-300,-FA))
# ================= B: la bisca
B_=im('b'); Nb=im('Nb'); muro('b-muro-sx',Nb,'b','x'); muro('b-muro-dx',Nb,'b','y')
b7=lambda x,y,*r:(x+M+7,y,*r)
gl=lambda x0,y0,h,w:np.zeros((h,w),np.float32)
pavimento('b-pavimento',Nb,'b',[b7(444,1890,170,70,150),b7(366,2130,84,38,130),b7(1092,2082,84,38,120),b7(620,2338,100,38,140),b7(1290,2226,58,24,130),([(1200,1880),(1352,1970),(1480,1890),(1440,2010),(1300,2030),(1170,1920)],110),([(765,1660),(905,1750),(1140,1615),(1165,1640),(915,1785),(745,1690)],120),([(1105,1610),(1265,1700),(1360,1650),(1330,1720),(1230,1740)],100),b7(1300,1850,70,28,90)]); struttura('b')
di=np.maximum(guscio('distributore'),0); a3=arr(B_); va=ma('valigie')>.3; yy,xx=np.mgrid[1540:1720,1090:1200]; sel=nd.binary_dilation(va,iterations=4)[yy,xx]; off=60; a3[1540:1720,1090:1200][sel]=arr(B_)[np.clip(yy+int(off*m),0,H-1),xx+off][sel]
scatola('distributore','b',Image.fromarray(a3.astype(np.uint8)),g8(di),(1263,1686),[(1267,1195),(1290,1240),(1294,1360),(1265,1425),(1263,1690)],[(1107,1108),(1267,1195),(1362,1142),(1212,1050)],lambda X,Y:(X-160,X,4,Y,490),muro='y')
dipinta('valigie','b',B_,ma('valigie'),(945,1650),0,(85,95,330)); dipinta('vaso','b',B_,np.maximum(np.maximum(ma('vaso'),guscio('casco')*0),pieno([(1520,1755),(1628,1755),(1612,1822),(1595,1833),(1550,1833),(1534,1822)])),(1572,1815),0,(28,28,190))
g_,dx_,dy_=registro('b-losco',_ob[1]); r=intera('b-losco',accorcia(g_,dy_,[(415,590,.2),(590,None,.75)]),dx_,dy_); print('losco fondo',r[1]+r[3]); figura('b-losco','b',(447,1705),0,(60,60,560),r=[r[0]+7,*r[1:]],c='s-b-losco'); vecchia('b-tavolo','b',(444,1868),0,(105,105,240)); vecchia('b-sgabello1','b',(372,2122),0,(38,38,250)); vecchia('b-sgabello2','b',(1098,2072),0,(38,38,250))
g_,dx_,dy_=registro('b-robot',_ob[2]); r=intera('b-robot',accorcia(g_,dy_,[(405,500,.12),(500,None,.62)]),dx_,dy_); print('robot fondo',r[1]+r[3]); figura('b-robot','b',(1102,1752),0,(45,45,560),r=[r[0]+7,*r[1:]],c='s-b-robot')
L=Image.new('RGBA',(WW,H),(0,0,0,0)); lr=riq('b-leggio'); L.alpha_composite(prima('b-leggio'),(lr[0]+M,lr[1])); scatola('b-leggio','b',L.convert('RGB'),L.getchannel('A'),(1350,1962),[(1350,0),(1350,2700)],[(1203,1718),(1350,1797),(1481,1716),(1350,1640)],lambda X,Y:(X-130,X,Y-147,Y,165),q=90)
vecchia('b-globo','b',(628,2330),0,(60,60,380)); vecchia('b-cane','b',(934,2335),0,(50,50,300)); vecchia('b-cane-dorme','b',(958,2325),0,(110,70,160),piu=['zzz']); vecchia('b-freccia','b',(1296,2225),0,(20,20,320))
lampada('b-lampada','b',212,531,678); braccio('braccio-b','b','y',(0,531,ALT-4),(216,531,ALT-4))
X1,Y1=VEC['b']; cavi('cavi-b','b','x',lambda x,y:(x>1290)&(x<1700)&(y>sch('b',X1,0)[1]-m*(x-sch('b',X1,0)[0])+FA+14)&(y<2540),sch('b',X1-6,500),(LX-6,500,0),(LX-9,LX-3,200,800,-300,-FA))
# ---- chi si volta: di fianco e di schiena (fogli «schiene» e «schiena-barista») ----
def figure(f,minimo=30000):
    rgb,al=chiave(im(f)); lab,_=nd.label(al>.4); return [np.dstack([rgb[o],al[o]*(nd.binary_dilation(lab[o]==k+1,iterations=2))*255]).astype(np.uint8) for k,o in sorted(((k,o) for k,o in enumerate(nd.find_objects(lab)) if (lab[o]==k+1).sum()>minimo),key=lambda q:q[1][1].start)]
def base(a,basso): # il centro di cio' che tocca terra
    q=a[...,3]>200; ys=np.where(q.any(1))[0]; h=ys[-1]-ys[0]; x=np.where(q[ys[-1]-int(h*basso):].any(0))[0]; return (x[0]+x[-1])/2,ys[-1]+1
def tinta(a,mod): # porta i colori del foglio su quelli del disegno di fronte
    b=np.asarray(mod); u=lambda z:cv2.cvtColor(z[...,:3].astype(np.uint8),cv2.COLOR_RGB2LAB).astype(np.float32); p,q=u(a),u(b); ma_,mb=a[...,3]>200,b[...,3]>200
    f=lambda L,m_:np.median(L[m_&(L[...,0]>40)&(L[...,1]<128)&(np.abs(L[...,2]-140)<16)],0); p+=f(q,mb)-f(p,ma_); o=a.copy(); o[...,:3]=cv2.cvtColor(np.clip(p,0,255).astype(np.uint8),cv2.COLOR_LAB2RGB); return o
trova=lambda n:next(p for p in pezzi if p['n']==n)
def disegno(n,a,di,scala=None,alto=None,basso=.1,ombra=0): # un lato nuovo, con i piedi dove li ha il disegno di fronte
    p=trova(di); fr=np.asarray(pronti[p['f']]); fx,fy=base(fr,basso); x,y=base(a,basso); k=scala or alto/a.shape[0]; c=Image.fromarray(a,'RGBA').resize((round(a.shape[1]*k),round(a.shape[0]*k)),Image.LANCZOS); r=[round(p['r'][0]+fx-x*k,1),round(p['r'][1]+fy-y*k,1),c.width,c.height]
    if ombra:
        q=24; z=Image.new('RGBA',(c.width+2*q,c.height+q),(0,0,0,0)); e=np.zeros((z.height,z.width),np.float32); cv2.ellipse(e,(z.width//2,c.height-34),(int(c.width*.47),34),0,0,360,ombra,-1); e=nd.gaussian_filter(e,9); z=Image.fromarray(np.dstack([np.zeros((*e.shape,3)),e*255]).astype(np.uint8),'RGBA'); z.alpha_composite(c,(q,0)); c=z; r=[r[0]-q,r[1],c.width,c.height]
    lavori.append(lambda:c.save(SP+n+'.webp',quality=90,method=5,alpha_quality=92)); return dict(f=n,r=r)
def sp(v,di): k=trova(di)['k'][0]; r=v['r']; return dict(f=v['f'],r=[round(2*k-r[0]-r[2],1),*r[1:]],sp=1) # specchiato attorno al punto d'appoggio
def fronte(n): p=trova(n); return dict(f=p['f'],r=p['r'])
tris,trisl,latta,lattal=[f for f in figure('schiene-a')][1:]; delf,cane,cassa=figure('schiene-b'); from voltato import ritocca; quattro=ritocca(figure('schiena-barista')[0])
for n in ('idle','listen','think','happy','unsure','care'): v=fronte('barista-'+n); trova('barista-'+n)['viste']=[v,None,None,sp(v,'barista-'+n)]
v=disegno('barista-schiena',quattro,'barista-idle',alto=748); p=trova('barista-idle'); pezzi.append(dict(n='barista-schiena',s='a',t='f',r=v['r'],k=p['k'],p=p['p'],b=p['b'],f='barista-schiena',viste=[None,v,sp(v,'barista-idle'),None]))
def volta(n,*l): trova(n)['viste']=[x if isinstance(x,dict) else None for x in l]
f=fronte('ampolla'); v=disegno('ampolla-schiena',delf,'ampolla',scala=499/delf.shape[1]); volta('ampolla',f,sp(f,'ampolla'),v,sp(v,'ampolla')); SB=499/delf.shape[1]
f=fronte('cassa'); v=disegno('cassa-schiena',cassa,'cassa',scala=SB,basso=1); volta('cassa',f,sp(f,'cassa'),v,sp(v,'cassa'))
f=fronte('b-cane'); v=disegno('b-cane-schiena',cane,'b-cane',scala=SB,basso=1,ombra=.5); volta('b-cane',f,sp(v,'b-cane'),v,sp(f,'b-cane'))
f=fronte('b-losco'); mo=pronti['b-losco']; d=disegno('b-losco-lato',tinta(trisl,mo),'b-losco',alto=487); v=disegno('b-losco-schiena',tinta(tris,mo),'b-losco',alto=487); volta('b-losco',f,d,v,sp(d,'b-losco'))
f=fronte('b-robot'); d=disegno('b-robot-lato',lattal,'b-robot',alto=497); v=disegno('b-robot-schiena',latta,'b-robot',alto=497); volta('b-robot',f,d,v,sp(d,'b-robot'))
# le frecce al neon indicano sempre la strada giusta: una i tavoli, l'altra il banco
f=fronte('a-freccia'); volta('a-freccia',f,f,sp(f,'a-freccia'),sp(f,'a-freccia')); f=fronte('b-freccia'); volta('b-freccia',sp(f,'b-freccia'),sp(f,'b-freccia'),f,f)
# ---- cose dipinte sui muri che si toccano (calendario, tabellone, fogli appesi): si ritagliano dal muro finito. Punti sul muro alto 1000
ritagli_muro=[('luce-calendario','a-muro-dx',[(70,580),(135,605),(133,708),(71,684)]),('luce-tabellone','b-muro-dx',[(215,422),(418,533),(418,665),(215,554)]),('luce-fogli','b-muro-sx',[(106,624),(158,602),(192,658),(188,716),(158,718),(116,702)])]
for n,mu,ps in ritagli_muro:
    p=trova(mu); k=p['r'][3]/1000; xs=[x*k for x,_ in ps]; ys=[y*k for _,y in ps]; x0,y0=int(min(xs)),int(min(ys)); w,h=int(max(xs))-x0+1,int(max(ys))-y0+1
    pezzi.append(dict(n=n,s=p['s'],t=p['t'],r=[p['r'][0]+x0,p['r'][1]+y0,w,h],k=p['k'],p=p['p'],b=[-1,0,-25,ML,0,ALT] if p['t']=='x' else [-25,ML,-1,0,0,ALT],f=n,c='luce'))
def incidi(n,mu,ps):
    p=trova(mu); q_=next(z for z in pezzi if z['n']==n)['r']; k=p['r'][3]/1000; i=Image.open(SP+mu+'.webp').convert('RGBA'); m_=Image.new('L',(i.width*2,i.height*2),0); ImageDraw.Draw(m_).polygon([(x*k*2,y*k*2) for x,y in ps],fill=255); i.putalpha(m_.resize(i.size,Image.LANCZOS)); o=(q_[0]-p['r'][0],q_[1]-p['r'][1]); i.crop((o[0],o[1],o[0]+q_[2],o[1]+q_[3])).save(SP+n+'.webp',quality=88,method=5)
# ---- quello che si tocca: pezzo -> zona
ZONE=dict(books=['libreria-x','libreria-y','libreria-z'],board=['luce-bacheca'],neon=['luce-nido'],panel=['pannello-x','pannello-y','pannello-z','tubi'],till=['cassa'],barista=['barista-'+n for n in ('idle','listen','think','happy','unsure','care','schiena')],guide=['guida'],dolphin=['ampolla'],turn=['a-freccia'],den=['b-losco','b-tavolo'],quiz=['b-robot','b-leggio-x','b-leggio-y','b-leggio-z'],spark=['b-globo'],dog=['b-cane','b-cane-dorme'],back=['b-freccia'],coffee=['tazza'],diary=['luce-calendario'],bandi=['luce-tabellone'],shop=['distributore-x','distributore-y','distributore-z'],crit=['luce-fogli'])
di={n:z for z,l in ZONE.items() for n in l}; di.update({n+'r':z for n,z in list(di.items()) if n[-2:] in ('-x','-y')}); assert True,set(di)-{p['n'] for p in pezzi}
for p in pezzi:
    if p['n'] in di: p['tocco']=di[p['n']]
# ---- quello che sta sul pavimento si vede solo dal suo lato; quello che sta sui muri segue il suo muro
for p in pezzi:
    if 'muro' not in p and p.get('c','') not in ('luce','s-insegna') and p['n']!='insegna' and not re.match(r'^[ab]-(muro|fascia|cima|testa|costola)|^cavi',p['n']): p['solo']=p['s']
# ---- scrittura
with ThreadPoolExecutor(4) as ex: list(ex.map(lambda f:f(),lavori))
for z in ritagli_muro: incidi(*z)
usati={p['f'] for p in pezzi}|{'ampolla-dietro','ampolla-davanti'}|{v['f'] for p in pezzi for v in p.get('viste',[]) if v}|{'pianeta','navetta','cane-nuota1','cane-nuota2'}
for f in os.listdir(SP):
    if f[:-5] not in usati: os.remove(SP+f); print('tolto',f)
for p in pezzi:
    p.setdefault('c','s-'+p['n']); p.pop('n')if False else None
    if p['n'].startswith('cavi'): p['sempre']=0
dati=dict(w=W,h=H,m=m,sala=[LX,LY],alto=ALT,perno={k:[PER[k][0]-M,PER[k][1]] for k in 'ab'},pezzi=pezzi)
open(A+'mondo.js','w').write("// Generato da arte/officina/giro/stazione.py: dove sta ogni pezzo della stazione (vedi giro.js).\nexport const MONDO = {\n"+''.join(f"  {k}: {json.dumps(v)},\n" for k,v in dati.items() if k!='pezzi')+"  pezzi: [\n"+''.join('    '+json.dumps(p,separators=(', ',': '))+',\n' for p in pezzi)+"  ],\n};\n")
tot=sum(os.path.getsize(SP+f) for f in os.listdir(SP)); print(len(pezzi),'pezzi',len(os.listdir(SP)),'file',tot//1024,'KB')
