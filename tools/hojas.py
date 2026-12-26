import sys, glob
from PIL import Image
S=sys.argv[1]
for d,W,H,c in (("pc",683,350,2),("cel",273,591,6)):
    fs=sorted(glob.glob(f"{S}/{d}-*.png")); per=8 if d=="pc" else 12
    for k in range(0,len(fs),per):
        g=fs[k:k+per]; s=Image.new("RGB",(c*W+(c-1)*4,((len(g)+c-1)//c)*(H+4)),(0,160,0))
        for i,f in enumerate(g): s.paste(Image.open(f).convert("RGB").resize((W,H)),(i%c*(W+4),i//c*(H+4)))
        s.save(f"{S}/hoja-{d}{k//per}.jpg",quality=85)
