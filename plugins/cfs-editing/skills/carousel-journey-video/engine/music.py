# Generic journey score (from Marco music5.py): bright hook -> dark minor struggle -> riser -> major resolution.
# Usage: python3 music.py tl.json out.wav [seed]
import sys, json, numpy as np
from scipy import signal
from scipy.io import wavfile
SR=44100
tl=json.load(open(sys.argv[1])); OUT=sys.argv[2]; SEED=int(sys.argv[3]) if len(sys.argv)>3 else 3
T=tl['T']; END=tl['END']; TURN=tl['TURN'] if tl['TURN']>0 else max(2,len(T)//2); MOODS=tl['MOODS']; KIND=tl['KIND']; EV=tl['EV']
NS=len(T); LAST=NS-1
DUR=END+0.3; N=int(SR*DUR); rng=np.random.default_rng(SEED)
def mtof(m): return 440*2**((m-69)/12)
def env(n,a,r,sus=1.0):
    e=np.ones(n); na=int(a*SR); nr=int(r*SR)
    if na>0: e[:na]=np.linspace(0,1,na)**1.5
    if nr>0: e[-nr:]*=np.linspace(1,0,nr)**1.5
    return e*sus
def lp(x,fc,order=2):
    b,a=signal.butter(order,min(fc,SR/2-100)/(SR/2),'low'); return signal.lfilter(b,a,x)
def hp(x,fc):
    b,a=signal.butter(2,fc/(SR/2),'high'); return signal.lfilter(b,a,x)
mix=np.zeros((2,N))
def add(x,t0,pan=0.0,g=1.0):
    i=int(max(0,t0)*SR)
    if i>=N: return
    x=x[:N-i]; l=g*np.cos((pan+1)*np.pi/4); r=g*np.sin((pan+1)*np.pi/4)
    mix[0,i:i+len(x)]+=x*l; mix[1,i:i+len(x)]+=x*r
def pad(notes,t0,dur,g=0.12,bright=1800,att=1.2,rel=1.4):
    n=int((dur+rel)*SR); t=np.arange(n)/SR; out=np.zeros(n)
    for m in notes:
        f=mtof(m)
        for det in (-7,0,6):
            ff=f*2**(det/1200)
            out+=signal.sawtooth(2*np.pi*ff*t+rng.random()*6)*0.5+np.sin(2*np.pi*ff*t)*0.5
    out=lp(out,bright); out*=env(n,att,rel)
    add(out/len(notes)*g,t0,0,1)
def sine_bass(m,t0,dur,g=0.25):
    n=int((dur+0.5)*SR); t=np.arange(n)/SR; f=mtof(m)
    x=np.sin(2*np.pi*f*t)+0.3*np.sin(4*np.pi*f*t); x*=env(n,0.05,0.5)*g; add(x,t0,0)
def pluck(m,t0,g=0.18,pan=0.0,dec=1.4):
    n=int(2.2*SR); t=np.arange(n)/SR; f=mtof(m)
    x=(np.sin(2*np.pi*f*t)+0.5*np.sin(4*np.pi*f*t)*np.exp(-t*5)+0.25*np.sin(6*np.pi*f*t)*np.exp(-t*9))
    x*=np.exp(-t*(2.6/dec))*(1-np.exp(-t*400)); add(x*g,t0,pan)
def bell(m,t0,g=0.12,pan=0):
    n=int(3.5*SR); t=np.arange(n)/SR; f=mtof(m)
    x=sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*d) for r,a,d in [(1,1,1.2),(2.76,.4,2.4),(5.4,.2,3.5),(1.5,.3,1.8)])
    add(x*g,t0,pan)
def kick(t0,g=0.35):
    n=int(0.5*SR); t=np.arange(n)/SR; f=45+90*np.exp(-t*28)
    ph=2*np.pi*np.cumsum(f)/SR; add(np.sin(ph)*np.exp(-t*7)*g,t0,0)
def thump(t0,g=0.4,low=38):
    n=int(1.6*SR); t=np.arange(n)/SR; f=low+60*np.exp(-t*18); ph=2*np.pi*np.cumsum(f)/SR
    x=np.sin(ph)*np.exp(-t*3.2)*g; x+=lp(rng.standard_normal(n),300)*np.exp(-t*9)*g*0.5; add(x,t0,0)
def shaker(t0,g=0.04,pan=0.3):
    n=int(0.12*SR); x=hp(rng.standard_normal(n),6000)*np.exp(-np.arange(n)/SR*45)*g; add(x,t0,pan)
def whoosh(t0,dur=0.7,g=0.12,up=True):
    n=int(dur*SR); t=np.arange(n)/SR; x=rng.standard_normal(n+300); out=np.zeros(n); blocks=40; seg=n//blocks
    for b in range(blocks):
        p=b/blocks; fc=(300+5000*p**2) if up else (5000-4500*p)
        y=lp(x[b*seg:(b+1)*seg+256],fc,2); out[b*seg:(b+1)*seg]=y[:seg]
    add(out*np.sin(np.pi*t/dur)**2*g,t0-dur*0.55,0)
def riser(t0,dur,g=0.12):
    n=int(dur*SR); t=np.arange(n)/SR; f=200*2**(t/dur*2.5); ph=2*np.pi*np.cumsum(f)/SR
    x=signal.sawtooth(ph)*0.4+lp(rng.standard_normal(n),5000)*0.6
    add(hp(x,150)*(t/dur)**2*g,t0,0)
def revcym(t0,dur,g=0.12):
    n=int(dur*SR); add(hp(rng.standard_normal(n),3500)*(np.linspace(0,1,n)**3)*g,t0,0)
def tick(t0,g=0.12,f=900):
    n=int(0.15*SR); t=np.arange(n)/SR; x=np.sin(2*np.pi*f*t)*np.exp(-t*40)*g+lp(rng.standard_normal(n),3000)*np.exp(-t*60)*g*0.5; add(x,t0,0)
# key shift per client so videos don't all sound identical (-2..+2 semitones)
KS=[0,2,-2,1,-1][SEED%5]
k_=lambda L:[m+KS for m in L]
# ---------- A: hook
# Static open (Miguel, Dec 1 2026): the picture is fully on screen at frame 0, so the music starts on the first frame too
# (short pad attack, first note at 0, a soft downbeat). Old cuts (no HOOKSTATIC in tl.json) keep the slow swell.
HS=bool(tl.get('HOOKSTATIC'))
pad(k_([48,55,64,67,62]),0,T[1]+0.5,g=0.13,bright=2200,att=0.12 if HS else 0.8)
if HS: thump(0.0,0.3)
seqA=k_([72,76,79,81,79,76,74,76,79,83,81,79,76,72,74,76])
for k,m in enumerate(seqA*3):
    t0=(0.0 if HS else 0.35)+k*0.6
    if t0<T[1]-0.6: pluck(m,t0,0.11,pan=-0.4+0.12*(k%7))
revcym(T[1]-1.2,1.2,0.012); whoosh(T[1],0.9,0.006,up=False); thump(T[1],0.45)
# ---------- B: dark (T1..T[TURN])
TT=T[TURN]
dark=[([45,52,57,60],33),([41,48,53,57],29),([38,45,50,53],26),([45,52,57,60],33),([41,48,53,57],29),([40,47,52,56],28)]
nB=max(2,int(round((TT-T[1])/6.5))); L=(TT-T[1])/nB
for k in range(nB):
    ch,rt=dark[k%len(dark)]; a=T[1]+k*L
    pad(k_(ch),a,L,g=0.15,bright=620+60*(k%3),att=2.0,rel=1.4); sine_bass(rt+KS,a,L,0.30)
    if k%2==1: pad(k_([ch[0]+12,ch[2]+12]),a+1.0,max(1,L-1.5),g=0.05,bright=900,att=2.5,rel=1.5)
t=T[1]+0.3
while t<TT-4.0:
    prog=(t-T[1])/(TT-T[1]); gH=0.12+0.10*prog
    thump(t,gH,48); thump(t+0.26,gH*0.65,44); t+=1.45-0.35*prog
dn=k_([69,64,60,65,69,60,64,57,70,66,63,69])
t=T[min(3,TURN-1)]+0.8; k=0
while t<TT-4.5:
    m=dn[k%len(dn)]; pluck(m+12 if k%3==0 else m,t,0.06,pan=(-1)**k*0.4,dec=2.4); t+=1.45; k+=1
riser(TT-5.0,5.0,0.034); revcym(TT-3.5,3.5,0.018)
# ---------- C: turn (TT..END)
thump(TT,0.14,34); bell(84+KS,TT,0.024); bell(72+KS,TT+0.02,0.02,pan=-0.3); whoosh(TT,0.8,0.007,True)
chordsC=[([48,55,60,64,67],36),([43,50,59,62,67],31),([45,52,60,64,69],33),([41,48,57,60,65],29)]
arpsC=[[60,64,67,72,76,72,67,64],[59,62,67,71,74,71,67,62],[60,64,69,72,76,72,69,64],[57,60,65,69,72,69,65,60]]
SEG=5.714; q=0.357
def scene_of(t):
    for i in range(NS-1,-1,-1):
        if t>=T[i]: return i
pent=k_([76,79,81,84,88,84,81,79])
t=TT; k=0
while t<END-0.05:
    sc=scene_of(t); rel=sc-TURN; ch,rt=chordsC[k%4]; b=min(END,t+SEG); last=(END-t)<SEG*1.05
    kind=KIND[sc]
    pad(k_(ch),t,b-t,g=0.15,bright=min(4200,2600+300*rel),att=0.7,rel=1.3); sine_bass(rt+KS,t,b-t,0.26)
    if kind in ('photos','now','end') or rel==1: pad(k_([c+12 for c in ch[1:4]]),t,b-t,g=0.05,bright=3500,att=1.0,rel=1.3)
    n=int((b-t)/q); arp=k_(arpsC[k%4])
    for i in range(n):
        tt=t+i*q
        if rel==0 and i%2==1: continue
        if kind=='now' and i%2==1: continue
        if last and i>2: continue
        pluck(arp[(i*(2 if kind=='photos' else 1))%8],tt,0.10 if kind!='end' else 0.12,pan=-0.5+0.14*(i%8),dec=1.6)
    if rel>=1 and not last:
        for j in range(int((b-t)/(q*2))):
            tt=t+j*q*2
            kick(tt,0.30 if kind!='now' else 0.22)
            shaker(tt+q,0.05); shaker(tt+q*0.5,0.025); shaker(tt+q*1.5,0.025)
            if kind in ('beforeafter','photos','end'): shaker(tt+q*0.25,0.02); shaker(tt+q*1.25,0.02)
    if kind in ('beforeafter','photos','end') and not last:
        for i in range(4):
            if (i+k)%3!=2: bell(pent[(i*2+k)%8]-(12 if kind=='beforeafter' else 0),t+i*q*3.0+0.1,0.05,pan=0.3*(-1)**i)
    t=b; k+=1
# ---------- sfx synced to reveals
for kk in range(2,NS):
    if kk!=TURN: whoosh(T[kk],0.6,0.0036,up=(kk%2==0))
for tt,kind in EV:
    red=scene_of(tt)<TURN and scene_of(tt)>0
    if kind=='tick': tick(tt,0.07,800 if red else 1250)
    elif kind=='stamp': tick(tt,0.14,520)
    elif kind=='count':
        for j in range(4): tick(tt+0.14*j,0.07,1100+120*j)
        thump(tt+0.56,0.6,36)
    elif kind=='bell': bell(84+KS,tt,0.07,0.2)
    elif kind=='bell3': bell(79+KS,tt,0.12,-0.2); bell(84+KS,tt+0.15,0.1,0.2); bell(88+KS,tt+0.35,0.08,0)
# ---------- reverb + master
ir_n=int(2.2*SR); t_=np.arange(ir_n)/SR
ir=rng.standard_normal((2,ir_n))*np.exp(-t_*2.6); ir=np.array([lp(ir[0],5000),lp(ir[1],5000)]); ir[:,0]=0
wet=np.array([signal.fftconvolve(mix[c],ir[c])[:N] for c in range(2)])
out=mix*0.78+wet*0.10
out=np.array([hp(out[c],30) for c in range(2)])
fi=int((0.012 if HS else 0.4)*SR); out[:,:fi]*=np.linspace(0,1,fi)
fo=int(3.5*SR); out[:,-fo:]*=np.linspace(1,0,fo)**1.3
pk=np.abs(out).max()
out=np.tanh(out/pk*1.4)/np.tanh(1.4)*0.82
wavfile.write(OUT,SR,(out.T*32767).astype(np.int16)); print('music ok',round(DUR,2),'s')
