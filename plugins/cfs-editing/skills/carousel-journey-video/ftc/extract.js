// node ftc/extract.js -> ftc/copy/<client>.txt : every on-screen string, scene by scene
// Team computer (plugin copy): JV_ROOT=<your journey-videos folder> node <skill>/ftc/extract.js
const fs=require('fs'),path=require('path');
const JV=process.env.JV_ROOT||path.join(__dirname,'..');
const W=path.join(JV,'work'),COPY=path.join(JV,'ftc','copy');fs.mkdirSync(COPY,{recursive:true});
const strip=s=>String(s).replace(/\[\[|\]\]|\*\*/g,'').replace(/\\n|\n/g,' ');
for(const c of fs.readdirSync(W).sort()){
  const f=path.join(W,c,'story.js'); if(!fs.existsSync(f))continue;
  const window={}; eval(fs.readFileSync(f,'utf8')); const S=window.STORY;
  const out=[`# ${c}`,`Timeline labels: ${S.hud.map(h=>h[1]).join(' | ')}`,'On screen the whole video: Every recovery is different. Individual results vary.',''];
  S.scenes.forEach((sc,i)=>{
    out.push(`## Scene ${i} (${sc.type})`);
    const add=(k,v)=>{if(v!=null&&v!=='')out.push(`${k}: ${strip(v)}`)};
    ['kicker','nameLine','location','quote','fromTo','num','label','head','body','foot','caption','advice'].forEach(k=>add(k,sc[k]));
    (sc.bullets||[]).forEach(b=>add('bullet',b)); (sc.items||[]).forEach(b=>add('item',b));
    (sc.cards||[]).forEach(b=>add('card',b.t+': '+b.d)); (sc.steps||[]).forEach(b=>add('step',b.l+': '+b.t));
    (sc.rows||[]).forEach(r=>add('before/after',r[0]+' -> '+r[1]));
    if(sc.type==='end'){add('cta','You don’t have to do this alone.');add('cta','COMMENT READY');add('cta','Or apply at cfsrecovery.co/apply')}
    out.push('');
  });
  fs.writeFileSync(path.join(COPY,c+'.txt'),out.join('\n'));
}
console.log(fs.readdirSync(COPY).length,'files');
