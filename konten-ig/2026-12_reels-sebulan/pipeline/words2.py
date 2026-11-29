import json, re, importlib.util, difflib, numid
spec=importlib.util.spec_from_file_location('n','/home/user/osn-geografi/konten-ig/2026-12_reels-sebulan/naskah.py')
m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
texts={}
for r in m.R:
    if r['jenis']=='soal': texts[r['id']+'_q']=r['q']; texts[r['id']+'_a']=r['a']
    else: texts[r['id']]=r['v']
cuts={c['id']:c for c in json.load(open('cuts.json'))}
asr=json.load(open('asr_fine2.json'))
norm=lambda w:re.sub(r'[^a-z0-9]','',w.lower().replace('.',''))
out={}; report=[]
for sid,txt in texts.items():
    c=cuts[sid]; dur=c['end']-c['start']
    words=txt.split()
    # script tokens with digit conversion; each token -> original word index range
    toks=numid.convert([[w,i] for i,w in enumerate(words)], get=lambda x:x[0], make=lambda run,t:[t,run[0][1]])
    st=[norm(t[0]) for t in toks]; st_wi=[t[1] for t in toks]
    pieces=[p for p in asr if p[1] > c['start']+0.3 and p[0] < c['end']-0.3]
    at=[];ap=[];aoff=[]
    for pi,p in enumerate(pieces):
        ws_=[w for w in p[2].split() if norm(w)]; tot=sum(len(norm(w))+1 for w in ws_) or 1; acc=0
        for w in ws_:
            at.append(norm(w)); ap.append(pi); aoff.append((p[1]-p[0])*acc/tot); acc+=len(norm(w))+1
    sm=difflib.SequenceMatcher(None,st,at,autojunk=False)
    # anchor: for each piece, first script token matched to a word of that piece
    anchors={}
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            si=blk.a+k; pi=ap[blk.b+k]
            if pi not in anchors: anchors[pi]=(si,aoff[blk.b+k])
    # piece start (relative) anchors original word index (monotonic)
    A=[(0,0.05)]
    last=-1
    for pi in sorted(anchors):
        si,off=anchors[pi]
        if pi==0 and off<0.05: continue
        wi=st_wi[si]
        # back off to the first token of that piece: if matched token isn't the first word of piece, estimate
        if wi>last and wi>A[-1][0]:
            A.append((wi,max(0.05,pieces[pi][0]-c['start'])+off+(0.12 if off>0 else 0))); last=wi
    A.append((len(words),dur-0.12))
    wt=[len(re.sub(r'\W','',w))+1.5 for w in words]
    res=[]
    for (w0,t0),(w1,t1) in zip(A,A[1:]):
        ws=wt[w0:w1]; s=sum(ws) or 1; t=t0; T=t1-t0
        # leave a small pause before the anchor (pieces start mid-silence)
        T=max(0.2,T-0.12)
        for k,wi in enumerate(range(w0,w1)):
            d=T*ws[k]/s; res.append([words[wi],round(t,3),round(t+d,3)]); t+=d
    out[sid]=dict(dur=dur,words=res)
    report.append(f'{sid}:{len(A)-2}')
json.dump(out,open('words.json','w'),ensure_ascii=False)
print(' '.join(report))
