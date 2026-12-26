from PIL import Image, ImageDraw, ImageFilter
import glob, os
for f in glob.glob("fonte/*.png"):
    n = os.path.splitext(os.path.basename(f))[0]
    if n.startswith(("book", "preview")): continue
    im = Image.open(f).convert("RGB")
    if n == "brazo":
        W, H = im.size
        im = im.crop((int(W*.1), int(H*.15), int(W*.9), int(H*.95)))
        m = im.resize((600, 800), Image.LANCZOS).convert("L").point(lambda v: 255 if v > 30 else 0)
        m = m.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5))
        # fondo = lo que se alcanza desde las esquinas; lo demás es brazo
        for p in [(0,0),(599,0),(0,799),(599,799)]:
            if m.getpixel(p) == 0: ImageDraw.floodfill(m, p, 128)
        a = m.point(lambda v: 0 if v == 128 else 255).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
        rgba = Image.new("RGBA", a.size, (255,255,255,0)); rgba.putalpha(a)
        rgba.save("public/img/brazo-mask.png", optimize=True)
        a.save("fonte/mask-brazo.jpg")
    for ancho, suf in (((1920, ""),) if n.startswith("h-") else ((1000, ""), (600, "-600"))):
        c = im.resize((ancho, round(im.height*ancho/im.width)), Image.LANCZOS)
        c.save(f"public/img/{n}{suf}.webp", quality=80, method=6)
