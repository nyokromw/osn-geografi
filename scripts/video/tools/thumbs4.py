# Bab 2 thumbnails v4 (B02-05+): plain, informative text (topic title + what the video covers) over a hero render
# that shows the actual phenomenon (eruption, landslide, tidal flood, peat fire). No riddles.
import sys, os, shutil, json
V = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SVG = open(f"{V}/b01v00/assets/logo.svg").read().replace("\n", " ")
CFG = {
 "b02n05": dict(code="B02-05", acc="#D2442A", dark="#3A1A12", t=["GUNUNG", "API"],
   pts=["Letusan efusif vs eksplosif", "Awan panas & lahar", "Peta KRB I · II · III", "Status Normal → Awas"],
   line="Cara gunung api meletus dan zona bahayanya", img=(2, 0, 2)),
 "b02n06": dict(code="B02-06", acc="#C9822A", dark="#33220F", t=["LONGSOR &", "LIKUIFAKSI"],
   pts=["Faktor keamanan lereng", "4 jenis gerakan massa", "Likuifaksi Palu 2018", "Syarat likuifaksi"],
   line="Mengapa lereng longsor dan tanah bisa mengalir", img=(0, 2, 1)),
 "b02n07": dict(code="B02-07", acc="#1F86B8", dark="#0F2633", t=["BANJIR", "& ROB"],
   pts=["DAS & limpasan", "Koefisien limpasan C", "Debit Q = 0,278 · C · I · A", "Rob & amblesan tanah"],
   line="Mengapa pesisir utara Jawa tergenang air laut", img=(1, 1, 1)),
 "b02n08": dict(code="B02-08", acc="#E2622A", dark="#35180C", t=["KEKERINGAN", "& KARHUTLA"],
   pts=["4 jenis kekeringan", "Segitiga api", "Kebakaran lahan gambut", "Titik panas & mitigasi"],
   line="Mengapa kebakaran gambut sulit dipadamkan", img=(1, 0, 0)),
}
ONLY = sys.argv[1:]
for film, c in CFG.items():
    if ONLY and film not in ONLY: continue
    B = f"{V}/{film}"; dur = json.load(open(f"{B}/film.json"))["duration"]
    for k, i in zip("afu", c["img"]):
        shutil.copy(f"{V}/out/{film}/stills/t{dur + 100 + i + 0.5:.3f}.png", f"{B}/thumb_{k}.png")
    acc, dark = c["acc"], c["dark"]; t1, t2 = c["t"]
    big = 104 if max(len(t1), len(t2)) <= 8 else (88 if max(len(t1), len(t2)) <= 10 else 76)
    pts = "".join(f"<li><b></b>{p}</li>" for p in c["pts"])
    html = f"""<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:SG;src:url(fonts/space-grotesk-latin-700-normal.woff2);font-weight:700}}
@font-face{{font-family:SG;src:url(fonts/space-grotesk-latin-500-normal.woff2);font-weight:500}}
@font-face{{font-family:JB;src:url(fonts/jetbrains-mono-latin-700-normal.woff2);font-weight:700}}
*{{margin:0;padding:0;box-sizing:border-box}}body{{background:#fff}}
.t{{width:1280px;height:720px;position:relative;overflow:hidden;font-family:SG;color:#fff;background:{dark}}}
.wm{{position:absolute;display:flex;align-items:center;gap:10px;z-index:3;background:#fff;border-radius:40px;padding:8px 18px 8px 10px;box-shadow:0 6px 24px #0003}}
.wm svg{{width:40px;height:40px}}.wm span{{font-family:JB;font-weight:700;font-size:20px;letter-spacing:1px;color:#1C2A30}}
.kick{{font-family:JB;font-weight:700;font-size:20px;letter-spacing:3px}}
ul{{list-style:none}}li{{display:flex;align-items:center;gap:14px;font-weight:700}}li b{{width:14px;height:14px;border-radius:3px;background:{acc};flex:none}}
/* A: solid panel left, image right */
#a .img{{position:absolute;left:520px;top:0;right:0;bottom:0}}#a .img img{{width:100%;height:100%;object-fit:cover;filter:saturate(1.1) contrast(1.06)}}
#a .img:before{{content:'';position:absolute;inset:0;background:linear-gradient(90deg,{dark} 0%,{dark}00 22%);z-index:1}}
#a .p{{position:absolute;left:0;top:0;bottom:0;width:600px;padding:56px 0 0 56px;z-index:2}}
#a .kick{{color:{acc}}}#a h1{{font-weight:700;font-size:{big}px;line-height:.95;letter-spacing:-3px;margin:18px 0 30px}}#a h1 span{{color:{acc}}}
#a li{{font-size:30px;margin-bottom:16px}}
#a .wm{{right:36px;top:32px}}#a .code{{position:absolute;left:56px;bottom:40px;font-family:JB;font-weight:700;font-size:22px;color:#ffffffb0}}
/* B: light page, image right, title + points */
#b{{background:#F3F1EC;color:#1C2A30}}#b .img{{position:absolute;right:40px;top:40px;width:600px;height:640px;border-radius:22px;overflow:hidden;box-shadow:0 18px 50px #0003}}#b .img img{{width:100%;height:100%;object-fit:cover}}
#b .r{{position:absolute;left:60px;top:64px;width:560px}}#b .kick{{color:{acc}}}#b h1{{font-weight:700;font-size:{int(big*0.72)}px;line-height:1;letter-spacing:-2px;margin:18px 0 30px}}
#b li{{font-size:28px;margin-bottom:14px;color:#1C2A30}}#b .meta{{position:absolute;left:60px;bottom:52px;font-family:JB;font-weight:700;font-size:20px;color:#5E6B70}}
/* C: full image, title band bottom */
#c .img{{position:absolute;inset:0}}#c .img img{{width:100%;height:100%;object-fit:cover;filter:saturate(1.1) contrast(1.06)}}
#c .band{{position:absolute;left:0;right:0;bottom:0;padding:30px 56px 38px;background:linear-gradient(0deg,{dark}f2 0%,{dark}e0 70%,{dark}00 100%);z-index:2}}
#c h1{{font-weight:700;font-size:{int(big*0.95)}px;line-height:1;letter-spacing:-3px}}#c h1 span{{color:{acc}}}#c p{{font-weight:700;font-size:34px;margin-top:14px;color:#fff}}
#c .wm{{right:36px;top:32px}}#c .tag{{position:absolute;left:56px;top:40px;font-family:JB;font-weight:700;font-size:20px;letter-spacing:3px;background:{acc};color:#fff;padding:9px 16px;border-radius:6px;z-index:3}}
</style></head><body>
<div class="t" id="a"><div class="img"><img src="thumb_a.png"></div><div class="p"><div class="kick">OSN GEOGRAFI 2027 · BAB 2</div><h1>{t1}<br><span>{t2}</span></h1><ul>{pts}</ul></div><div class="code">{c['code']} · MITIGASI BENCANA</div><div class="wm">{SVG}<span>OSNGEO.id</span></div></div>
<div class="t" id="b"><div class="img"><img src="thumb_f.png"></div><div class="r"><div class="kick">BAB 2 · MITIGASI BENCANA</div><h1>{t1} {t2}</h1><ul>{pts}</ul></div><div class="meta">{c['code']} · OSN GEOGRAFI 2027 · OSNGEO.id</div></div>
<div class="t" id="c"><div class="img"><img src="thumb_u.png"></div><div class="tag">OSN GEOGRAFI 2027</div><div class="band"><h1>{t1} <span>{t2}</span></h1><p>{c['line']}</p></div><div class="wm">{SVG}<span>OSNGEO.id</span></div></div>
</body></html>"""
    open(f"{B}/thumbs.html", "w").write(html)
print("ok")
