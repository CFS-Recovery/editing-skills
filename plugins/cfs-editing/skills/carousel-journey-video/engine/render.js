// node render.js <clientDir> <framesDir> <from> <to>   (renders JPG frames at 30fps)
const puppeteer=require('puppeteer-core');const fs=require('fs');const path=require('path');const {pathToFileURL}=require('url');
const CHROME=require('./chrome.js')();
const [,, dir, outdir, fromF, toF]=process.argv;
(async()=>{
 const b=await puppeteer.launch({executablePath:CHROME,headless:'new',args:['--no-sandbox','--allow-file-access-from-files','--font-render-hinting=none','--force-device-scale-factor=1','--hide-scrollbars','--mute-audio']});
 const p=await b.newPage();await p.setViewport({width:1080,height:+(process.env.VIEW_H||1920),deviceScaleFactor:1});
 await p.goto(pathToFileURL(path.resolve(dir,'index.html')).href+(process.env.PAGE_QUERY||''));
 await p.waitForFunction('window.READY===true',{timeout:60000});
 await new Promise(r=>setTimeout(r,500));
 fs.mkdirSync(outdir,{recursive:true});
 for(let f=+fromF;f<=+toF;f++){
  await p.evaluate(t=>window.frame(t),f/30);
  await p.screenshot({path:path.join(outdir,String(f).padStart(5,'0')+'.jpg'),type:'jpeg',quality:93});
 }
 await Promise.race([b.close(),new Promise(r=>setTimeout(r,8000))]);
 process.exit(0);
})().catch(e=>{console.error(e);process.exit(1)});
