import sys, subprocess, time, urllib.request
from playwright.sync_api import sync_playwright
out = sys.argv[1]
srv = subprocess.Popen("npx vite preview --port 4327 --strictPort --bypass-lock", shell=True, stdout=subprocess.DEVNULL)
try:
    for _ in range(60):
        try: urllib.request.urlopen("http://localhost:4327"); break
        except Exception: time.sleep(0.5)
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome")
        for nom, kw in (("pc", dict(viewport={"width":1366,"height":768})), ("cel", dict(viewport={"width":390,"height":844}))):
            pg = b.new_page(**kw); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.goto("http://localhost:4327"); pg.wait_for_timeout(4000); pg.screenshot(path=f"{out}/{nom}-a.png")
            top = lambda s: pg.evaluate("(s)=>document.querySelector(s).getBoundingClientRect().top+scrollY", s)
            for k, y in (("b", top("#estudio")), ("c", top(".pasos")-80), ("d", top(".valores")-500)):
                pg.evaluate("(v)=>scrollTo(0,v)", y); pg.wait_for_timeout(2500); pg.screenshot(path=f"{out}/{nom}-{k}.png")
            print(nom, "desborde", pg.evaluate("document.documentElement.scrollWidth-innerWidth"), errs or "sin errores"); pg.close()
        b.close()
finally:
    subprocess.run(f"taskkill /F /T /PID {srv.pid}", shell=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
