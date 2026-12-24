"""Slow harp over warm chords; the last chord opens as the logo lands."""
from mix import *
FEEL='soft'
C=[(50,57,62,66,69),(47,54,62,66,69),(43,55,62,66,71),(45,57,62,64,69)]
def music(J,B):
    T=J['timeline'];DUR=J['duration'];L0=T['TE']+T['logo'];step=(T['S'][0]['a']-T['T0'])/2;i=0;t=0.
    while t<L0-.4:
        c=C[i%4];d=min(step,L0-t);B.put(pad(c,d+1.8,1.1,1.8),t,-9,0,.4);run=[*c[1:],c[2]+12,c[3]+12]
        for j in range(int(d/.42)): B.put(pluck(run[(0,2,1,3,4,2,5,3)[j%8]],2.6,.5,j),t+j*.42+.02,-15-2*(j%2),(-.35,.3,-.1,.2)[j%4],.5)
        B.put(bass(c[0]-12 if c[0]>47 else c[0],2.6),t+.03,-16);t+=d;i+=1
    B.put(pad((50,57,62,66,69),DUR-L0+2.4,.7,1.5),L0-.2,-6,0,.4)
    for j,m in enumerate((50,57,62,66,69,74,78,81)): B.put(pluck(m,4,.5),L0+.055*j,-13-.5*j,-.5+.13*j,.5)
