import cv2, numpy as np, sys
src=sys.argv[1]; out=sys.argv[2]
im=cv2.imread(src, cv2.IMREAD_COLOR)
h,w=im.shape[:2]; d=40; s=min(h,w)-2*d
im=im[d:d+s, d:d+s]
cv2.imwrite(out+'/before.png', im)
lab=cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32)
med=cv2.medianBlur(cv2.medianBlur(im,15),9)
mlab=cv2.cvtColor(med, cv2.COLOR_BGR2LAB).astype(np.float32)
mlow=cv2.GaussianBlur(mlab,(0,0),3)
base=cv2.GaussianBlur(lab,(0,0),45)
dev=mlow-base
def soft(x,t): return x*np.clip(np.abs(x)/t,0,1)**2
newl=base+np.dstack([soft(np.minimum(dev[...,0],6),14) if False else soft(dev[...,0],22),soft(dev[...,1],12),soft(dev[...,2],12)])
fine=lab-cv2.GaussianBlur(lab,(0,0),1.2)
rng=np.random.default_rng(3)
grain=cv2.GaussianBlur(rng.normal(0,1,lab.shape[:2]).astype(np.float32),(0,0),0.9)
grain=grain/grain.std()*1.8   # even, fine skin grain so the smooth skin still reads as a photo
res=newl+fine*0.12
res[...,0]+=grain
# protect real features (moles, nostril, mouth, lips): strong dark or red structures at medium scale
g6=cv2.GaussianBlur(lab,(0,0),5)-base
mask=np.zeros(g6.shape[:2],np.uint8)
for raw,minA in (((g6[...,0]<-18).astype(np.uint8),420), ((g6[...,1]>10).astype(np.uint8),5000)):
    n,lbl,stats,_=cv2.connectedComponentsWithStats(raw,8)
    for i in range(1,n):
        if stats[i,cv2.CC_STAT_AREA]>=minA: mask[lbl==i]=255   # real features only: mole, nostril, mouth (dark) and lips (red)
mask=cv2.dilate(mask,np.ones((15,15),np.uint8))
m=cv2.GaussianBlur(mask.astype(np.float32)/255,(0,0),6)[...,None]
keep=cv2.GaussianBlur(lab,(0,0),1.0)
res=res*(1-m)+keep*m
res[...,0]+=4; res[...,2]+=1.5
res=np.clip(res,0,255).astype(np.uint8)
cv2.imwrite(out+'/after.png', cv2.cvtColor(res, cv2.COLOR_LAB2BGR))
cv2.imwrite(out+'/mask.png', mask)
