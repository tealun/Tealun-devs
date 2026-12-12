"""Generate the actual T-tile matrix as visible no-JavaScript light-wave frames."""
from pathlib import Path
from PIL import Image, ImageDraw
import math
root=Path(__file__).resolve().parents[1]/'src'
stops=[(0,(43,34,29)),(.22,(71,43,31)),(.42,(132,70,43)),(.62,(203,118,68)),(.83,(236,171,115)),(1,(255,226,192))]
def clamp(x,a,b):return max(a,min(b,x))
def palette(x):
    t=clamp(x,0,1);i=next(i for i in range(1,len(stops)) if t<=stops[i][0])
    a,c=stops[i-1];b,d=stops[i];f=(t-a)/(b-a);return tuple(round(n+(d[j]-n)*f) for j,n in enumerate(c))
def render(width,height,t,name):
    # Exact T silhouettes, rendered at 2x to reduce raster rounding.
    scale=2;im=Image.new('RGB',(width*scale,height*scale),'#1a1715');draw=ImageDraw.Draw(im)
    pitch=9 if width<640 else max(12,width/120);cols=math.ceil(width/pitch);rows=math.ceil(height/(pitch*1.31))
    dx=width/cols;dy=height/rows;tw=dx*.80;th=dy*.82;bar=th*.30;stem=tw*.41
    def rect(x,y,w,h,c):
        draw.rectangle(tuple(round(v*scale) for v in (x,y,x+w-.25,y+h-.25)),fill=c)
    for j in range(rows):
        for i in range(cols):
            u=(i+.5)/cols;v=(j+.5)/rows;k=j*cols+i;grain=((k*137+j*31)%103)/103
            q=u*4.7+v*3.5+1.1*math.sin(v*6.1+t*.95)+.45*math.cos(u*9-v*7+t*.63)
            first=max(0,math.sin(q+t*.82))**3.1
            second=max(0,math.cos(u*6.2-v*4.5+t*.67+math.sin(v*5-t*.6)))**4
            fade=clamp((1-v)*1.9,.1,1)
            glow=clamp(.13+grain*.06+(.68*first+.30*second)*fade,0,1)
            idx=round(glow*63)/63;xx=i*dx+(dx-tw)*.5;yy=j*dy+(dy-th)*.5
            shadow=palette(idx-.075);face=palette(idx);edge=palette(idx+.12)
            rect(xx,yy,tw,bar,shadow);rect(xx+(tw-stem)*.5,yy+bar,stem,th-bar,shadow)
            rect(xx+.35,yy+.4,tw-.7,max(1,bar-.65),face);rect(xx+(tw-stem)*.5+.35,yy+bar,max(1,stem-.7),th-bar-.55,face)
            if idx>.28:rect(xx+.3,yy+.25,tw-.6,.8,edge)
    im=im.resize((width,height),Image.Resampling.LANCZOS).quantize(colors=96)
    im.save(root/name,optimize=True)
for size,w,h in [('mobile',390,844),('desktop',1440,844)]:
    for phase,t in [('a',.5),('b',2.6)]:render(w,h,t,f'copper-{size}-{phase}.png')
