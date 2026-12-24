"""python kit/sound/mix.py <job>      audio/cues.json (node kit/cues.cjs <job>) -> audio/mix.wav, plus music-placed, effects-placed and voice-placed
The job's own sound.py holds the music written for this one ad, played on the instruments below. Everything is made from code, so nothing needs a licence. ad.json can add:
  "voice": [{"file": "audio/voice.wav", "at": 0, "from": 0, "to": 9.5}]          one entry per placed cut, times in seconds
  "music": {"file": "audio/track.wav", "start": 0, "licence": "CC0-1.0"}          replaces the made music; the licence must be written down
Needs numpy, scipy, soundfile, pyloudnorm."""
import importlib.util,json,os,sys,numpy as np,soundfile as sf,pyloudnorm as pyln
from scipy.signal import butter,sosfilt,fftconvolve,lfilter,resample_poly
S=48000;TAU=2*np.pi;db=lambda x:10**(np.asarray(x,float)/20);hz=lambda m:440*2**((m-69)/12);RNG=lambda s:np.random.default_rng(abs(int(s)))
F=lambda x,k,f,o=2:sosfilt(butter(o,f,k,fs=S,output='sos'),x,axis=0);sec=lambda d:np.arange(int(S*d))/S;lu=lambda x:pyln.Meter(S).integrated_loudness(x)
def level(x,to): l=lu(x);return x*db(to-l) if np.isfinite(l) else x      # silence stays silence
def hush(x,a=.002,r=.05): n=len(x);k=np.arange(n);return x*np.minimum(1,k/max(1,a*S))*np.minimum(1,(n-k)/(r*S))
unit=lambda x:x/max(1e-9,np.abs(x).max())*.5
# ---- single sounds
def pluck(m,d=2.6,soft=.5,seed=1):          # a string: a soft burst going round a damped loop
    f=hz(m);P=S/f-.5;L=int(P);fr=P-L;b=RNG(m*7+seed).uniform(-1,1,L+1)
    for _ in(0,1): b=lfilter([1-soft],[1,-soft],b)
    b-=b.mean();b=b-np.roll(b,max(1,int(L*.31)));x=np.zeros(int(S*d));x[:L+1]=b;r=.5**(1/(f*max(.55,1.5*(330/f)**.55)));a=np.zeros(L+3);a[0]=1;a[L]-=r*.5*(1-fr);a[L+1]-=r*.5;a[L+2]-=r*.5*fr
    y=unit(lfilter([1],a,x));return hush(unit(F(y+.5*F(y,'band',[140,420],1),'low',5200,1)),.003,.3)
def bell(m,d=3.): k=sec(d);f=hz(m);return hush(unit(sum(a*np.sin(TAU*f*r*k)*np.exp(-k*q) for r,a,q in((1,1,1.3),(1.002,.6,1.2),(2,.22,2.4),(3.01,.07,4.5)))),.012,.3)
def clink(f,d=.5,seed=1): k=sec(d);g=RNG(seed);return hush(unit(sum(a*np.sin(TAU*f*r*k+g.uniform(0,6))*np.exp(-k*q) for r,a,q in((1,1,16),(1.58,.7,22),(2.41,.5,30),(3.37,.35,44),(4.6,.2,60)))),.0006,.05)
def plink(f,d=.3): k=sec(d);return hush(unit(np.sin(TAU*np.cumsum(f*(1+.9*(1-np.exp(-k*26))))/S)*np.exp(-k*17)),.002)
def pop(f=420): k=sec(.09);return hush(unit(np.sin(TAU*np.cumsum(f*(1+2.2*k/.09))/S)*np.exp(-k*48)),.001,.02)
def thump(f=52,d=.55,click=.25,seed=1): k=sec(d);return hush(unit(np.sin(TAU*np.cumsum(f*(1+3.2*np.exp(-k*34)))/S)*np.exp(-k*7.5)+click*F(RNG(seed).standard_normal(len(k)),'band',[900,4200])*np.exp(-k*90)),.001,.1)
def boom(d=2.6): k=sec(d);return hush(unit(np.sin(TAU*np.cumsum(34+26*np.exp(-k*9))/S)*np.exp(-k*1.7)+.12*F(RNG(5).standard_normal(len(k)),'low',240)*np.exp(-k*3)),.004,.4)
def whoosh(d=.7,lo=250,hi=3800,peak=.62,seed=1):   # air that rises, passes, and falls away
    n=int(S*d);k=np.arange(n)/n;w=RNG(seed).standard_normal(n);e=np.where(k<peak,(k/peak)**2.4,((1-k)/(1-peak))**1.7);q=np.exp(-((k-peak)/.22)**2);return hush(unit((F(w,'band',[lo,hi*.35])*(1-.5*q)+F(w,'band',[hi*.35,hi])*q)*e),.01)
def clap(seed=1): k=sec(.22);w=F(RNG(seed).standard_normal(len(k)),'band',[900,5200]);return hush(unit(w*sum(np.exp(-np.maximum(0,k-o)*(60 if o<.02 else 24))*(k>=o) for o in(0,.010,.021))),.0005)
def hat(o=False,seed=1): k=sec(.22 if o else .06);return hush(unit(F(RNG(seed).standard_normal(len(k)),'high',7200)*np.exp(-k*(16 if o else 75))),.0005,.01)
def bass(m,d): k=sec(d);f=hz(m);return hush(unit((np.sin(TAU*f*k)+.45*np.sin(2*TAU*f*k)*np.exp(-k*7)+.2*np.sin(3*TAU*f*k)*np.exp(-k*12))*np.exp(-k*1.7)),.004,.04)
def keys(ms,d): k=sec(d);return hush(unit(sum(np.sin(TAU*hz(m)*k+1.1*np.exp(-k*6)*np.sin(TAU*hz(m)*2*k)+i) for i,m in enumerate(ms))*np.exp(-k*2.6)),.004,.06)
def rustle(d=.4,seed=1): n=int(S*d);g=RNG(seed);e=np.interp(np.arange(n),np.linspace(0,n,14),np.r_[0,g.uniform(.1,1,12),0]);return unit(F(g.standard_normal(n),'band',[1200,7500])*e)
def pad(ms,d,atk=1.4,rel=1.8,bright=2.):
    k=sec(d);e=np.minimum(1,k/atk)**1.5*np.minimum(1,(d-k)/rel);x=np.zeros((len(k),2))
    for i,m in enumerate(ms):
        for c in(0,1):
            for u in(-1,1): f=hz(m)*2**((u*4+c*1.5)/1200);x[:,c]+=sum(np.sin(TAU*f*h*k+i*1.7+u+c+h)/h**bright*(1+.12*np.sin(TAU*(.21+.05*i)*k+c*2)) for h in range(1,7))
    return F(x,'low',2400,1)*e[:,None]/len(ms)*.25
def hall(x,d,k,lo,hi,seed): t=sec(d);h=RNG(seed).standard_normal((len(t),2))*(np.exp(-t*k)*np.minimum(1,t/.03))[:,None];h=F(h,'band',[lo,hi]);h/=np.sqrt((h**2).sum(0));return np.stack([fftconvolve(x[:,c],h[:,c])[:len(x)] for c in(0,1)],1)
class Bus:
    def __init__(s,n): s.dry=np.zeros((n,2));s.wet=np.zeros((n,2));s.n=n
    def put(s,x,at,g=0.,pan=0.,send=.25):
        if x.ndim==1: x=np.stack([x,x],1)
        i=round(at*S)
        if i<0: x=x[-i:];i=0
        m=min(len(x),s.n-i)
        if m>0: y=x[:m]*db(g)*np.array([np.sqrt(1-pan),np.sqrt(1+pan)]);s.dry[i:i+m]+=y;s.wet[i:i+m]+=y*send
    def out(s,d,k,lo,hi,amt): return s.dry+hall(s.wet,d,k,lo,hi,7)*amt
def tempo(marks,lo,hi):      # the beat that lands closest to every reveal and arrival in the picture, so cuts fall on the music
    best=min(((sum(min((m-marks[0])%(60/b),60/b-(m-marks[0])%(60/b))**2 for m in marks),b) for b in np.arange(lo,hi+.01,.25)),key=lambda q:round(q[0],6));return best[1],np.sqrt(best[0]/len(marks))
def load(p):
    x,r=sf.read(p,always_2d=True);x=x if x.shape[1]==2 else np.repeat(x[:,:1],2,1);g=np.gcd(r,S);return resample_poly(x,S//g,r//g,axis=0) if r!=S else x
peak=lambda x:np.abs(resample_poly(x,4,1,axis=0)).max()
def score(job):      # the job's own sound.py: music(J,B) and effects(J,B), and ROOM if it wants one
    sys.modules['mix']=sys.modules[__name__];q=importlib.util.spec_from_file_location('sound',f'{job}/sound.py');m=importlib.util.module_from_spec(q);q.loader.exec_module(m);return m
def main(job):
    ad=json.load(open(f'{job}/ad.json'));J=json.load(open(f'{job}/audio/cues.json'));Q=score(job);given=[q['file'] for q in [ad.get('music') or {},*(ad.get('voice') or [])] if 'file' in q];ours={os.path.realpath(f'{job}/audio/{n}.wav') for n in('mix','music-placed','effects-placed','voice-placed')}
    for g in given:
        if os.path.realpath(f'{job}/{g}') in ours: sys.exit(f'FAIL {g} is a name this script writes to: rename your file')
    N=round(S*J['duration']);m,e=Bus(N),Bus(N);tail=np.interp(np.arange(N)/S,[0,J['duration']-1.1,J['duration']-.03],[1,1,0])[:,None]**1.5
    if ad.get('music'):
        q=ad['music'];assert q.get('licence'),'music needs its licence written in ad.json';x=load(f"{job}/{q['file']}")[int(q.get('start',0)*S):][:N];M=np.zeros((N,2));M[:len(x)]=x
    else: Q.music(J,m);M=m.out(*getattr(Q,'ROOM',(3.,2.2,180,5600,.8)))
    if not hasattr(Q,'effects'): sys.exit('FAIL sound.py has no effects(J,B): the sounds of what is seen')
    Q.effects(J,e);E=e.out(1.8,3.6,220,6500,.8);V=np.zeros((N,2))
    for q in ad.get('voice') or []:
        x=load(f"{job}/{q['file']}")[int(q.get('from',0)*S):int(q['to']*S) if q.get('to') else None].copy();k=min(len(x)//2,int(.012*S));x[:k]*=np.linspace(0,1,k)[:,None];x[-k:]*=np.linspace(1,0,k)[:,None];i=round(q['at']*S);assert i+len(x)<=N+S*.05,f"voice cut at {q['at']} s runs past the end of the film";V[i:i+len(x)]+=x[:N-i]
    said=np.abs(V).max()>1e-4;M=level(M,-20);E=level(E,-22)
    if said:   # one steady level under the whole voice: it never dips line by line
        V=F(V,'high',75);V=level(V,-15);M=(M-.5*F(M,'band',[700,3500],1))*db(-4.5);E*=db(-4)
    M*=tail;E*=tail;x=M+E+V
    if not np.isfinite(lu(x)): sys.exit('FAIL the whole mix is silent: write music(J,B) and effects(J,B) in sound.py')
    x=level(x,-14)
    for _ in range(3):
        hop=S//1000;h=np.array([np.abs(x[i:i+hop*3]).max() for i in range(0,N,hop)]);g=np.minimum(1,db(-1.9)/np.maximum(h,1e-9));g=np.array([g[max(0,i-4):i+5].min() for i in range(len(g))]);g=np.convolve(np.pad(g,4,mode='edge'),np.ones(9)/9,'valid');x=x*np.interp(np.arange(N),np.arange(len(g))*hop,g)[:,None];x*=db(min(.8,-14-lu(x)))
    x*=min(1,db(-1.2)/peak(x))
    for n,y in(('mix',x),('music',M),('effects',E),('voice',V)): sf.write(f'{job}/audio/{n}.wav' if n=='mix' else f'{job}/audio/{n}-placed.wav',y,S,subtype='PCM_24')
    print(f'mix {lu(x):.1f} LUFS, peak {20*np.log10(peak(x)):.1f} dB, {N/S:.2f} s')
    if said:
        f=lambda y:20*np.log10(np.sqrt((F(y,"band",[300,4000])[:N//S*S].reshape(-1,S//4,2)**2).mean((1,2)))+1e-7);v,r=f(V),f(M+E);on=v>v.max()-18;gap=(v-r)[on];print(f'voice is {np.median(gap):.1f} dB above everything else, {np.percentile(gap,10):.1f} dB in its weakest moments (want at least 6)');bad=[f'{i/4:.2f}' for i in np.where(on&(v-r<6))[0]];bad and print('under 6 dB at:',' '.join(bad[:20]))
if __name__=='__main__': main(sys.argv[1].rstrip('/'))
