# the studies' shared sounds for their shared moments; FEEL comes from each study
def effects(J,B):
    feel=FEEL;soft,bold=feel=='soft',feel=='bold';D=J['duration'];CHD=(74,78,81,86) if soft else (72,76,79,84) if bold else (74,77,81,86)
    MAT={'beans':lambda s,g:clink(g.uniform(900,2200),.09,s),'drops':lambda s,g:plink(g.uniform(520,1500)),'ice':lambda s,g:clink(g.uniform(1900,4200),.55,s),'bubbles':lambda s,g:pop(g.uniform(300,900)),'pearls':lambda s,g:clink(g.uniform(1400,2600),.12,s),'leaves':lambda s,g:rustle(g.uniform(.2,.5),s),'petals':lambda s,g:rustle(g.uniform(.3,.6),s),'flecks':lambda s,g:bell(int(g.choice([86,88,91,93,98])),1.2)}
    for q in J['cues']:
        t,n,i=q['t'],q['n'],q.get('i',0)
        if n=='hook': B.put(thump(48,.7) if bold else boom(1.8) if not soft else pluck(62,3,.5),t,-3 if bold else -8);bold and B.put(whoosh(.35,400,5000,.8,i),t-.26,-16,(-.4,.4)[i%2]);soft and B.put(pluck((66,71,74)[i%3],3,.5),t+.22,-16,.3,.5)
        elif n=='reveal': B.put(whoosh(1.1,200,4200 if bold else 2600,.7),t-.72,-9 if bold else -14,0,.4);B.put(boom(),t+.02,-6 if not soft else -14,0,.3);[B.put(bell(m,3),t+.3+.1*j,-20,-.3+.2*j,.7) for j,m in enumerate(CHD)]
        elif n=='land': B.put(thump(95+18*i,.2,.5,i),t,-13,(-.4,0,.4,.2)[i%4],.3)
        elif n=='arrive':
            if bold: B.put(whoosh(.62,300,5200,.72,i),t-.52,-7,(-.5,.5)[i%2],.3);B.put(thump(58,.5,.5),t+.22,-6,0,.15)
            else: B.put(whoosh(1.5,160,1700 if soft else 900,.6,i),t-.95,-15,(-.4,.4)[i%2],.5);B.put(thump(70,.4,.12),t+.45,-17,0,.4) if soft else B.put(boom(2.),t+.04,-9,0,.3)
        elif n=='line': B.put(whoosh(.4,500,4200,.7,i),t-.2,-17,.3);B.put(bell(CHD[i%4],2),t+.05,-20,.3,.6)
        elif n=='fx':
            g=RNG(i*31+7);k=q['fx']
            if k=='foam': x=F(g.standard_normal((int(S*max(1,q['for'])),2)),'band',[2500,9500])*np.interp(np.arange(int(S*max(1,q['for'])))/S,[0,.8,q['for']],[0,1,0])[:,None];B.put(unit(x),t,-27);[B.put(pop(g.uniform(900,2600)),t+q['for']*g.beta(1.2,1.8),-28-g.uniform(0,6),g.uniform(-.8,.8)) for _ in range(30)]
            else: N={'beans':34,'ice':16,'flecks':9,'leaves':7,'petals':8}.get(k,11);[B.put(MAT[k](j+i*50,g),t-.2+(1.5*g.beta(1.5,2.2) if k in('beans','ice') else q['for']*g.beta(1.1,1.7)),-16-g.uniform(0,8),g.uniform(-.7,.7),.35) for j in range(N)]
        elif n=='logo': B.put(boom(3),t,-7 if bold else -10,0,.3);B.put(whoosh(.9,300,3000,.85),t-.8,-15,0,.4);[B.put(bell(m,4),t+.06*j,-17-j,-.4+.27*j,.8) for j,m in enumerate(CHD)]
        elif n=='place': B.put(bell(CHD[i%4],2),t,-20,(-.3,.3)[i%2],.5)
        elif n=='button': B.put(pop(360),t+.1,-14)
        elif n=='press': B.put(thump(180,.09,.9),t,-11,0,.2);[B.put(bell(m,2.2),t+.05+.07*j,-20-j,-.3+.2*j,.6) for j,m in enumerate(CHD)]
