from lib import *
from scipy.interpolate import RBFInterpolator
from scipy.ndimage import gaussian_filter, distance_transform_edt
# titik: mata luar/dalam kiri, dalam/luar kanan, cuping hidung kiri/kanan, pangkal hidung, sudut mulut kiri/kanan, bibir atas/tengah/bawah
def pts(s): return np.array([float(v) for v in s.split()]).reshape(12,2)
MODEL={'L':pts('174 242 241 252 362 252 430 242 254 374 346 374 300 387 228 452 374 452 300 432 300 458 300 492'),
       'P':pts('182 244 245 253 355 253 420 244 262 355 340 355 300 364 235 420 366 420 300 408 300 432 300 462')}
D='''0 L f 103 172 260 187 403 187 558 170 240 340 422 340 332 362 205 450 462 445 333 425 333 460 333 515
0 P f 752 170 912 188 1068 188 1226 170 910 350 1066 350 988 375 862 458 1115 456 988 442 988 470 988 505
0 P f 755 775 912 788 1068 788 1225 772 915 950 1060 950 988 975 862 1058 1115 1058 988 1042 988 1072 988 1118
1 L m 145 187 272 198 405 198 532 186 278 345 408 345 343 368 248 438 440 435 343 425 343 452 343 495
1 L m 795 192 915 200 1055 200 1182 190 910 345 1062 345 986 372 893 452 1085 450 988 432 988 460 988 503
1 P m 142 792 272 797 410 797 542 785 277 952 406 952 343 975 246 1033 445 1030 343 1018 343 1050 343 1093
1 L m 790 792 920 798 1055 798 1182 790 912 945 1062 945 988 968 890 1032 1093 1028 990 1018 990 1048 990 1090
2 L m 143 190 265 204 405 202 532 190 266 342 406 342 336 368 240 437 438 434 338 420 338 452 338 497
2 P m 798 190 918 204 1055 203 1178 188 913 345 1060 345 988 368 890 432 1092 432 990 418 990 450 990 492
2 L m 148 790 268 802 405 802 528 790 265 955 405 955 336 978 240 1048 435 1044 338 1030 338 1055 338 1098
2 P m 788 798 928 810 1055 808 1195 795 930 955 1055 955 992 975 893 1042 1092 1040 992 1028 992 1052 992 1098
3 L m 128 155 263 170 405 170 542 153 252 335 414 335 334 355 222 430 446 427 334 418 334 442 334 492
3 P m 765 165 912 180 1062 180 1212 162 915 335 1058 335 988 357 882 430 1095 428 988 415 988 445 988 493
3 L m 130 765 262 773 405 773 545 765 250 935 420 935 338 958 222 1032 445 1030 335 1022 335 1048 335 1092
3 P m 775 772 915 787 1068 787 1208 772 915 940 1068 940 992 968 882 1030 1103 1027 992 1020 992 1048 992 1097'''
FILES=['0e376b2f','0d26a99d','80517f1b','d7fe7aa3']
imgs=[np.asarray(Image.open(f'/mnt/user-data/uploads/{f}-image.png').convert('RGB'),float) for f in FILES]
faces={'L':[],'P':[]}
for l in D.split('\n'):
    a=l.split(); faces[a[1]].append((int(a[0]),a[2],pts(' '.join(a[3:]))))
def samp(im,xy):
    x=np.clip(xy[:,0],0,im.shape[1]-1.001); y=np.clip(xy[:,1],0,im.shape[0]-1.001); xi=x.astype(int); yi=y.astype(int); fx=(x-xi)[:,None]; fy=(y-yi)[:,None]
    return im[yi,xi]*(1-fx)*(1-fy)+im[yi,xi+1]*fx*(1-fy)+im[yi+1,xi]*(1-fx)*fy+im[yi+1,xi+1]*fx*fy
def ell(p,c,r): return np.sqrt((((p-c)/r)**2).sum(1))
def step(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
params={}
for k in 'LP':
    P,U,I=geo(k); T=tris(P,I,k); N=2048
    # setiap teksel muka: kedudukan pada unjuran hadapan
    pos=np.zeros((N,N,3)); ada=np.zeros((N,N),bool); Z=np.full((N,N),-9.0)
    for t in T:
        q=U[t]*N
        def f(x,y,l,t=t):
            pos[y,x]=l@P[t]; ada[y,x]=True
        raster(q,N,N,f)
    ada[:,:int(N*0.63)]=False; ada[:int(N*0.34)]=False; ada[int(N*0.74):]=False
    ys,xs=np.nonzero(ada); p3=pos[ys,xs]
    mp=np.stack([(p3[:,0]+0.1)*S,(EY[k]+0.08-p3[:,1])*S],1)
    M=MODEL[k]; mid=M[10,1]; eyeY=245 if k=='L' else 248
    # topeng muka penuh (kening hingga dagu) dalam ruang unjuran
    full=(1-step(0.72,1.0,ell(mp,[300,(eyeY+mid)/2-12],[140,(mid-eyeY)/2+115])))*step(eyeY-112,eyeY-68,mp[:,1])
    depan=step(0.045,0.085,p3[:,2])
    box=None
    wfull=full*depan
    nz=wfull>0.004; x0,x1,y0,y1=xs[nz].min(),xs[nz].max()+1,ys[nz].min(),ys[nz].max()+1
    side=int(max(x1-x0,y1-y0))+8; cx,cy=(x0+x1)//2,(y0+y1)//2; bx,by=int(cx-side//2),int(cy-side//2); box=(bx,by,side)
    base=np.asarray(Image.open(f'/home/claude/virtual-school/baharu/aset/kulit-{k}.webp').convert('RGB').resize((N,N),Image.BICUBIC),float)
    brows=[[M[0:2].mean(0)[0]+0,eyeY-48],[M[2:4].mean(0)[0],eyeY-48]]
    rows=[]
    for n,(fi,jenis,Q) in enumerate(faces[k]):
        im=imgs[fi]
        tps=RBFInterpolator(M,Q,kernel='thin_plate_spline',smoothing=2.0,degree=1)
        q=tps(mp); col=samp(im,q)
        w=wfull.copy()
        if jenis=='f':      # gambar tanpa garis muka: hanya bahagian mata, kening, hidung dan mulut
            bg=np.median(samp(im,tps(np.array([[215.,350.],[385,350],[212,345],[388,345]]))),0)
            feat=np.zeros(len(mp))
            for c,r in [([205,222],[72,58]),([395,222],[72,58]),([300,330],[58,82]),([300,mid-2],[92,52])]:
                feat=np.maximum(feat,1-step(0.7,1.05,ell(mp,c,r)))
            w=w*feat*step(22,60,np.sqrt(((col-bg)**2).sum(1)))
            chroma=(col[:,0]-col[:,2])/np.maximum(col.mean(1),1); c0=np.median(chroma[(feat>0.5)&(chroma>0.1)])
            kelabu=(1-step(0.55*c0,0.95*c0,chroma))*step(110,160,col.mean(1))
            w=w*(1-kelabu)
            ref=np.array([[300.,300],[300,315],[290,340],[310,340]])
        else:
            ref=np.array([[215.,350.],[385,350],[205,370],[395,370],[300,210]])
        # padankan warna kulit gambar dengan tekstur asal
        rm=np.median(samp(im,tps(ref)),0)
        d2=((mp[None,:,:]-ref[:,None,:])**2).sum(2); idx=d2.argmin(1); bm=np.median(base[ys[idx],xs[idx]],0)
        col=np.clip(col*(bm/rm),0,255)
        if jenis=='f':   # elakkan lingkaran cerah: tampalan tidak boleh lebih cerah daripada kulit asal
            lum=col.mean(1); had=base[ys,xs].mean(1)*1.0
            col=col*np.minimum(1,had/np.maximum(lum,1))[:,None]
        rgba=np.zeros((N,N,4)); rgba[ys,xs,:3]=col; rgba[ys,xs,3]=w*255*0.97
        crop=rgba[max(by,0):by+side,max(bx,0):bx+side]
        full_=np.zeros((side,side,4)); full_[max(-by,0):max(-by,0)+crop.shape[0],max(-bx,0):max(-bx,0)+crop.shape[1]]=crop
        hole=full_[:,:,3]==0; _,ind=distance_transform_edt(hole,return_indices=True); full_[:,:,:3]=full_[ind[0],ind[1],:3]
        out=Image.fromarray(np.clip(full_,0,255).astype(np.uint8),'RGBA').resize((512,512),Image.LANCZOS)
        out.save(f'/home/claude/virtual-school/baharu/aset/muka-wajah-{k}-{n}.webp',quality=90,exact=True)
        # ukuran nisbah untuk bentuk geometri
        e=np.linalg.norm(Q[2:4].mean(0)-Q[0:2].mean(0)); eye=(Q[0:2].mean(0)+Q[2:4].mean(0))/2
        rows.append([(Q[5,0]-Q[4,0])/e,(Q[6,1]-eye[1])/e,(Q[8,0]-Q[7,0])/e,(Q[11,1]-Q[9,1])/e,(Q[10,1]-Q[6,1])/e,((Q[1,1]-Q[0,1])+(Q[2,1]-Q[3,1]))/2/e,((Q[1,0]-Q[0,0])+(Q[3,0]-Q[2,0]))/2/e])
    R=np.array(rows); r=R/np.where(abs(R.mean(0))<1e-6,1,R.mean(0))-1; dv=R-R.mean(0)
    c=lambda v,m: float(np.round(np.clip(v,-m,m),5))
    params[k]=[dict(nw=c(r[i,0]*0.6,0.10),nl=c(dv[i,1]*0.012,0.0025),mw=c(r[i,2]*0.6,0.08),lf=c(r[i,3]*0.4,0.10),mp=c(dv[i,4]*0.012,0.0022),et=c(dv[i,5]*0.02,0.0015),es=c(r[i,6]*0.3,0.04)) for i in range(len(R))]
    params[k+'_kotak']=[bx/N,by/N,side/N]
    print(k,len(R),box)
json.dump(params,open('params.json','w'),separators=(',',':')); print(json.dumps(params))
