'use strict';
// Shared helpers: easing, scene shortcuts, small-thing clouds, line drawings that draw themselves, travel paths, on-screen type.
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),u=(a,b,t)=>cl((t-a)/(b-a)),lerp=(a,b,k)=>a+(b-a)*k,ss=(a,b,t)=>{const x=u(a,b,t);return x*x*(3-2*x);},s5=(a,b,t)=>{const x=u(a,b,t);return x*x*x*(x*(6*x-15)+10);},eo=(a,b,t,p=3)=>1-Math.pow(1-u(a,b,t),p),bump=(a,b,t)=>Math.pow(Math.sin(Math.PI*u(a,b,t)),2),rnd=i=>{const x=Math.sin(i*127.1+3.3)*43758.5453;return x-Math.floor(x);};
// lands with one soft overshoot
const land=(a,b,t,o=1.5)=>{const x=u(a,b,t)-1;return t<=a?0:1+(o+1)*x*x*x+o*x*x;};
const V3=(...a)=>new T3.Vector3(...a);let STU,SC;const M={};
const mesh=(g,m,cast=true,recv=true)=>{const o=new T3.Mesh(g,m);o.castShadow=cast;o.receiveShadow=recv;return o;};
const lathe=(P,m,n=96)=>mesh(new T3.LatheGeometry(P.map(p=>new T3.Vector2(...p)),n),m);
const flat=(color,o)=>new T3.MeshBasicMaterial({color,...o});
const mix=(a,b,k)=>'#'+new T3.Color(a).lerp(new T3.Color(b),k).getHexString();
const lum=h=>{const q=new T3.Color(h);return .2126*q.r+.7152*q.g+.0722*q.b;};           // linear luminance
const inkOn=(bg,dark,light)=>(lum(bg)>.36?dark:light);
// ---- many small things of one kind
const CL={},Mx=new T3.Matrix4(),Qx=new T3.Quaternion(),Ex=new T3.Euler();
function cloud(name,n,geo,mat,cast=true){let m=CL[name];if(!m){m=CL[name]=new T3.InstancedMesh(geo(),mat(),n);m.castShadow=cast;m.receiveShadow=true;m.frustumCulled=false;SC.add(m);}m.visible=true;m.instanceMatrix.needsUpdate=true;return(i,x,y,z,r,sy=1,rot)=>{rot?Qx.setFromEuler(Ex.set(...rot)):Qx.identity();r=Math.max(r,1e-4);m.setMatrixAt(i,Mx.compose(V3(x,y,z),Qx,V3(r,r*sy,r)));};}
const hideClouds=()=>{for(const k in CL)CL[k].visible=false;};
// ---- line drawings that draw themselves
const WIRE={};function wire(name,x,lines,rad,mat){WIRE[name]=lines.map(({p,at=0,len=1,close,r=rad})=>{const g=new T3.TubeGeometry(new T3.CatmullRomCurve3(p.map(q=>V3(...q)),!!close,'centripetal'),300,r,8,!!close),m=mesh(g,mat);m.position.x=x;SC.add(m);return{m,n:g.index.count,at,len};});}
const drawWire=(name,k)=>{for(const w of WIRE[name]||[]){const q=ss(w.at,w.at+w.len,k),n=Math.floor(w.n*q/48)*48;w.m.visible=n>0;w.m.geometry.setDrawRange(0,n);}};
// ---- a travel path: way points, then keys [time, way point number]; speed stays smooth through every key
let PATH;function setPath(pts,keys){const c=new T3.CatmullRomCurve3(pts.map(p=>V3(...p)),false,'centripetal'),n=pts.length-1,L=c.getLengths(n*60),at=i=>L[Math.round(i*60)];PATH={c,len:L.at(-1),keys:keys.map(([t,i])=>[t,at(i)])};
  const k=PATH.keys,d=[];for(let i=0;i<k.length-1;i++)d.push((k[i+1][1]-k[i][1])/(k[i+1][0]-k[i][0]));PATH.m=k.map((_,i)=>i===0?d[0]:i===k.length-1?0:(d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i])));}
const sAt=t=>{const k=PATH.keys,m=PATH.m;if(t<=k[0][0])return k[0][1]+m[0]*(t-k[0][0]);const i=k.findLastIndex(q=>t>=q[0]);if(i>=k.length-1)return k.at(-1)[1];const h=k[i+1][0]-k[i][0],x=(t-k[i][0])/h,a=x*x*(3-2*x);return k[i][1]*(1-a)+k[i+1][1]*a+h*(m[i]*x*(1-x)*(1-x)-m[i+1]*x*x*(1-x));};
const pt=s=>PATH.c.getPointAt(cl(s/PATH.len));
// ---- on-screen type. how: breath (soft blur, letter by letter), rise (from behind an edge), slam (big to size), key (typed)
// every word the page draws is noted, so the checker reads what viewers read: "print" while packs and world are built, "screen" while the film runs
const SAID={print:new Set(),screen:new Set(),to:'print',whole:0,out:new Map()};for(const f of['fillText','strokeText']){const draw=CanvasRenderingContext2D.prototype[f];CanvasRenderingContext2D.prototype[f]=function(s,...a){if(!SAID.whole&&String(s).trim().length>1)SAID[SAID.to].add(String(s));if(this===c&&!SAID.whole&&String(s).trim().length>1)edge(this,String(s),a);return draw.call(this,s,...a);};}
// words set by hand can run past the part of the frame that phone apps leave free; the calmest moment of each line counts, so words flying in are fine
const SAFE=[90,220,990,1580];function edge(k,s,[x,y]){const m=k.measureText(s),T=k.getTransform(),X=[x-m.actualBoundingBoxLeft,x+m.actualBoundingBoxRight].map(v=>T.a*v+T.c*y+T.e),Y=[y-m.actualBoundingBoxAscent,y+m.actualBoundingBoxDescent].map(v=>T.b*x+T.d*v+T.f),o=Math.max(SAFE[0]-Math.min(...X),Math.max(...X)-SAFE[2],SAFE[1]-Math.min(...Y),Math.max(...Y)-SAFE[3],0);SAID.out.set(s,Math.min(o,SAID.out.get(s)??1e9));}
const outside=()=>[...SAID.out].filter(q=>q[1]>4).map(q=>`${q[0]} (${Math.round(q[1])} px)`);
let c;const FIT=900;      // widest a line may be, in pixels of the 1080 frame
function size(s,font,want,sp=0){c.font=font.replace('$',100);c.letterSpacing='0px';return Math.min(want,100*(FIT-sp*s.length)/c.measureText(s).width);}
function type(s,y,font,px,col,t,t0,t1,{how='breath',sp=0,st=.028,x=540,d=.75}={}){if(!s||t<t0||t>t1+.7)return;SAID[SAID.to].add(s);SAID.whole++;px=size(s,font,px,sp);c.save();c.font=font.replace('$',px.toFixed(1));c.fillStyle=typeof col==='function'?col(y-px,y):col;c.textBaseline='alphabetic';c.textAlign='left';c.letterSpacing=sp+'px';const w=c.measureText(s).width-sp,o1=ss(t1,t1+.35,t);let X=x-w/2;
  if(how==='slam'){const k=eo(t0,t0+.22,t,3);c.globalAlpha=k*(1-o1);c.translate(x,y-px*.35);const q=lerp(1.5,1,k)+.03*bump(t0+.2,t0+.42,t)+.014*(t-t0);c.scale(q,q);c.textAlign='center';c.fillText(s,sp/2,px*.35);}
  else if(how==='key'){const n=Math.floor((t-t0)/(st*2));c.globalAlpha=1-o1;c.fillText(s.slice(0,n),X,y);if(n<=s.length&&Math.floor(t*4)%2===0)c.fillRect(X+c.measureText(s.slice(0,n)).width+4,y-px*.75,Math.max(3,px*.05),px*.9);}
  else for(let i=0;i<s.length;i++){const ch=s[i],adv=c.measureText(s.slice(0,i+1)).width-c.measureText(s.slice(0,i)).width;if(ch!==' '){
    if(how==='rise'){const k=eo(t0+i*st*.6,t0+i*st*.6+.45,t,4);if(k>0&&o1<1){c.save();c.beginPath();c.rect(X-20,y-px*1.05,adv+40,px*1.36);c.clip();c.fillText(ch,X,y+px*1.2*(1-k)-px*1.3*s5(0,1,o1));c.restore();}}
    else{const k=eo(t0+i*st,t0+i*st+d,t,3),o=ss(t1+i*.008,t1+i*.008+.45,t),a=ss(0,.75,k)*(1-o);if(a>.004){c.globalAlpha=a;const b=10*(1-k)+7*o;c.filter=b>.4?`blur(${b.toFixed(1)}px)`:'none';c.fillText(ch,X,y+26*(1-k)-14*o);}}}X+=adv;}
  c.restore();SAID.whole--;}
// an image drawn at a centre point; it arrives out of a soft blur
function picture(img,x,y,w,k,{b=10,mode='source-over'}={}){if(!img||k<=0)return;const h=w*img.height/img.width;c.save();c.globalAlpha=k;c.globalCompositeOperation=mode;if(k<.96)c.filter=`blur(${(b*(1-k)).toFixed(1)}px)`;c.drawImage(img,x-w/2,y-h/2,w,h);c.restore();}
