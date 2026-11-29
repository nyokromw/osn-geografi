import json, re, importlib.util, os
import numid
spec=importlib.util.spec_from_file_location('n','/home/user/osn-geografi/konten-ig/2026-12_reels-sebulan/naskah.py')
m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
exec(open('scenes.py').read())
W=json.load(open('words.json'))
os.makedirs('data',exist_ok=True)
TIMER=15.0
def chunks(words, off, maxw=4):
    words=numid.words(words)
    out=[];cur=[]
    for w in words:
        cur.append(w)
        if len(cur)>=maxw or re.search(r'[.,?!:;]$',w[0]):
            out.append([' '.join(x[0] for x in cur), round(cur[0][1]+off,3), round(cur[-1][2]+off,3)]); cur=[]
    if cur: out.append([' '.join(x[0] for x in cur), round(cur[0][1]+off,3), round(cur[-1][2]+off,3)])
    # extend each chunk to next start (no flicker), cap gap 0.6
    for i in range(len(out)-1):
        if out[i+1][1]-out[i][2]<0.6: out[i][2]=out[i+1][1]
    return out
def sent_starts(words):
    st=[words[0][1]]
    for i in range(1,len(words)):
        if re.search(r'[.?!]$',words[i-1][0]): st.append(words[i][1])
    return st
def at_time(at, st, words, dur):
    i=int(at); f=at-i
    t0=st[i]; t1=st[i+1] if i+1<len(st) else dur
    return t0+(t1-t0)*f
for r in m.R:
    rid=r['id']
    if r['jenis']=='soal':
        q=W[rid+'_q']; a=W[rid+'_a']
        q0=0.35; T1=q0+q['dur']+0.35; T2=T1+TIMER; a0=T2+0.35
        aw=a['words']
        cta_i=next(i for i,w in enumerate(aw) if w[0].lower().startswith('pembahasan'))
        dur=a0+a['dur']+1.8
        d=dict(id=rid,kind='soal',judul=r['judul'],tgl=r['tgl'],dur=round(dur,2),q_text=numid.text(re.sub(r'^Soal (OSN )?lima belas detik\.\s*','',r['q'])),
               opsi=r['opsi'],kunci=r['kunci'],T1=round(T1,3),T2=round(T2,3),a0=round(a0,3),cta=round(a0+aw[cta_i][1],3),
               opts_in=round(q0+q['dur']*0.55,3),
               captions=chunks(aw,a0),
               audio=[dict(f=f'seg/{rid}_q.wav',t=q0),dict(f=f'seg/{rid}_a.wav',t=a0)],
               sfx=dict(ticks=[round(T1+i,3) for i in range(int(TIMER))],ding=round(T2,3),whoosh=[0.0,round(T2,3)]))
    else:
        v=W[rid]; off=0.25; ww=v['words']; st=sent_starts(ww)
        dur=off+v['dur']+1.6
        sc=[]
        for s in S[rid]:
            s=dict(s); s['t0']=round(off+at_time(s['at'],st,ww,v['dur']),3)
            if 'reveal' in s: s['reveal_t']=[round(off+at_time(x,st,ww,v['dur']),3) for x in s['reveal']]
            if 'arrows' in s:
                for ar in s['arrows']:
                    if 'at' in ar: ar['t']=round(off+at_time(ar['at'],st,ww,v['dur']),3)
            sc.append(s)
        sc[0]['t0']=0.0
        for i in range(len(sc)): sc[i]['t1']=sc[i+1]['t0'] if i+1<len(sc) else round(dur,3)
        d=dict(id=rid,kind='viral',judul=r['judul'],tgl=r['tgl'],dur=round(dur,2),scenes=sc,captions=chunks(ww,off),
               audio=[dict(f=f'seg/{rid}.wav',t=off)],sfx=dict(ticks=[],ding=None,whoosh=[s['t0'] for s in sc[1:]]))
    json.dump(d,open(f'data/{rid}.json','w'),ensure_ascii=False,indent=1)
    print(rid, d['dur'])
