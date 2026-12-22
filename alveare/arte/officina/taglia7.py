import numpy as np
from PIL import Image
from sam import taglia
c=Image.open('gen/ampolla3.png').convert('RGB'); k,s=taglia(c,(150,80,820,800),[(480,190),(350,460),(620,560),(560,330),(480,700),(680,450)],[(170,560),(780,650),(400,790),(620,120)],(226,108,736,728)); k.save('masch/sam-ampolla3.png'); print('ampolla3',s)
