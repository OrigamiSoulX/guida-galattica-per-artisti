# Monta la stazione: ritaglia muri, pavimenti, mobili e oggetti dai disegni e scrive mondo.js (dove sta ogni pezzo)
# e le luci (la sagoma esatta di cio' che si tocca). Coordinate: scena 1536x2752; i disegni larghi hanno 264 px in piu' per lato.
import os, sys, json, math, re
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
from concurrent.futures import ThreadPoolExecutor
A=os.environ.get('ALVEARE','../..')+'/'; SP=A+'assets/sprite/'; W,H,M=1536,2752,264; WW=W+2*M; m=.577; ALT=1172; MU=50; ML=912; FA=74
# spigolo a terra e misure del pavimento di ogni spazio
P0={'a':(1033,1313),'b':(1026,1421),'d':(1026,1421),'c':(1024,1410)}
# la sala e' un cubo: due muri sono del bar ('a', misurati dal suo angolo), i due di fronte dei tavoli ('b', dall'angolo opposto).
# Sul pavimento c'e' solo l'arredo del lato che si guarda (vedi «solo» in stazione.py e giro.js).
LX=LY=1116
DIM={'a':(LX,LY),'b':(LX,LY)}; VEC={'a':(1105,1050),'b':(975,1010)}   # VEC: quanto pavimento c'e' nei disegni
PER={k:(1033,v[1]) for k,v in P0.items()}   # sullo schermo lo spigolo sta sempre alla stessa x
DX={k:1033-v[0] for k,v in P0.items()}      # quindi i disegni si spostano di qualche pixel
pezzi=[]; lavori=[]; pesi={}
im=lambda n:Image.open(f'giro/{n}.webp').convert('RGB'); arr=lambda i:np.asarray(i.convert('RGB')).astype(np.float32)
sch=lambda s,X,Y,Z=0:(PER[s][0]+X-Y,PER[s][1]+m*(X+Y)-Z)
def terra(s,x,y,z=0): # punto dello schermo (disegno largo) -> pianta
    a=x-PER[s][0]; b=(y+z-PER[s][1])/m; return ((a+b)/2,(b-a)/2)
def poli(ps,S=2):
    x0=int(min(p[0] for p in ps))-4; y0=int(min(p[1] for p in ps))-4; x1=int(max(p[0] for p in ps))+5; y1=int(max(p[1] for p in ps))+5
    q=Image.new('L',((x1-x0)*S,(y1-y0)*S),0); ImageDraw.Draw(q).polygon([((x-x0)*S,(y-y0)*S) for x,y in ps],fill=255); return np.asarray(q.resize((x1-x0,y1-y0),Image.LANCZOS)).astype(np.float32)/255,(x0,y0)
def salva(n,rgb,a,o,q=86,scala=1):
    """rgb,a = immagine e trasparenza con origine o (disegno largo); ritaglia, salva, restituisce il riquadro nella scena"""
    b=Image.fromarray(((a>.03)*255).astype(np.uint8)).getbbox(); x0,y0,x1,y1=b; c=np.dstack([np.clip(rgb,0,255),np.clip(a,0,1)*255])[y0:y1,x0:x1].astype(np.uint8); i=Image.fromarray(c,'RGBA')
    if scala!=1: i=i.resize((max(1,round(i.width*scala)),max(1,round(i.height*scala))),Image.LANCZOS)
    def f(): i.save(SP+n+'.webp',quality=q,method=4,alpha_quality=90)
    lavori.append(f); return [o[0]+x0-M,o[1]+y0,x1-x0,y1-y0]
def pezzo(n,s,t,r,k,p,b,f=None,**kw):
    """k = punto del disegno (largo) che sta nel punto p della pianta; b = ingombro"""
    pezzi.append(dict(n=n,s=s,t=t,r=[round(v,1) for v in r],k=[round(k[0]-M,1),round(k[1],1)],p=[round(v,1) for v in p],b=[round(v,1) for v in b],f=f or n,**kw))
# ---- muri, pavimenti e struttura ------------------------------------------------------------
def muro(n,img,s,t,porta=None,scala=1,luci=()):
    a=arr(img); px,py=P0[s]; h0={'a':1156,'b':1265,'d':1265,'c':1250}[s]; f=ALT/h0; lato=-1 if t=='x' else 1
    # si raddrizza in altezza: la riga a terra resta ferma, il resto si adatta all'altezza comune
    x=np.arange(px-ML,px+1) if lato<0 else np.arange(px,px+ML+1); top=int(PER[s][1]-ALT)-3; bas=int(py+m*ML)+(34 if porta else 3); yy=np.arange(top,bas)[:,None].astype(np.float32); base=py+m*np.abs(x-px)[None,:]
    sy=np.where(yy<=base,base+(yy-base)/f,yy); sx=np.broadcast_to(x[None,:].astype(np.float32),sy.shape); rgb=np.dstack([nd.map_coordinates(a[...,c],[sy,sx],order=1,mode='nearest') for c in range(3)])
    al=np.clip(base-yy+1,0,1)*np.clip(yy-(base-ALT)+1,0,1)
    if porta: al=np.maximum(al,nd.map_coordinates(np.asarray(Image.open(f'giro/m/{porta}.png')).astype(np.float32)/255,[sy,sx],order=1)*(yy>base-200))
    r=salva(n,rgb,al,(int(x[0])+DX[s],top),q=84,scala=scala); k=sch(s,0,0)
    pezzo(n,s,t,r,k,(0,0,0),(-MU/2,0,-MU/2,ML,0,ALT) if t=='x' else (-MU/2,ML,-MU/2,0,0,ALT))
    # le cose dipinte sul muro che si toccano hanno la loro sagoma a parte, per accendersi da sole
    for nome,file in luci:
        mk=nd.map_coordinates(np.asarray(Image.open(f'giro/m/{file}.png')).astype(np.float32)/255,[sy,sx],order=1); r=salva(nome,rgb,al*mk,(int(x[0])+DX[s],top),q=86,scala=scala); pezzo(nome,s,t,r,k,(0,0,0),(-1,0,-MU/2,ML,0,ALT) if t=='x' else (-MU/2,ML,-1,0,0,ALT),c='luce')
def piano(img,s,t): # un muro dipinto, raddrizzato: colonne = distanza dallo spigolo, righe = altezza (0 in cima)
    a=arr(img); px,py=P0[s]; f=ALT/{'d':1265,'c':1250}[s]; q=np.arange(ML+1)[None,:].astype(np.float32); z=np.arange(ALT,-1,-1)[:,None].astype(np.float32); X=np.broadcast_to(px+(q if t=='y' else -q),(ALT+1,ML+1)); Y=py+m*q-z/f
    return np.dstack([nd.map_coordinates(a[...,c],[Y,X],order=1,mode='nearest') for c in range(3)])
def tratto(n,s,t,fl,q0,scala=.85): # un tratto di muro fatto di pezzi raddrizzati, messo in prospettiva come gli altri
    w=fl.shape[1]; q1=q0+w-1; x=np.arange(w)+q0; X=(PER[s][0]+x) if t=='y' else (PER[s][0]-x)[::-1]; q=x if t=='y' else x[::-1]; top=int(PER[s][1]+m*q0-ALT)-2; bas=int(PER[s][1]+m*q1)+3; yy=np.arange(top,bas)[:,None].astype(np.float32); base=PER[s][1]+m*q[None,:]
    R=ALT-(base-yy); C=np.broadcast_to((q-q0)[None,:].astype(np.float32),R.shape); rgb=np.dstack([nd.map_coordinates(fl[...,c],[R,C],order=1,mode='nearest') for c in range(3)]); al=np.clip(base-yy+1,0,1)*np.clip(R+1,0,1)
    r=salva(n,rgb,al,(int(X[0]),top),q=84,scala=scala); k=sch(s,0,0); pezzo(n,s,t,r,k,(0,0,0),(-MU/2,0,q0,q1,0,ALT) if t=='x' else (q0,q1,-MU/2,0,0,ALT))
TINTA=np.array([50,54,67.]); FILO=(15,13,20)
def lastra(n,s,t,ps,k,p,b,col=1.0,viti=(),scala=1,**kw):  # pezzi di struttura disegnati: metallo scuro, filo nero, viti
    al,o=poli(ps); h,w=al.shape; g=np.random.default_rng(len(n)*7).normal(0,1,(h,w)); g=nd.gaussian_filter(g,(1.2,9))*7; rgb=np.repeat((TINTA*col)[None,None],h,0).repeat(w,1)+g[...,None]
    i=Image.fromarray(np.clip(rgb,0,255).astype(np.uint8)).resize((w*2,h*2)); d=ImageDraw.Draw(i); q=[((x-o[0])*2,(y-o[1])*2) for x,y in ps]; d.line(q+[q[0],q[1]],fill=FILO,width=11,joint='curve')
    for x,y in viti: x,y=(x-o[0])*2,(y-o[1])*2; d.ellipse([x-7,y-9,x+7,y+9],fill=(74,80,96),outline=FILO,width=4)
    r=salva(n,arr(i.resize((w,h),Image.LANCZOS)),al,o,q=84,scala=scala); pezzo(n,s,t,r,k,p,b,**kw)
def scacchi(campo,U,V,s): # il pavimento a scacchi si ridisegna esatto: stessi colori e stessa luce dipinti, piastrelle tutte uguali
    from scipy.optimize import minimize
    C=campo(U,V); L=C.mean(2); buono=(U>14)&(V>14)&(np.abs(U-V)<880)&(U<VEC[s][0]-25)&(V<VEC[s][1]-25); uf=lambda z:nd.uniform_filter(nd.uniform_filter(z,95),95); loc=uf(L*buono)/(uf(buono.astype(np.float32))+1e-6); S=np.tanh((L-loc)/14)*buono; q=(slice(None,None,4),slice(None,None,4))
    f=lambda p:-abs(float((S[q]*np.sin(np.pi*(U[q]-p[1])/p[0])*np.sin(np.pi*(V[q]-p[2])/p[0])).mean()))
    r=minimize(f,{'a':(95.84,59.61,78.13),'b':(95.96,77.45,40.46)}[s],method='Nelder-Mead',options=dict(xatol=.01,fatol=1e-6)); t,o,w=r.x; print(s,'piastrella',r.x.round(2),round(-r.fun,3))
    A_=np.floor((U-o)/t); B_=np.floor((V-w)/t); par=((A_+B_)%2)==0; du=np.abs((U-o)/t-np.round((U-o)/t)); dv=np.abs((V-w)/t-np.round((V-w)/t)); bo=np.minimum(du,dv)*t
    if (S*np.where(par,1,-1)).sum()<0: par=~par
    ok=buono&(bo>7); R=[]
    for k in (ok&par&(L>loc),ok&~par&(L<loc)): k=k.astype(np.float32); h6,w6=k.shape[0]//6,k.shape[1]//6; pic=lambda z:z[:h6*6,:w6*6].reshape(h6,6,w6,6).mean((1,3)); g=lambda z:nd.gaussian_filter(z,5)+.02*nd.gaussian_filter(z,22)+1e-5*nd.gaussian_filter(z,66); gk=g(pic(k)); R.append(np.dstack([nd.map_coordinates(g(pic(C[...,c]*k))/(gk+1e-12),np.mgrid[0:k.shape[0],0:k.shape[1]]/6-.4,order=1,mode='nearest') for c in range(3)]))
    global FASE,META
    if s=='a': FASE=(t,o,w,bool(par[0,0]!=((A_+B_)%2==0)[0,0])); z=np.abs(V-900)<120; z&=(U>100)&(U<950); META=[R[0][z].mean(0),R[1][z].mean(0)]; UU,VV=U,V
    else: UU,VV=LX-U,LY-V
    # il motivo e' uno solo per tutta la sala: conta le piastrelle dall'angolo del bar
    t,o,w,gi=FASE; A_=np.floor((UU-o)/t); B_=np.floor((VV-w)/t); par=(((A_+B_)%2)==0)^gi; du=np.abs((UU-o)/t-np.round((UU-o)/t)); dv=np.abs((VV-w)/t-np.round((VV-w)/t)); bo=np.minimum(du,dv)*t
    k=np.clip((V-(LY-420))/400,0,1)[...,None]*0; k=k*k*(3-2*k); R=[r*(1-k)+c*k for r,c in zip(R,META)]
    R=np.where(par[...,None],R[0],R[1]); gr=nd.gaussian_filter(np.random.default_rng(5).normal(0,1,U.shape),(1.4,5))*5; R=R+gr[...,None]; l=np.clip((bo-1.3)/1.3,0,1)[...,None]; R=R*(1-.12*np.clip(1-bo/8,0,1)[...,None]); return R*l+np.array([24,21,27.])*(1-l)
def pavimento(n,img,s,ombre,extra=None,scala=1):
    X1,Y1=LX,LY; px,py=P0[s]; a=arr(img); fx=fy=1
    x0,x1=int(PER[s][0]-Y1)-2,int(PER[s][0]+X1)+3; y0,y1=int(PER[s][1])-3,int(PER[s][1]+m*(X1+Y1))+4; yy,xx=np.mgrid[y0:y1,x0:x1].astype(np.float32)
    u=((xx-PER[s][0])+(yy-PER[s][1])/m)/2; v=((yy-PER[s][1])/m-(xx-PER[s][0]))/2; U,V=u*fx,v*fy
    # accanto alla testata dei muri il disegno mostra il muro: si riprende il motivo poco piu' in la'
    pas=2*97. if s in 'ab' else 150.
    def campo(U,V): X=px+U-V; Y=py+m*(U+V); return np.dstack([nd.map_coordinates(a[...,c],[Y,X],order=1,mode='nearest') for c in range(3)])
    rgb=campo(U,V)
    if s in 'ab': rgb=scacchi(campo,U,V,s)
    else:
        for bad,du in ((V-U>911,(pas,0)),(U-V>911,(0,pas))): r2=campo(U+du[0],V+du[1]); k=nd.gaussian_filter(bad.astype(np.float32),1.2)[...,None]; rgb=rgb*(1-k)+r2*k
    fuori=(px+U-V<4)|(px+U-V>WW-5)   # oltre il bordo del disegno: si copia una fila piu' in dentro
    if fuori.any() and s not in 'ab': r2=campo(U+np.where(px+U-V<4,pas,-pas)*0+np.where(px+U-V<4,97.,-97.),V+np.where(px+U-V<4,-97.,97.)); rgb=np.where(fuori[...,None],r2,rgb)
    al=np.clip(np.minimum.reduce([u+1,v+1,X1-u+1,Y1+2-v]),0,1); bordo=X1-u; rgb=rgb*np.clip((bordo-1)/3,0,1)[...,None]+np.array(FILO)*(1-np.clip((bordo-1)/3,0,1)[...,None])
    om=Image.new('L',(rgb.shape[1],rgb.shape[0]),0); d=ImageDraw.Draw(om)
    for o in ombre:
        if len(o)==5: x,y,p,q,f=o; d.ellipse([x-p-x0,y-q-y0,x+p-x0,y+q-y0],fill=f)
        else: d.polygon([(x-x0,y-y0) for x,y in o[0]],fill=o[1])
    # angolo fra muro e pavimento un po' piu' scuro
    sh=np.maximum(nd.gaussian_filter(np.asarray(om).astype(np.float32)/255,11),.42*np.exp(-np.minimum(np.minimum(u,v),X1-u).clip(0)/20))
    if extra is not None: sh=np.maximum(sh,extra(x0,y0,*sh.shape))
    rgb=rgb*(1-sh[...,None]*np.array([.62,.60,.50])); r=salva(n,rgb,al,(x0,y0),q=82,scala=scala); pezzo(n,s,'z',r,sch(s,0,0),(0,0,0),(0,X1,0,Y1,-2,0))
def struttura(s):
    X1,Y1=DIM[s]; S=lambda *a:sch(s,*a)
    # fascia di metallo lungo i due bordi esterni
    v=lambda f,L:[f(t,z) for t in (18,L-18) for z in (-FA*.3,-FA*.68)]
    lastra(f'{s}-fascia-y',s,'y',[S(0,Y1,0),S(X1,Y1,0),S(X1,Y1,-FA),S(0,Y1,-FA)],S(0,Y1),(0,Y1,0),(0,X1,Y1-1,Y1,-FA,-3),1.02,v(lambda t,z:S(t,Y1,z),X1))
    lastra(f'{s}-fascia-x',s,'x',[S(X1,0,0),S(X1,Y1,0),S(X1,Y1,-FA),S(X1,0,-FA)],S(X1,0),(X1,0,0),(X1-1,X1,0,Y1,-FA,-3),.86,v(lambda t,z:S(X1,t,z),Y1))
    t=MU/2; T=MU
    # lo spessore dei muri: sopra e di testa. Si vede solo quando si vede il muro («muro» = da quale piano dipende)
    lastra(f'{s}-cima-x',s,'z',[S(-T,-T,ALT),S(X1,-T,ALT),S(X1,0,ALT),S(-T,0,ALT)],S(0,0,ALT),(0,0,ALT),(0,X1,-T,0,ALT,ALT+2),1.12,muro='y',netto=1,scala=.8)
    lastra(f'{s}-cima-y',s,'z',[S(-T,-T,ALT),S(0,-T,ALT),S(0,Y1,ALT),S(-T,Y1,ALT)],S(0,0,ALT),(0,0,ALT),(-T,0,0,Y1,ALT,ALT+2),1.12,muro='x',netto=1,scala=.8)
    lastra(f'{s}-testa-x',s,'x',[S(X1,-T,-FA),S(X1,0,-FA),S(X1,0,ALT),S(X1,-T,ALT)],S(X1,0),(X1,0,0),(X1-1,X1,-T,0,0,ALT),.8,muro='y',netto=1)
    lastra(f'{s}-testa-y',s,'y',[S(-T,Y1,-FA),S(0,Y1,-FA),S(0,Y1,ALT),S(-T,Y1,ALT)],S(0,Y1),(0,Y1,0),(-T,0,Y1-1,Y1,0,ALT),1.0,muro='x',netto=1)
    # le costole che coprono le giunte fra un tratto di muro e l'altro
    g=21; v=lambda f:[f(z) for z in range(70,ALT,206)]
    lastra(f'{s}-costola-0',s,'y',[S(ML-g,0,0),S(ML+g,0,0),S(ML+g,0,ALT),S(ML-g,0,ALT)],S(ML,0),(ML,0,0),(ML-g,ML+g,-2,-1,0,ALT),1.15,v(lambda z:S(ML,0,z)))
    for n,q in ((1,ML),): lastra(f'{s}-costola-{n}',s,'x',[S(0,q-g,0),S(0,q+g,0),S(0,q+g,ALT),S(0,q-g,ALT)],S(0,q),(0,q,0),(-2,-1,q-g,q+g,0,ALT),1.0,v(lambda z:S(0,q,z)))
# ---- figure e scatole -------------------------------------------------------------------------
css=open('giro/scena-prima.css').read(); pos={q[0]:[float(v) for v in q[1:]] for q in re.findall(r'\.s-([\w-]+) \{ left: ([-\d.]+)%; top: ([-\d.]+)%; width: ([-\d.]+)%',css)}
def riq(n): p=pos[n]; w,h=Image.open(f'giro/sprite-prima/{n}.webp').size; return [round(p[0]*W/100),round(p[1]*H/100),w,h]
def figura(n,s,piede,z=0,b=(20,20,300),f=None,dx=0,dy=0,r=None,**kw):
    """piede = punto dello schermo (scena) su cui poggia, z = quanto e' alto da terra"""
    r=r or riq(n); r=[r[0]+dx,r[1]+dy,r[2],r[3]]; x,y=piede[0]+M,piede[1]; X,Y=terra(s,x,y,z); a,c,h=b
    pezzo(n,s,'f',r,(x,y),(X,Y,z),(X-a,X+a,Y-c,Y+c,z,z+h),f,**kw); return X,Y
def scatola(n,s,img,ma,spigolo,fianco,sopra,b,muro=None,q=88):
    """un mobile: la sagoma si divide in due facce lungo lo spigolo vicino, piu' il piano di sopra. spigolo=(x,ybasso) sul disegno largo"""
    a=arr(img); al=np.asarray(ma).astype(np.float32)/255; bb=Image.fromarray(((al>.03)*255).astype(np.uint8)).getbbox(); x0,y0,x1,y1=bb; a=a[y0:y1,x0:x1]; al=al[y0:y1,x0:x1]; yy,xx=np.mgrid[y0:y1,x0:x1]
    t=np.zeros_like(al)
    if sopra: p,o=poli(sopra); h,w=p.shape; Z=np.zeros((H,WW),np.float32); Z[o[1]:o[1]+h,o[0]:o[0]+w]=p; t=Z[y0:y1,x0:x1]
    lim=np.interp(yy[:,0],[q[1] for q in fianco],[q[0] for q in fianco])[:,None]; sx=np.clip(lim-xx+.5,0,1); X,Y=terra(s,spigolo[0]+DX[s],spigolo[1]); d=DX[s]
    bx0,bx1,by0,by1,bz=b(X,Y); B=(bx0,bx1,by0,by1,0,bz)
    fa=lambda nm,tp,mk,k,p,bx,**kw:pezzo(nm,s,tp,salva(nm,a,al*mk,(x0+d,y0),q=q),k,p,bx,c=f's-{n}',**kw)
    k=(spigolo[0]+d,spigolo[1]); fa(n+'-y','y',np.clip(sx-t,0,1),k,(X,Y,0),B); fa(n+'-x','x',np.clip(1-sx-t,0,1),k,(X,Y,0),B)
    if sopra: kz=(spigolo[0]+d,spigolo[1]-bz); fa(n+'-z','z',t,kz,(X,Y,bz),(bx0,bx1,by0,by1,bz-1,bz))
    # le due facce di dietro sono quelle davanti, specchiate; quella verso il muro a cui e' appoggiato non serve
    for f,q in (('y',[X,by0,0]),('x',[bx0,Y,0])):
        if muro!=f: pezzi.append(dict([p for p in pezzi if p['n']==f'{n}-{f}'][0],n=f'{n}-{f}r',p=[round(float(v),1) for v in q],retro=1))
    if muro:
        for p in pezzi:
            if p['n'].startswith(n+'-'): p['muro']=muro
    return X,Y
def chiave(i): # dal foglio con fondo magenta alla figura trasparente
    a=arr(i); mg=np.minimum(a[...,0],a[...,2])-a[...,1]; puro=(mg>150)&(np.abs(a[...,0]-a[...,2])<70); vic=nd.binary_dilation(puro,iterations=4); al=np.where(vic,np.clip(1-(mg-12)/215,0,1),1.); al[puro&(mg>225)]=0
    e=np.maximum(al,.06)[...,None]; rgb=np.where(vic[...,None],(a-(1-e)*np.array([255,0,255.]))/e,a); return np.clip(rgb,0,255),al
def ritagli(f,minimo):
    rgb,al=chiave(im(f)); lab,k=nd.label(nd.binary_dilation(al>.35,iterations=6)); ob=nd.find_objects(lab); out=[]
    for j,o in enumerate(ob):
        if (lab[o]==j+1).sum()>minimo: out.append((o,np.dstack([rgb[o],(al[o]*(lab[o]==j+1))*255]).astype(np.uint8)))
    return [Image.fromarray(v,'RGBA') for o,v in sorted(out,key=lambda q:(round(q[0][0].start/ (900 if f=='ogg' else 9999)),q[0][1].start))]
def nuova(n,i,alto):
    c=i.crop(i.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox()); c=c.resize((round(c.width*alto/c.height),alto),Image.LANCZOS); lavori.append(lambda:c.save(SP+n+'.webp',quality=90,method=5,alpha_quality=92)); return c
def posa_su(n,s,c,piede,su=0,**kw): # piede nella scena, centro della base; su = quanto la base disegnata scende sotto il punto
    return figura(n,s,piede,r=[round(piede[0]-c.width/2),round(piede[1]+su-c.height),c.width,c.height],**kw)
