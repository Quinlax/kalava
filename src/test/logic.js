const {newPage,chromium}=require('./shot.js');
const fs=require('fs');
(async()=>{
  const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
  const url='file:///home/claude/kalava/app/index.html';
  const page=await newPage(browser,{viewport:{width:390,height:780},deviceScaleFactor:1,hasTouch:true,isMobile:true});
  await page.goto(url);
  // 1. data integrity: answers vs frozen grids, crossings
  const spec=JSON.parse(fs.readFileSync('/home/claude/kalava/content/puzzles.json','utf8'));
  const grids=spec.map(s=>JSON.parse(fs.readFileSync('/home/claude/kalava/content/grid_'+s.theme+'.json','utf8')));
  const res=await page.evaluate((grids)=>{
    const out=[];
    DATA.puzzles.forEach((pz,pi)=>{
      const m=buildModel(pz);const g=grids[pi];let bad=0;const cellLetter={};
      m.ents.forEach((e,ei)=>{
        if(e.ans!==g.words[ei].w){bad++;out.push('ANS MISMATCH '+pz.title+' '+e.s+' -> '+e.ans+' vs '+g.words[ei].w);}
        e.cells.forEach((ci,j)=>{if(cellLetter[ci]&&cellLetter[ci]!==e.ans[j]){bad++;out.push('CROSS MISMATCH '+pz.title+' '+e.s);}cellLetter[ci]=e.ans[j];});
      });
      const white=m.cells.filter(c=>!c.blk).length;
      out.push(pz.title+': entries '+m.ents.length+', white '+white+', covered '+Object.keys(cellLetter).length+', bad '+bad+', nums '+Math.max(...m.cells.map(c=>c.num)));
    });
    return out;
  },grids);
  console.log(res.join('\n'));
  // 2. play puzzle 1 through real key presses (on-screen keyboard), with a wrong letter + backspace, hint, check
  await page.evaluate(()=>{S.seenHow=true;go(1);});await page.waitForTimeout(400);
  const tap=async k=>{await page.dispatchEvent('.k[data-k="'+k+'"]','pointerdown');};
  let st=await page.evaluate(()=>({cur:G.cur,dir:G.dir,ans:curEnt().ans}));
  await tap('x');await tap('back'); // wrong then erase: after typing cursor advanced; back should clear previous
  let f0=await page.evaluate(()=>G.p.f.trim().length);
  console.log('after wrong+back filled cells:',f0,'(expect 0)');
  for(const ch of st.ans)await tap(ch);
  await page.waitForTimeout(300);
  let s1=await page.evaluate(()=>({ok:G.m.ents[0].ok,cur:G.cur,num:curEnt().num,dir:G.dir,wov:document.querySelectorAll('.c.wov').length}));
  console.log('first word typed:',JSON.stringify(s1));
  // hint: reveal letter and word
  await page.click('#btnMenu');await page.click('#mL');await page.waitForTimeout(200);
  await page.click('#btnMenu');await page.click('#mW');await page.waitForTimeout(300);
  let s2=await page.evaluate(()=>({h:G.p.h,okCount:G.m.ents.filter(e=>e.ok).length,rev:document.querySelectorAll('.c.rev').length}));
  console.log('after hints:',JSON.stringify(s2));
  // wrong letter + check
  await page.evaluate(()=>{const e=G.m.ents.find(e=>!e.ok);select(e.cells.find(i=>G.p.f[i]===' '),e.d);});
  const want=await page.evaluate(()=>{const e=curEnt();return e.ans[e.cells.indexOf(G.cur)];});
  await tap(want==='q'?'z':'q');
  await page.click('#btnMenu');await page.click('#mC');await page.waitForTimeout(200);
  console.log('check errors -> bad cells:',await page.evaluate(()=>document.querySelectorAll('.c.bad').length),'toast:',await page.evaluate(()=>$('toast').textContent));
  // reload: state persists
  await page.waitForTimeout(400);await page.reload();await page.waitForTimeout(500);
  let s3=await page.evaluate(()=>({hash:location.hash,filled:G?G.p.f.trim().length:-1,h:G?G.p.h:-1,ok:G?G.m.ents.filter(e=>e.ok).length:-1,t:G?G.p.t:-1}));
  console.log('after reload:',JSON.stringify(s3));
  // physical keyboard with digraph typing: find an entry containing ş/ç/ö/ğ
  const dg=await page.evaluate(()=>{const e=G.m.ents.find(e=>!e.ok&&/[şçöğ]/.test(e.ans));if(!e)return null;for(const i of e.cells){if(!locked(i))setFill(i,'');}select(e.cells.find(i=>!locked(i)),e.d);return {ans:e.ans,idx:G.m.ents.indexOf(e),start:e.cells.indexOf(G.cur)};});
  if(dg){
    const map={'ş':'sh','ç':'ch','ö':"o'",'ğ':"g'"};
    const e=await page.evaluate(i=>G.m.ents[i].cells.map(c=>locked(c)),dg.idx);
    let typed='';for(let j=0;j<dg.ans.length;j++){if(e[j])continue;const ch=dg.ans[j];typed+=map[ch]||ch;}
    await page.keyboard.type(typed,{delay:15});await page.waitForTimeout(300);
    console.log('physical typing "'+typed+'" for',dg.ans,'-> ok:',await page.evaluate(i=>G.m.ents[i].ok,dg.idx));
  }
  // 3. finish all puzzles quickly and check done state + share text + home
  for(let id=1;id<=12;id++){
    await page.evaluate(id=>go(id),id);await page.waitForTimeout(350);
    await page.evaluate(()=>{for(const e of G.m.ents){for(let j=0;j<e.cells.length;j++){if(G.p.done)return;if(!locked(e.cells[j])){select(e.cells[j],e.d);put(e.ans[j]);}}}});
    await page.waitForTimeout(3100);
    const d=await page.evaluate(()=>({done:G.p.done,sheet:!$('sheet').hidden,title:$('sheet').querySelector('h2')?$('sheet').querySelector('h2').textContent:'',wov:document.querySelectorAll('.c.wov').length,white:G.m.cells.filter(c=>!c.blk).length}));
    console.log('puzzle',id,JSON.stringify(d));
  }
  await page.evaluate(()=>go(''));await page.waitForTimeout(300);
  console.log('home statuses:',await page.evaluate(()=>[...document.querySelectorAll('.sws')].map(e=>e.textContent)));
  // strict mode + new script
  await page.evaluate(()=>{S.confirm=false;S.script='new';delete S.p[2];go(2);});await page.waitForTimeout(400);
  await page.evaluate(()=>{const e=G.m.ents[0];for(let j=0;j<e.cells.length;j++){select(e.cells[j],e.d);put(e.ans[j]);}});
  console.log('strict mode: woven after first word =',await page.evaluate(()=>document.querySelectorAll('.c.wov').length),'(expect 0); clue:',await page.evaluate(()=>$('ctext').textContent),'| keys:',await page.evaluate(()=>[...document.querySelectorAll('.k')].slice(-4).map(k=>k.textContent).join(' ')));
  console.log('errors:',page._errs);
  await browser.close();
})().catch(e=>{console.error(e);process.exit(1);});
