# Ritaglia dal retro dipinto i pezzi che stanno su livelli propri. SAM propone la sagoma, la differenza con la stanza vuota la tiene pulita.
import numpy as np, json
from PIL import Image
from scipy import ndimage as nd
from sam import taglia
r=Image.open('gen/retro-su.png').convert('RGB'); D=np.array(Image.open('gen/diff.png'))>127; D=nd.binary_dilation(D,iterations=5)
# nome: (riquadro dell'oggetto, punti dentro, punti fuori)
O={'b-losco':((300,1225,676,1640),[(488,1400),(488,1300),(400,1560),(580,1560)],[(430,1780),(700,1560)]),
   'b-tavolo':((196,1590,668,2010),[(430,1760),(300,1760),(560,1760),(430,1930)],[(488,1400),(390,2060),(600,2080)]),
   'b-lampada':((372,1080,540,1216),[(456,1150)],[(456,1300)]),
   'b-sgabello1':((316,1872,456,2150),[(384,1910),(384,2000)],[(300,1800),(560,2000)]),
   'b-globo':((500,1790,700,2190),[(596,1880),(596,2020),(596,2140)],[(430,1760),(384,1950)]),
   'b-robot':((944,1260,1250,1680),[(1080,1420),(1080,1580),(1190,1400)],[(1090,1800),(900,1500)]),
   'b-leggio':((920,1630,1240,2010),[(1040,1850),(1160,1820),(1090,1720)],[(1080,1500),(1096,2060)]),
   'b-sgabello2':((1010,1800,1186,2100),[(1096,1840),(1096,1960)],[(1040,1750),(1230,1900)]),
   'b-freccia':((1196,1850,1400,2250),[(1300,1920),(1290,2100),(1290,2225)],[(1150,1900)])}
out={}
for n,(rect,pos,neg) in O.items():
    box=(max(0,rect[0]-90),max(0,rect[1]-90),min(1536,rect[2]+90),min(2752,rect[3]+90))
    m,s=taglia(r,box,pos,neg,rect); m.save(f'masch/sam-{n}.png'); print(n,s,flush=True)
