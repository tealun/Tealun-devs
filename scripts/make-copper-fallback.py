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
    pitch=16 if width<640 else max(19,width/90)
    cols=math.ceil(width/pitch)+2;rows=2*math.ceil(height/(1.92*pitch))
    dx=width/(cols-2);dy=height/rows
    sx=dx/2;sy=dy*2/3;gap=min(sx,sy)*.105
    def rect(x,y,w,h,c):
        draw.rectangle(tuple(round(v*scale) for v in (x,y,x+w-.25,y+h-.25)),fill=c)
    for j in range(rows):
        for i in range(cols):
            u=(i-.5)/(cols-2);v=(j+.5)/rows;k=j*cols+i;grain=((k*137+j*31)%103)/103
            q=u*4.7+v*3.5+1.1*math.sin(v*6.1+t*.95)+.45*math.cos(u*9-v*7+t*.63)
            first=max(0,math.sin(q+t*.82))**3.1
            second=max(0,math.cos(u*6.2-v*4.5+t*.67+math.sin(v*5-t*.6)))**4
            fade=clamp((1-v)*1.9,.1,1)
            glow=clamp(.085+grain*.095+(.54*first+.28*second)*fade,0,1)
            down=j%2==0;offset=(j//2)%2
            x=(i-1)*dx+(offset if down else 1-offset)*sx
            y=(j-j%2)*dy
            bar=[x+gap,y+(0 if down else 2*sy)+gap,dx-2*gap,sy-2*gap]
            stem=[x+sx/2+gap,y+sy+(-gap if down else gap),sx-2*gap,sy]
            rect(*bar,palette(glow));rect(*stem,palette(glow))
            rect(*bar[:3],.7,palette(glow+.095))
    im=im.resize((width,height),Image.Resampling.LANCZOS).quantize(colors=96)
    im.save(root/name,optimize=True)
for size,w,h in [('mobile',390,844),('desktop',1440,844)]:
    for phase,t in [('a',.5),('b',2.6)]:render(w,h,t,f'copper-{size}-{phase}.png')
