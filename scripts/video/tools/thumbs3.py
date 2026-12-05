# Bab 2 thumbnails from B02-05 on: "Lapangan" light, photo-real style (real DEM + Sentinel-2 plates).
# Distinct from Bab 1 (cream/green pills) and B02-01..04 (dark): bright full-bleed landscape, white paper card,
# per-video accent and a rotating composition (L / R / B) so the channel grid never reads as one template.
import sys, os, shutil, json
V = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SVG = open(f"{V}/b01v00/assets/logo.svg").read().replace("\n", " ")
CFG = {
 "b02n05": dict(code="B02-05", acc="#C23B22", lay="L", t=["GUNUNG", "API"], hi=1, stat="KRB I · II · III", kick="BENCANA GEOLOGI",
   formal="Gunung Api: Tipe Letusan, Bahaya, KRB, dan Status", desc="Letusan efusif vs eksplosif, tipe Merapi dan kubah lava, awan panas dan lahar di lembah Kali Gendol, peta KRB, status gunung api, dan prekursor letusan.",
   q=["LEBIH CEPAT DARI", "100 KM/JAM"]),
 "b02n06": dict(code="B02-06", acc="#C77A1E", lay="R", t=["TANAH", "MENGALIR"], hi=1, stat="FS = penahan ÷ pendorong", kick="BENCANA GEOLOGI",
   formal="Gerakan Massa dan Likuifaksi", desc="Faktor keamanan lereng, pemicu longsor, empat jenis gerakan massa, dan likuifaksi Petobo–Balaroa, Palu 2018, di atas citra satelit dan medan asli.",
   q=["LERENG LANDAI", "KOK BISA LONGSOR?"]),
 "b02n07": dict(code="B02-07", acc="#1C74A0", lay="B", t=["BANJIR", "& ROB"], hi=1, stat="Q = 0,278 · C · I · A", kick="HIDROMETEOROLOGI",
   formal="Banjir dan Rob: DAS, Metode Rasional, Amblesan", desc="DAS, infiltrasi dan limpasan, koefisien limpasan, metode rasional untuk debit puncak, jenis banjir, serta rob dan amblesan tanah di pesisir utara Jawa.",
   q=["TANPA HUJAN,", "KOK BANJIR?"]),
 "b02n08": dict(code="B02-08", acc="#D9531E", lay="R", t=["API DI", "BAWAH TANAH"], hi=1, stat="4 JENIS KEKERINGAN", kick="HIDROMETEOROLOGI",
   formal="Kekeringan dan Karhutla Gambut", desc="Empat jenis kekeringan, hari tanpa hujan, segitiga api, gambut yang membara di bawah permukaan, titik panas MODIS–VIIRS, dan pembasahan kembali gambut.",
   q=["SUDAH PADAM?", "BELUM TENTU."]),
}
ONLY = sys.argv[1:]
for film, c in CFG.items():
    if ONLY and film not in ONLY: continue
    B = f"{V}/{film}"; dur = json.load(open(f"{B}/film.json"))["duration"]
    for i, k in enumerate("afu"):
        shutil.copy(f"{V}/out/{film}/stills/t{dur + 100 + i + 0.5:.3f}.png", f"{B}/thumb_{k}.png")
    acc, lay = c["acc"], c["lay"]
    t1, t2 = c["t"]; big = 128 if max(len(t1), len(t2)) <= 8 else 100
    card = {"L": "left:56px;top:56px", "R": "right:56px;top:56px", "B": "left:56px;bottom:56px"}[lay]
    side = "right" if lay != "R" else "left"
    html = f"""<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:SG;src:url(fonts/space-grotesk-latin-700-normal.woff2);font-weight:700}}
@font-face{{font-family:SG;src:url(fonts/space-grotesk-latin-500-normal.woff2);font-weight:500}}
@font-face{{font-family:JB;src:url(fonts/jetbrains-mono-latin-700-normal.woff2);font-weight:700}}
@font-face{{font-family:FR;src:url(fonts/fraunces-latin-500-italic.woff2);font-style:italic}}
*{{margin:0;box-sizing:border-box}}body{{background:#fff}}
.t{{width:1280px;height:720px;position:relative;overflow:hidden;font-family:SG;color:#1C2A30;background:#F3F1EC}}
.bg{{position:absolute;inset:0}}.bg img{{width:100%;height:100%;object-fit:cover;filter:saturate(1.12) contrast(1.05)}}
.wm{{position:absolute;display:flex;align-items:center;gap:10px;z-index:3;background:#fff;border-radius:40px;padding:8px 18px 8px 10px;box-shadow:0 6px 24px #0003}}
.wm svg{{width:40px;height:40px}}.wm span{{font-family:JB;font-weight:700;font-size:20px;letter-spacing:1px;color:#1C2A30}}
.kick{{font-family:JB;font-weight:700;font-size:20px;letter-spacing:3px;color:{acc}}}
#a .card{{position:absolute;{card};background:#FFFFFFF2;border-radius:18px;padding:30px 40px 34px;border-left:16px solid {acc};box-shadow:0 18px 50px #0004;z-index:2;max-width:760px}}
#a h1{{font-weight:700;font-size:{big}px;line-height:.9;letter-spacing:-4px;margin-top:14px;text-transform:uppercase}}#a h1 .h{{color:{acc}}}
#a .stat{{display:inline-block;margin-top:22px;font-family:JB;font-weight:700;font-size:28px;padding:10px 18px;background:{acc};color:#fff;border-radius:8px}}
#a .wm{{{side}:40px;{'bottom' if lay != 'B' else 'top'}:36px}}
#a .code{{position:absolute;{side}:44px;{'top' if lay != 'B' else 'bottom'}:44px;font-family:JB;font-weight:700;font-size:24px;color:#fff;background:#1C2A30d9;padding:8px 14px;border-radius:6px;z-index:3}}
#b .img{{position:absolute;right:40px;top:40px;width:640px;height:640px;border-radius:22px;overflow:hidden;box-shadow:0 18px 50px #0003}}#b .img img{{width:100%;height:100%;object-fit:cover}}
#b .r{{position:absolute;left:64px;top:76px;width:520px}}#b h1{{font-weight:700;font-size:50px;line-height:1.06;margin:20px 0;letter-spacing:-1px}}
#b p{{font-weight:500;font-size:23px;line-height:1.45;color:#5E6B70}}
#b .meta{{position:absolute;left:64px;bottom:60px;font-family:JB;font-weight:700;font-size:20px;color:{acc}}}#b .line{{position:absolute;left:64px;bottom:100px;width:120px;height:6px;background:{acc};border-radius:3px}}
#b .wm{{left:64px;top:-80px}}
#c .q{{position:absolute;left:56px;bottom:64px;z-index:2}}
#c h1{{font-weight:700;font-size:84px;line-height:1.18;letter-spacing:-2px}}
#c h1 span{{background:#fff;padding:2px 22px;box-decoration-break:clone;-webkit-box-decoration-break:clone;box-shadow:0 10px 30px #0003}}
#c h1 span.h{{background:{acc};color:#fff}}
#c .wm{{right:40px;top:36px}}#c .code{{position:absolute;left:56px;top:44px;font-family:JB;font-weight:700;font-size:22px;letter-spacing:3px;color:#fff;background:#1C2A30d9;padding:8px 14px;border-radius:6px;z-index:3}}
</style></head><body>
<div class="t" id="a"><div class="bg"><img src="thumb_a.png"></div>
<div class="card"><div class="kick">OSN GEOGRAFI 2027 · {c['kick']}</div><h1>{('<span class="h">' + t1 + '</span>') if c['hi'] == 0 else t1}<br>{('<span class="h">' + t2 + '</span>') if c['hi'] == 1 else t2}</h1><div class="stat">{c['stat']}</div></div>
<div class="wm">{SVG}<span>OSNGEO.id</span></div><div class="code">{c['code']}</div></div>
<div class="t" id="b"><div class="img"><img src="thumb_f.png"></div><div class="r"><div class="kick">BAB 2 · MITIGASI BENCANA</div><h1>{c['formal']}</h1><p>{c['desc']}</p></div><div class="line"></div><div class="meta">{c['code']} · SERI KONSEP OSN GEOGRAFI</div></div>
<div class="t" id="c"><div class="bg"><img src="thumb_u.png"></div><div class="code">{c['code']}</div>
<div class="q"><h1><span>{c['q'][0]}</span><br><span class="h">{c['q'][1]}</span></h1></div><div class="wm">{SVG}<span>OSNGEO.id</span></div></div>
</body></html>"""
    open(f"{B}/thumbs.html", "w").write(html)
print("ok")
