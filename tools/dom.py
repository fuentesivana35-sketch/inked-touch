import urllib.request
for port in (4173, 5173):
    try:
        h = urllib.request.urlopen(f"http://localhost:{port}", timeout=3).read().decode()
        print(port, 'id="trazo"' in h, len(h), h[h.find('<title>'):h.find('</title>')])
    except Exception as e: print(port, e)
