import numpy as np, wave, subprocess
SR=48000; DUR=49.2; n=int(DUR*SR); O=0.4
def rd(f):
    w=wave.open(f); assert w.getframerate()==SR and w.getnchannels()==2
    return (np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768).reshape(-1,2)
vo=rd('vo_b.wav'); mu=rd('music.wav'); wh=rd('whoosh.wav'); im=rd('impact.wav')
out_vo=np.zeros((n,2),np.float32); fx=np.zeros((n,2),np.float32)
p=int(O*SR); out_vo[p:p+len(vo)]=vo[:n-p]
def put(sig,t,g):
    a=int(t*SR); L=min(len(sig),n-a)
    if L>0 and a>=0: fx[a:a+L]+=sig[:L]*g
# whoosh slightly before each cut (peak aligned)
pk=np.argmax(np.abs(wh).sum(1))/SR
for c in [4.0,7.56,14.32,18.48,21.2,26.84,32.92,37.63,42.2]: put(wh,c+O-pk,0.55)
pk2=np.argmax(np.abs(im).sum(1))/SR
for c in [31.68,28.88,42.217]: put(im,c+O-pk2,0.8 if c==31.68 else 0.5)
bed=mu[:n].copy()
# duck under VO
env=np.abs(out_vo).mean(1); k=int(0.12*SR); env=np.convolve(env,np.ones(k)/k,'same')
duck=1-0.6*np.clip(env/0.04,0,1)
# smooth duck
k2=int(0.08*SR); duck=np.convolve(duck,np.ones(k2)/k2,'same')
bed*=duck[:,None]*0.5
# fade out music at end
fo=int(1.5*SR); bed[-fo:]*=np.linspace(1,0,fo)[:,None]
mix=out_vo*1.0+bed+fx
mix=np.tanh(mix*1.2)/1.2
w=wave.open('ad_a.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix,-1,1)*32767).astype(np.int16).tobytes()); w.close()
print('ok',mix.shape)
