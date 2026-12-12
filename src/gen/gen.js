/* Krossvord generator. Fills a classic lattice template from the clue bank, deterministically from a seed.
   Used in the game as is, and under node for tests. */
'use strict';
function kvRng(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function kvInternal(s){ // display spelling → one character per cell
  s=s.toLowerCase();let o='';
  for(let i=0;i<s.length;i++){const a=s[i],b=s[i+1];
    if(a==='ʼ'||a==='’')continue;
    if((a==='o'||a==='g')&&(b==='ʻ'||b==='‘')){o+=a==='o'?'ö':'ğ';i++;continue;}
    if(a==='s'&&b==='h'){o+='ş';i++;continue;}
    if(a==='c'&&b==='h'){o+='ç';i++;continue;}
    o+=a;}
  return o;
}
function kvMakeGen(BANK,TPL){
  const AB='abdefghijklmnopqrstuvxyzöğşç',CODE={};for(let i=0;i<AB.length;i++)CODE[AB[i]]=i;
  const W=BANK.map(b=>kvInternal(b[0])),N=W.length;
  // index: for every length, a bitset of words per (position, letter)
  const L={};
  W.forEach((w,id)=>{(L[w.length]=L[w.length]||{ids:[]}).ids.push(id);});
  for(const k in L){const o=L[k],n=o.ids.length,nw=(n+31)>>>5;o.n=n;o.nw=nw;o.bits=[];o.tmp=new Uint32Array(nw);o.all=new Uint32Array(nw);
    for(let p=0;p<+k;p++){const row=[];for(let c=0;c<AB.length;c++)row.push(new Uint32Array(nw));o.bits.push(row);}
    o.ids.forEach((id,j)=>{const w=W[id];o.all[j>>>5]|=1<<(j&31);for(let p=0;p<w.length;p++)o.bits[p][CODE[w[p]]][j>>>5]|=1<<(j&31);});}
  // words that give each other away: a clue that mentions another answer
  const byPrefix=new Map();W.forEach((w,id)=>{const key=w.length<=3?w:w.slice(0,4);(byPrefix.get(key)||byPrefix.set(key,[]).get(key)).push(id);});
  const clash=W.map(()=>null),geo=new Uint8Array(N);
  BANK.forEach((b,id)=>{
    if(/viloyat|tuman|Toshkentning|Toshkentdagi|shahri\b/.test(b[1]))geo[id]=1;
    const seen=new Set();
    for(const t0 of b[1].split(/[^A-Za-zʻʼ‘’]+/)){if(t0.length<3)continue;const t=kvInternal(t0);
      for(const key of [t.slice(0,3),t.slice(0,4)]){const c=byPrefix.get(key);if(!c)continue;
        for(const j of c){if(j===id||seen.has(j))continue;const w=W[j];if(w.length<=3?t===w:t.startsWith(w.length>5?w.slice(0,w.length-1):w)){seen.add(j);}}}}
    if(seen.size){clash[id]=[...seen];}
  });
  for(let id=0;id<N;id++)if(clash[id])for(const j of clash[id]){(clash[j]=clash[j]||[]);if(!clash[j].includes(id))clash[j].push(id);}
  function pop(x){x=x-((x>>>1)&0x55555555);x=(x&0x33333333)+((x>>>2)&0x33333333);return(((x+(x>>>4))&0x0F0F0F0F)*0x01010101)>>>24;}
  function rowsOf(hex,n){return hex.split('.').map(h=>parseInt(h,16).toString(2).padStart(n,'0'));}
  function variant(rows,v){const n=rows.length;let r=rows;
    if(v&2){const t=[];for(let c=0;c<n;c++){let s='';for(let q=0;q<n;q++)s+=r[q][c];t.push(s);}r=t;}
    if(v&1)r=r.map(x=>x.split('').reverse().join(''));return r;}
  function slotsOf(rows){const n=rows.length,sl=[];
    for(let r=0;r<n;r++){let c=0;while(c<n){if(rows[r][c]==='1'){const s=c;while(c<n&&rows[r][c]==='1')c++;if(c-s>=2){const cells=[];for(let x=s;x<c;x++)cells.push(r*n+x);sl.push({d:'A',r,c:s,cells});}}else c++;}}
    for(let c=0;c<n;c++){let r=0;while(r<n){if(rows[r][c]==='1'){const s=r;while(r<n&&rows[r][c]==='1')r++;if(r-s>=2){const cells=[];for(let x=s;x<r;x++)cells.push(x*n+c);sl.push({d:'D',r:s,c,cells});}}else r++;}}
    return sl;}
  function fill(rows,rnd,stale,maxNodes){
    const n=rows.length,slots=slotsOf(rows);for(const s of slots)if(!L[s.cells.length])return null;
    const grid=new Int8Array(n*n).fill(-1),cross=[];for(let i=0;i<n*n;i++)cross.push([]);
    slots.forEach((s,si)=>s.cells.forEach(c=>cross[c].push(si)));
    const asg=new Int32Array(slots.length).fill(-1),used=new Set(),pre=new Set(),banned=new Map();let geos=0,nodes=0;
    function cand(si){const s=slots[si],len=s.cells.length,o=L[len],t=o.tmp;t.set(o.all);
      for(let p=0;p<len;p++){const g=grid[s.cells[p]];if(g>=0){const m=o.bits[p][g];for(let k=0;k<o.nw;k++)t[k]&=m[k];}}
      let cnt=0;for(let k=0;k<o.nw;k++)cnt+=pop(t[k]);return cnt;}
    function solve(left){
      if(left===0)return true;if(++nodes>maxNodes)return false;
      let best=-1,bk=1e9;
      for(let si=0;si<slots.length;si++){if(asg[si]>=0)continue;const c=cand(si);if(c===0)return false;const key=c*16-slots[si].cells.length;if(key<bk){bk=key;best=si;}}
      const s=slots[best],len=s.cells.length,o=L[len];cand(best);const list=[];
      for(let k=0;k<o.n;k++)if(o.tmp[k>>>5]&(1<<(k&31))){const id=o.ids[k];list.push([rnd()+(stale?stale(id):0),id]);}
      list.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
      const lim=Math.min(list.length,12);
      for(let q=0;q<lim;q++){const id=list[q][1],w=W[id];
        if(used.has(id)||banned.get(id)>0)continue;
        const px=w.length>=5?w.slice(0,4):null;if(px&&pre.has(px))continue;
        if(geo[id]&&geos>=2)continue;
        const put=[];let ok=true;
        for(let p=0;p<len;p++){const c=s.cells[p];if(grid[c]<0){grid[c]=CODE[w[p]];put.push(c);}}
        asg[best]=id;used.add(id);if(px)pre.add(px);geos+=geo[id];if(clash[id])for(const j of clash[id])banned.set(j,(banned.get(j)||0)+1);
        for(const c of put){for(const sj of cross[c]){if(asg[sj]<0&&cand(sj)===0){ok=false;break;}}if(!ok)break;}
        if(ok&&solve(left-1))return true;
        asg[best]=-1;used.delete(id);if(px)pre.delete(px);geos-=geo[id];if(clash[id])for(const j of clash[id])banned.set(j,banned.get(j)-1);
        for(const c of put)grid[c]=-1;
        if(nodes>maxNodes)return false;
      }
      return false;
    }
    if(!solve(slots.length))return null;
    return slots.map((s,si)=>({d:s.d,r:s.r,c:s.c,id:asg[si]}));
  }
  /* make(size, seed, stale?) → {n, rows, entries:[{d,r,c,s,q}], ids:[…]} or null.
     stale(id) may return a small positive number to push a word down the queue (recently seen words). */
  function make(size,seed,stale){
    const set=TPL[size];if(!set)return null;
    for(let a=0;a<80;a++){
      const rnd=kvRng((seed*2654435761+a*40503+size)|0),hex=set[Math.floor(rnd()*set.length)],rows=variant(rowsOf(hex,size),Math.floor(rnd()*4));
      const got=fill(rows,rnd,stale,2500);
      if(got)return {n:size,rows,ids:got.map(e=>e.id),entries:got.map(e=>({d:e.d,r:e.r,c:e.c,s:BANK[e.id][0],q:BANK[e.id][1]}))};
    }
    return null;
  }
  return {make,words:W,size:N,sizes:Object.keys(TPL).map(Number),_clash:clash,_geo:geo};
}
if(typeof module!=='undefined')module.exports={kvMakeGen,kvRng,kvInternal};
