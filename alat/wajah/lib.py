import json,numpy as np
from PIL import Image,ImageDraw
EY={'L':1.591,'P':1.49}; S=3000
def geo(k):
    d=json.load(open(f'{k}.json')); return np.array(d['P']).reshape(-1,3),np.array(d['U']).reshape(-1,2),np.array(d['I']).reshape(-1,3)
def tris(P,I,k):
    c=P[I].mean(1); return I[(c[:,1]>EY[k]-0.17)&(c[:,1]<EY[k]+0.09)&(abs(c[:,0])<0.12)&(c[:,2]>0.0)]
def raster(pts,W,H,fn):
    (x0,y0),(x1,y1),(x2,y2)=pts
    d=(y1-y2)*(x0-x2)+(x2-x1)*(y0-y2)
    if abs(d)<1e-9: return
    a,b=max(int(min(x0,x1,x2)),0),min(int(max(x0,x1,x2))+2,W); c,e=max(int(min(y0,y1,y2)),0),min(int(max(y0,y1,y2))+2,H)
    if a>=b or c>=e: return
    X,Y=np.meshgrid(np.arange(a,b),np.arange(c,e))
    l0=((y1-y2)*(X-x2)+(x2-x1)*(Y-y2))/d; l1=((y2-y0)*(X-x2)+(x0-x2)*(Y-y2))/d; l2=1-l0-l1
    m=(l0>-0.02)&(l1>-0.02)&(l2>-0.02)
    if m.any(): fn(X[m],Y[m],np.stack([l0[m],l1[m],l2[m]],1))
def front(k,tex):
    P,U,I=geo(k); T=np.asarray(tex.convert('RGB'),float); n=T.shape[0]
    W,H=600,690; img=np.full((H,W,3),255.0); Z=np.full((H,W),-9.0)
    for t in tris(P,I,k):
        pts=[((P[v,0]+0.1)*S,(EY[k]+0.08-P[v,1])*S) for v in t]
        def f(x,y,l,t=t):
            z=l@P[t,2]; uv=l@U[t]; ok=z>Z[y,x]; Z[y[ok],x[ok]]=z[ok]
            img[y[ok],x[ok]]=T[(np.clip(uv[ok,1],0,0.999)*n).astype(int),(np.clip(uv[ok,0],0,0.999)*n).astype(int)]
        raster(pts,W,H,f)
    return Image.fromarray(img.astype(np.uint8))
def grid(im,step=50):
    im=im.convert('RGB').copy(); d=ImageDraw.Draw(im)
    for x in range(0,im.width,step): d.line([(x,0),(x,im.height)],fill=(0,160,255) if x%100==0 else (150,200,255)); d.text((x+2,2),str(x),fill=(0,0,0))
    for y in range(0,im.height,step): d.line([(0,y),(im.width,y)],fill=(0,160,255) if y%100==0 else (150,200,255)); d.text((2,y+2),str(y),fill=(0,0,0))
    return im
