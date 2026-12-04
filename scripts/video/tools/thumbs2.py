# Bab 2 thumbnails: "Ruang Pantau" dark cinematic style, distinct from Bab 1 (cream/green pills).
# Per video: own accent colour + rotating composition (L = text left, R = text right, B = text bottom) so the
# channel grid does not read as one repeated template.
import sys, os, shutil
from PIL import Image
V = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SVG = open(f"{V}/b01v00/assets/logo.svg").read().replace("\n", " ")
CFG = {
 "b02n01": dict(code="B02-01", acc="#FFB547", lay="L", t=["INDONESIA", "RAWAN BENCANA"], hi=1, stat="BAHAYA + RENTAN = BENCANA", kick="KONSEP RISIKO",
   formal="Mengapa Indonesia Rawan Bencana", desc="Bahaya vs bencana, tiga kelompok bencana UU 24/2007, serta faktor geologi, iklim, dan sosial yang membuat Indonesia rawan.",
   q=["GUNUNG MELETUS", "BELUM TENTU BENCANA?"], img=dict(a="t350.600.png", f="t351.600.png", u="t352.600.png")),
 "b02n02": dict(code="B02-02", acc="#A08CFF", lay="R", t=["RUMUS", "RISIKO BENCANA"], hi=1, stat="R = H × V ÷ C", kick="KONSEP RISIKO",
   formal="Rumus Risiko Bencana", desc="R = H × V ÷ C: bahaya, empat jenis kerentanan, keterpaparan, dan kapasitas, lengkap dengan contoh hitung risiko dua desa.",
   q=["BANJIR SAMA,", "KENAPA NASIBNYA BEDA?"], img=dict(a="t351.300.png", f="t352.300.png", u="t353.300.png")),
 "b02n03": dict(code="B02-03", acc="#FF6A4D", lay="B", t=["GEMPA", "BUMI"], hi=1, stat="(S − P − 1) × 1.000 km", kick="BENCANA GEOLOGI",
   formal="Gempa Bumi: Zona Benioff, Gelombang P–S, Rumus Laska", desc="Hiposentrum dan episentrum, zona Benioff, gelombang seismik, menghitung jarak episentrum dengan rumus Laska, triangulasi, magnitudo vs intensitas.",
   q=["BERAPA JAUH", "PUSAT GEMPANYA?"], img=dict(a="t355.300.png", f="t356.300.png", u="t357.300.png")),
 "b02n04": dict(code="B02-04", acc="#46C7E5", lay="L", t=["TSUNAMI", ""], hi=0, stat="v = √(g · d)", kick="BENCANA GEOLOGI",
   formal="Tsunami: Mekanisme, Kecepatan, dan Evakuasi", desc="Mengapa dasar laut yang bergeser memicu tsunami, rumus kecepatan v = √(g·d), waktu tiba, golden time, tanda alam, serta evakuasi horizontal dan vertikal.",
   q=["10 MENIT", "UNTUK SELAMAT"], img=dict(a="t314.800.png", f="t315.800.png", u="t316.800.png")),
}
ONLY = sys.argv[1:]
for film, c in CFG.items():
    if ONLY and film not in ONLY: continue
    B = f"{V}/{film}"
    for k in "afu":
        shutil.copy(f"{V}/out/{film}/stills/{c['img'][k]}", f"{B}/thumb_{k}.png")
    acc, lay = c["acc"], c["lay"]
    t1, t2 = c["t"]; big = 150 if not t2 else (120 if max(len(t1), len(t2)) <= 10 else 96)
    pos = {"L": "left:64px;top:150px;text-align:left", "R": "right:64px;top:150px;text-align:right", "B": "left:64px;bottom:120px;text-align:left"}[lay]
    shade = {"L": "linear-gradient(90deg,#0A1016f2 0%,#0A1016c0 42%,#0A101600 75%)", "R": "linear-gradient(270deg,#0A1016f2 0%,#0A1016c0 42%,#0A101600 75%)", "B": "linear-gradient(0deg,#0A1016f5 0%,#0A1016b0 40%,#0A101600 72%)"}[lay]
    html = f"""<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:SG;src:url(fonts/space-grotesk-latin-700-normal.woff2);font-weight:700}}
@font-face{{font-family:SG;src:url(fonts/space-grotesk-latin-500-normal.woff2);font-weight:500}}
@font-face{{font-family:JB;src:url(fonts/jetbrains-mono-latin-700-normal.woff2);font-weight:700}}
@font-face{{font-family:FR;src:url(fonts/fraunces-latin-500-italic.woff2);font-style:italic}}
*{{margin:0;box-sizing:border-box}}body{{background:#000}}
.t{{width:1280px;height:720px;position:relative;overflow:hidden;font-family:SG;background:#0A1016;color:#E9EEF1}}
.bg{{position:absolute;inset:0}}.bg img{{width:100%;height:100%;object-fit:cover}}
.sh{{position:absolute;inset:0}}
.wm{{position:absolute;display:flex;align-items:center;gap:12px;z-index:3}}.wm svg{{width:54px;height:54px}}.wm span{{font-family:JB;font-weight:700;font-size:26px;letter-spacing:1px}}
.kick{{font-family:JB;font-weight:700;font-size:24px;letter-spacing:3px;color:{acc}}}
.stripe{{height:12px;background:repeating-linear-gradient(-45deg,{acc} 0 14px,transparent 14px 28px)}}
#a .box{{position:absolute;{pos};z-index:2}}
#a h1{{font-weight:700;font-size:{big}px;line-height:.92;letter-spacing:-4px;margin-top:18px;text-transform:uppercase}}
#a h1 .h{{color:{acc}}}
#a .stat{{display:inline-block;margin-top:26px;font-family:JB;font-weight:700;font-size:34px;padding:12px 20px;border:3px solid {acc};background:#0A1016cc}}
#a .wm{{{'right' if lay!='R' else 'left'}:40px;top:34px}}
#a .code{{position:absolute;{'right' if lay!='R' else 'left'}:44px;bottom:36px;font-family:JB;font-weight:700;font-size:30px;color:#E9EEF1;z-index:3}}
#a .stripe{{position:absolute;left:0;right:0;{'bottom' if lay!='B' else 'top'}:0;z-index:3}}
#b{{background:#0E161D}}#b .img{{position:absolute;left:0;top:0;width:700px;height:720px}}#b .img img{{width:100%;height:100%;object-fit:cover}}
#b .img:after{{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#0E161D00 60%,#0E161D 100%)}}
#b .r{{position:absolute;left:720px;top:70px;width:500px}}#b h1{{font-weight:700;font-size:54px;line-height:1.05;margin:22px 0 22px;letter-spacing:-1px}}
#b p{{font-weight:500;font-size:24px;line-height:1.45;color:#8C9DA9}}#b .meta{{position:absolute;left:720px;bottom:56px;font-family:JB;font-weight:700;font-size:22px;color:{acc}}}
#b .line{{position:absolute;left:720px;bottom:100px;width:500px;height:2px;background:{acc}}}
#b .wm{{right:40px;top:34px}}#b .wm svg{{width:44px;height:44px}}#b .wm span{{font-size:20px}}
#c .q{{position:absolute;left:64px;right:64px;bottom:92px;z-index:2}}
#c h1{{font-weight:700;font-size:96px;line-height:.98;letter-spacing:-3px;text-shadow:0 6px 30px #000c}}#c h1 .h{{color:{acc}}}
#c .ul{{width:260px;height:10px;background:{acc};margin-top:22px}}
#c .wm{{right:40px;top:34px}}#c .code{{position:absolute;left:64px;top:44px;font-family:JB;font-weight:700;font-size:26px;letter-spacing:3px;color:{acc};z-index:3;background:#0A1016cc;padding:8px 14px}}
</style></head><body>
<div class="t" id="a"><div class="bg"><img src="thumb_a.png"></div><div class="sh" style="background:{shade}"></div>
<div class="box"><div class="kick">OSN GEOGRAFI 2027 · {c['kick']}</div><h1>{('<span class="h">' + t1 + '</span>') if c['hi'] == 0 else t1}{'<br>' + (('<span class="h">' + t2 + '</span>') if c['hi'] == 1 else t2) if t2 else ''}</h1><div class="stat">{c['stat']}</div></div>
<div class="wm">{SVG}<span>OSNGEO.id</span></div><div class="code">{c['code']}</div><div class="stripe"></div></div>
<div class="t" id="b"><div class="img"><img src="thumb_f.png"></div><div class="r"><div class="kick">BAB 2 · MITIGASI BENCANA</div><h1>{c['formal']}</h1><p>{c['desc']}</p></div><div class="line"></div><div class="meta">{c['code']} · SERI KONSEP OSN GEOGRAFI</div><div class="wm">{SVG}<span>OSNGEO.id</span></div></div>
<div class="t" id="c"><div class="bg"><img src="thumb_u.png"></div><div class="sh" style="background:linear-gradient(0deg,#0A1016f5 0%,#0A101699 45%,#0A101600 75%)"></div><div class="code">{c['code']}</div>
<div class="q"><h1>{c['q'][0]}<br><span class="h">{c['q'][1]}</span></h1><div class="ul"></div></div><div class="wm">{SVG}<span>OSNGEO.id</span></div></div>
</body></html>"""
    open(f"{B}/thumbs.html", "w").write(html)
print("ok")
