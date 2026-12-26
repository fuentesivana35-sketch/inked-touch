from PIL import Image, ImageFilter
import numpy as np, json, os
os.makedirs("fonte/mask", exist_ok=True)
S = 3840/1100
def crop(n, box):
    return Image.open(f"fonte/book-{n}.png").convert("RGB").crop(tuple(int(v*S) for v in box))
def save(name, m):
    Image.fromarray(np.where(m, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6)).save(f"fonte/mask/{name}.png")
for name, n, box in [("logo",10,(268,65,832,456)), ("emblema",11,(532,56,1040,566)), ("horizontal",12,(316,246,532,294)), ("simbolo",12,(806,192,920,354))]:
    a = np.asarray(crop(n, box)).astype(int)
    save(name, (a[...,1] > 120))
for name, box in [("calavera",(108,124,272,298)),("serpiente",(326,126,534,292)),("daga",(604,126,724,296)),("polilla",(90,324,290,492)),("rosa",(362,324,502,500)),("ojo",(586,332,756,500))]:
    a = np.asarray(crop(22, box)).astype(int); r,g,b = a[...,0],a[...,1],a[...,2]
    save(name+"-negro", (r < 110) & (g < 90))
    red = (r > 120) & (g < 100)
    if red.sum() > 500: save(name+"-rojo", red)
