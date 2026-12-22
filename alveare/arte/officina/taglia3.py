# Sagome dell'ampolla col delfino e della freccia, dalla meta' bassa del lato banco ridipinta.
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from sam import taglia
r=Image.open('gen/ampolla.png').convert('RGB')
O={'n-ampolla':((222,180,740,800),[(480,520),(470,300),(330,560),(480,740)],[(160,500),(800,600),(480,860)]),
   'n-freccia':((80,348,272,746),[(176,410),(176,600),(176,720)],[(60,600),(300,500)])}
for n,(rect,pos,neg) in O.items():
    box=(max(0,rect[0]-70),max(0,rect[1]-70),min(1536,rect[2]+70),min(1376,rect[3]+70)); m,s=taglia(r,box,pos,neg,rect); a=np.array(m).astype(float)/255
    b=nd.binary_fill_holes(nd.binary_closing(a>.5,iterations=3)); a=np.maximum(a*b,nd.gaussian_filter(nd.binary_erosion(b,iterations=2).astype(float),1.2)); Image.fromarray((a*255).astype(np.uint8)).save(f'masch/{n}.png'); print(n,s,flush=True)
P=np.array(r); t=np.maximum(np.array(Image.open('masch/n-ampolla.png')),np.array(Image.open('masch/n-freccia.png'))).astype(float)[...,None]/255
Image.fromarray((P*t+np.array((255,0,255))*(1-t)).astype(np.uint8)).crop((40,140,800,860)).save('gen/v5.jpg',quality=88)
