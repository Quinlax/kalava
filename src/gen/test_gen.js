const {kvMakeGen,kvInternal}=require('./gen.js');const fs=require('fs');
const BANK=JSON.parse(fs.readFileSync(__dirname+'/bank.json','utf8')),TPL=JSON.parse(fs.readFileSync(__dirname+'/tpl.json','utf8'));
let t0=Date.now();const G=kvMakeGen(BANK,TPL);console.log('bank',G.size,'index ms',Date.now()-t0,'clash pairs',G._clash.filter(Boolean).reduce((a,c)=>a+c.length,0)/2,'geo',G._geo.reduce((a,b)=>a+b,0));
const NP=+process.argv[2]||400;
for(const size of [9,11,13]){
  const use=new Map();let fail=0,tot=0,words=0,maxms=0;t0=Date.now();const shapes=new Set();
  for(let s=1;s<=NP;s++){const t1=Date.now();const p=G.make(size,s*7919+size);maxms=Math.max(maxms,Date.now()-t1);
    if(!p){fail++;continue;}tot++;shapes.add(p.rows.join(''));
    // validate
    const g=new Array(size*size).fill(null),seen=new Set();
    for(const e of p.entries){const w=kvInternal(e.s);if(seen.has(w))throw new Error('dup '+w);seen.add(w);words++;use.set(w,(use.get(w)||0)+1);
      for(let k=0;k<w.length;k++){const r=e.r+(e.d==='D'?k:0),c=e.c+(e.d==='A'?k:0);if(p.rows[r][c]!=='1')throw new Error('block');const i=r*size+c;if(g[i]&&g[i]!==w[k])throw new Error('cross');g[i]=w[k];}
      const er=e.r+(e.d==='D'?w.length:0),ec=e.c+(e.d==='A'?w.length:0);if(er<size&&ec<size&&p.rows[er][ec]==='1')throw new Error('too short');}
    for(let i=0;i<size*size;i++)if((p.rows[(i/size)|0][i%size]==='1')!==!!g[i])throw new Error('unfilled cell');
    const q=G.make(size,s*7919+size);if(JSON.stringify(q.entries)!==JSON.stringify(p.entries))throw new Error('not deterministic');
  }
  const counts=[...use.values()].sort((a,b)=>b-a);
  console.log(size+'x'+size,'ok',tot,'fail',fail,'avg ms',((Date.now()-t0)/NP/2).toFixed(1),'max ms',maxms,'shapes',shapes.size,'words/puzzle',(words/tot).toFixed(1),'distinct words used',use.size,'top repeats',counts.slice(0,5).join(','));
}
const p=G.make(13,20261212);const g=p.rows.map(r=>r.split('').map(c=>c==='1'?'·':' '));
for(const e of p.entries){const w=kvInternal(e.s);for(let k=0;k<w.length;k++)g[e.r+(e.d==='D'?k:0)][e.c+(e.d==='A'?k:0)]=w[k];}
console.log(g.map(r=>r.join(' ')).join('\n'));console.log(p.entries.slice(0,6).map(e=>e.s+': '+e.q).join('\n'));
