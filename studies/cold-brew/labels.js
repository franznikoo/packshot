'use strict';
// Printed fronts drawn by hand for a made-up brand. A real product uses a straightened photo of its pack instead: "label": "assets/front.png" in ad.json.
window.LABELS=(()=>{const can=(bg,ink,sun,name,line)=>()=>{const k=document.createElement('canvas'),W=k.width=2048,H=k.height=1560,c=k.getContext('2d');c.fillStyle=bg;c.fillRect(0,0,W,H);
  // the art goes all the way round: the front is the middle, the back is split over both ends
  for(const x of[0,W/2,W]){c.fillStyle=sun;c.beginPath();c.arc(x,820,255,0,7);c.fill();c.fillStyle=bg;for(let i=0;i<9;i++)c.fillRect(x-270,850+i*27,540,6+i*2.4);}
  c.fillStyle=ink;c.textAlign='center';const T=(s,x,y,f,sp=0)=>{c.font=f;c.letterSpacing=sp+'px';c.fillText(s,x+sp/2,y);};
  for(const x of[W/2,0,W]){T('Tala',x,420,'900 270px "Avenir Next Condensed"',-6);T(name,x,1290,'800 108px "Avenir Next Condensed"',2);T(line,x,1375,'600 46px "Avenir Next Condensed"',2);}
  for(const x of[W/4,W*3/4]){T('COLD BREW COFFEE',x,760,'700 48px "Avenir Next Condensed"',6);T('250 ml',x,840,'600 52px "Avenir Next Condensed"',2);}
  c.fillRect(0,1440,W,22);c.fillRect(0,110,W,22);return k;};
  return{original:can('#e4572e','#fff3dd','#f7c04a','Black','cold brew coffee'),oat:can('#f2c879','#4a2413','#fff6e6','Oat','cold brew with oat milk'),coconut:can('#2f7f79','#fdf1da','#f4a259','Coconut','cold brew with coconut milk')};})();
