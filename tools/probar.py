import sys, subprocess, time, urllib.request
from playwright.sync_api import sync_playwright
out = sys.argv[1]
srv = subprocess.Popen("npx vite preview --port 4327 --strictPort", shell=True, stdout=subprocess.DEVNULL)
try:
    for _ in range(60):
        try: urllib.request.urlopen("http://localhost:4327"); break
        except Exception: time.sleep(0.5)
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome", args=["--use-angle=d3d11","--enable-gpu","--ignore-gpu-blocklist"])
        for nombre, kw in (("pc", dict(viewport={"width":1366,"height":768})), ("cel", dict(viewport={"width":390,"height":844}, device_scale_factor=2, has_touch=True, is_mobile=True))):
            pg = b.new_page(**kw); errs = []
            pg.on("console", lambda m: errs.append(m.type+": "+m.text) if m.type in ("error","warning") else None)
            pg.on("pageerror", lambda e: errs.append("pageerror: "+str(e)))
            pg.goto("http://localhost:4327"); pg.wait_for_timeout(350); pg.screenshot(path=f"{out}/{nombre}-00.png")
            pg.wait_for_timeout(3200); pg.screenshot(path=f"{out}/{nombre}-01.png")
            def ir(y, n, espera=1400):
                pg.evaluate("(y)=>window.scrollTo(0,y)", y); pg.wait_for_timeout(espera); pg.screenshot(path=f"{out}/{nombre}-{n}.png")
            H = kw["viewport"]["height"]
            top = lambda s: pg.evaluate("(s)=>document.querySelector(s).getBoundingClientRect().top+scrollY", s)
            ini = top("#trazo")
            for i,f in enumerate((0.3,0.55,0.75,0.9,0.985)): ir(ini+H*3.4*f, f"1{i}")
            ir(top("#estilos"), "20")
            pg.click('.flecha[data-dir="1"]'); pg.wait_for_timeout(500); pg.screenshot(path=f"{out}/{nombre}-21.png"); pg.wait_for_timeout(1200); pg.screenshot(path=f"{out}/{nombre}-22.png")
            ir(top("#prueba"), "30")
            ir(top(".prueba__brazo")-70, "31")
            pg.click(".prueba__disenos button:nth-child(2)"); pg.wait_for_timeout(1500); pg.screenshot(path=f"{out}/{nombre}-32.png")
            ir(top("#galeria")+H*0.25, "40", 2200); ir(top("#galeria")+H*1.3, "41", 2200)
            ir(top("#estudio")+H*0.3, "50")
            ir(top("#cita"), "60")
            pg.click("#quiero"); pg.wait_for_timeout(2200); pg.screenshot(path=f"{out}/{nombre}-61.png")
            pg.fill("[name=nombre]","Prueba"); pg.fill("[name=whatsapp]","555 010 0148"); pg.fill("[name=fecha]","2027-01-15")
            reqs=[]; pg.on("request", lambda r: reqs.append(r.url))
            pg.click("#forma button[type=submit]"); pg.wait_for_timeout(2200); pg.screenshot(path=f"{out}/{nombre}-62.png")
            ir(999999, "70")
            print(nombre, "ancho desbordado:", pg.evaluate("document.documentElement.scrollWidth - innerWidth"), "| peticiones al enviar:", reqs, "| sin-webgl:", pg.evaluate("document.documentElement.classList.contains('sin-webgl')"))
            print("\n".join(errs[:15]) or "sin errores"); pg.close()
        b.close()
finally:
    subprocess.run(f"taskkill /F /T /PID {srv.pid}", shell=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
