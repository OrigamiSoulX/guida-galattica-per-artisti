import numpy as np
from PIL import Image
s=open('esporta5.py').read(); i=s.index("a1,a2=[Image.open(f'gen/nuota"); j=s.index("pos.pop('cane-nuota1'",i)
A='/home/user/guida-galattica-per-artisti/alveare/assets'; 
import re; A=re.search(r"^A='([^']+)'",s,re.M).group(1) if re.search(r"^A='([^']+)'",s,re.M) else A
fatti=set(); exec(s[i:j])
F=Image.new('RGBA',(1300,500),(24,26,48,255)); x=10
for n in ('cane-nuota1','cane-nuota2'): c=Image.open(f'{A}/sprite/{n}.webp').convert('RGBA'); c=c.resize((630,630*c.height//c.width)); F.alpha_composite(c,(x,5)); x+=640
F.convert('RGB').save('gen/w9.jpg',quality=88)
