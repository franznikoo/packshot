'use strict';
// The studio: one camera, light and reflections set by the world's `look`. Every frame is the average of SPP renders with the lamp, the sky, the lens and the pixel grid
// moved a little each time (true soft shadows, contact shade, lens blur, clean edges), then a gentle glow is laid over the bright parts.
const T3=THREE,TAU=Math.PI*2,SPP=+(new URLSearchParams(location.search).get('spp')||24);
function makeStudio(K){
  // K: bg, key:[colour,power], sky:[colour,power], env:{top,mid,bot:[colour,power], lights:[[x,y,z,w,h,power,colour]]}, glow, lens, soft, lamp:[x,y,z]
  const glc=document.createElement('canvas');glc.width=1080;glc.height=1920;
  const R=new T3.WebGLRenderer({canvas:glc,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});R.setPixelRatio(1);R.setSize(1080,1920,false);
  R.shadowMap.enabled=true;R.shadowMap.type=T3.PCFShadowMap;R.toneMapping=T3.NoToneMapping;R.outputColorSpace=T3.LinearSRGBColorSpace;
  const S=new T3.Scene(),cam=new T3.PerspectiveCamera(30,1080/1920,1,90);S.background=new T3.Color(K.bg);
  const key=new T3.DirectionalLight(...K.key),sky=new T3.DirectionalLight(...K.sky);
  for(const[l,m,b,q]of[[key,2048,10,4],[sky,1024,11,4]]){l.castShadow=true;l.shadow.mapSize.set(m,m);Object.assign(l.shadow.camera,{left:-b,right:b,top:b,bottom:-b,near:1,far:70});l.shadow.bias=-.0009;l.shadow.normalBias=.05;l.shadow.radius=q;S.add(l,l.target);}
  // reflections: gloss and metal only look real when the room has bright windows and darker ends
  const env=(()=>{const s=new T3.Scene(),B=(x,y,z,w,h,i,c='#fff')=>{const m=new T3.Mesh(new T3.PlaneGeometry(w,h),new T3.MeshBasicMaterial({color:new T3.Color(c).multiplyScalar(i),side:T3.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m);};
    const g=new T3.SphereGeometry(20,48,32),a=[],q=new T3.Color(),[top,mid,bot]=['top','mid','bot'].map(n=>new T3.Color(K.env[n][0]).multiplyScalar(K.env[n][1]));
    for(let i=0;i<g.attributes.position.count;i++){const y=g.attributes.position.getY(i)/20;y>0?q.lerpColors(mid,top,T3.MathUtils.smoothstep(y,0,.7)):q.lerpColors(mid,bot,T3.MathUtils.smoothstep(-y,0,.45));a.push(q.r,q.g,q.b);}g.setAttribute('color',new T3.Float32BufferAttribute(a,3));s.add(new T3.Mesh(g,new T3.MeshBasicMaterial({vertexColors:true,side:T3.BackSide})));
    K.env.lights.forEach(q=>B(...q));
    return new T3.PMREMGenerator(R).fromScene(s,.02,.1,60,{size:512}).texture;})();
  const shoulder=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <tonemapping_fragment>','{vec3 q=max(gl_FragColor.rgb,0.);vec3 h=.74+.26*(1.-exp(-(q-.74)/.40));gl_FragColor.rgb=mix(q,h,step(.68,q));}');};return m;};
  const phys=o=>shoulder(new T3.MeshPhysicalMaterial({envMap:env,...o}));
  const RT=(w,h,o)=>new T3.WebGLRenderTarget(w,h,{type:T3.HalfFloatType,depthBuffer:false,...o}),rs=RT(1080,1920,{depthBuffer:true}),ra=RT(1080,1920,{type:T3.FloatType}),rb=RT(540,960,{generateMipmaps:true,minFilter:T3.LinearMipmapLinearFilter}),qs=new T3.Scene(),qc=new T3.OrthographicCamera(-1,1,1,-1,0,1);
  const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',P=(u,f,o)=>new T3.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:f,depthTest:false,depthWrite:false,...o});
  const add=P({t:{value:rs.texture},k:{value:1}},'uniform sampler2D t;uniform float k;varying vec2 v;void main(){gl_FragColor=vec4(min(texture2D(t,v).rgb,vec3(4.))*k,1.);}',{blending:T3.CustomBlending,blendSrc:T3.OneFactor,blendDst:T3.OneFactor,transparent:true});
  const down=P({t:{value:ra.texture}},'uniform sampler2D t;varying vec2 v;void main(){gl_FragColor=vec4(texture2D(t,v).rgb,1.);}');
  const out=P({t:{value:ra.texture},b:{value:rb.texture},s:{value:0}},`uniform sampler2D t,b;uniform float s;varying vec2 v;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+s)*43758.5453);}
    void main(){vec3 c=texture2D(t,v).rgb,g=vec3(0.);for(int i=2;i<7;i++)g+=textureLod(b,v,float(i)).rgb*.2;c=mix(c,max(c,g),.06)+max(g-.6,0.)*${(K.glow??.1).toFixed(3)};c=clamp(c,0.,1.);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c+(h(gl_FragCoord.xy)+h(gl_FragCoord.xy+7.)-1.)/170.,1.);}`);
  const quad=new T3.Mesh(new T3.PlaneGeometry(2,2),add);qs.add(quad);const pass=(m,t)=>{quad.material=m;R.setRenderTarget(t);R.render(qs,qc);};
  const hal=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b);}return r;},J=Array.from({length:SPP},(_,i)=>[2,3,5,7,11,13].map(b=>hal(i+1,b)));
  // st: where the camera is, what it looks at, how far away it is sharp
  const st={t:0,pos:new T3.Vector3(0,2,18),look:new T3.Vector3(),focus:18,lens:K.lens??.15,soft:K.soft??2.2,lamp:new T3.Vector3(...(K.lamp||[-7,9,11])),roll:0,base:0},X=new T3.Vector3(),Y=new T3.Vector3(),Z=new T3.Vector3(),V=new T3.Vector3(),C=new T3.Vector3();
  const px=()=>960/Math.tan(cam.fov*Math.PI/360);
  function aim(){cam.position.copy(st.pos);cam.up.set(Math.sin(st.roll),Math.cos(st.roll),0);cam.lookAt(st.look);cam.updateMatrixWorld();cam.clearViewOffset();cam.updateProjectionMatrix();}
  const project=p=>{V.set(...p).project(cam);return[(V.x+1)*540,(1-V.y)*960];};
  // step(k), when given, moves the world to k (0..1) of the way through the open shutter: the 24 renders are shared out over 6 moments, which is real motion blur at no extra cost
  function render(step){let cx,cy;const set=()=>{aim();cam.matrixWorld.extractBasis(X,Y,Z);C.copy(st.pos);cx=st.look.x;cy=st.base;key.target.position.set(cx,1.5+cy,0);sky.target.position.set(cx,1.5+cy,0);};if(!step)set();   // the lights travel with the camera
    R.setRenderTarget(ra);R.setClearColor(0,0);R.clear();add.uniforms.k.value=1/SPP;const M=Math.min(6,SPP);
    for(let i=0;i<SPP;i++){if(step&&Math.floor(i*M/SPP)!==Math.floor((i-1)*M/SPP)){step(Math.floor(i*M/SPP)/M);set();}const j=J[i],a=j[2]*TAU,r=Math.sqrt(j[3])*st.lens,ox=Math.cos(a)*r,oy=Math.sin(a)*r,f=px()/st.focus;
      cam.position.copy(C).addScaledVector(X,ox).addScaledVector(Y,oy);cam.setViewOffset(1080,1920,j[0]-.5-ox*f,j[1]-.5+oy*f,1080,1920);
      const b=j[4]*TAU,q=Math.sqrt(j[5])*st.soft;key.position.set(cx+st.lamp.x+Math.cos(b)*q,cy+st.lamp.y+Math.sin(b)*q*.7,st.lamp.z+Math.sin(b)*q*.7);
      const w=((i*.61803)%1)*TAU,e=Math.sqrt((i+.5)/SPP);V.set(Math.cos(w)*e,Math.sin(w)*e*.8+.30,.12+Math.sqrt(1-e*e)*.9);V.normalize().multiplyScalar(26);sky.position.set(cx+V.x,1.5+cy+V.y,V.z);
      R.autoClear=true;R.setRenderTarget(rs);R.render(S,cam);R.autoClear=false;pass(add,ra);}
    R.autoClear=true;pass(down,rb);out.uniforms.s.value=(st.t*60%97)*.13;pass(out,null);cam.position.copy(C);aim();return glc;}
  return{R,S,cam,env,phys,shoulder,render,st,key,sky,aim,project};}
