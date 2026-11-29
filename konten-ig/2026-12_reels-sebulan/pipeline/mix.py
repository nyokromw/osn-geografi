import numpy as np, wave, json, sys, subprocess, os
SR=48000
def rd(f):
    w=wave.open(f); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
    assert w.getframerate()==SR; return x
def env(n,a,r):
    e=np.ones(n); a=int(a*SR); r=int(r*SR); e[:a]=np.linspace(0,1,a); e[-r:]=np.linspace(1,0,r); return e
def lp(x,a):  # one-pole lowpass
    y=np.zeros_like(x); s=0
    for i in range(len(x)): s+=a*(x[i]-s); y[i]=s
    return y
def music(total):
    # 92 bpm, chords Am F C G (2 bars each = 4 beats), soft pad + pluck arpeggio
    bpm=92; beat=60/bpm; bar=4*beat
    chords=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]]
    f=lambda m:440*2**((m-69)/12)
    n=int(total*SR); out=np.zeros(n); t=np.arange(n)/SR
    seg=int(bar*SR)
    for k in range(int(total/bar)+1):
        c=chords[k%4]; s0=k*seg; s1=min(n,s0+seg+int(0.3*SR))
        if s0>=n: break
        tt=t[s0:s1]-t[s0]; e=np.minimum(1,tt/0.6)*np.minimum(1,(tt[-1]-tt)/0.4+0.01)
        pad=sum(np.sin(2*np.pi*f(m)*tt)+0.5*np.sin(2*np.pi*f(m)*1.003*tt)+0.25*np.sin(2*np.pi*f(m+12)*tt) for m in c)
        out[s0:s1]+=pad*e*0.05
        # arpeggio 8th notes
        for j in range(8):
            p0=s0+int(j*beat/2*SR)
            if p0>=n: break
            m=c[[0,1,2,1,0,2,1,2][j]]+12
            L=min(int(0.45*SR),n-p0); tt2=np.arange(L)/SR
            out[p0:p0+L]+=np.sin(2*np.pi*f(m)*tt2)*np.exp(-tt2*7)*0.06
        # soft kick on beats 1 & 3
        for j in (0,2):
            p0=s0+int(j*beat*SR); L=min(int(0.25*SR),n-p0)
            if L<=0: continue
            tt2=np.arange(L)/SR; out[p0:p0+L]+=np.sin(2*np.pi*(55+60*np.exp(-tt2*30))*tt2)*np.exp(-tt2*14)*0.12
    return out
def tick(hi=False):
    L=int(0.05*SR); tt=np.arange(L)/SR; fq=1800 if hi else 1200
    return np.sin(2*np.pi*fq*tt)*np.exp(-tt*90)*0.35
def ding():
    L=int(1.2*SR); tt=np.arange(L)/SR
    return (np.sin(2*np.pi*1046.5*tt)+0.6*np.sin(2*np.pi*1568*tt)+0.3*np.sin(2*np.pi*2093*tt))*np.exp(-tt*4)*0.18
rng=np.random.default_rng(3)
def whoosh():
    L=int(0.45*SR); nz=rng.standard_normal(L); tt=np.arange(L)/SR
    y=np.zeros(L); s=0; 
    for i in range(L):
        a=0.02+0.25*np.sin(np.pi*i/L); s+=a*(nz[i]-s); y[i]=s
    return y*np.sin(np.pi*tt/tt[-1])**2*0.25
BED=None
for rid in sys.argv[1:]:
    D=json.load(open(f'data/{rid}.json')); n=int((D['dur']+0.05)*SR)
    vo=np.zeros(n); fx=np.zeros(n)
    for a in D['audio']:
        x=rd(a['f']); p=int(a['t']*SR); vo[p:p+len(x)]+=x[:n-p]
    def put(sig,t):
        p=int(t*SR); L=min(len(sig),n-p)
        if L>0: fx[p:p+L]+=sig[:L]
    s=D['sfx']; T2=s['ding']
    for tt in s['ticks']: put(tick(hi=(T2 is not None and T2-tt<=3.01)),tt)
    if T2: put(ding(),T2)
    for w in s['whoosh']: put(whoosh(),max(0,w-0.15))
    if BED is None: BED=music(70)
    bed=BED[:n].copy()
    # duck bed under VO (envelope follower)
    lev=np.abs(vo); k=int(0.15*SR); lev=np.convolve(lev,np.ones(k)/k,'same')
    duck=1-0.55*np.clip(lev/0.05,0,1)
    bed*=duck
    bed*=np.minimum(1,np.arange(n)/(0.5*SR))*np.minimum(1,(n-np.arange(n))/(1.2*SR))
    mixd=vo*1.0+fx+bed*0.9
    mixd=np.tanh(mixd*1.1)/1.1
    w=wave.open(f'video/{rid}_a.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mixd,-1,1)*32767).astype(np.int16).tobytes()); w.close()
    print(rid,'audio ok')
