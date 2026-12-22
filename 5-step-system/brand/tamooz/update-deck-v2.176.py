import re, os, shutil, subprocess
from PIL import Image
X='/tmp/deck/x'; A='/home/user/zo-skin-game/5-step-system/app/'; C='/tmp/cap/'
med=lambda n: X+'/ppt/media/'+n
# 1. screenshots (same 1080x1920 size)
shots={'image70.jpg':'ss1','image71.jpg':'ss2','image72.jpg':'ss3','image73.jpg':'ss4','image74.jpg':'reg1','image114.jpg':'reg2','image115.jpg':'reg3',
 'image77.jpg':'ins1','image78.jpg':'act1','image79.jpg':'sum1','image80.jpg':'ins2','image81.jpg':'act2','image82.jpg':'sum2',
 'image83.jpg':'ins3','image116.jpg':'act3','image117.jpg':'sum3','image86.jpg':'ins4','image87.jpg':'act4','image88.jpg':'sum4',
 'image89.jpg':'ins5','image90.jpg':'act5','image91.jpg':'sum5','image108.jpg':'res','image111.jpg':'closed','image112.jpg':'vid','image109.jpg':'idle','image110.jpg':'exit'}
for m,n in shots.items():
    im=Image.open(C+n+'.png').convert('RGB'); assert im.size==(1080,1920),n; im.save(med(m),quality=90)
# 2. product images: (slide, media, asset)
G1=['balancing-cleansing-emulsion','hydrating-cleanser','gentle-cleanser','exfoliating-cleanser','dual-action-scrub','exfoliating-polish','complexion-renewal-pads','oil-control-pads','calming-toner']
prods=[(11,'image%d.png'%(27+i),'assets/game1/%s.png'%g) for i,g in enumerate(G1)]
prods+=[(13,'image39.png','assets/game2/aox-serum.png'),(13,'image40.png','assets/game2/daily-power-defense.png')]
prods+=[(15,m,'assets/game3/cut/'+a+'.png') for m,a in [('image44.png','oiliness'),('image45.png','sensitivity'),('image46.png','aging-texture'),('image47.png','discoloration'),('image92.png','wrinkle-texture'),('image93.png','retinol-brightener'),('image94.png','clear-renewal')]]
prods+=[(17,m,a) for m,a in [('image53.png','assets/game5/soothing-hydro-mist.png'),('image54.png','assets/game5/renewal-creme.png'),('image55.png','assets/game5/recovery-creme.png'),('image56.png','assets/game5/hydrating-creme.png'),
  ('image95.png','assets/game4r2/lip-berry.png'),('image96.png','assets/game4r2/lip-clear.png'),('image97.png','assets/game4r2/lip-mauve.png'),('image98.png','assets/game4r2/peptide-eye.png')]]
prods+=[(19,'image%d.png'%(101+i),'assets/game4/cut/%s.png'%a) for i,a in enumerate(['primer','sheer-fluid','sheer-fluid-tint','daily-sheer','smart-tone','gel-sunscreen','mineral-sunshade'])]
prods+=[(2,'image13.png','/tmp/deck/logo-obagi.png')]
def rel_id(n,m):
    r=open(X+f'/ppt/slides/_rels/slide{n}.xml.rels').read()
    for blk in re.findall(r'<Relationship [^>]*/>',r):
        if 'media/'+m+'"' in blk: return re.search(r'Id="(rId\d+)"',blk).group(1)
for n,m,a in prods:
    src=a if a.startswith('/') else A+a
    im=Image.open(src).convert('RGBA'); bb=im.getbbox(); im=im.crop(bb)
    if im.height>1000: im=im.resize((round(im.width*1000/im.height),1000),Image.LANCZOS)
    im.save(med(m))
    f=X+f'/ppt/slides/slide{n}.xml'; t=open(f).read(); rid=rel_id(n,m)
    pics=[p for p in re.findall(r'<p:pic>.*?</p:pic>',t,re.S) if f'r:embed="{rid}"' in p]; assert len(pics)==1,(n,m,len(pics))
    p=pics[0]; o=re.search(r'<a:off x="(\d+)" y="(\d+)"/><a:ext cx="(\d+)" cy="(\d+)"/>',p)
    x,y,cx,cy=map(int,o.groups())
    if n==2:   # logo: keep width, grow height, keep top of wordmark
        ncy=round(cx*im.height/im.width); nx,ny,ncx=x,y,cx
    else:      # product: keep height and centre, new width from aspect (fit in old box width *1.6 max)
        ncx=round(cy*im.width/im.height); ncy=cy
        lim=max(cx,int(cx*1.6))
        if n in (11,15,17,19,13) and ncx>lim: ncx=lim; ncy=round(lim*im.height/im.width)
        nx=x+(cx-ncx)//2; ny=y+(cy-ncy)
    p2=p.replace(o.group(0),f'<a:off x="{nx}" y="{ny}"/><a:ext cx="{ncx}" cy="{ncy}"/>')
    t=t.replace(p,p2); open(f,'w').write(t)
# 3. text
def rep(n,a,b):
    f=X+f'/ppt/slides/slide{n}.xml'; t=open(f).read(); c=t.count(a); assert c>=1,(n,a); t=t.replace(a,b); open(f,'w').write(t)
rep(12,'The player picks one of two products and spreads it on the skin.','Two rounds, one product each: Illuminating AOX Serum, then Daily Power Defense. Tap the skin or drag the product to spread it.')
rep(12,'At 95% coverage the game ends early.','At 95% coverage the next round starts; both rounds done ends the game early.')
rep(13,'The player picks either product; both count the same.','Round 1: Illuminating AOX Serum on dull skin. Round 2: Daily Power Defense on textured skin. Each round has its own before and after photos.')
rep(19,'Sunscreen + Powder SPF 45','Sheer Fluid Broad-Spectrum Sunscreen SPF 50')
print('ok')
