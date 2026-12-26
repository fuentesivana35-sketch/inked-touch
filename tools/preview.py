import sys, glob, os
from playwright.sync_api import sync_playwright
html = "<body style='background:#6b6468;display:flex;flex-wrap:wrap;gap:12px;margin:12px'>" + "".join(f"<img src='file:///{os.path.abspath(f).replace(chr(92),'/')}' style='width:380px;height:300px;object-fit:contain'>" for f in sorted(glob.glob("public/brand/*.svg"))) + "</body>"
open("fonte/preview.html","w").write(html)
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome"); pg = b.new_page(viewport={"width":1180,"height":940})
    pg.goto("file:///"+os.path.abspath("fonte/preview.html").replace("\\","/")); pg.wait_for_timeout(500); pg.screenshot(path=sys.argv[1]); b.close()
