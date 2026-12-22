# Sagome dei pezzi del lato banco, dalla scena rifatta (gen/banco-su.png, 1536x2752).
import numpy as np
from PIL import Image
from sam import taglia
b=Image.open('gen/banco2.png').convert('RGB'); K=(1536/b.width,2752/b.height); r=b.resize((1536,2752),Image.LANCZOS); r.save('gen/banco-su.png')
# coordinate prese guardando l'immagine a 810x1440 (lato sinistro di v9): si moltiplicano per s
s=1536/810; t=2752/1440; q=lambda p:(p[0]*s,p[1]*t)
O={'n-ampolla':((118,818,388,1142),[(240,860),(300,1000),(160,990),(250,1125)],[(90,940),(420,1000),(370,1070),(345,1040)]),
 'n-freccia':((44,904,142,1112),[(92,940),(92,1050),(92,1100)],[(150,1000),(60,1010)]),
 'n-tavolino':((302,990,434,1226),[(370,1075),(366,1150),(366,1205),(338,1045),(376,1035)],[(280,1000),(300,1160)]),
 'n-gatto':((424,1146,590,1254),[(460,1205),(530,1190),(575,1210)],[(400,1230),(500,1262)]),
 'n-cassa':((440,696,558,836),[(480,740),(510,790),(470,790)],[(430,780),(548,850)]),
 'n-tazza':((524,812,564,860),[(545,836)],[(575,850)]),
 'n-mancia':((612,868,656,926),[(634,890),(634,910)],[(600,900),(665,900)]),
 'n-lampada1':((580,434,614,506),[(597,482),(597,448)],[(560,480),(625,480)]),
 'n-lampada2':((736,504,770,580),[(753,555),(753,520)],[(720,560),(785,560)]),
 'n-insegna':((470,8,754,236),[(540,70),(690,150),(610,110)],[(420,100),(600,200)]),
 'n-banco':((392,790,810,1170),[(600,870),(620,960),(740,1080),(440,1000),(540,1000),(645,1060),(730,910)],[(480,740),(660,760),(350,1000),(560,1190)])}
for n,(rect,pos,neg) in O.items():
    R=(rect[0]*s,rect[1]*t,rect[2]*s,rect[3]*t); m=max(40,(R[2]-R[0])*.25); box=tuple(int(v) for v in (max(0,R[0]-m),max(0,R[1]-m),min(1536,R[2]+m),min(2752,R[3]+m)))
    k,sc=taglia(r,box,[q(p) for p in pos],[q(p) for p in neg],R); k.save(f'masch/sam-{n}.png'); print(n,sc,flush=True)
# le sei pose: ognuna nel suo riquadro da 1024
for n in ('idle','listen','think','happy','unsure','care'):
    c=b.crop((506,880,1530,1904)) if n=='idle' else Image.open(f'gen/p-{n}.png').convert('RGB')
    f=1024/724; pos=[(300+x*f/1.448*1.0,y*f/1.448) for x,y in ()]
    P=[(700,360),(730,560),(690,480),(760,640)]; G=[(360,560),(900,430),(560,330),(1000,600),(560,900),(700,860)]
    k,sc=taglia(c,(380,120,1024,900),P,G,(452,170,880,812)); k.save(f'masch/sam-q-{n}.png'); print('q',n,sc,flush=True)
