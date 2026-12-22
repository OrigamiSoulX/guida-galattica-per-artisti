# Gli oggetti geometrici della sala, costruiti a mano: sgabelli, tavoli, tazza, robottino, cartelli, globo.
# Stesso formato dei modelli generati (assets/figure/<nome>.json + .webp). Le ombre sono tre bande piatte, come nei disegni:
# ogni colore e' una striscia dal buio alla luce e ogni faccia ne prende un punto secondo come e' voltata. I fili d'inchiostro sono anelli e stecche nere.
# Si lancia da arte/officina: python giro/oggetti.py
import numpy as np,json,base64,os
from PIL import Image,ImageDraw
A=os.environ.get('ALVEARE','../..'); OUT=A+'/assets/figure/'; SP=A+'/assets/sprite/'
LUCE=np.array([.5,.8,.4]); LUCE=LUCE/np.linalg.norm(LUCE); INK=(20,16,18) # il davanti e' +x, la sinistra di chi guarda +z
class Ogg:
    def __init__(s,nome,luce=None): s.luce=LUCE if luce is None else np.array(luce)/np.linalg.norm(luce); s.nome=nome; s.P=[]; s.N=[]; s.U=[]; s.I=[]; s.col=[]; s.img=Image.new('RGB',(512,512),(60,60,70)); s.f=0
    def colore(s,c): # una striscia di 4 bande; restituisce la riga
        c=tuple(c)
        if c not in s.col:
            y=len(s.col)*8; s.col.append(c); d=ImageDraw.Draw(s.img)
            for k,q in enumerate((.5,.72,1,1.2)): d.rectangle([k*16,y,k*16+15,y+7],fill=tuple(int(min(255,v*q)) for v in c) if c!=INK else INK)
        return s.col.index(c)
    def mesh(s,P,F,c,uv=None):
        P=np.asarray(P,float); F=np.asarray(F,int); r=s.colore(c) if uv is None else 0
        for f in F: # facce piatte: ogni faccia ha i suoi vertici
            t=P[f]; n=np.cross(t[1]-t[0],t[2]-t[0]); l=np.linalg.norm(n)
            if l<1e-9: continue
            n/=l; b=len(s.P); q=n@s.luce; k=0 if q<-.25 else 1 if q<.25 else 2 if q<.8 else 3
            for j in range(3): s.P.append(t[j]); s.N.append(n); s.U.append(((k*16+8)/512,(r*8+4)/512) if uv is None else uv[f[j]])
            s.I+=[b,b+1,b+2]
    def tornio(s,prof,c,n=28,c0=(0,0),uv=None): # profilo (raggio, altezza) dal basso in alto, girato attorno a y
        a=np.linspace(0,2*np.pi,n,endpoint=False); P=[(c0[0]+r*np.cos(t),y,c0[1]+r*np.sin(t)) for r,y in prof for t in a]; F=[]
        for i in range(len(prof)-1):
            for j in range(n): k=(j+1)%n; p,q,u,v=i*n+j,i*n+k,(i+1)*n+j,(i+1)*n+k; F+=[(p,u,q),(q,u,v)]
        s.mesh(P,F,c)
    def disco(s,r,y,c,n=36,c0=(0,0),uv=None,giu=False):
        a=np.linspace(0,2*np.pi,n,endpoint=False); P=[(c0[0],y,c0[1])]+[(c0[0]+r*np.cos(t),y,c0[1]+r*np.sin(t)) for t in a]; F=[(0,1+(j+1)%n,1+j) for j in range(n)]; F=[f[::-1] for f in F] if giu else F
        s.mesh(P,F,c,None if uv is None else [(uv[0]+uv[2]*(p[0]-c0[0])/r,uv[1]+uv[2]*(p[2]-c0[1])/r) for p in P])
    def filo(s,r,y,g=.006,n=36,c0=(0,0)): # un anello d'inchiostro
        s.tornio([(r-g,y),(r,y-g),(r+g,y),(r,y+g),(r-g,y)],INK,n,c0)
    def tubo(s,a,b,r,c,r2=None,n=10,tappi=True):
        a,b=np.array(a,float),np.array(b,float); r2=r2 or r; d=(b-a)/np.linalg.norm(b-a); u=np.cross(d,(0,0,1) if abs(d[2])<.9 else (1,0,0)); u/=np.linalg.norm(u); v=np.cross(d,u); t=np.linspace(0,2*np.pi,n,endpoint=False)
        P=[a+r*(np.cos(q)*u+np.sin(q)*v) for q in t]+[b+r2*(np.cos(q)*u+np.sin(q)*v) for q in t]+[a,b]; F=[]
        for j in range(n): k=(j+1)%n; F+=[(j,k,n+j),(k,n+k,n+j)]+([(2*n,k,j),(2*n+1,n+j,n+k)] if tappi else [])
        s.mesh(P,F,c)
    def arco(s,pts,r,c,n=8):
        for a,b in zip(pts,pts[1:]): s.tubo(a,b,r,c,n=n)
    def scatola(s,c,d,col,fili=.006,faccia=None): # centro, misure; faccia={'+x':(u0,v0,u1,v1)} mette un disegno su quel lato
        c,d=np.array(c,float),np.array(d,float)/2; V=np.array([[x,y,z] for x in (-1,1) for y in (-1,1) for z in (-1,1)])*d+c
        Q={'-x':(0,1,3,2),'+x':(5,4,6,7),'-y':(0,4,5,1),'+y':(2,3,7,6),'-z':(4,0,2,6),'+z':(1,5,7,3)}
        for k,q in Q.items(): # q: basso-sinistra, basso-destra, alto-destra, alto-sinistra visti da fuori
            P=V[list(q)]; uv=None
            if faccia and k in faccia: u0,v0,u1,v1=[v/512 for v in faccia[k]]; uv=[(u0,v1),(u1,v1),(u1,v0),(u0,v0)]
            s.mesh(P,[(0,1,2),(0,2,3)],col,uv)
        if fili:
            for i in range(8):
                for j in range(i+1,8):
                    if (np.abs(V[i]-V[j])>1e-9).sum()==1: s.tubo(V[i],V[j],fili,INK,n=4)
    def palla(s,c,r,col,n=14,sy=1): a=np.linspace(-np.pi/2,np.pi/2,n//2+2); s.tornio([(max(1e-4,r*np.cos(t)),c[1]+r*sy*np.sin(t)) for t in a],col,n,(c[0],c[2]))
    def salva(s,forma=None): # forma: il nome del file della forma, quando piu' oggetti la condividono
        s.forma=forma or s.nome
        P,N,U=np.array(s.P),np.array(s.N),np.array(s.U); key=[tuple(v) for v in np.round(P*4000).astype(int)]; D={} # normali lisciate, solo per il contorno
        for k,n in zip(key,N): D[k]=D.get(k,0)+n
        N=np.array([D[k]/(np.linalg.norm(D[k])+1e-9) for k in key]); lo,hi=P.min(0),P.max(0); hi=np.maximum(hi,lo+1e-6)
        b=lambda a:base64.b64encode(a.tobytes()).decode(); assert len(P)<65536,(s.nome,len(P))
        json.dump(dict(vertici=len(P),facce=len(s.I)//3,lo=[round(float(v),5) for v in lo],hi=[round(float(v),5) for v in hi],pos=b(np.round((P-lo)/(hi-lo)*65535).astype('<u2')),uv=b(np.round(np.clip(U,0,1)*65535).astype('<u2')),nor=b(np.round(N*127).astype('i1')),idx=b(np.array(s.I).astype('<u2'))),open(OUT+s.forma+'.json','w'),separators=(',',':'))
        s.img.save(OUT+s.nome+'.webp',quality=92,method=6); print(s.nome,len(s.I)//3,'facce',np.round(hi-lo,2))
def piano(n,cx,cy,rx,ry,lato): # il piano rotondo di un tavolo dipinto, raddrizzato in un quadrato
    i=np.asarray(Image.open(SP+n+'.webp').convert('RGB')); y,x=np.mgrid[0:lato,0:lato]; u,v=(x+.5)/lato*2-1,(y+.5)/lato*2-1; # il disegno guarda da un angolo: la pianta e' girata di 45 gradi
    import scipy.ndimage as nd
    return Image.fromarray(np.dstack([nd.map_coordinates(i[...,c].astype(np.float32),[cy+v*ry,cx+u*rx],order=1,mode='nearest') for c in range(3)]).astype(np.uint8))
LEGNO=(126,90,66)
def sgabello(nome,seduta):
    o=Ogg(nome); 
    for k in range(4): t=np.pi/4+k*np.pi/2; c,z=np.cos(t),np.sin(t); o.tubo((.285*c,0,.285*z),(.18*c,.86,.18*z),.031,LEGNO,.027)
    a=np.linspace(0,2*np.pi,25); o.arco([(.243*np.cos(t),.34,.243*np.sin(t)) for t in a],.017,LEGNO,6)
    o.tornio([(.05,.84),(.25,.84),(.265,.86),(.265,.89)],LEGNO); o.filo(.265,.893)
    o.tornio([(.265,.893),(.3,.905),(.305,.95),(.295,.985),(.27,1.0)],seduta); o.disco(.27,1.0,seduta); o.filo(.283,.994,.004); o.salva('sgabello')
for n,c in (('sgabello-blu',(96,118,130)),('sgabello-verde',(140,142,86)),('sgabello-rosso',(176,88,74)),('sgabello-bruno',(124,54,46))): sgabello(n,c)
if __name__=='__main__':
    o=Ogg('tavolo-bisca'); o.img.paste(piano('b-tavolo',233,132,206,108,384),(128,128)); o.disco(.86,.8,(40,110,64),48,uv=(320/512,320/512,190/512))
    BR=(150,98,52); o.tornio([(.12,.0),(.44,.0),(.48,.04),(.44,.09),(.22,.15),(.18,.45),(.36,.66),(.86,.68)],(96,62,40),36); o.tornio([(.86,.66),(.985,.68),(1.0,.74),(.985,.81),(.93,.835),(.87,.82),(.86,.8)],BR,48); o.filo(.985,.68,.009,48); o.filo(.87,.822,.008,48); o.filo(.48,.04,.008)
    for k in range(10): t=k*np.pi/5; o.palla((.93*np.cos(t),.835,.93*np.sin(t)),.022,(214,176,96),8)
    o.salva()
    o=Ogg('tavolino'); o.img.paste(piano('tavolino',94,113,80,40,256),(128,128)); o.disco(.24,.72,(150,96,62),40,uv=(256/512,256/512,126/512)); o.tornio([(.02,.695),(.24,.695),(.25,.707),(.24,.72)],(128,80,52),40); o.filo(.249,.707,.005,40)
    FE=(92,98,112); o.tornio([(.145,0),(.148,.015),(.1,.035),(.035,.05),(.024,.09),(.024,.695)],FE); o.filo(.147,.012,.005)
    x,z=.02,.11; VE=(196,226,232); o.tornio([(.05,.722),(.05,.73),(.008,.735),(.008,.82)],VE,14,(x,z)); o.tornio([(.008,.82),(.085,.92)],(226,96,150),16,(x,z)); o.disco(.078,.913,(240,130,170),16,(x,z)); o.filo(.085,.92,.004,16,(x,z))
    x,z=-.04,-.09; o.tornio([(.05,.722),(.05,.73),(.01,.74),(.01,.78)],VE,14,(x,z)); o.tornio([(.01,.78),(.055,.83),(.05,.9)],(238,86,122),16,(x,z)); o.tornio([(.05,.9),(.04,.95),(.055,1.02)],(250,190,70),16,(x,z)); o.disco(.05,1.0,(252,214,110),16,(x,z)); o.filo(.055,1.02,.004,16,(x,z))
    o.tubo((x+.01,.95,z),(x+.07,1.18,z+.02),.006,(244,240,226),n=6); o.tubo((x-.01,.95,z),(x-.06,1.13,z),.005,LEGNO,n=6); o.tornio([(.085,1.09),(.045,1.13),(.002,1.15)],(222,84,86),10,(x-.055,z)); o.tornio([(.002,1.1),(.085,1.088)],(170,56,64),10,(x-.055,z)); o.salva()
    o=Ogg('tazza',(.45,.8,-.6)); CE=(218,216,206); o.tornio([(.3,0),(.33,.03),(.34,.1),(.34,.9),(.355,.95),(.34,.98)],CE); o.tornio([(.34,.98),(.29,.97),(.29,.86)],CE); o.disco(.292,.88,(52,40,36)); o.filo(.342,.97,.012); o.filo(.31,.02,.012)
    o.arco([(.33+.2*np.sin(t),.5+.27*np.cos(t),0) for t in np.linspace(.15,np.pi-.15,12)],.05,CE,8)
    for a,l in ((-.9,.3),(-1.35,.22),(-1.75,.5),(-2.2,.24)): o.tubo((.342*np.cos(a),.94,.342*np.sin(a)),(.342*np.cos(a),.94-l,.342*np.sin(a)),.03,(120,84,56),.022,8)
    o.salva()
    o=Ogg('robottino'); GR=(140,150,164); d=ImageDraw.Draw(o.img); d.rectangle([128,128,255,255],fill=(150,160,172)); [d.ellipse([x-24,150,x+24,198],fill=(238,206,120),outline=INK,width=6) for x in (160,224)]; [d.ellipse([x-8,166,x+8,182],fill=INK) for x in (166,218)]; d.rounded_rectangle([158,216,226,236],6,fill=(70,76,88),outline=INK,width=5)
    d.rectangle([256,128,383,255],fill=(140,150,164)); d.rectangle([280,156,358,214],fill=(202,164,92),outline=INK,width=6); d.text((292,170),'PANICO',fill=INK)
    o.scatola((0,.62,0),(.36,.34,.44),GR,.012,{'+x':(128,128,256,256)}); o.scatola((0,.28,0),(.3,.3,.36),GR,.012,{'+x':(256,128,384,256)}); o.scatola((.02,.05,.1),(.2,.1,.13),GR,.01); o.scatola((.02,.05,-.1),(.2,.1,.13),GR,.01)
    for s in (1,-1): o.arco([(0,.38,.18*s),(.02,.28,.26*s),(.06,.18,.25*s)],.03,GR); o.palla((.06,.16,.25*s),.045,GR,8)
    o.tubo((0,.79,0),(0,.92,0),.014,INK,n=6); o.palla((0,.95,0),.055,(196,52,48),12); o.tubo((0,.44,0),(0,.46,0),.09,(90,96,108)); o.salva()
    for nome,piega in (('cartello-tavoli',1),('cartello-banco',-1)): # la freccia indica sempre la stessa parte: dietro il cartello e' disegnata al contrario
        o=Ogg(nome); FE=(88,84,84)
        for k,s in ((0,1),(1,-1)):
            t=Image.new('RGB',(512,320),(74,62,58)); d=ImageDraw.Draw(t); d.rounded_rectangle([14,14,498,306],20,outline=(48,40,40),width=10); [d.ellipse([x-10,y-10,x+10,y+10],fill=(120,112,108),outline=INK,width=3) for x in (44,468) for y in (44,276)]
            f=[(90,160),(200,70),(200,70),(90,160),(200,250),(90,160),(420,160)]
            for w,c in ((58,(110,52,34)),(40,(196,84,34)),(22,(255,150,60)),(9,(255,226,170))): d.line([(200,74),(96,160),(200,246)],fill=c,width=w,joint='curve'); d.line([(110,160),(410,160)],fill=c,width=w); [d.ellipse([x-w/2,y-w/2,x+w/2,y+w/2],fill=c) for x,y in ((200,74),(200,246),(410,160))]
            t=t if s*piega>0 else t.transpose(Image.FLIP_LEFT_RIGHT); o.img.paste(t.resize((256,160),Image.LANCZOS),(100+k*0,150+k*170))
        o.scatola((0,.84,0),(.045,.3,.39),FE,.007,{'+x':(100,150,356,310),'-x':(100,320,356,480)}); o.tornio([(.095,0),(.095,.012),(.05,.03),(.018,.04),(.016,.71)],(112,108,108),18); o.filo(.095,.008,.006,18); o.salva()
    o=Ogg('globo'); VI=(132,86,66); o.tornio([(.1,0),(.2,.0),(.21,.03),(.13,.08),(.08,.13),(.07,.44),(.13,.53)],(96,60,48)); o.tornio([(.02,.53),(.34,.53),(.36,.56),(.35,.6)],VI,36); o.disco(.35,.6,(158,108,84),36); o.filo(.36,.56,.008,36); o.filo(.35,.602,.006,36); o.filo(.21,.02,.007)
    o.tornio([(.17,.6),(.18,.63),(.14,.67),(.11,.71)],(74,62,96));
    d=ImageDraw.Draw(o.img); R=np.random.default_rng(4); g=Image.new('RGB',(256,128),(96,44,168)); q=ImageDraw.Draw(g)
    for k in range(13):
        x=R.uniform(0,256); y=64.; p=[(x,y)]; v=R.choice((-1,1))
        for _ in range(7): x+=R.uniform(-13,13); y+=v*9; p.append((x,y))
        for w,c in ((7,(140,70,220)),(4,(208,150,255)),(1,(255,244,255))): q.line(p,fill=c,width=w,joint='curve')
    q.rectangle([0,58,256,70],fill=(236,206,255)); o.img.paste(g,(200,200)); n=24; P,F,U=[],[],[]
    for i in range(n//2+1):
        for j in range(n+1): t,f=np.pi*i/(n/2),2*np.pi*j/n; P.append((.235*np.sin(t)*np.cos(f),.91-.235*np.cos(t),.235*np.sin(t)*np.sin(f))); U.append(((201+254*j/n)/512,(327-126*i/(n/2))/512))
    for i in range(n//2):
        for j in range(n): a=i*(n+1)+j; F+=[(a,a+n+1,a+1),(a+1,a+n+1,a+n+2)]
    o.mesh(P,F,None,U); o.palla((.1,1.06,.09),.03,(236,220,255),8); o.salva()
