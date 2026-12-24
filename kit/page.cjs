'use strict';
// Opens a job in headless Chrome over a small local server (images opened straight from disk would lock the canvas).
const http=require('http'),fs=require('fs'),path=require('path'),pp=require('puppeteer-core');
const CHROME=process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const MIME={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.ttf':'font/ttf','.otf':'font/otf'};
module.exports=async(job,query='')=>{const root=fs.realpathSync(job);
  const srv=http.createServer((q,r)=>{if(q.url==='/favicon.ico'){r.writeHead(204);return r.end();}const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));let ok=false;try{ok=fs.realpathSync(f).startsWith(root+path.sep)&&fs.statSync(f).isFile();}catch{}
    if(!ok){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':MIME[path.extname(f).toLowerCase()]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
  await new Promise(k=>srv.listen(0,'127.0.0.1',k));const url=`http://127.0.0.1:${srv.address().port}/index.html?${query}`;
  const browser=await pp.launch({executablePath:CHROME,headless:true,protocolTimeout:600000,args:[...(process.platform==='darwin'?['--use-angle=metal']:[]),'--enable-gpu','--ignore-gpu-blocklist']});
  const open=async()=>{const p=await browser.newPage();const seen=[];p.on('pageerror',e=>seen.push(String(e)));p.on('console',m=>/error/i.test(m.type()+m.text())&&seen.push(m.text()));await p.goto(url);
    await p.waitForFunction('window.ready||window.failed',{timeout:90000}).catch(()=>{throw Error('the page never got ready: '+seen.join(' | ').slice(0,900));});const bad=await p.evaluate('window.failed');if(bad)throw Error(bad+' '+seen.join(' | ').slice(0,900));p.seen=seen;return p;};
  return{open,close:async()=>{await browser.close();srv.close();}};};
