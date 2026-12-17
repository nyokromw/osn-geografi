# align naskah units to whisper words; write audio/fix.json with every unit boundary
import json,sys,re,difflib
i,film=int(sys.argv[1]),sys.argv[2]
W=json.load(open(f'v1620/words{i}.json')); T=dict(units=json.load(open(f'video/{film}/audio/units.json')))
norm=lambda s:re.sub('[^a-z0-9]','',s.lower())
ww=[(norm(w),s,e) for w,s,e in W if norm(w)]
nw=[]; uid=[]
for u in T['units']:
    for x in u['text'].split():
        if norm(x): nw.append(norm(x)); uid.append(u['i'])
sm=difflib.SequenceMatcher(None,nw,[w for w,_,_ in ww],autojunk=False)
m={}
for a,b,n in sm.get_matching_blocks():
    for k in range(n): m[a+k]=b+k
fix=[]; units=T['units']
for u in units[1:]:
    idx=[k for k in range(len(nw)) if uid[k]==u['i']]
    # first naskah word of unit with a whisper match within first 3 words
    got=None
    for off,k in enumerate(idx[:4]):
        if k in m:
            j=m[k]
            if off==0 or True:
                # step back off words: approximate start as whisper start of matched word minus off*0.25
                s=ww[j][1]-off*0.28
                pe=ww[j-off-1][2] if j-off-1>=0 else s
                got=(s,pe); break
    if got is None: print('NOFIX',u['i'],u['text'][:40]); continue
    s,pe=got; b=round(max(pe, s-0.25) if pe<s else s-0.05,2)
    b=round(min(b,s-0.03),2)
    d=b-u['t0']
    if abs(d)<=0.6: continue
    sil=[tuple(map(float,l.split())) for l in open(f'video/{film}/audio/sil.txt')]
    c=[x for x in sil if s-0.35<=x[1]<=s+0.2]
    b=round(max(c[-1][0]+0.02,s-0.3) if c else s-0.12,2); fix.append([u['i']-1,b])
    if True: print('move',u['i'],round(u['t0'],2),'->',b,u['text'][:40])
# pause point: silence just before the answer unit (unit after 'Coba jawab')
pu=next(u for u in units if re.match(r"(Sekarang, coba kerjakan|Coba (hitung|pikirkan|jawab) dulu)",u['text']))
k=[x for x in range(len(nw)) if uid[x]==pu['i']+1][0]
ws=ww[m[k]][1] if k in m else None
sil=[tuple(map(float,l.split())) for l in open(f'video/{film}/audio/sil.txt')]
c=[x for x in sil if ws-0.4<=x[1]<=ws+0.2] if ws else []
pa=round((c[-1][0]+c[-1][1])/2,2) if c else round(ws-0.15,2)
open(f'video/{film}/audio/pause.txt','w').write(str(pa)); print('PAUSE',pa,'answer word at',ws)
json.dump(fix,open(f'video/{film}/audio/fix.json','w'))
print('fix',len(fix),'of',len(units)-1)
