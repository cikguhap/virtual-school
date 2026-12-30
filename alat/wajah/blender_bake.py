# Dijalankan dengan Blender (bpy) tanpa paparan: warp gambar rujukan ke UV kedua, bake EMIT ke UV badan.
import bpy,json,re,numpy as np,sys,io
from PIL import Image
from scipy.interpolate import RBFInterpolator
from scipy.ndimage import gaussian_filter,distance_transform_edt,label,binary_opening,binary_fill_holes
from lib import geo,tris,EY,S
src=open('bake.py').read()
def pts(s): return np.array([float(v) for v in s.split()]).reshape(12,2)
exec(src[src.index('MODEL='):src.index("FILES=")])
FILES=['0e376b2f','0d26a99d','80517f1b','d7fe7aa3']
imgs=[np.asarray(Image.open(f'/mnt/user-data/uploads/{f}-image.png').convert('RGB'),float) for f in FILES]
faces={'L':[],'P':[]}
for l in D.split('\n'):
    a=l.split(); faces[a[1]].append((int(a[0]),a[2],pts(' '.join(a[3:]))))
step=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
ell=lambda p,c,r:np.sqrt((((p-np.array(c))/np.array(r))**2).sum(1))
Q=768; sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=16
sc.render.bake.margin=0; sc.render.bake.use_clear=True
def img(name,arr):   # arr baris atas dahulu, 0..1
    h,w=arr.shape[:2]; i=bpy.data.images.new(name,w,h,alpha=True,float_buffer=True); i.colorspace_settings.name='Non-Color'
    a=np.ones((h,w,4),np.float32); a[...,:arr.shape[2]]=arr; i.pixels.foreach_set(a[::-1].ravel()); i.update(); return i
def read(i):
    a=np.empty(i.size[0]*i.size[1]*4,np.float32); i.pixels.foreach_get(a); return a.reshape(i.size[1],i.size[0],4)[::-1].copy()
kotak={}
for k in 'LP':
    P,U,I=geo(k); T=tris(P,I,k); c=U[T].mean(1); T=T[(c[:,0]>0.63)&(c[:,1]>0.34)&(c[:,1]<0.74)]
    ids,inv=np.unique(T,return_inverse=True); T=inv.reshape(-1,3); V=P[ids]; UV=U[ids]
    me=bpy.data.meshes.new(k); me.from_pydata(V.tolist(),[],T.tolist()); ob=bpy.data.objects.new(k,me); sc.collection.objects.link(ob)
    ob.select_set(True); bpy.context.view_layer.objects.active=ob
    lv=np.empty(len(me.loops),int); me.loops.foreach_get('vertex_index',lv)
    L0=me.uv_layers.new(name='badan'); L0.data.foreach_set('uv',UV[lv].astype(np.float32).ravel())
    m=ob.modifiers.new('s','SUBSURF'); m.subdivision_type='SIMPLE'; m.levels=2; m.uv_smooth='NONE'; bpy.ops.object.modifier_apply(modifier='s'); me=ob.data
    n=len(me.vertices); co=np.empty(n*3,np.float32); me.vertices.foreach_get('co',co); co=co.reshape(-1,3).astype(float)
    lv=np.empty(len(me.loops),int); me.loops.foreach_get('vertex_index',lv)
    uvb=np.empty(len(lv)*2,np.float32); me.uv_layers['badan'].data.foreach_get('uv',uvb); uvb=uvb.reshape(-1,2)
    mp=np.stack([(co[:,0]+0.1)*S,(EY[k]+0.08-co[:,1])*S],1); M=MODEL[k]; mid=M[10,1]; eyeY=M[[0,1,2,3],1].mean()
    muka=1-step(0.72,1.0,ell(mp,[300,(eyeY+mid)/2-4],[165,(mid-eyeY)/2+108]))
    for cx in (M[0:2,0].mean()-6,M[2:4,0].mean()+6): muka=np.maximum(muka,1-step(0.8,1.12,ell(mp,[cx,eyeY-32],[92,62])))
    W=muka*step(eyeY-90,eyeY-68,mp[:,1])*step(0.035,0.07,co[:,2])
    ada=W[lv]>0.004; lo,hi=uvb[ada].min(0),uvb[ada].max(0); s=float((hi-lo).max()*1.03); o=(lo+hi)/2-s/2; kotak[k]=[float(o[0]),float(o[1]),s]
    me.uv_layers.new(name='tuju'); t=(uvb-o)/s; t[:,1]=1-t[:,1]; me.uv_layers['tuju'].data.foreach_set('uv',t.astype(np.float32).ravel())
    me.uv_layers.new(name='foto'); me.uv_layers.new(name='topeng')
    me.uv_layers['topeng'].data.foreach_set('uv',np.stack([W[lv],np.zeros(len(lv))],1).astype(np.float32).ravel())
    me.uv_layers['tuju'].active=True; me.uv_layers['tuju'].active_render=True
    mt=bpy.data.materials.new(k); mt.use_nodes=True; nt=mt.node_tree; nt.nodes.clear(); me.materials.append(mt)
    N=nt.nodes.new; out=N('ShaderNodeOutputMaterial'); em=N('ShaderNodeEmission'); nt.links.new(em.outputs[0],out.inputs[0])
    uv=N('ShaderNodeUVMap'); uv.uv_map='foto'; tx=N('ShaderNodeTexImage'); tx.extension='EXTEND'; tx.interpolation='Cubic'; nt.links.new(uv.outputs[0],tx.inputs[0])
    uw=N('ShaderNodeUVMap'); uw.uv_map='topeng'; dst=N('ShaderNodeTexImage'); target=bpy.data.images.new('t',Q,Q,alpha=True,float_buffer=True); target.colorspace_settings.name='Non-Color'; dst.image=target; nt.nodes.active=dst; dst.select=True
    def bake(sock):
        for l in list(em.inputs[0].links): nt.links.remove(l)
        nt.links.new(sock,em.inputs[0]); bpy.ops.object.bake(type='EMIT',margin=0); return read(target)
    b=Image.open(f'/home/claude/virtual-school/baharu/aset/kulit-{k}.webp').convert('RGB'); w=b.width
    base=np.asarray(b.transform((Q,Q),Image.AFFINE,(s*w/Q,0,o[0]*w,0,s*w/Q,o[1]*w),Image.BICUBIC),float)
    mask=bake(uw.outputs[0])[...,0]
    for n,(fi,jenis,R) in enumerate(faces[k]):
        im=imgs[fi]; h_,w_=im.shape[:2]
        tps=RBFInterpolator(M,R,kernel='thin_plate_spline',smoothing=2.0,degree=1); q=tps(mp)
        x0,y0=R.min(0)-[120,150]; x1,y1=R.max(0)+[120,110]
        # matte: asingkan kulit daripada latar biru kelabu dan label
        sk=np.median(im[int(R[6,1]-90):int(R[6,1]-40),int(R[6,0]-12):int(R[6,0]+12)].reshape(-1,3),0); bg=np.array([222.,229,240])
        d=sk-bg; t_=np.clip(((im-bg)@d)/(d@d),0,1)
        gy,gx=np.mgrid[0:h_,0:w_]; tw,th=w_/2,h_/2; tx_,ty_=(R[6,0]>tw)*tw,(R[6,1]>th)*th
        tepi=np.minimum.reduce([gx-tx_,tx_+tw-gx,gy-ty_,ty_+th-gy]).astype(float)      # jarak dari bingkai petak
        if jenis=='f':
            # tukar latar biru kepada warna kulit secara linear (tiada pembahagian, jadi tiada lingkaran), kemudian pudar jauh dari ciri muka
            u=np.clip(t_/0.9,0,1)*step(14,34,tepi); C=np.where(tepi[...,None]>14,im,bg)+(sk-bg)*(1-u[...,None]); C=np.clip(C,0,255)
            a=step(0,34,distance_transform_edt(distance_transform_edt(u<0.35)<26)); a=gaussian_filter(a,4)
        else:
            g=(t_>0.68)&(im[...,2]-im[...,0]<8)&(tepi>10); lb,_=label(binary_opening(g,iterations=3)); g=binary_fill_holes(lb==np.bincount(lb[(tx_<=gx)&(gx<tx_+tw)&(ty_<=gy)&(gy<ty_+th)&(lb>0)]).argmax())
            dv=distance_transform_edt(g); kiri=np.where(g,0,gx); kiri=np.maximum.accumulate(np.where(g,-1,gx),1); kanan=np.minimum.accumulate(np.where(g,9999,gx)[:,::-1],1)[:,::-1]
            sisi=np.minimum(gx-kiri,kanan-gx).astype(float); e=R[:4,1].mean(); z=step(e-10,e+70,gy)      # pipi: pudar lebar; kening: pudar sempit
            a=step(3,12,dv)*((1-z)*step(4,16,sisi)+z*step(6,75,sisi)); C=im
        ph=img('foto',np.dstack([C/255,a])); ph.alpha_mode='CHANNEL_PACKED'; tx.image=ph
        f=np.stack([(q[:,0]+0.5)/w_,1-(q[:,1]+0.5)/h_],1); me.uv_layers['foto'].data.foreach_set('uv',f[lv].astype(np.float32).ravel()); me.update()
        col=bake(tx.outputs[0])[...,:3].astype(float)*255; al=bake(tx.outputs[1])[...,0]; A=np.clip(mask*al,0,1)
        # samakan nada kulit frekuensi rendah dengan kulit badan; kening, bibir dan bulu mata tidak dikira
        lum=col.mean(2); r=np.median(lum[A>0.6]); merah=col[...,0]/np.maximum(col[...,1],1); mm=np.median(merah[A>0.6])
        sah=A*(lum>0.82*r)*(merah<mm*1.12); sg=Q*0.07
        G=lambda z:gaussian_filter(z,sg)
        den=G(sah)+1e-4; gb=np.stack([G(base[...,i]*sah)/den for i in range(3)],2); gc=np.stack([G(col[...,i]*sah)/den for i in range(3)],2)
        glob=(np.array([np.average(base[...,i],weights=sah) for i in range(3)])/np.array([np.average(col[...,i],weights=sah) for i in range(3)]))
        lok=np.where(den[...,None]>0.03,gb/np.maximum(gc,1),glob); col=np.clip(col*(0.8*lok+0.2*glob),0,255)
        _,ind=distance_transform_edt(A<0.02,return_indices=True); col=col[ind[0],ind[1]]
        Image.fromarray(np.dstack([col,A*255]).clip(0,255).astype(np.uint8),'RGBA').save(f'/home/claude/virtual-school/baharu/aset/muka-wajah-{k}-{n}.webp',quality=88,exact=True)
        bpy.data.images.remove(ph)
    ob.select_set(False); ob.hide_render=True
json.dump(kotak,open('kotak.json','w')); print('SIAP',kotak)
p='/home/claude/virtual-school/baharu/src/wajah.js'; t=open(p).read()
t,c=re.subn(r"const KOTAK = .*;\n",f"const KOTAK = {{ L: {json.dumps([round(v,6) for v in kotak['L']])}, P: {json.dumps([round(v,6) for v in kotak['P']])} }};\n",t); assert c==1; open(p,'w').write(t)
