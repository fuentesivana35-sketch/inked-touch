import sys, subprocess, time, urllib.request
from playwright.sync_api import sync_playwright
out = sys.argv[1]
srv = subprocess.Popen("npx vite preview --port 4327 --strictPort", shell=True, stdout=subprocess.DEVNULL)
def y(pg): return pg.evaluate("({y:Math.round(scrollY), cita:Math.round(document.querySelector('#cita').getBoundingClientRect().top)})")
FPS = "()=>new Promise(r=>{let n=0,t0=performance.now(),peor=0,a=t0;function f(t){n++;peor=Math.max(peor,t-a);a=t;if(t-t0<3000)requestAnimationFrame(f);else r({fps:Math.round(n*1000/(t-t0)),peor:Math.round(peor)})}requestAnimationFrame(f)})"
try:
    for _ in range(60):
        try: urllib.request.urlopen("http://localhost:4327"); break
        except Exception: time.sleep(0.5)
    with sync_playwright() as p:
        gpu = ["--disable-backgrounding-occluded-windows","--disable-renderer-backgrounding","--disable-background-timer-throttling","--use-angle=d3d11","--enable-gpu","--ignore-gpu-blocklist"]
        b = p.chromium.launch(channel="chrome", args=gpu, headless=False)
        pg = b.new_page(viewport={"width":1366,"height":700}); errs=[]
        pg.on("console", lambda m: errs.append(m.text) if m.type in ("error","warning") else None); pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto("http://localhost:4327"); pg.wait_for_timeout(3500)
        print("fps portada", pg.evaluate(FPS))
        # desplazamiento real con la rueda por todo el trazo
        pg.mouse.move(600,400)
        for i in range(12): pg.mouse.wheel(0,230); pg.wait_for_timeout(120)
        print("fps trazo (rueda)", pg.evaluate(FPS))
        def top(s): return pg.evaluate("(s)=>document.querySelector(s).getBoundingClientRect().top+scrollY", s)
        pg.evaluate("(v)=>scrollTo(0,v)", top("#estilos")); pg.wait_for_timeout(1500)
        pg.screenshot(path=f"{out}/v-estilos.png")
        pg.keyboard.press("ArrowRight"); pg.wait_for_timeout(1600); print("teclado estilos:", pg.inner_text(".estilos h3"))
        pg.evaluate("(v)=>scrollTo(0,v)", top("#trazo")+700*3.4*0.96); pg.wait_for_timeout(1500); pg.screenshot(path=f"{out}/v-cortina.png")
        pg.evaluate("(v)=>scrollTo(0,v)", top("#prueba")+200); pg.wait_for_timeout(1500); pg.screenshot(path=f"{out}/v-prueba.png")
        d = pg.locator(".diseno"); bb = d.bounding_box()
        pg.mouse.move(bb["x"]+bb["width"]/2, bb["y"]+bb["height"]/2); pg.mouse.down(); pg.mouse.move(bb["x"]+bb["width"]/2, bb["y"]-90, steps=8); pg.mouse.up(); pg.wait_for_timeout(1200)
        d.press("r"); d.press("+")
        print("arrastre: antes y", round(bb["y"]), "después", round(d.bounding_box()["y"]), "giro", pg.inner_text("#o-giro"), "zona", pg.evaluate("document.querySelector('.diseno').getAttribute('aria-label')"))
        pg.evaluate("(v)=>scrollTo(0,v)", pg.evaluate("document.querySelector('.cinta').getBoundingClientRect().top+scrollY")-300); pg.wait_for_timeout(2000); pg.screenshot(path=f"{out}/v-cinta.png"); print("fps cinta", pg.evaluate(FPS)); pg.click("#quiero"); pg.wait_for_timeout(3000); print("tras Quiero:", y(pg), pg.inner_text("#f-zona"))
        pg.screenshot(path=f"{out}/v-cita.png")
        pg.fill("[name=nombre]","Prueba"); pg.fill("[name=whatsapp]","(555) 010-0148"); pg.fill("[name=fecha]","2027-01-15")
        pg.click("#forma button[type=submit]"); pg.wait_for_timeout(2000); pg.screenshot(path=f"{out}/v-sello.png")
        print("errores:", errs or "ninguno"); pg.close()
        # menú en celular
        pg = b.new_page(viewport={"width":390,"height":844}, has_touch=True, is_mobile=True)
        pg.goto("http://localhost:4327"); pg.wait_for_timeout(3000); pg.click(".barra__menu"); pg.wait_for_timeout(600); pg.screenshot(path=f"{out}/v-menu.png")
        pg.click("nav a[href='#cita']"); pg.wait_for_timeout(2500); print("menú móvil → cita:", y(pg)); pg.close()
        # movimiento reducido
        pg = b.new_page(viewport={"width":390,"height":844}, reduced_motion="reduce"); e2=[]; pg.on("pageerror", lambda e: e2.append(str(e)))
        pg.goto("http://localhost:4327"); pg.wait_for_timeout(1500); pg.screenshot(path=f"{out}/v-quieto1.png")
        pg.evaluate("document.querySelector('#trazo').scrollIntoView()"); pg.wait_for_timeout(800); pg.screenshot(path=f"{out}/v-quieto2.png"); print("movimiento reducido errores:", e2 or "ninguno"); pg.close(); b.close()
        # sin WebGL
        b = p.chromium.launch(channel="chrome", args=["--disable-webgl","--disable-3d-apis"])
        pg = b.new_page(viewport={"width":1366,"height":700}); pg.goto("http://localhost:4327"); pg.wait_for_timeout(3500); pg.screenshot(path=f"{out}/v-sinwebgl.png")
        print("sin-webgl activo:", pg.evaluate("document.documentElement.classList.contains('sin-webgl')")); b.close()
finally:
    subprocess.run(f"taskkill /F /T /PID {srv.pid}", shell=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
