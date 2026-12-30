'use strict';
const fs=require('fs'),path=require('path');
const { probeRoku } = require('../core/roku-validator');
const CAND=process.argv[2]==='cand';
const dir=path.join(__dirname,'..','.cand');
const reg=JSON.parse(fs.readFileSync(path.join(__dirname,'..','config','providers.json'),'utf8'));
const only=process.argv[3]?process.argv[3].split(','):null;
const entries = CAND
  ? fs.readdirSync(dir).filter(f=>f.endsWith('.js')).map(f=>({ id:f.replace(/\.js$/,''), load:()=>require(path.join(dir,f)) }))
  : reg.map(p=>({ id:p.id, load:()=>require(path.join(__dirname,'..',p.file)) }));
const TESTS=[
 {n:'movie550',tmdb:'550',t:'movie'},
 {n:'tv1396',tmdb:'1396',t:'tv',s:1,e:1},
 {n:'anime1429',tmdb:'1429',t:'tv',s:1,e:1},
 {n:'novela67335',tmdb:'67335',t:'tv',s:1,e:1},
 {n:'donghua7120',tmdb:'7120',t:'tv',s:1,e:1}
];
const race=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r('TIMEOUT'),ms))]);
console.log=()=>{}; console.error=()=>{};
const origWrite=fs.writeSync.bind(fs); const say=(s)=>fs.writeSync(1,s+'\n');
(async()=>{
 const sel = entries.filter(e=>!only||only.includes(e.id));
 let cursor=0;
 async function worker(){
  while(cursor<sel.length){
   const en=sel[cursor++];
   const row={id:en.id, raw:0, A:0, B:0, D:0, timeouts:0, maxms:0};
   let mod; try{ mod=en.load(); }catch(e){ say('RESULT '+JSON.stringify({...row, loadErr:String(e.message).split('\n')[0].slice(0,80)})); continue; }
   const fn=mod.getStreams; if(typeof fn!=='function'){ say('RESULT '+JSON.stringify({...row, loadErr:'sin getStreams'})); continue; }
   for(const t of TESTS){
    const t0=Date.now();
    let res; try{ res=await race(Promise.resolve(fn.call(mod,t.tmdb,t.t,t.s,t.e)),6500); }catch(e){ res=[]; }
    row.maxms=Math.max(row.maxms,Date.now()-t0);
    if(res==='TIMEOUT'){ row.timeouts++; continue; }
    const list=Array.isArray(res)?res.filter(x=>x&&x.url):[];
    row.raw+=list.length;
    for(const s of list.slice(0,3)){
     let pr; try{ pr=await probeRoku(s.url, s.headers||{}, 2200); }catch(e){ pr={ok:false}; }
     if(pr.ok && pr.mode==='none') row.A++; else if(pr.ok) row.B++; else row.D++;
    }
   }
   say('RESULT '+JSON.stringify(row));
  }
 }
 await Promise.all(Array.from({length:10},()=>worker()));
 process.exit(0);
})();