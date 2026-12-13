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
    # Match the canvas geometry and cover the viewport before rotating the whole grid.
    scale=2
    angle=24
    cos=math.cos(math.radians(angle))
    sin=math.sin(math.radians(angle))
    pitch=26 if width<640 else 34
    band=pitch*.32
    gap=pitch*.035
    pair_height=3*band
    half_width=(width*cos+height*sin)/2
    half_height=(width*sin+height*cos)/2
    columns=math.ceil(half_width/pitch)+1
    pairs=math.ceil(half_height/pair_height)
    image_width=math.ceil(2*columns*pitch)*scale
    image_height=math.ceil(2*pairs*pair_height)*scale
    im=Image.new('RGB',(image_width,image_height),'#1a1715')
    draw=ImageDraw.Draw(im)
    def rect(x,y,w,h,c):
        left=round(image_width/2+x*scale)
        top=round(image_height/2+y*scale)
        right=round(image_width/2+(x+w)*scale)-1
        bottom=round(image_height/2+(y+h)*scale)-1
        draw.rectangle((left,top,right,bottom),fill=c)
    for pair in range(-pairs,pairs):
        y=pair*pair_height
        for row in range(2):
            offset=((pair&1)^row)*pitch/2
            for col in range(-columns,columns):
                x=col*pitch+offset
                tile_x=x+pitch/2
                tile_y=y+(1+row)*band
                u=.5+(tile_x*cos-tile_y*sin)/width
                v=.5+(tile_x*sin+tile_y*cos)/height
                grain=((col*137+(2*pair+row)*31)%103)/103
                q=u*4.7+v*3.5+1.1*math.sin(v*6.1+t*.95)+.45*math.cos(u*9-v*7+t*.63)
                first=max(0,math.sin(q+t*.82))**3.1
                second=max(0,math.cos(u*6.2-v*4.5+t*.67+math.sin(v*5-t*.6)))**4
                fade=clamp((1-v)*1.9,.1,1)
                glow=clamp(.085+grain*.095+(.54*first+.28*second)*fade,0,1)
                bar=(x+gap,y+row*2*band+gap,pitch-2*gap,band-2*gap)
                stem=(x+pitch/4+gap,y+band+(gap if row else -2*gap),pitch/2-2*gap,band+gap)
                rect(*bar,palette(glow))
                rect(*stem,palette(glow))
                rect(*bar[:3],.7,palette(glow+.095))
    im=im.rotate(-angle,resample=Image.Resampling.BICUBIC,expand=True)
    left=(im.width-width*scale)//2
    top=(im.height-height*scale)//2
    im=im.crop((left,top,left+width*scale,top+height*scale))
    im=im.resize((width,height),Image.Resampling.LANCZOS).quantize(colors=96)
    im.save(root/name,optimize=True)
for size,w,h in [('mobile',390,844),('desktop',1440,844)]:
    for phase,t in [('a',.5),('b',2.6)]:render(w,h,t,f'copper-{size}-{phase}.png')
