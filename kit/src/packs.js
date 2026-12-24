'use strict';
// Products from a few numbers. Sizes in ad.json are real centimetres [width, height, depth], so products keep their true size next to each other.
// shape: box | can | bottle (top: cap | pump | dropper | spray) | jar | tube | pouch | cutout (a photo with a clear background)
// art: canvas or image of the FRONT, as printed. On round packs it covers the front half, unless wrap:true (then it goes all the way round).
const MODEL={},HERO={h:3.6,w:2.3};
const noiseN=(n,amp,seed)=>{const k=document.createElement('canvas');k.width=k.height=n;const x=k.getContext('2d'),d=x.createImageData(n,n);let s=seed;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let q=0;q<n*n*4;q+=4){d.data[q]=128+127*(r()+r()+r()-1.5)*amp;d.data[q+1]=128+127*(r()+r()+r()-1.5)*amp;d.data[q+2]=d.data[q+3]=255;}x.putImageData(d,0,0);const t=new T3.CanvasTexture(k);t.wrapS=t.wrapT=T3.RepeatWrapping;t.repeat.set(3,3);return t;};
let GRAIN;
const tex=k=>{const t=new T3.CanvasTexture(k);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=16;return t;};
const SURF={gloss:{roughness:.22,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:.7},satin:{roughness:.36,clearcoat:.55,clearcoatRoughness:.16,envMapIntensity:.75},matte:{roughness:.62,clearcoat:.08,clearcoatRoughness:.4,envMapIntensity:.7},metal:{roughness:.28,metalness:.92,envMapIntensity:1.25},glass:{color:'#000000',roughness:.03,clearcoat:1,clearcoatRoughness:.01,transparent:true,blending:T3.AdditiveBlending,depthWrite:false,envMapIntensity:.9}};
function roundArt(P){ // front-half art on a full turn, the rest in the pack's own colour
  if(!P.art)return null;if(P.wrap){const t=tex(P.art);t.wrapS=T3.RepeatWrapping;t.offset.x=.5;return t;}
  const k=document.createElement('canvas'),w=P.art.width,h=P.art.height;k.width=w*2;k.height=h;const x=k.getContext('2d');x.fillStyle=P.color;x.fillRect(0,0,w*2,h);x.drawImage(P.art,w/2,0);const t=tex(k);t.wrapS=T3.RepeatWrapping;t.offset.x=.5;return t;}
function turned(prof,H,mat,lo=0,hi=1){const L=new T3.LatheGeometry(prof.map(p=>new T3.Vector2(...p)),128),q=L.attributes.position;for(let i=0;i<q.count;i++)L.attributes.uv.setY(i,cl((q.getY(i)/H-lo)/(hi-lo)));return mesh(L,mat);}
const arcTo=(r0,y0,r1,y1,n=8)=>Array.from({length:n},(_,i)=>{const a=(i+1)/n*Math.PI/2;return[r1+(r0-r1)*Math.cos(a),y0+(y1-y0)*Math.sin(a)];});
// the body of a bottle or jar. finish "glass" is three things: the liquid (in the pack's colour, up to "fill" of the height), a printed front if there is one, and a shell that only adds reflections
function vessel(g,P,prof,H,S){if(P.finish!=='glass'){g.add(turned(prof,H,S({map:roundArt(P)}),0,1));return;}const f=H*(P.fill??.9),q=prof.filter(a=>a[1]<f).map(([x,y])=>[Math.max(0,x-.07),Math.max(y,.09)]);
  g.add(lathe([...q,[q.at(-1)[0],f],[0,f]],STU.phys({color:P.color,roughness:.2,specularIntensity:.3,envMapIntensity:.35,emissive:P.color,emissiveIntensity:.14})));
  if(P.art){const L=new T3.LatheGeometry(prof.filter(a=>a[0]>0).map(([x,y])=>new T3.Vector2(x+.004,y)),P.wrap?128:64,P.wrap?-Math.PI:-Math.PI/2,P.wrap?TAU:Math.PI),v=L.attributes.position;for(let i=0;i<v.count;i++)L.attributes.uv.setY(i,cl(v.getY(i)/H));g.add(mesh(L,STU.phys({map:tex(P.art),transparent:true,alphaTest:.02,roughness:.5,envMapIntensity:.5})));}
  const shell=turned(prof,H,S({}),0,1);shell.renderOrder=2;g.add(shell);}
const SHAPE={
  box(P,w,h,d,S){const g=new T3.Group(),lh=.022,bh=h-lh-.006,G=new T3.RoundedBoxGeometry(w,bh,d,8,Math.min(.022,w/20)),p=G.attributes.position,uv=G.attributes.uv,nr=G.attributes.normal,k=p.count/6;
    for(let i=0;i<p.count;i++){const f=Math.floor(i/k),a=p.getX(i)/w+.5,v=(p.getY(i)+bh/2)/h;uv.setXY(i,f===4?a:f===0?.997:.003,f===2?.997:f===3?.003:v);
      if(f!==2&&f!==3){const N=V3(nr.getX(i),nr.getY(i),nr.getZ(i)),q=f<2?p.getZ(i)/d:p.getX(i)/w,z=p.getY(i)/bh;f<2?N.z+=.16*q:N.x+=.16*q;N.y+=.10*z;N.normalize();nr.setXYZ(i,N.x,N.y,N.z);}}   // card is never quite flat, so reflections travel
    const body=mesh(G,S({map:P.art?tex(P.art):null}));body.position.y=bh/2;const top=mesh(new T3.RoundedBoxGeometry(w-.012,lh+.02,d-.012,2,.010),S({color:P.color}));top.position.y=h-lh/2-.01;const gap=mesh(new T3.BoxGeometry(w-.03,.02,d-.03),flat('#08080c'));gap.position.y=bh+.002;g.add(body,top,gap);return g;},
  can(P,w,h,d,S){const g=new T3.Group(),r=w/2,al=STU.phys({color:'#d9dce0',...SURF.metal,roughness:.3}),n=r*.80,b=h*.045,t0=h*.90;
    g.add(turned([[r*.70,.02],[r*.78,0],[r*.84,.012],[r,b*1.6],[r,b*1.9],...Array.from({length:12},(_,i)=>[r,b*1.9+(t0-b*1.9)*(i+1)/12]),...arcTo(r,t0,n,h*.965,8)],h,S({map:roundArt(P)}),.05,.90));
    g.add(lathe([[n,h*.962],[n+.012,h*.975],[n+.012,h*.992],[n-.005,h],[n-.03,h*.995],[n-.05,h*.972],[0,h*.972]],al));const tab=mesh(new T3.TorusGeometry(n*.26,n*.055,8,32),al);tab.scale.y=1.5;tab.rotation.x=-Math.PI/2;tab.position.set(0,h*.98,n*.22);g.add(tab);return g;},
  bottle(P,w,h,d,S){const g=new T3.Group(),top=P.top||'cap',r=w/2,frac={cap:.80,pump:.755,dropper:.62,spray:.74}[top]*(P.neck?1-.12*P.neck:1),H=h*frac,sh=Math.min(r*(P.shoulder??.45),H*.35),nr=r*({cap:.46,pump:.50,dropper:.44,spray:.62}[top]),e=r*.10;
    const body=[[0,.03],[r*.82,.03],[r*.90,0],[r-.01,e*.35],[r,e],...Array.from({length:14},(_,i)=>[r,e+(H-e-sh)*(i+1)/14]),...arcTo(r,H-sh,nr,H,10)];vessel(g,P,body,H,S);
    const cap=STU.phys({color:P.capColor||P.color,...SURF[P.capFinish||'satin']}),cr=nr*1.10,y=H-.01,L=(a,m=cap)=>g.add(lathe(a,m));
    if(top==='cap')L([[0,y],[cr,y],[cr,h-.05],[cr-.03,h-.01],[cr-.06,h],[0,h]]);
    if(top==='spray'){const q=r*.94;L([[0,y-sh*.6],[q,y-sh*.6],[q,h-.05],[q-.03,h-.01],[q-.07,h],[0,h]]);}
    if(top==='dropper'){const ch=(h-H);L([[0,y],[cr,y],[cr,y+ch*.36],[cr-.02,y+ch*.39],[0,y+ch*.39]]);const rub=STU.phys({color:P.bulbColor||'#2a2624',roughness:.6,envMapIntensity:.5}),b=cr*.72;L([[0,y+ch*.38],[b,y+ch*.40],[b*1.02,y+ch*.62],[b*.86,y+ch*.88],[b*.5,y+ch*.99],[0,h]],rub);}
    if(top==='pump'){const ch=h-H,s=nr/.30;L([[0,y],[cr,y],[cr,y+ch*.30],[cr-.02,y+ch*.32],[0,y+ch*.32]]);const rib=new T3.InstancedMesh(new T3.CapsuleGeometry(.0075*s,ch*.2,3,6),cap,52);for(let i=0;i<52;i++){const a=i/52*TAU;rib.setMatrixAt(i,Mx.makeTranslation(Math.sin(a)*cr,y+ch*.16,Math.cos(a)*cr));}g.add(rib);L([[0,y+ch*.3],[nr*.8,y+ch*.31],[nr*.8,y+ch*.56],[nr*.7,y+ch*.6],[0,y+ch*.6]]);L([[0,y+ch*.5],[nr*.28,y+ch*.5],[nr*.28,y+ch*.9],[0,y+ch*.9]]);g.add(pumpHead(cap,s*.93,h-.09*s));}
    return g;},
  jar(P,w,h,d,S){const g=new T3.Group(),r=w/2,H=h*.66,e=Math.min(.09,h*.08);vessel(g,P,[[0,.02],[r*.86,.02],[r*.93,0],[r-.01,e*.4],[r,e],...Array.from({length:8},(_,i)=>[r,e+(H-2*e)*(i+1)/8]),...arcTo(r,H-e,r*.90,H,6)],H,S);
    g.add(lathe([[0,H+.01],[r*.985,H+.01],[r*1.0,H+.03],[r*1.0,h-.06],[r*.975,h-.015],[r*.93,h],[0,h]],STU.phys({color:P.capColor||P.color,...SURF[P.capFinish||'satin']})));return g;},
  tube(P,w,h,d,S){const g=new T3.Group(),ch=h*.15,n=72,m=30,pos=[],uv=[],ix=[],r=w*.40;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const v=j/m,a=i/n*TAU,f=ss(.05,1,v),rx=lerp(r,w/2,f),rz=lerp(r,.018,Math.pow(f,.9));pos.push(Math.sin(a)*rx,ch+(h-ch)*v,Math.cos(a)*rz);uv.push(i/n,v);}
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;ix.push(a,a+1,b,b,a+1,b+1);}const G=new T3.BufferGeometry();G.setAttribute('position',new T3.Float32BufferAttribute(pos,3));G.setAttribute('uv',new T3.Float32BufferAttribute(uv,2));G.setIndex(ix);G.computeVertexNormals();
    const t=roundArt(P);g.add(mesh(G,S({map:t,side:T3.DoubleSide})),lathe([[0,0],[r*.80,0],[r*.84,.02],[r*.90,ch-.01],[r*.86,ch+.01],[0,ch+.01]],STU.phys({color:P.capColor||P.color,...SURF[P.capFinish||'satin']})));return g;},
  pouch(P,w,h,d,S){const g=new T3.Group(),n=40,m=56,side=s=>{const G=new T3.PlaneGeometry(w,h,n,m),p=G.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i)/w*2,v=p.getY(i)/h+.5,b=Math.pow(1-a*a,.55)*Math.pow(1-ss(.10,.97,v),.85),seal=v>.93?0:1;p.setZ(i,s*(d/2*b*seal+.012+.018*Math.sin(a*9+v*14)*b)*(v<.05?.55+9*v:1));p.setX(i,p.getX(i)*(1-.03*Math.sin(v*Math.PI)));}if(s<0)G.index.array.reverse();G.computeVertexNormals();return G;};
    const f=mesh(side(1),S({map:P.art?tex(P.art):null,side:T3.DoubleSide})),b=mesh(side(-1),S({color:P.color,side:T3.DoubleSide}));f.position.y=b.position.y=h/2;g.add(f,b);return g;},
  cutout(P,w,h){const m=STU.shoulder(new T3.MeshStandardMaterial({map:tex(P.art),alphaTest:.5,side:T3.DoubleSide,roughness:.7,envMap:STU.env,envMapIntensity:.7})),o=mesh(new T3.PlaneGeometry(w,h),m);o.position.y=h/2;const g=new T3.Group();g.add(o);g.userData.flat=true;return g;}
};
// pump head: rings from the back of the thumb rest to the tip of the nozzle
function pumpHead(m,s,y){const RG=[[.335,-.01,.02,.015],[.325,.0,.13,.05],[.27,.012,.225,.078],[.12,.03,.262,.092],[-.05,.038,.255,.094],[-.20,.034,.205,.086],[-.34,.020,.145,.074],[-.48,-.002,.108,.064],[-.58,-.024,.094,.058],[-.625,-.040,.088,.054],[-.640,-.046,.06,.036]],ns=36,pos=[],ix=[],CR=(a,b,k,d,f)=>.5*((2*b)+(k-a)*f+(2*a-5*b+4*k-d)*f*f+(3*b-a-3*k+d)*f*f*f),rg=[];
  for(let i=0;i<RG.length-1;i++)for(let q=0;q<5;q++){const z=j=>RG[cl(j,0,RG.length-1)];rg.push([0,1,2,3].map(n=>CR(z(i-1)[n],z(i)[n],z(i+1)[n],z(i+2)[n],q/5)));}rg.push(RG.at(-1));
  rg.forEach(([X,Y,a,b])=>{for(let i=0;i<ns;i++){const h=i/ns*TAU,k=Math.cos(h),z=Math.sin(h);pos.push(X,Y+b*Math.sign(z)*Math.pow(Math.abs(z),.8),a*Math.sign(k)*Math.pow(Math.abs(k),.8));}});for(let r=0;r<rg.length-1;r++)for(let i=0;i<ns;i++){const a=r*ns+i,b=r*ns+(i+1)%ns;ix.push(a,b,a+ns,b,b+ns,a+ns);}
  for(const r of[0,rg.length-1]){const k=pos.length/3;pos.push(rg[r][0],rg[r][1],0);for(let i=0;i<ns;i++){const a=r*ns+i,b=r*ns+(i+1)%ns;r?ix.push(k,a,b):ix.push(k,b,a);}}
  const G=new T3.BufferGeometry();G.setAttribute('position',new T3.Float32BufferAttribute(pos,3));G.setIndex(ix);G.computeVertexNormals();const mm=m.clone();STU.shoulder(mm);mm.side=T3.DoubleSide;const o=mesh(G,mm);o.scale.setScalar(s);o.position.y=y;return o;}
function buildPacks(packs){GRAIN=noiseN(256,.2,7);for(const[id,P]of Object.entries(packs)){if(!SHAPE[P.shape])throw Error(`pack "${id}": unknown shape "${P.shape}"`);const[w,h,d=w]=P.size,K=Math.min(HERO.h/h,HERO.w/w);P.color??='#f4f2ee';
  const S=o=>STU.phys({color:'#ffffff',...(P.finish==='glass'?{}:{normalMap:GRAIN,normalScale:new T3.Vector2(.07,.07)}),...SURF[P.finish||'satin'],...(o.map===null?{color:P.color}:{}),...o});
  const g=SHAPE[P.shape](P,w*K,h*K,d*K,S);g.traverse(o=>{o.castShadow=o.receiveShadow=true;});MODEL[id]={g,K,h:h*K,w:w*K,cm:P.size};}}
// ---- placing: ask for a pack each frame; whatever is not asked for is hidden
const POOL={};let used={};
function setPack(id,x,y,z,yaw=0,{k=1,rz=0,rx=0,slot='',mirror=false}={}){const n=id+slot+(mirror?'~':'');let g=POOL[n];if(!g){g=POOL[n]=new T3.Group();const m=MODEL[id].g.clone(true);if(mirror)m.traverse(o=>{o.castShadow=false;});g.add(m);SC.add(g);}used[n]=1;g.visible=true;
  if(MODEL[id].g.userData.flat)yaw=.22*Math.sin(yaw);        // a cut-out photo has no sides: it only sways
  g.position.set(x,mirror?-y:y,z);g.rotation.set(mirror?-rx:rx,yaw,mirror?-rz:rz,'ZXY');g.scale.set(k,mirror?-k:k,k);return g;}
const endPacks=()=>{for(const k in POOL)if(!used[k])POOL[k].visible=false;used={};};
// everybody together at true relative size: tallest in the middle, spread over `wide` world units, at most `tall`
function lineup(ids,wide=4.3,tall=2.5){const D=ids.map(i=>({i,w:MODEL[i].cm[0],h:MODEL[i].cm[1]})).sort((a,b)=>b.h-a.h),row=[];D.forEach((d,i)=>i%2?row.push(d):row.unshift(d));const W=row.reduce((a,d)=>a+d.w,0),q=Math.min(tall/D[0].h,wide/(W*1.22)),gap=row.length>1?Math.min(.5,(wide-W*q)/(row.length-1)):0,tot=W*q+gap*(row.length-1);let x=-tot/2;
  return row.map((d,n)=>{const r={id:d.i,x:x+d.w*q/2,k:q/MODEL[d.i].K,h:d.h*q,back:row.length>2&&n>0&&n<row.length-1};x+=d.w*q+gap;return r;});}
