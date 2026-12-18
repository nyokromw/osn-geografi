import json,sys,re
i,film=int(sys.argv[1]),sys.argv[2]
W=json.load(open(f'v2324/words{i}.json')); T=json.load(open(f'video/{film}/timing.json'))
norm=lambda s:re.sub('[^a-z0-9]','',s.lower())
ws=[(norm(w),s) for w,s,e in W if norm(w)]
j=0
for u in T['units']:
    first=[norm(x) for x in u['text'].split()][:3]
    # search near unit t0 for matching first word
    best=None
    for k,(w,s) in enumerate(ws):
        if abs(s-u['t0'])<4 and w==first[0] and (k+1<len(ws) and (ws[k+1][0]==first[1] if len(first)>1 else True)):
            if best is None or abs(s-u['t0'])<abs(best-u['t0']): best=s
    d='' if best is None else round(best-u['t0'],2)
    flag='  <<<' if best is not None and abs(best-u['t0'])>0.35 else ('  ??' if best is None else '')
    print(u['i'],round(u['t0'],2),best,d,u['text'][:50],flag)
