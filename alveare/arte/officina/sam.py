import torch, numpy as np
from PIL import Image
from transformers import SamModel, SamProcessor
M='facebook/sam-vit-large'
m=SamModel.from_pretrained(M).eval(); p=SamProcessor.from_pretrained(M)
def taglia(im, box, pos, neg=(), rect=None, scelta=None):
    """im RGB; box = finestra di lavoro; pos/neg punti in coordinate immagine; rect = riquadro oggetto"""
    c=im.crop(box); k=1024/max(c.size); C=c.resize((round(c.width*k),round(c.height*k)),Image.LANCZOS)
    f=lambda q:[(q[0]-box[0])*k,(q[1]-box[1])*k]
    pts=[f(q) for q in list(pos)+list(neg)]; lab=[1]*len(pos)+[0]*len(neg)
    kw={}
    if rect: kw['input_boxes']=[[f(rect[:2])+f(rect[2:])]]
    i=p(C,input_points=[[pts]],input_labels=[[lab]],return_tensors='pt',**kw)
    with torch.no_grad(): o=m(**i,multimask_output=True)
    ms=p.image_processor.post_process_masks(o.pred_masks,i['original_sizes'],i['reshaped_input_sizes'],binarize=False)[0][0]
    s=o.iou_scores[0,0]; j=int(s.argmax()) if scelta is None else scelta
    a=(torch.sigmoid(ms[j]*1.5).numpy()*255).astype(np.uint8)
    r=Image.new('L',im.size,0); r.paste(Image.fromarray(a).resize(c.size,Image.LANCZOS),box[:2]); 
    return r, [round(float(x),3) for x in s]
