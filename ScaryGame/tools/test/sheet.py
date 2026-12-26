# Puts screenshots on one sheet: cd test-shots; python3 ../tools/test/sheet.py out.png <columns> name name...
from PIL import Image
import os, sys
out, c, *n = sys.argv[1:]; c = int(c)
I = [Image.open(x + '.png').convert('RGB') for x in n if os.path.exists(x + '.png')]
w, h = I[0].size; W = 1980 // c; H = int(h * W / w)
m = Image.new('RGB', (c * W, -(-len(I) // c) * H))
for i, x in enumerate(I): m.paste(x.resize((W, H)), (i % c * W, i // c * H))
m.save(out); print(len(I))
