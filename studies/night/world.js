'use strict';
// NIGHT: dark and expensive. A wet black floor, a moving strip of light, metal type. The light goes out and comes back up on the next product.
WORLDS.night={timeline:studyTimeline,cues:studyCues,fonts:{head:'$px Didot, "Big Caslon", Georgia',body:'500 $px "Avenir Next", "Helvetica Neue"'},how:'breath',lead:.75,dark:true,
look(){const a=B.colors.metal;return{bg:mix('#050507',B.colors.accent,.03),key:[mix(a,'#fff2dc',.6),1.75],sky:[mix(a,'#ffffff',.5),.55],lamp:[-6,8,7],soft:1.4,lens:.17,glow:.42,env:{top:[a,.05],mid:['#0a0908',.12],bot:['#000000',.02],lights:[[-9,3,5,1.6,13,6.5,mix(a,'#ffffff',.72)],[10,3,3,.9,12,5,mix(a,'#ffffff',.5)],[0,12,-2,9,2.4,3,mix(a,'#ffffff',.7)],[3,3,-12,1.2,10,3.2,mix(B.colors.accent,'#ffffff',.35)]]}};},
build(){M.floor=STU.phys({color:'#060608',roughness:.12,metalness:.4,transparent:true,opacity:.86,envMapIntensity:.04,clearcoat:1,clearcoatRoughness:.03});const n=120,g=new T3.PlaneGeometry(26,22,n,n);this.fl=mesh(g,M.floor,false);this.fl.rotation.x=-Math.PI/2;SC.add(this.fl);
  // a soft pool of the product's colour on the back wall
  const k=document.createElement('canvas');k.width=k.height=256;const x=k.getContext('2d'),r=x.createRadialGradient(128,128,0,128,128,128);for(let i=0;i<=16;i++){const q=i/16;r.addColorStop(q,`rgba(255,255,255,${(Math.pow(1-q,2.2)).toFixed(4)})`);}x.fillStyle=r;x.fillRect(0,0,256,256);this.halo=mesh(new T3.PlaneGeometry(15,15),new T3.MeshBasicMaterial({map:new T3.CanvasTexture(k),transparent:true,blending:T3.AdditiveBlending,depthWrite:false}),false,false);this.halo.position.set(0,2.6,-6);SC.add(this.halo);
  this.lit=[];this.key0=STU.key.intensity;this.sky0=STU.sky.intensity;SC.updateMatrixWorld();},
// light level: down in the dark between scenes, up on each product
level(t){let k=ss(TL.T0-.1,TL.T0+1.4,t);for(const a of[...TL.S.map(s=>s.a),TL.TE])k*=1-Math.exp(-(((t-a)/.17)**2));return k;},
frame(t){const S=TL.S,dark=t<TL.T0?1-ss(TL.T0-.4,TL.T0-.05,t):0,A=[TL.T0,...S.map(s=>s.a),TL.TE],i=A.findLastIndex(a=>t>=a),l=t-(A[i]??0),k=this.level(t),s=S[i-1],len=s?.len||4;STU.key.intensity=this.key0*k;STU.sky.intensity=this.sky0*k;
  // two camera moves per product: a low, close glide first, then a slow pull out to the whole pack
  const cut=s?Math.min(s.L[1]?.at??len*.45,len*.5)-.12:0;let P,L,f;
  if(s&&l<cut){const h=MODEL[s.pack].h,q=l/cut,d=i%2?1:-1;P=[d*lerp(-3.4,-1.5,q),lerp(.9,1.5,q),lerp(8.3,7.6,q)];L=[d*lerp(-.25,.1,q),lerp(h*.42,h*.58,ss(0,1,q)),0];f=lerp(7.9,7.1,q);}
  else if(s){const q=u(cut,len,l),d=i%2?1:-1;P=[d*lerp(2.2,-.5,ss(0,1,q)),lerp(2.0,2.4,q),lerp(15.4,17.6,eo(0,1,q,2))];L=[0,1.45,0];f=P[2]-.3;}
  else{const e=u(0,TL.DUR-TL.TE,t-TL.TE);P=i<=0?[lerp(1.8,-.6,eo(0,1,l/3.4,2)),1.9,lerp(18.6,17.2,u(0,3.4,l))]:[lerp(-1.2,.4,ss(0,1,e)),2.3,lerp(18.9,17.7,e)];L=[0,i<=0?1.5:2.0,0];f=P[2];}
  // before the lights: only a thin line of light creeping round the first product
  if(t<TL.T0){const h=MODEL[S[0].pack].h,q=t/TL.T0;P=[lerp(2.6,-1.6,q),lerp(1.2,2,q),lerp(8.4,7.8,q)];L=[0,lerp(h*.45,h*.55,q),0];f=7.4;}
  STU.st.pos.set(P[0]+.12*Math.sin(t*.6),P[1]+.05*Math.sin(t*.7),P[2]);STU.st.look.set(...L);STU.st.focus=f;STU.st.lamp.set(lerp(-9,7,ss(-.2,len,l)),8,7);
  // the strip lights turn round the product, so a highlight is always travelling across it
  SC.traverse(o=>{if(o.isMesh&&o.material.envMap&&o.material!==M.floor){o.material.userData.e??=o.material.envMapIntensity;o.material.envMapRotation.set(0,(t<TL.T0?lerp(-2.2,.2,t/TL.T0):-1.1+1.5*ss(0,len+.4,l))+.12*Math.sin(t*.5),0);o.material.envMapIntensity=o.material.userData.e*Math.max(lerp(.10,1.1,k),.6*dark);}});
  this.halo.material.color.set(s?s.tint:B.colors.accent).multiplyScalar(k*.3);this.halo.scale.setScalar(.8+.25*eo(0,2.5,l));
  const p=this.fl.geometry.attributes.position;for(let j=0;j<p.count;j++){const x=p.getX(j),y=p.getY(j),r=Math.hypot(x,y);let z=.010*Math.sin(x*2.1+t*1.1)*Math.sin(y*1.7-t*.9);if(l>0&&i>=0){const w=r-1-l*2.1;z+=.055*Math.exp(-l*.75)*Math.exp(-w*w*2.2)*Math.cos(w*7);}p.setZ(j,z);}p.needsUpdate=true;this.fl.geometry.computeVertexNormals();
  const put=(id,x,y,z,yaw,o)=>{setPack(id,x,y,z,yaw,o);setPack(id,x,y,z,yaw,{...o,mirror:true});};fx('flecks','air',0,0,0,t,t,B.colors.metal);
  if(s){put(s.pack,0,.02,0,(i%2?-1:1)*(.55-.75*ss(0,len,l)));fx(s.fx,i,0,.02,0,l,t,s.fxColor,1.45);}
  else if(t<TL.T0)put(S[0].pack,0,.02,0,lerp(.5,-.2,t/TL.T0));
  else lineup(AD_IDS(),4.3,i<=0?3:2.7).forEach((q,n)=>put(q.id,q.x,.02,q.back?-.35:.15,.2-.3*q.x/2+.10*Math.sin(t*.5+n)-.5*(1-eo(0,2.4,l)),{k:q.k,slot:i<=0?'o':'e'}));},
words(t){const C=B.colors,H=B.fonts.head,F=B.fonts.body,{T0,T1,TE}=TL,hi=mix(C.metal,'#ffffff',.72),met=(a,b)=>{const g=c.createLinearGradient(0,a,0,b+10);g.addColorStop(0,hi);g.addColorStop(.5,C.metal);g.addColorStop(.56,mix(C.metal,'#1a0f04',.35));g.addColorStop(1,mix(C.metal,'#ffffff',.35));return g;},soft='#efe9df';
  // text sits on darkness: the product comes out of it in the close glide, and it thins out for the whole pack
  const s=TL.S.findLast(s=>t>=s.a),l=t-(s?.a??0),cut=s?Math.min(s.L[1]?.at??s.len*.45,s.len*.5)-.12:0,on=t<T0?.9*(1-ss(T0-.3,T0,t)):Math.max(this.level(t),.3)*(s?lerp(.94,.62,ss(cut-.1,cut+.5,l)):.75);
  if(on>.01){const g=c.createLinearGradient(0,1060,0,1920);g.addColorStop(0,'rgba(3,3,4,0)');g.addColorStop(.34,`rgba(3,3,4,${on})`);g.addColorStop(1,`rgba(3,3,4,${on})`);c.fillStyle=g;c.fillRect(0,1060,1080,860);}
  if(t<T0+.4){TL.hook.forEach(h=>type(h.text,1400,H,120,met,t,h.at,h.out,{st:.03,d:.7,sp:1}));}
  if(B.intro!==false)wordmark(1420,120,met,t,T0+1.0,T1-.7);
  TL.S.forEach(s=>s.L.forEach(l=>{const a=s.a+l.at,b=s.a+l.out;type(l.big,1400,H,116,met,t,a,b,{sp:2,st:.03});l.small.forEach((q,j)=>type(q,1478+54*j,F,38,soft,t,a+.35+.15*j,b,{st:.012,sp:1}));}));
  const e=t-TE;if(LOGO&&(B.logoOnDark||B.logoClear))picture(LOGO,540,470,Math.min(620,400*LOGO.width/LOGO.height),eo(TL.logo-.3,TL.logo+.8,e));else wordmark(480,170,met,t,TE+TL.logo-.2,99);endWords(t,soft,C.button||C.metal,C.buttonInk||'#17100a');}};
