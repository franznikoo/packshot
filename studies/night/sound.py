"""A heartbeat, low chords, a far bell."""
from mix import *
FEEL='dark'
C=[(38,53,57,60,64),(34,53,57,62,65),(43,55,58,62,65),(45,52,55,61,64)]
def music(J,B):
    T=J['timeline'];DUR=J['duration'];L0=T['TE']+T['logo'];i=0;t=0.
    while t<L0-.4:                                       # one chord after another; the last one opens on the logo
        c=C[i%4];d=min(3.2,L0-t);B.put(pad(c,d+1.8,1.1,1.8,1.7),t,-8,0,.4)
        for j in range(int(d/.8)): B.put(thump(44,.5,.05),t+j*.8,-11 if j%2==0 else -17,0,.1)
        B.put(bell(c[4]+12,3.5),t+1.6,-23,.3,.8);B.put(bell(c[2]+24,3.5),t+2.0,-28,-.3,.8);B.put(pluck(c[0]+12,3,.6),t+.02,-14,0,.4);t+=d;i+=1
    B.put(pad((38,50,57,62,65),DUR-L0+2.4,.7,1.5),L0-.2,-6,0,.4)
    for j,m in enumerate((50,57,62,65,69,74,77,81)): B.put(pluck(m,4,.5),L0+.055*j,-13-.5*j,-.5+.13*j,.5)
