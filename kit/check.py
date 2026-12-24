"""python kit/check.py <job> [film.mp4]      the plan, the words, that the world is new, then the finished film. Ends with FAIL if anything must be fixed.
python kit/check.py --selftest
Rules a machine can hold. Whether the ad is any good is judged by eye and ear (references/review.md)."""
import difflib,glob,json,os,re,subprocess,sys,numpy as np
KIT=os.path.dirname(os.path.abspath(__file__));bad=[];note=[]
RISK=[(r'\b(cure[sd]?|treats?|heals?|prevents?|clinically|proven|medical[- ]grade|doctor[- ]recommended|dermatolog\w+|fda|antibacterial|detox\w*)\b','health or proof claim'),(r'\b(best|no\.? ?1|number one|world.?s \w+est|the only|leading|perfect|guarantee\w*|always|never)\b|(?<!\w)#1\b|\b100 ?%','absolute claim'),(r'([$€£₱¥]\s?\d[\d.,]*|\b\d+\s?(php|usd|pesos?|dollars?|euros?)\b|\b\d+ ?% off\b|\bfree\b|\bdiscount\b)','price or offer'),(r'\b(only today|last chance|limited (time|stock)|hurry|ends (today|soon))\b','pressure'),(r'\b(better|stronger|faster|cheaper|more \w+) than\b','comparison')]
def words(o,k=''):
    if isinstance(o,dict): return [w for n,v in o.items() if n not in('file','label','logo','logoOnDark','fonts','fontFiles','colors','shape','color','fx','fxColor','tint','motif','licence') for w in words(v,n)]
    if isinstance(o,list): return [w for v in o for w in words(v,k)]
    return [o] if isinstance(o,str) else []
def risky(text): return [(m.group(0),why) for r,why in RISK for m in re.finditer(r,text,re.I)]
read=lambda p:open(p,errors='ignore').read() if os.path.exists(p) else ''
code=lambda t:[l for l in(re.sub(r'[\d.]+','0',re.sub(r'\s+|//.*','',x)) for x in re.split(r'[;\n]',t)) if len(l)>12]      # numbers are levelled, so nudged values still count as copied
def copied(a,b): A=set(code(b));q=code(a);return sum(len(l) for l in q if l in A)/max(1,sum(map(len,q)))
PROOF=r'https?://|given by the user|made up|printed on the pack'
norm=lambda s:re.sub(r'[\W_]+',' ',s.lower()).strip();inside=lambda a,b:f' {a} ' in f' {b} '
def cleared(product): return [norm(m.group(1)) for l in product.split('\n') if re.search(PROOF,l,re.I) for m in [re.search(r'allowed:\s*([^|(\[]+)',l,re.I)] if m]
def claims(texts,product):
    ok=cleared(product);out=[]
    for s in sorted(set(texts)):
        for hit,why in risky(s):
            if not any(inside(norm(hit),p) and inside(p,norm(s)) and (p!=norm(hit) or p==norm(s)) for p in ok): out.append(f'"{s}": {why} ("{hit}"). Drop it, or add a line "allowed: <the exact words of the claim> | <link, or given by the user>" to plan/product.md')
    return out
def facts(product): return [l for l in product.split('\n') if re.match(r'\s*[-*|] ?\S',l) and re.search(PROOF,l,re.I)]
def plan(job):
    ad=json.load(open(f'{job}/ad.json'));P={n:open(f'{job}/plan/{n}.md').read() if os.path.exists(f'{job}/plan/{n}.md') else '' for n in('product','brand','idea','script','shots')}
    for n,t in P.items():
        if len(t.split())<40: bad.append(f'plan/{n}.md is missing or nearly empty')
    for n in('Truth','Idea','Only here'):
        m=re.search(rf'\*\*{n}:\*\*[ \t]*(\S.*)',P['idea'])
        if not m: bad.append(f'plan/idea.md needs a line "**{n}:** ..."')
    if len(re.findall(r'(?m)^## Direction ',P['idea']))<3: bad.append('plan/idea.md needs at least three "## Direction ..." parts')
    if not re.search(r'\*\*Ad sentence:\*\*[ \t]*\S',P['script']): bad.append('plan/script.md needs its "**Ad sentence:**"')
    k=len(facts(P['product']))
    if k<10: bad.append(f'plan/product.md has {k} facts with a source on the same line; it needs 10')
    lines=[l.strip('> ').strip() for l in P['script'].split('\n') if l.startswith('>')];w=ad.get('world','');f=f'{job}/worlds/{w}.js'
    if not w or not os.path.exists(f): bad.append('ad.json names no world, or worlds/<name>.js is missing');return
    cue=json.loads(read(f'{job}/audio/cues.json') or '{}');said=cue.get('said') if cue.get('world')==w else None
    if said is None: note.append('the words in the picture are not checked yet: run cues.cjs');said={'screen':[],'print':[]}
    bad.extend(claims(words(ad)+lines+said['screen']+said['print'],P['product']))
    if said.get('outside'): note.append('words that never sit inside the safe area, where phone apps cover the picture: '+' | '.join(said['outside'][:8]))
    known=norm(' '.join(lines+words(ad)));odd=[s for s in said['screen'] if norm(s) not in known and not norm(s).isdigit()]
    if odd: bad.append('words in the picture that plan/script.md does not have as a ">" line: '+' | '.join(odd[:8]))
    mine={os.path.realpath(job)}|{os.path.realpath(f'{job}/../{ad["versionOf"]}') for _ in[0] if ad.get('versionOf')}      # a new version of an ad may share its world
    others=[d for d in glob.glob(f'{os.path.dirname(os.path.realpath(job))}/*/') if os.path.realpath(d) not in mine and json.loads(read(d+'ad.json') or '{}').get('versionOf')!=os.path.basename(os.path.realpath(job))]
    others+=[d for h in glob.glob(f'{KIT}/../clients/*/history.md') for d in re.findall(r'(?m)^\W*job:\s*(/.+?)/?\s*$',read(h)) if os.path.realpath(d) not in mine]
    W,L=read(f),read(f'{job}/labels.js');k,src=max([(max(copied(W,read(p)),copied(W+'\n'+L,read(p))),p) for p in glob.glob(f'{KIT}/../studies/*/*.js')]+[(copied(W,read(p)),p) for d in others for p in glob.glob(f'{d}/worlds/*.js')+glob.glob(f'{d}/labels.js')])      # a product model may be used again, a world may not
    (bad if k>.35 else note).append(f'{k*100:.0f}% of this world\'s code is taken from {os.path.relpath(src,KIT+"/..")}'+(' : that is a copy with a new product in it. Build the world this idea asks for. If this is a new version or cut of that same ad, put "versionOf": "<its folder name>" in ad.json' if k>.35 else ''))
def stale(job,f):      # nothing may be older than what it was made from
    ad=json.load(open(f'{job}/ad.json'));when=lambda p:os.path.getmtime(p) if os.path.exists(p) else 0;W=[f'{job}/worlds/{ad.get("world")}.js',f'{job}/ad.json',f'{job}/labels.js'];cue,mix=f'{job}/audio/cues.json',f'{job}/audio/mix.wav'
    if not when(cue) or not when(mix): return ['audio/cues.json or audio/mix.wav is missing: run cues.cjs, then mix.py']
    out=[]
    if max(when(cue),when(f'{job}/audio/cues.checked'))<max(map(when,W)): out.append('the picture changed after the sound moments were taken: run cues.cjs, then mix.py, then render')
    given=[f"{job}/{q['file']}" for q in [ad.get('music') or {},*(ad.get('voice') or [])] if 'file' in q]
    if when(mix)<max(map(when,[cue,f'{job}/sound.py',f'{job}/ad.json',*given])): out.append('the mix is older than its music, voice, ad.json or moments: run mix.py, then render')
    if when(f)<max(map(when,[*W,mix,*glob.glob(f'{job}/assets/*'),*glob.glob(f'{job}/src/*')])): out.append('the film is older than its picture or sound: render it again')
    return out
def quiet(d,fps,limit):      # runs of pictures where d stays under the limit
    out=[];r=0
    for i,m in enumerate(np.append(d<limit,False)):
        if m: r+=1
        else:
            if r/fps>=.4: out.append(((i-r)/fps,r/fps))
            r=0
    return out
def film(job,f):
    if not os.path.exists(f): bad.append('no such film: '+f);return
    bad.extend(stale(job,f))
    q=json.loads(subprocess.run(['ffprobe','-v','error','-show_streams','-show_format','-of','json',f],capture_output=True,text=True,check=True).stdout);v=next(s for s in q['streams'] if s['codec_type']=='video');a=[s for s in q['streams'] if s['codec_type']=='audio'];fps=eval(v['r_frame_rate'].replace('/','/1.0/'));dur=float(q['format']['duration']);note.append(f"{v['width']}x{v['height']}, {fps:g} pictures a second, {dur:.2f} s, {int(q['format']['size'])/1048576:.1f} MB")
    c=f'{job}/audio/cues.json'
    if os.path.exists(c) and abs(json.load(open(c))['duration']-dur)>.1: bad.append(f"the film is {dur:.2f} s but its plan says {json.load(open(c))['duration']:.2f} s")
    W,H=90,160;x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-vf',f'scale={W}:{H}:flags=area,format=rgb24','-f','rawvideo','-'],capture_output=True,check=True).stdout,np.uint8).reshape(-1,H,W,3).astype(np.float32);l=x.mean((1,2,3));D=np.abs(np.diff(x,axis=0)).mean(3);d=D.mean((1,2));live=np.sort(D.reshape(-1,H//10,10,W//10,10).mean((2,4)).reshape(len(D),-1),1)[:,-10:].mean(1)      # live: the ten busiest of 144 squares
    if abs(len(x)-dur*fps)>2: bad.append(f'{len(x)} pictures, expected {dur*fps:.0f}')
    fl=[i/fps for i in range(1,len(l)-1) if min(abs(l[i]-l[i-1]),abs(l[i]-l[i+1]))>10 and (l[i]-l[i-1])*(l[i]-l[i+1])>0];jump=[i/fps for i in range(1,len(d)-1) if d[i]>14 and d[i]>3.5*max(d[i-1],d[i+1],1)]
    if fl: bad.append('one-picture flashes at '+' '.join(f'{t:.2f}' for t in fl))
    note.append('hard cuts at '+(' '.join(f'{t:.2f}' for t in jump) or 'no point')+' (each should be a cut you planned)')
    say=lambda R:', '.join(f'{n:.1f} s from {t:.1f}' for t,n in R);dead=[s for s in quiet(live,fps,.35*60/max(fps,30)) if s[1]>=1.2];calm=[s for s in quiet(d,fps,.35*60/max(fps,30)) if s[1]>=1.2]
    if dead: bad.append('nothing moves anywhere in the picture for '+say(dead))
    why=re.search(r'(?im)^\W*still on purpose:\s*\S',read(f'{job}/plan/shots.md'))
    if calm and not dead: (note if why else bad).append('very little moves for '+say(calm)+('' if why else ': keep camera, light or the product moving, on the end card too. If stillness is the idea, say so in plan/shots.md on a line "still on purpose: <why>"'))
    if not calm: note.append('the picture never rests for more than a second')
    if l[:3].mean()<6: bad.append('the film opens on black: the first picture is what people see in a feed')
    if not a: bad.append('there is no sound in the film');return
    e=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr;I,P=(float((re.findall(k,e) or ['-inf'])[-1]) for k in(r'I:\s+(-?[\d.]+|-inf|nan) LUFS',r'Peak:\s+(-?[\d.]+|-inf|nan) dBFS'))
    if not np.isfinite(P) or I<=-69: bad.append('the sound track is silent');return
    note.append(f'loudness {I} LUFS, peak {P} dB')
    if not -15.5<I<-12.5: bad.append('loudness should be about -14 LUFS')
    if P>-.5: bad.append('peaks are too close to clipping')
def selftest():
    assert risky('Clinically proven to help') and risky('The best cup') and risky('Now ₱199') and risky('Hurry, ends today') and not risky('A slow cup for a loud morning') and risky('The #1 coffee') and risky('100% natural')
    P='- allowed: sugar free | printed on the pack\n- allowed: best | https://x\n- allowed: always cold';assert not claims(['Sugar free cola'],P) and claims(['The best cola'],P) and claims(['Always cold'],P) and claims(['Free cola'],P)
    assert claims(['Now ₱1999'],'- allowed: now ₱199 | given by the user') and not claims(['Now ₱199'],'- allowed: now ₱199 | given by the user') and norm('Ang kape, ngayon na')=='ang kape ngayon na' and norm('コーヒー');assert len(facts('- a | https://b\n- c\n'))==1
    q=np.r_[np.ones(30),np.zeros(60),np.ones(5)];assert quiet(q,30,.5)==[(1.0,2.0)]
    s=[read(p) for p in sorted(glob.glob(f'{KIT}/../studies/*/world.js'))];assert copied(s[0],s[0])==1 and max(copied(a,b) for a in s for b in s if a!=b)<.2;assert words({'hook':[{'text':'Hi','at':1}],'world':'x'})[0]=='Hi';print('selftest ok')
if __name__=='__main__':
    if sys.argv[1]=='--selftest': selftest();sys.exit()
    job=sys.argv[1].rstrip('/');plan(job)
    if len(sys.argv)>2: film(job,sys.argv[2])
    for n in note: print('  ',n)
    for b in bad: print('FAIL',b)
    print('PASS' if not bad else f'{len(bad)} to fix');sys.exit(bool(bad))
