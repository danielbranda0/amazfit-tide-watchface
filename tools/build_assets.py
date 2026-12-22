"""Rebuilds every image of the watch face. Only needed to change shapes, colours or labels.

    pip install pillow numpy scipy fonttools pycairo
    python tools/build_assets.py              # Portuguese labels -> assets/
    python tools/build_assets.py --lang en    # English labels    -> assets/
"""
import argparse,io,math,sys
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFont
from fontTools.ttLib import TTFont
from scipy.ndimage import gaussian_filter as G
try:import cairo as C
except ImportError:import cairocffi as C
HERE=Path(__file__).resolve().parent
ap=argparse.ArgumentParser();ap.add_argument('--lang',choices=('pt','en'),default='pt');ap.add_argument('--out',default=str(HERE.parent/'assets/trex3pro48/images'))
ARGS=ap.parse_args();O=ARGS.out.rstrip('/')+'/';Path(O).mkdir(parents=True,exist_ok=True)
TEXT={
 'pt':dict(week='SEG TER QUA QUI SEX SÁB DOM',month='JAN FEV MAR ABR MAI JUN JUL AGO SET OUT NOV DEZ',high='ALTA',low='BAIXA',steps='PASSOS',decimal=',',vis=('EXCELENTE','MUITO BOA','BOA','REGULAR','RUIM')),
 'en':dict(week='MON TUE WED THU FRI SAT SUN',month='JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC',high='HIGH',low='LOW',steps='STEPS',decimal='.',vis=('EXCELLENT','VERY GOOD','GOOD','FAIR','POOR')),
}[ARGS.lang]
def font_file(weight):
    f=TTFont(HERE/f'fonts/saira-semi-condensed-latin-{weight}-normal.woff');f.flavor=None;b=io.BytesIO();f.save(b);return b.getvalue()
FONTS={w:font_file(w) for w in(500,600)}
fn=lambda s,w=600:ImageFont.truetype(io.BytesIO(FONTS[w]),s)
BR=(255,255,255);AM=(255,190,70);CZ=(184,204,212);CI=(92,205,219)
def txt(t,font,h,cor,w=None,base=None,al='c'):
    L=font.getlength(t);w=w or math.ceil(L);im=Image.new('RGBA',(w,h),cor+(0,));d=ImageDraw.Draw(im)
    b=font.getbbox('0');y=(h-(b[3]-b[1]))/2-b[1]
    x={'c':(w-L)/2,'l':0,'r':w-L}[al];d.text((x,y),t,font=font,fill=cor+(255,));return im
def salva(im,n):im.save(O+n+'.png')
H=fn(120);M=fn(47);P=fn(27,500);R=fn(18,500)
for i in range(10):
    salva(txt(str(i),H,88,BR,72),'h%d'%i);salva(txt(str(i),M,44,BR,27),'m%d'%i);salva(txt(str(i),P,26,BR,16),'p%d'%i)
salva(txt(':',M,44,BR,14),'mdp');salva(txt(TEXT['decimal'],P,26,BR,8),'pvg');salva(txt('-',P,26,BR,12),'pmenos')
salva(txt(' m',P,26,CZ),'pmetro');salva(txt('%',P,26,CZ,22),'ppct')
for i,t in enumerate(TEXT['week'].split()):salva(txt(t,P,30,CZ,62),'sem%d'%i)
for i,t in enumerate(TEXT['month'].split()):salva(txt(t,P,30,CZ,62,al='c'),'mes%d'%i)
LJ=(255,132,62)
for n,t,cor in(('alta',TEXT['high'],CI),('baixa',TEXT['low'],LJ)):
    for on in(0,1):
        c0=cor if on else CZ;im=Image.new('RGBA',(120,22),c0+(0,));f=fn(20) if on else R;L=f.getlength(t);x=(120-L)/2+(9 if on else 0)
        b=f.getbbox('A');d=ImageDraw.Draw(im);d.text((x,(22-(b[3]-b[1]))/2-b[1]),t,font=f,fill=c0+(255,))
        if on:
            X=x-20;d.polygon([(X,16),(X+14,16),(X+7,5)] if n=='alta' else [(X,6),(X+14,6),(X+7,17)],fill=c0+(255,))
        salva(im,n+('_on' if on else '_off'))
S=fn(17,500)
for i in range(10):salva(txt(str(i),S,20,CZ,10),'s%d'%i)
salva(txt('%',S,20,CZ,14),'spct')
for i,(t,c) in enumerate(zip(TEXT['vis'],((76,197,213),(102,198,173),(179,200,106),(220,173,98),(224,154,114)))):salva(txt(t,fn(23),26,c,112,al='l'),'visib%d'%i)
# label layer: black with captions and thin lines
bg=Image.new('RGBA',(480,480),(0,0,0,255));d=ImageDraw.Draw(bg)
def rot(t,cx,y,c=CZ,f=R):
    i=txt(t,f,22,c);bg.alpha_composite(i,(round(cx-i.width/2),y))
dp=txt(':',H,88,BR,30);bg.alpha_composite(dp,(225,84))
L=(70,92,102,255)
for y in(327,368):d.line((92,y,376,y),fill=L,width=1)
d.line((226,230,226,316),fill=L,width=1);d.line((240,378,240,422),fill=L,width=1)
i=txt('COEF',R,26,CZ);bg.alpha_composite(i,(76,334))
i=txt('/',P,26,CZ,14);bg.alpha_composite(i,(172,334))
rot(TEXT['steps'],175,375);rot('KCAL',305,375)
i=txt('/',P,26,CZ,10);bg.alpha_composite(i,(295,183))
for n,cor in(('sobe',(255,82,82)),('desce',(70,211,105)),('igual',CZ),('nada',None)):
    s=C.ImageSurface(C.FORMAT_ARGB32,18,26);c=C.Context(s)
    if cor:
        c.set_source_rgb(*[v/255 for v in cor])
        if n=='igual':c.rectangle(3,12,12,3)
        else:
            if n=='desce':c.translate(0,26);c.scale(1,-1)
            for q,(x,y) in enumerate(((9,4),(17,13),(11.5,13),(11.5,22),(6.5,22),(6.5,13),(1,13))):(c.line_to if q else c.move_to)(x,y)
            c.close_path()
        c.fill()
    s.write_to_png(O+'seta_%s.png'%n)
def pil(s):
    b=io.BytesIO();s.write_to_png(b);b.seek(0);return Image.open(b).convert('RGBA')
for i in range(10):salva(txt(str(i),P,26,CZ,16),'q%d'%i)
salva(txt('-',P,26,CZ,12),'qmenos');salva(txt('°',P,26,BR,11),'pgrau');salva(txt('°',P,26,CZ,11),'qgrau')
salva(bg,'fundo_desc')
Y,X=np.mgrid[0:480,0:480].astype(float)
def chart_background(brightness=.6):
    """Dark nautical chart: decorative depth contours, not real bathymetry."""
    rng=np.random.default_rng(7);R=np.hypot(X-240,Y-240)/240
    f=G(rng.standard_normal((480,480)),46,mode='wrap')+.35*G(rng.standard_normal((480,480)),20,mode='wrap')*20/46
    f=(f-f.min())/(f.max()-f.min())*13;gy,gx=np.gradient(f);g=np.hypot(gx,gy)+1e-4
    d=np.abs(f-np.round(f))/g;l=np.clip(1.3-d,0,1);major=(np.round(f)%4==0);t=np.clip(f/13,0,1)[...,None]
    im=np.array((4,20,33),float)*(1-t)+np.array((9,44,60),float)*t
    im=im+(l*np.where(major,.55,.3))[...,None]*np.array((40,120,138.))
    im=im*(1-.45*np.clip(R-.55,0,1)[...,None]/.45)
    return (im+rng.uniform(-1.2,1.2,(480,480,1)))*brightness
tx=np.asarray(bg).astype(float)[...,:3]
# light labels over the art (the label layer is pure black behind the text)
al=tx.max(2,keepdims=True)/255
im=np.clip(chart_background()*(1-al)+tx,0,255).astype('uint8')
f=Image.fromarray(im);pal=f.quantize(255,method=Image.Quantize.MEDIANCUT,kmeans=2)
f.quantize(palette=pal,dither=Image.Dither.FLOYDSTEINBERG).convert('RGBA').save(O+'fundo.png')
def chevron(c,state,cor):
    """state: tip (current level), on (lit) or ap (dimmed)"""
    tip=state=='tip';ap=state=='ap';base=BR if tip else (150,185,205) if ap else cor;al=.28 if ap else 1
    rgba=lambda v,a:c.set_source_rgba(*[x/255 for x in v],a);c.set_line_join(C.LINE_JOIN_ROUND);c.set_line_cap(C.LINE_CAP_ROUND)
    e=1.32 if tip else 1
    def path():
        for k,(x,y) in enumerate(((-6.5,3.4),(0,-3.4),(6.5,3.4))):(c.line_to if k else c.move_to)(x*e,y*e)
    if not ap:path();rgba((1,12,24),.55*al);c.set_line_width(7 if tip else 5.6);c.stroke()
    path();rgba(base,al);c.set_line_width(3.8 if tip else 2.8);c.stroke()
for n,cor,sinal in(('s',CI,90),('d',LJ,-90)):
    for i in range(17):
        for t,e in(('pt','tip'),('on','on'),('ap','ap')):
            q=C.ImageSurface(C.FORMAT_ARGB32,32,32);c=C.Context(q);c.translate(16,16);c.rotate(math.radians(222+i*6+sinal))
            chevron(c,e,cor);q.write_to_png(O+t+n+str(i)+'.png')
# battery: 10-block arc on the right edge plus a small icon
for n in range(11):
    q=C.ImageSurface(C.FORMAT_ARGB32,84,232);c=C.Context(q);rg=lambda v:c.set_source_rgb(*[x/255 for x in v])
    cor=(235,82,82) if n<=2 else (214,176,84) if n<=5 else (78,158,106)
    c.set_line_width(5)
    for k in range(10):
        a0=math.radians(26.4-k*5.4);a1=a0-math.radians(4);rg(cor if k<n else (43,60,68));c.arc(240-392,240-124,224,a1,a0);c.stroke()
    x,y=22,105;rg(CZ);c.rectangle(x+20,y+3.5,2,4);c.fill();c.set_line_width(1.4);c.rectangle(x+.7,y+.7,18.6,9.6);c.stroke()
    rg(cor);c.rectangle(x+2.5,y+2.5,15*n/10,6);c.fill()
    q.write_to_png(O+'bat%d.png'%n)
# weather icons, in the official Zepp OS order (0 to 28)
AMA=(255,200,80);NUV=(200,213,219);ESC=(140,156,164);AZ=(92,175,240);LUA=(214,222,240)
def icone(n,ast=None,nuv=None,gota=0,neve=0,raio=0,granizo=0,linhas=None,interr=0):
    s=C.ImageSurface(C.FORMAT_ARGB32,38,38);c=C.Context(s);c.set_line_cap(C.LINE_CAP_ROUND)
    rgb=lambda v:c.set_source_rgb(*[x/255 for x in v])
    ax,ay,ar=(26,12,6.5) if nuv else (19,19,8.5)
    if ast=='sol':
        rgb(AMA);c.arc(ax,ay,ar,0,7);c.fill();c.set_line_width(2.4)
        for k in range(8):
            t=k*math.pi/4;c.move_to(ax+(ar+3)*math.cos(t),ay+(ar+3)*math.sin(t));c.line_to(ax+(ar+(5 if nuv else 6.5))*math.cos(t),ay+(ar+(5 if nuv else 6.5))*math.sin(t));c.stroke()
    if ast=='lua':
        rgb(LUA);c.arc(ax,ay,ar+2.5,0,7);c.fill();c.set_operator(C.OPERATOR_CLEAR);c.arc(ax+5,ay-4,ar+1.5,0,7);c.fill();c.set_operator(C.OPERATOR_OVER)
    if nuv:
        def corpo(m):
            for x,y,r in((11,20,6.5),(19,15.5,8),(27,20,6.5)):c.arc(x,y,r+m,0,7);c.fill()
            c.rectangle(11,18-m,16,8.5+2*m);c.fill()
        if ast:c.set_operator(C.OPERATOR_CLEAR);corpo(1.8);c.set_operator(C.OPERATOR_OVER)
        rgb(nuv);corpo(0)
    def itens(q,f):
        for k in range(q):f(19+(k-(q-1)/2)*8)
    c.set_line_width(2.6)
    if gota:rgb(AZ);itens(gota,lambda x:(c.move_to(x+1.5,29.5),c.line_to(x-1.5,35.5),c.stroke()))
    if neve:rgb((235,245,255));itens(neve,lambda x:(c.arc(x,33,2.2,0,7),c.fill()))
    if granizo:rgb((235,245,255));[(c.arc(x,34,2.2,0,7),c.fill()) for x in(11,27)]
    if raio:
        rgb(AMA)
        for q,(x,y) in enumerate(((21,24),(14,32),(18.5,32),(16,38),(24.5,29),(20,29))):(c.line_to if q else c.move_to)(x,y)
        c.close_path();c.fill()
    if linhas:
        rgb(linhas);c.set_line_width(3)
        for k,(a,b) in enumerate(((8,30),(4,26),(12,34),(8,28))):c.move_to(a,9+k*7);c.line_to(b,9+k*7);c.stroke()
    if interr:
        salva(txt('?',fn(30),38,CZ,38),n);return
    s.write_to_png(O+n+'.png')
AR=(214,178,112)
T=[dict(ast='sol',nuv=NUV),dict(ast='sol',nuv=NUV,gota=2),dict(ast='sol',nuv=NUV,neve=2),dict(ast='sol'),dict(nuv=ESC),dict(nuv=NUV,gota=1),dict(nuv=NUV,neve=1),dict(nuv=NUV,gota=2),dict(nuv=NUV,neve=2),dict(nuv=ESC,neve=3),dict(nuv=ESC,gota=3),dict(linhas=AR),dict(nuv=NUV,gota=1,granizo=1),dict(linhas=NUV),dict(linhas=ESC),dict(nuv=ESC,raio=1),dict(nuv=ESC,neve=3),dict(linhas=AR),dict(nuv=ESC,gota=4),dict(nuv=ESC,gota=1,granizo=1),dict(nuv=ESC,raio=1,granizo=1),dict(nuv=ESC,gota=4),dict(linhas=AR),dict(linhas=AR),dict(nuv=ESC,gota=3),dict(interr=1),dict(ast='lua',nuv=NUV),dict(ast='lua',nuv=NUV,gota=2),dict(ast='lua')]
assert len(T)==29
for k,t in enumerate(T):icone('clima%d'%k,**t)
# transparent label layer used by set-background.py
al8=al*255
Image.fromarray(np.dstack([np.where(al>0,tx/np.maximum(al,1e-6),0),al8]).round().astype('uint8'),'RGBA').save(HERE/f'labels-{ARGS.lang}.png')
print('Images saved to',O)
