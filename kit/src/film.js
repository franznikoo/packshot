'use strict';
// Reads ad.json, loads worlds/<name>.js (written for this one ad) and runs it. renderAt(t) draws the whole picture at t seconds; nothing is remembered between frames.
// A world: WORLDS.name={look(),timeline(ad),build(),frame(t),words(t)} and, when it wants them, cues(), fonts, how. The shape of the film is the world's own: the kit has none. Everything in ad.json reaches it as AD.
const WORLDS={};let AD,W,TL,LOGO,B;
const script=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(Error('cannot load '+src));document.head.append(s);});
const img=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error('cannot load '+src));i.src=src;});
const wordmark=(y,px,col,t,t0,t1,how)=>type(B.name,y,B.fonts.head,px,col,t,t0,t1,{how,st:.05});
(async()=>{const cv=document.getElementById('out');c=cv.getContext('2d');AD=await(await fetch('ad.json')).json();const q=new URLSearchParams(location.search);if(q.get('world'))AD.world=q.get('world');await script(`worlds/${AD.world}.js`);W=WORLDS[AD.world];if(!W)throw Error(`worlds/${AD.world}.js must set WORLDS.${AD.world}`);
  B=AD.brand;B.colors={paper:'#ffffff',ink:'#000000',accent:'#808080',metal:'#a0a0a0',...B.colors};B.fonts={head:'$px Georgia',body:'500 $px "Helvetica Neue"',...W.fonts,...B.fonts};
  for(const f of B.fontFiles||[]){const F=new FontFace(f.family,`url(${f.file})`,{weight:f.weight||'400',style:f.style||'normal'});document.fonts.add(await F.load());}
  await Promise.all([B.fonts.head,B.fonts.body].map(f=>document.fonts.load(f.replace('$',20))));
  LOGO=B.logo?await img(W.dark&&B.logoOnDark?B.logoOnDark:B.logo):null;
  for(const[id,P]of Object.entries(AD.packs??={})){if(P.label)P.art=await img(P.label);else if(window.LABELS?.[id])P.art=window.LABELS[id]();if(P.shape==='cutout'&&!P.art)throw Error(`pack "${id}" is a cutout and needs a label image`);}
  TL=W.timeline?.(AD);if(!(TL?.DUR>0))throw Error(`worlds/${AD.world}.js needs timeline(ad) returning {DUR: seconds, ...}`);window.DUR=TL.DUR;window.TIMELINE=TL;STU=makeStudio(W.look());SC=STU.S;buildPacks(AD.packs);await W.build();window.CUES=W.cues?.()||[];
  const move=t=>{hideClouds();STU.st.t=t;W.frame(t);endPacks();};window.renderAt=(t,shutter=0)=>{if(!shutter)move(t);c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.filter='none';c.drawImage(STU.render(shutter?k=>move(t+k*shutter):null),0,0);W.words(t);};window.sayAll=()=>{SAID.to='screen';for(let t=0;t<DUR;t+=.1){move(t);W.words(t);}return{screen:[...SAID.screen],print:[...SAID.print],outside:outside()};};window.ready=true;
})().catch(e=>{window.failed=e.message;console.log('AD ERROR '+e.stack);});
