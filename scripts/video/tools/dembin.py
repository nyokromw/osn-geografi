import sys, json, numpy as np
from PIL import Image
d, n = sys.argv[1], sys.argv[2]
m = json.load(open(f"{d}/{n}.json")); a = np.array(Image.open(f"{d}/{n}_dem.png")).astype('f8')
(m['min'] + a / 65535 * (m['max'] - m['min'])).astype('<f4').tofile(f"{d}/{n}_dem.bin"); print(n, a.shape)
