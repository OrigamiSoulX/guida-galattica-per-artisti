# sfondo vuoto: LaMa sulle zone di personaggi e oggetti mobili
import torch, numpy as np
from PIL import Image, ImageFilter, ImageDraw
im=None
def lama(im,mask):
    m=torch.jit.load('modelli/big-lama.pt',map_location='cpu').eval()
    a=torch.from_numpy(np.asarray(im)).permute(2,0,1)[None].float()/255; k=(torch.from_numpy(np.asarray(mask))[None,None]>20).float()
    H,W=a.shape[2:]; ph,pw=(-H)%8,(-W)%8
    a=torch.nn.functional.pad(a,(0,pw,0,ph),mode='reflect'); k=torch.nn.functional.pad(k,(0,pw,0,ph),mode='reflect')
    with torch.no_grad(): o=m(a,k)[0].permute(1,2,0).numpy()[:H,:W]
    o=Image.fromarray((o*255).clip(0,255).astype(np.uint8)); r=im.copy(); r.paste(o,(0,0),mask.point(lambda v:255 if v>20 else 0).filter(ImageFilter.GaussianBlur(1))); return r
if __name__=='__main__':
    M=np.zeros((1376,768),np.uint8)
    for n in ['barista','losco','vasca','tavolino','gatto','cassa','tazza','lampada1','lampada2','sgabello4']:
        M=np.maximum(M,np.asarray(Image.open(f'masch/{n}.png')))
    M=Image.fromarray(np.where(M>60,255,0).astype(np.uint8))
    d=ImageDraw.Draw(M); d.line([(567,190),(567,420)],fill=255,width=7); d.line([(714,275),(714,500)],fill=255,width=7)
    M=M.filter(ImageFilter.MaxFilter(9))
    M.save('masch/tutto.png'); lama(im,M).save('sprite/vuoto.png')
