// Chrome for puppeteer: $CHROME if set, then the usual Mac, Windows and Linux installs (Edge works too on Windows).
const fs=require('fs'),path=require('path');
module.exports=function chromePath(){
 if(process.env.CHROME)return process.env.CHROME;
 const roots=[process.env.PROGRAMFILES,process.env['PROGRAMFILES(X86)'],process.env.LOCALAPPDATA].filter(Boolean);
 const spots=['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ...roots.map(r=>path.join(r,'Google','Chrome','Application','chrome.exe')),
  ...roots.map(r=>path.join(r,'Microsoft','Edge','Application','msedge.exe')),
  '/usr/bin/google-chrome','/usr/bin/chromium'];
 const hit=spots.find(p=>{try{return fs.statSync(p).isFile()}catch(e){return false}});
 if(!hit){console.error('Chrome not found. Install Google Chrome, or set CHROME to its full path.');process.exit(1)}
 return hit;
};
