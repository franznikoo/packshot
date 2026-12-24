"""A tight, dry groove. The beat is chosen so every whip of the camera lands on it, and it holds its breath before the end."""
from mix import *
FEEL='bold'
ROOM=(1.2,5,180,5600,.8)
C=[(50,60,65,69,72),(43,59,65,69,71),(48,59,64,67,71),(45,55,60,64,67)]
def music(J,B):
    T=J['timeline'];T0,TE,DUR=T['T0'],T['TE'],J['duration'];L0=TE+T['logo'];marks=[T0]+[s['a'] for s in T['S']]+[TE]
    b,off=tempo(marks,104,128);q=60/b;n0=-int(T0/q);t=lambda i:T0+i*q
    for i in range(n0,int((L0-T0)/q)):
        c=C[(i//4)%4];on=i>=0;brk=TE-q*1.05<t(i)<TE-.05
        for h in(0,.5): B.put(hat(h==.5 and on,i*2+int(h*2)%7),t(i)+h*q,-21 if on else -25,.3,.1)
        if not on or brk: continue
        B.put(thump(50,.4,.3),t(i),-6,0,.04)
        if i%2: B.put(clap(i),t(i),-13,-.1,.3)
        for h,o in((0,0),(.75,12),(1.5,0)) if i%2==0 else ((.5,7),): B.put(bass(c[0]-12+o if c[0]>45 else c[0]+o,q*.62),t(i)+h*q,-9,0,.02)
        if i%2==0:
            for h in(.5,1.25): B.put(keys(c[1:],q*.7),t(i)+h*q,-17,.25,.35)
        if i%4 in(1,3): B.put(pluck(c[3]+12,1.2,.3,i),t(i)+.5*q,-17,-.35,.4)
    c=C[2]
    for o in(0,.03,.06): B.put(keys([m+12 for m in c[1:]],2.6),L0+o,-13,(-.3,0,.3)[int(o*34)],.5)
    B.put(bass(36,2.4),L0,-7);B.put(thump(46,.6),L0,-5);B.put(pad(c,max(2.,DUR-L0+1),.4,1.5),L0,-12,0,.4);print(f'beat {b:g} per minute, cuts are {off*1000:.0f} ms from it on average'+('' if off<.05 else f'. For tight cuts make scenes a multiple of {4*q:.3f} s'))
