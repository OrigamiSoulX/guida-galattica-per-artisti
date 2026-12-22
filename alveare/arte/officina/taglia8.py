import numpy as np
from PIL import Image, ImageDraw
from sam import taglia
t=Image.open('gen/tappeto2.png').convert('RGB'); k=1.2444; q=lambda *p:tuple(v*k for v in p)
m,s=taglia(t,(40,340,1120,1010),[q(300,440),q(600,600),q(720,620),q(480,480),q(400,600),q(78,480),q(392,312),q(560,765),q(852,581)],[q(300,620),q(700,470),q(200,350)],q(52,290,880,792)); m.save('masch/sam-tappeto2.png'); print('tappeto2',s)
# scena del retro senza sgabelli, globo e freccia: tavolo e leggio interi
b=Image.open('gen/pb.png').convert('RGB')
for f,o,ps in (('leggio2',(500,1300),[[(985,1765),(1200,1765),(1200,1815),(1430,1815),(1430,2260),(1180,2260),(1180,2110),(985,2110)]]),('tavolo2',(100,1400),[[(480,1740),(720,1740),(740,2190),(500,2190),(480,2160),(290,2160),(290,1835),(480,1835)]])):
    c=Image.open(f'gen/{f}.png').convert('RGB'); M=Image.new('L',b.size,0); d=ImageDraw.Draw(M)
    for p in ps: d.polygon(p,fill=255)
    F=Image.new('RGB',b.size); F.paste(c,o); b.paste(F,(0,0),M)
r=b.resize((1536,2752),Image.LANCZOS); r.save('gen/retro2-su.png')
for n,rect,pos,neg in (('b-tavolo2',(196,1580,676,2010),[(430,1760),(300,1760),(600,1760),(430,1960),(430,1925)],[(488,1400),(430,2080),(720,1700)]),('b-leggio2',(925,1630,1245,2090),[(1040,1880),(1170,1880),(1090,1720),(1040,1980)],[(1080,1500),(1080,2140),(1300,1850)])):
    m,s=taglia(r,(rect[0]-80,rect[1]-80,rect[2]+80,rect[3]+80),pos,neg,rect); m.save(f'masch/sam-{n}.png'); print(n,s)
