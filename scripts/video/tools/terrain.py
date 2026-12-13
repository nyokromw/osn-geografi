# Real-earth assets for a film: DEM (AWS Terrain Tiles, terrarium) + Sentinel-2 L2A true colour (Element84 STAC).
# usage: python3 terrain.py <outdir> <name> lon0 lon1 lat0 lat1 [zoom] [texsize]
# writes <name>_dem.png (16-bit grey, metres = min + v/65535*(max-min)), <name>_tex.jpg, <name>.json
import sys, os, io, json, math, urllib.request
import numpy as np
from PIL import Image
os.environ.setdefault("CURL_CA_BUNDLE", "/root/.ccr/ca-bundle.crt")
os.environ.setdefault("GDAL_DISABLE_READDIR_ON_OPEN", "EMPTY_DIR")
import rasterio
from rasterio.warp import transform_bounds, reproject, Resampling
from rasterio.transform import from_bounds

out, name = sys.argv[1], sys.argv[2]
lo0, lo1, la0, la1 = map(float, sys.argv[3:7])
Z = int(sys.argv[7]) if len(sys.argv) > 7 else 12
TS = int(sys.argv[8]) if len(sys.argv) > 8 else 2048
os.makedirs(out, exist_ok=True)

def get(url, data=None, hdr=None):
    req = urllib.request.Request(url, data=data, headers=hdr or {"User-Agent": "osngeo-film"})
    return urllib.request.urlopen(req, timeout=60).read()

# ---------------- DEM
def tx(lon, z): return (lon + 180) / 360 * 2 ** z
def ty(lat, z): r = math.radians(lat); return (1 - math.log(math.tan(r) + 1 / math.cos(r)) / math.pi) / 2 * 2 ** z
x0, x1 = int(tx(lo0, Z)), int(tx(lo1, Z)); y0, y1 = int(ty(la1, Z)), int(ty(la0, Z))
mos = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256), np.float32)
for X in range(x0, x1 + 1):
    for Y in range(y0, y1 + 1):
        a = np.asarray(Image.open(io.BytesIO(get(f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{X}/{Y}.png"))).convert("RGB"), np.float32)
        mos[(Y - y0) * 256:(Y - y0 + 1) * 256, (X - x0) * 256:(X - x0 + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
# resample mosaic (web mercator pixels) to a regular lon/lat grid N x N
N = 512
lons = np.linspace(lo0, lo1, N); lats = np.linspace(la1, la0, N)
px = (np.array([tx(l, Z) for l in lons]) - x0) * 256; py = (np.array([ty(l, Z) for l in lats]) - y0) * 256
PX, PY = np.meshgrid(px, py)
ix, iy = np.clip(PX.astype(int), 0, mos.shape[1] - 2), np.clip(PY.astype(int), 0, mos.shape[0] - 2); fx, fy = PX - ix, PY - iy
dem = (mos[iy, ix] * (1 - fx) * (1 - fy) + mos[iy, ix + 1] * fx * (1 - fy) + mos[iy + 1, ix] * (1 - fx) * fy + mos[iy + 1, ix + 1] * fx * fy)
dem = np.maximum(dem, -5)
mn, mx = float(dem.min()), float(dem.max())
Image.fromarray(((dem - mn) / max(1e-3, mx - mn) * 65535).astype(np.uint16)).save(f"{out}/{name}_dem.png")

# ---------------- Sentinel-2 true colour
q = {"collections": ["sentinel-2-l2a"], "bbox": [lo0, la0, lo1, la1], "query": {"eo:cloud_cover": {"lt": float(os.environ.get("CC", 15))}}, "limit": 120, "sortby": [{"field": "properties.eo:cloud_cover", "direction": "asc"}]}
items = json.loads(get("https://earth-search.aws.element84.com/v1/search", json.dumps(q).encode(), {"Content-Type": "application/json", "User-Agent": "osngeo-film"}))["features"]
# prefer one acquisition day (same light, no seams): group by date, pick the day whose tiles cover the bbox best
from collections import defaultdict
byday = defaultdict(list)
for f in items: byday[f["properties"]["datetime"][:10]].append(f)
def cov(fs):
    import itertools
    xs = np.linspace(lo0, lo1, 20); ys = np.linspace(la0, la1, 20); c = 0
    for x in xs:
        for y in ys:
            if any(f["bbox"][0] <= x <= f["bbox"][2] and f["bbox"][1] <= y <= f["bbox"][3] for f in fs): c += 1
    return c / 400
rank = sorted(byday.items(), key=lambda kv: (-round(cov(kv[1]), 2), max(f["properties"]["eo:cloud_cover"] for f in kv[1])))
cands = rank[0][1] + [f for d, fs in rank[1:] for f in fs]
print("stac items", len(items), "best day", rank[0][0], "cov", round(cov(rank[0][1]), 2))
dst = np.zeros((3, TS, TS), np.uint8); dtr = from_bounds(lo0, la0, lo1, la1, TS, TS)
used = []
for f in cands[:10]:
    href = f["assets"]["visual"]["href"]
    with rasterio.open(href) as src:
        tmp = np.zeros((3, TS, TS), np.uint8)
        for b in range(3): reproject(rasterio.band(src, b + 1), tmp[b], dst_transform=dtr, dst_crs="EPSG:4326", resampling=Resampling.bilinear)
    m = (dst.sum(0) == 0) & (tmp.sum(0) > 0)
    dst[:, m] = tmp[:, m]; used.append(f["id"])
    if (dst.sum(0) == 0).mean() < 0.002: break
img = np.transpose(dst, (1, 2, 0)).astype(np.float32)
# gentle documentary grade: lift shadows, warm slightly, avoid oversaturation
img = 255 * np.power(np.clip(img / 255, 0, 1), 0.85)
img = np.clip(img * np.array([1.04, 1.0, 0.95]), 0, 255)
Image.fromarray(img.astype(np.uint8)).save(f"{out}/{name}_tex.jpg", quality=92)
json.dump({"bbox": [lo0, lo1, la0, la1], "min": mn, "max": mx, "n": N, "tex": TS, "scenes": used,
           "kmx": (lo1 - lo0) * 111.32 * math.cos(math.radians((la0 + la1) / 2)), "kmy": (la1 - la0) * 110.57}, open(f"{out}/{name}.json", "w"))
print(name, "dem", round(mn), round(mx), "scenes", used)
