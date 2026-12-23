from PIL import Image,ImageDraw;import glob,os,sys
f=sys.argv[2:];c=min(6,len(f));r=(len(f)+c-1)//c;W=Image.new('RGB',(380*c,665*r))
for i,x in enumerate(f): p=(380*(i%c),665*(i//c));W.paste(Image.open(x).convert('RGB').resize((380,665)),p);ImageDraw.Draw(W).text((p[0]+6,p[1]+6),os.path.basename(x),fill='yellow')
W.save(sys.argv[1])
