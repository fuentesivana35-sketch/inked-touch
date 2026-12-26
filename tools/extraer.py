import sys, pymupdf
d = pymupdf.open(sys.argv[1])
for n in (10, 11, 12, 22):
    x = d[n-1].get_images()[0][0]
    pymupdf.Pixmap(d, x).save(f"fonte/book-{n}.png")
