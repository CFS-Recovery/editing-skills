// node chk.js <clientDir>  -> writes <clientDir>/preview/scene_NN.png (each scene fully revealed) + tl.json, prints timing + layout/rule issues
const puppeteer=require('puppeteer-core');const fs=require('fs');const path=require('path');const {pathToFileURL}=require('url');
const CHROME=require('./chrome.js')();
const dir=process.argv[2];
(async()=>{const b=await puppeteer.launch({executablePath:CHROME,headless:'new',args:['--no-sandbox','--allow-file-access-from-files','--force-device-scale-factor=1','--hide-scrollbars']});
const p=await b.newPage();await p.setViewport({width:1080,height:1920});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(pathToFileURL(path.resolve(dir,'index.html')).href+(process.env.PAGE_QUERY||''));
try{await p.waitForFunction('window.READY===true',{timeout:30000})}catch(e){console.log('NOT READY',errs);process.exit(1)}
await new Promise(r=>setTimeout(r,300));
const tl=await p.evaluate(()=>window.TL);const lay=await p.evaluate(()=>window.LAYOUT);
fs.writeFileSync(path.join(dir,'tl.json'),JSON.stringify(tl));
fs.mkdirSync(path.join(dir,'preview'),{recursive:true});
for(let i=0;i<tl.T.length;i++){const t=tl.T[i]+tl.D[i]-0.62;await p.evaluate(t=>window.frame(t),t);await p.screenshot({path:path.join(dir,'preview',`scene_${String(i).padStart(2,'0')}.png`)})}
console.log('TOTAL',tl.END.toFixed(1)+'s','scenes',tl.D.map((d,i)=>tl.KIND[i]+':'+d.toFixed(1)).join(' '));
console.log(lay.length?'ISSUES:\n'+lay.join('\n'):'LAYOUT/RULES OK');if(errs.length)console.log('JS ERRORS',errs);
await Promise.race([b.close(),new Promise(r=>setTimeout(r,8000))]);process.exit(0)})();
