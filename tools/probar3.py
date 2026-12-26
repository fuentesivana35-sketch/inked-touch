import sys, subprocess, time, urllib.request
from playwright.sync_api import sync_playwright
out = sys.argv[1]
srv = subprocess.Popen("npx vite preview --port 4327 --strictPort", shell=True, stdout=subprocess.DEVNULL)
FPS = "()=>new Promise(r=>{let n=0,t0=performance.now();function f(t){n++;if(t-t0<2500)requestAnimationFrame(f);else r(Math.round(n*1000/(t-t0)))}requestAnimationFrame(f)})"
try:
    for _ in range(60):
        try: urllib.request.urlopen("http://localhost:4327"); break
        except Exception: time.sleep(0.5)
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome", headless=False, args=["--disable-backgrounding-occluded-windows","--disable-renderer-backgrounding","--disable-background-timer-throttling","--use-angle=d3d11","--enable-gpu","--ignore-gpu-blocklist"])
        for nom, kw in (("pc", dict(viewport={"width":1366,"height":700})), ("cel", dict(viewport={"width":390,"height":844}, has_touch=True, is_mobile=True))):
            pg = b.new_page(**kw); errs=[]; fps={}
            pg.on("console", lambda m: errs.append(m.text) if m.type in ("error","warning") else None); pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.goto("http://localhost:4327"); pg.wait_for_timeout(4200)
            n=[0]
            def foto(y=None, espera=1500):
                if y is not None: pg.evaluate("(v)=>scrollTo(0,v)", y); pg.wait_for_timeout(espera)
                pg.screenshot(path=f"{out}/{nom}-{n[0]:02d}.png"); n[0]+=1
            def rango(s): return pg.evaluate("(s)=>{const e=document.querySelector(s),c=e.parentElement.classList.contains('pin-spacer')?e.parentElement:e;const r=c.getBoundingClientRect();return [r.top+scrollY,r.height]}", s)
            H = kw["viewport"]["height"]
            foto(); fps["portada"]=pg.evaluate(FPS); foto(H*0.55)
            t,h = rango("#trazo"); [foto(t+(h-H)*f) for f in (0.3,0.88)]
            t,h = rango("#estilos"); foto(t+10); foto(t+(h-H)*0.17); foto(t+(h-H)*0.34, 2000); fps["estilos"]=pg.evaluate(FPS); foto(t+(h-H)*0.67,2000); foto(t+(h-H),2000)
            t,h = rango("#prueba"); foto(t+60 if nom=="pc" else t+200)
            foto(rango(".cinta")[0]-H*0.45)
            t,h = rango("#galeria"); [foto(t+(h-H)*f, 2200) for f in (0,0.45,1)]; fps["galeria"]=pg.evaluate(FPS)
            t,h = rango("#estudio"); foto(t+H*0.25)
            t,h = rango("#cita"); foto(t)
            print(nom, "desborde:", pg.evaluate("document.documentElement.scrollWidth-innerWidth"), "fps:", fps, "errores:", errs[:6] or "ninguno"); pg.close()
        b.close()
finally:
    subprocess.run(f"taskkill /F /T /PID {srv.pid}", shell=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
