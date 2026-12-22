# Tappeto con gatto e bancone sgombro
import numpy as np
from PIL import Image
from sam import taglia
t=Image.open('gen/tappeto.png').convert('RGB'); k,s=taglia(t,(50,300,980,900),[(490,545),(330,430),(230,520),(670,600),(540,730),(400,620),(120,530),(560,830),(885,635),(505,365)],[(700,450),(250,680),(800,760),(420,800)],(88,338,920,862)); k.save('masch/sam-tappeto.png'); print('tappeto',s)
# il bancone: riquadro 1024 sgombro incollato sulla scena da 1530x2720
b=Image.open('gen/banco2.png').convert('RGB'); b.paste(Image.open('gen/sgombro.png').convert('RGB').resize((1024,1024)),(506,880)); r=b.resize((1536,2752),Image.LANCZOS); r.save('gen/bancone-su.png')
J=[('sga',(760,1700,925,2010),[(838,1760),(845,1850),(840,1985),(772,1950),(905,1945)],[(800,1900),(880,1890),(960,1800)]),('sgb',(935,1820,1105,2120),[(1020,1880),(1025,2000),(1022,2090),(952,2050),(1085,2050)],[(985,1990),(1060,1990),(900,1900)]),('sgc',(1130,1945,1300,2245),[(1218,2000),(1222,2100),(1222,2215),(1152,2180),(1285,2180)],[(1185,2110),(1260,2110),(1330,2100)])]
for n,rect,pos,neg in J:
    k,s=taglia(r,(rect[0]-70,rect[1]-70,min(1536,rect[2]+70),rect[3]+70),pos,neg,rect); k.save(f'masch/sam-{n}.png'); print(n,s)
