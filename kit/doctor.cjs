// node kit/doctor.cjs   can this computer film? Lists what is missing, with the command that fixes it. Installs nothing.
const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process'),q=s=>JSON.stringify(s),run=(c,a)=>{const r=spawnSync(c,a,{encoding:'utf8'});return r.status===0;};
const need=[],ok=[],say=(good,name,fix)=>good?ok.push(name):need.push(`${name}\n    ${fix}`);
const chrome=process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',venv=path.join(__dirname,'.venv');
say(+process.versions.node.split('.')[0]>=20,'Node 20 or newer','brew install node');
say(fs.existsSync(chrome),'Google Chrome','install it from https://www.google.com/chrome, or set CHROME to the browser\'s full path');
say(run('ffmpeg',['-version'])&&run('ffprobe',['-version']),'ffmpeg','brew install ffmpeg');
let pp=false;try{require.resolve('puppeteer-core');pp=true;}catch{}say(pp,'puppeteer-core',`npm install --prefix ${q(__dirname)}`);
const py=[process.env.PACKSHOT_PYTHON,path.join(venv,'bin/python'),'python3'].filter(Boolean).find(p=>run(p,['-c','import numpy,scipy,soundfile,pyloudnorm']));
say(py,'Python with the sound tools',`python3 -m venv ${q(venv)} && ${q(path.join(venv,'bin/pip'))} install -r ${q(path.join(__dirname,'requirements.txt'))}`);
if(process.platform!=='darwin')console.log('note: made and tested on a Mac; the default typefaces come with macOS, so choose your own elsewhere');
console.log(ok.length?'found: '+ok.join(', '):'found nothing');if(py)console.log('python: '+py);
if(need.length){console.log('MISSING\n  '+need.join('\n  '));process.exit(1);}console.log('READY to film');
