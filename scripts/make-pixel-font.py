"""Original 5×7 grid lettering for the Tealun identity. Requires fonttools only."""
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from pathlib import Path
# Each row is encoded in hexadecimal (five bits). All glyphs drawn from our own grid patterns.
data = """
A 0E 11 11 1F 11 11 11
B 1E 11 11 1E 11 11 1E
C 0F 10 10 10 10 10 0F
D 1E 11 11 11 11 11 1E
E 1F 10 10 1E 10 10 1F
F 1F 10 10 1E 10 10 10
G 0F 10 10 17 11 11 0F
H 11 11 11 1F 11 11 11
I 0E 04 04 04 04 04 0E
J 07 02 02 02 12 12 0C
K 11 12 14 18 14 12 11
L 10 10 10 10 10 10 1F
M 11 1B 15 15 11 11 11
N 11 19 15 13 11 11 11
O 0E 11 11 11 11 11 0E
P 1E 11 11 1E 10 10 10
Q 0E 11 11 11 15 12 0D
R 1E 11 11 1E 14 12 11
S 0F 10 10 0E 01 01 1E
T 1F 04 04 04 04 04 04
U 11 11 11 11 11 11 0E
V 11 11 11 11 11 0A 04
W 11 11 11 15 15 1B 11
X 11 11 0A 04 0A 11 11
Y 11 11 0A 04 04 04 04
Z 1F 01 02 04 08 10 1F
a 00 00 0E 01 0F 11 0F
b 10 10 1E 11 11 11 1E
c 00 00 0F 10 10 10 0F
d 01 01 0F 11 11 11 0F
e 00 00 0E 11 1F 10 0F
f 06 09 08 1E 08 08 08
g 00 00 0F 11 11 0F 01 0E
h 10 10 1E 11 11 11 11
i 04 00 0C 04 04 04 0E
j 02 00 06 02 02 02 12 0C
k 10 10 11 12 1C 12 11
l 0C 04 04 04 04 04 0E
m 00 00 1A 15 15 15 15
n 00 00 1E 11 11 11 11
o 00 00 0E 11 11 11 0E
p 00 00 1E 11 11 1E 10 10
q 00 00 0F 11 11 0F 01 01
r 00 00 16 19 10 10 10
s 00 00 0F 10 0E 01 1E
t 08 08 1F 08 08 09 06
u 00 00 11 11 11 11 0F
v 00 00 11 11 11 0A 04
w 00 00 11 11 15 15 0A
x 00 00 11 0A 04 0A 11
y 00 00 11 11 11 0F 01 0E
z 00 00 1F 02 04 08 1F
0 0E 11 13 15 19 11 0E
1 04 0C 14 04 04 04 1F
2 0E 11 01 02 04 08 1F
3 1E 01 01 0E 01 01 1E
4 02 06 0A 12 1F 02 02
5 1F 10 10 1E 01 01 1E
6 0E 10 10 1E 11 11 0E
7 1F 01 02 04 08 08 08
8 0E 11 11 0E 11 11 0E
9 0E 11 11 0F 01 01 0E
. 00 00 00 00 00 06 06
/ 01 01 02 04 08 10 10
- 00 00 00 1F 00 00 00
& 0C 12 14 08 15 12 0D
+ 00 04 04 1F 04 04 00
: 00 06 06 00 06 06 00
"""
patterns={line.split()[0]:[int(x,16) for x in line.split()[1:]] for line in data.strip().splitlines()}
patterns[' ']=[0]*7
glyphs={}; metrics={}; cmap={}
def draw(rows):
    pen=TTGlyphPen(None)
    # Continuous row runs make an actual stepped outline instead of a smooth font.
    for y,row in enumerate(rows):
        x=0
        while x<5:
            if not row & (1<<(4-x)): x+=1;continue
            x0=x
            while x<5 and row & (1<<(4-x)): x+=1
            left=53+x0*100;right=53+x*100;bottom=600-y*100
            pen.moveTo((left,bottom));pen.lineTo((left,bottom+100));pen.lineTo((right,bottom+100));pen.lineTo((right,bottom));pen.closePath()
    return pen.glyph()
glyphs['.notdef']=draw([31,17,17,17,17,17,31]);metrics['.notdef']=(640,53)
for c,rows in patterns.items():
    name='uni%04X'%ord(c);cmap[ord(c)]=name;glyphs[name]=draw(rows);metrics[name]=(640 if c!=' ' else 360,53 if c!=' ' else 0)
fb=FontBuilder(1000,isTTF=True);fb.setupGlyphOrder(list(glyphs));fb.setupCharacterMap(cmap);fb.setupGlyf(glyphs);fb.setupHorizontalMetrics(metrics)
fb.setupHorizontalHeader(ascent=830,descent=-200);fb.setupNameTable({'familyName':'Tealun Matrix','styleName':'Regular','uniqueFontIdentifier':'TealunMatrix-1.0','fullName':'Tealun Matrix Regular','psName':'TealunMatrix-Regular','version':'Version 1.0'})
fb.setupOS2(sTypoAscender=830,sTypoDescender=-200,usWinAscent=830,usWinDescent=200);fb.setupPost();fb.font.flavor='woff'
fb.save(Path(__file__).resolve().parents[1]/'src'/'tealun-matrix.woff')
