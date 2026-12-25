"""Đổi một đường SVG thành nét bút lông: tách ở góc gãy, đậm nhạt theo tay, đuôi nét vuốt nhọn, hơi run."""
import math,random
import numpy as np
from svgelements import Path,Move,Close
def smooth_noise(n,step,rng):
    k=max(2,int(n/step)+2);v=[rng.gauss(0,1) for _ in range(k)]
    return np.interp(np.linspace(0,k-1,n),range(k),v)
def polys(d,step=2.3):
    out=[]
    for sub in Path(d).as_subpaths():
        pts=[];closed=False
        for s in Path(sub):
            if isinstance(s,Move): pts=[(s.end.x,s.end.y)];continue
            if isinstance(s,Close): closed=True
            if s.start is None or s.end is None: continue
            l=s.length(error=1e-2);n=max(1,int(l/step))
            if l<.01: continue
            pts+=[(p.x,p.y) for p in (s.point(i/n) for i in range(1,n+1))]
        out.append((np.array(pts),closed))
    return out
def strokes(P,closed): # tách tại góc gãy hơn ~38 độ, và cắt nét quá dài
    if len(P)<5: return [P]
    a=P[2:-2]-P[:-4];b=P[4:]-P[2:-2]
    ang=np.abs(np.angle((b[:,0]+1j*b[:,1])*np.conj(a[:,0]+1j*a[:,1])));cut=[0];i=0
    while i<len(ang):
        if ang[i]>.66:
            j=i
            while j+1<len(ang) and ang[j+1]>.66: j+=1
            cut.append(i+int(np.argmax(ang[i:j+1]))+2);i=j+1
        i+=1
    cut.append(len(P)-1);r=[]
    for s,e in zip(cut,cut[1:]):
        if e-s<2: continue
        r.append(P[max(0,s):e+1])
    return r
def brush(d,w,seed):
    rng=random.Random(seed);o=''
    for P,closed in polys(d):
        for Q in strokes(P,closed):
            n=len(Q)
            if n<3: continue
            ln=np.hypot(*np.diff(Q,axis=0).T).sum()
            t=np.gradient(Q,axis=0);t/=np.maximum(np.hypot(*t.T),1e-6)[:,None];nm=np.stack([-t[:,1],t[:,0]],1)
            fade=np.minimum(1,np.minimum(np.arange(n),np.arange(n)[::-1])/6)
            Q=Q+nm*(smooth_noise(n,9,rng)*.34+smooth_noise(n,26,rng)*.55*min(1,ln/60))[:,None]*(.35+.65*fade)[:,None]
            u=np.linspace(0,1,n);x=u*ln
            ends=np.minimum(1,.62+x/9)*np.minimum(1,.16+(ln-x)/min(26,ln*.5+1)*.84)  # đặt bút dày, nhấc bút nhọn
            dirw=.86+.34*np.abs(t[:,0]*.5+t[:,1]*.87)                                     # đầu bút nghiêng
            W=w*.5*1.22*ends*dirw*(1+.16*smooth_noise(n,11,rng))
            W=np.maximum(W,.28)
            A=Q+nm*(W*(1+.10*smooth_noise(n,2.2,rng)))[:,None];B=Q-nm*(W*(1+.10*smooth_noise(n,2.2,rng)))[:,None]
            R=np.concatenate([A,B[::-1]])[::1]
            I=np.rint(R*10).astype(int);d2=np.diff(I,axis=0)                                # toạ độ tương đối, đơn vị 1/10, cho nhẹ tệp
            g=lambda v:('%g'%(v/10)).replace('0.','.',1) if abs(v)<10 else '%g'%(v/10)
            o+=f'M{g(I[0][0])} {g(I[0][1])}l'+' '.join(f'{g(a)} {g(b)}' for a,b in d2 if a or b).replace(' -','-')+'z'
    return o
