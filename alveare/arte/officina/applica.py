import json,re,os,numpy as np
from PIL import Image
os.chdir('/home/user/guida-galattica-per-artisti/alveare'); t=json.load(open('/tmp/claude-0/s/516522619294/scratchpad/tocchi.json')); i=open('index.html').read(); c=open('styles.css').read()
a=i.index('<div class="photo side-a">'); b=i.index('<div class="photo side-b"'); A,B=i[a:b],i[b:]
def path(h,k,d):
    h,n=re.subn(rf'<path data-for="{k}" d="[^"]*"/>',f'<path data-for="{k}" d="{d}"/>',h); assert n==1,(k,n); return h
for k in ('curio','turn','till','talk','guide'): A=path(A,k,t[k]['d'])
for k in ('den','quiz','spark','dog'): B=path(B,k,t[k]['d'])
B,n=re.subn(r'<path class="nap" data-for="dog" d="[^"]*"/>',f'<path class="nap" data-for="dog" d="{t["nap"]["d"]}"/>',B); assert n==1
B=path(B,'turn',t['back']['d']); open('index.html','w').write(i[:a]+A+B)
for cls,k in (('dolphin','curio'),('turn','turn'),('den','den'),('quiz','quiz'),('spark','spark'),('dog','dog'),('back','back'),('till','till'),('barista','talk'),('guide','guide')):
    x,y,w,h=t[k]['spot']; g=max(0,11.8-w); x-=g/2; w+=g   # almeno 44 punti su un telefono da 390
    c,n=re.subn(rf'\n\.spot-{cls} \{{[^}}]*\}}',f'\n.spot-{cls} {{ left: {x:.1f}%; top: {y:.1f}%; width: {w:.1f}%; height: {h:.1f}%; }}',c); assert n==1,(cls,n)
x,y,w,h=t['nap']['spot']; c,n=re.subn(r"\n\.stage\[data-dog='dorme'\] \.spot-dog \{[^}]*\}",f"\n.stage[data-dog='dorme'] .spot-dog {{ left: {x:.1f}%; top: {y:.1f}%; width: {w:.1f}%; height: {h:.1f}%; }}",c); assert n==1
im=np.array(Image.open('assets/sprite/ampolla.webp').convert('RGBA')).astype(int); r=(im[...,0]>200)&(im[...,1]<110)&(im[...,2]<110)&(im[...,3]>200)&(np.arange(im.shape[0])[:,None]<im.shape[0]*.4); ys,xs=np.where(r); H,W=im.shape[:2]; ang=np.degrees(np.arctan(np.polyfit(xs,ys,1)[0]))
c,n=re.subn(r'\n\.visore \{[^}]*\}',f'\n.visore {{ position: absolute; left: {xs.min()/W*100:.1f}%; top: {(ys.min()+ys.max())/2/H*100-1.6:.1f}%; width: {(xs.max()-xs.min())/W*100:.1f}%; height: 3.2%; overflow: hidden; transform: rotate({ang:.1f}deg); border-radius: 40%; }}',c); assert n==1; open('styles.css','w').write(c)
s=open('sw.js').read(); q=lambda l:json.dumps(l).replace('"',"'")
s=re.sub(r"const SPRITE = \[[^\]]*\];","const SPRITE = "+q(sorted(x[:-5] for x in os.listdir('assets/sprite')))+";",s); s=re.sub(r"const BISCA = \[[^\]]*\];","const BISCA = "+q(sorted(os.listdir('assets/bisca')))+";",s)
s=re.sub(r"alveare-app-v\d+","alveare-app-v12",s)
if "'tempo.js'" not in s: s=s.replace("'bisca.js',","'bisca.js', 'tempo.js', 'guida.js',")
if "'cane.js'" not in s: s=s.replace("'guida.js',","'guida.js', 'cane.js',").replace("'assets/moneta.svg',","'assets/moneta.svg', 'assets/pallina.svg',")
open('sw.js','w').write(s); print(os.listdir('assets/bisca'))
