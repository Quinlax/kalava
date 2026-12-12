// Daily and endless play, end to end, in the real page.
const {newPage,chromium}=require('./shot.js');
const url='file:///home/claude/kalava/app/index.html';
const solve=page=>page.evaluate(()=>{for(const e of G.m.ents){for(let j=0;j<e.cells.length;j++){if(G.p.done)return;if(!locked(e.cells[j])){select(e.cells[j],e.d);put(e.ans[j]);}}}});
(async()=>{
  const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
  const page=await newPage(browser,{viewport:{width:390,height:780},deviceScaleFactor:2,hasTouch:true,isMobile:true,colorScheme:'light'});
  await page.goto(url);await page.waitForTimeout(1200);
  console.log('home:',JSON.stringify(await page.evaluate(()=>({feat:$('feat').textContent,sizes:[...document.querySelectorAll('.sz')].map(b=>b.textContent),themed:document.querySelectorAll('#wall .sw').length,gen:document.querySelectorAll('#wallG .sw').length,heads:[$('hEnd').textContent,$('hTh').textContent],stat:$('btnStat').textContent}))));
  await page.screenshot({path:'shots/g01-home.png'});
  await page.screenshot({path:'shots/g01-home-full.png',fullPage:true});
  // endless 9×9
  await page.click('.sz[data-new="9"]');await page.waitForTimeout(700);
  console.log('endless open:',JSON.stringify(await page.evaluate(()=>({hash:location.hash,n:G.m.n,ents:G.m.ents.length,title:$('gTitle').textContent,no:$('gNo').textContent,how:!$('sheet').hidden}))));
  await page.click('#hOk');await page.waitForTimeout(300);
  await page.evaluate(()=>{const es=G.m.ents;es.forEach((e,k)=>{if(k%3===0){for(let j=0;j<e.cells.length;j++){if(!locked(e.cells[j])){select(e.cells[j],e.d);put(e.ans[j]);}}}});});
  await page.waitForTimeout(900);await page.screenshot({path:'shots/g02-nine.png'});
  await page.click('#btnMenu');await page.waitForTimeout(300);await page.screenshot({path:'shots/g03-menu.png'});
  await page.click('#mF');await page.waitForTimeout(300);
  console.log('flag:',JSON.stringify(await page.evaluate(()=>({flags:S.flags.length,toast:$('toast').textContent}))));
  await solve(page);await page.waitForTimeout(3300);
  console.log('endless done:',JSON.stringify(await page.evaluate(()=>({done:G.p.done,sheet:!$('sheet').hidden,sub:$('sheet').querySelector('.rsub').textContent,btns:[...document.querySelectorAll('#sheet .act')].map(b=>b.textContent),st:S.st}))));
  await page.screenshot({path:'shots/g04-result.png'});
  console.log('share text:\n'+await page.evaluate(()=>shareText()));
  await page.click('#aNew');await page.waitForTimeout(700);
  console.log('second endless:',JSON.stringify(await page.evaluate(()=>({hash:location.hash,n:G.m.n,g:S.g.length,recent:S.recent.length}))));
  // 13 and 11, left unfinished
  await page.click('#btnBack');await page.waitForTimeout(400);
  await page.click('.sz[data-new="13"]');await page.waitForTimeout(600);
  await page.evaluate(()=>{const e=G.m.ents[0];for(let j=0;j<e.cells.length;j++){select(e.cells[j],e.d);put(e.ans[j]);}});
  await page.waitForTimeout(700);await page.screenshot({path:'shots/g05-thirteen.png'});
  await page.click('#btnBack');await page.waitForTimeout(500);
  // daily
  await page.click('#feat');await page.waitForTimeout(700);
  console.log('daily open:',JSON.stringify(await page.evaluate(()=>({hash:location.hash,n:G.m.n,ents:G.m.ents.length,title:$('gTitle').textContent,no:$('gNo').textContent,first:G.m.ents[0].s}))));
  await page.evaluate(()=>{const es=G.m.ents;es.forEach((e,k)=>{if(k%2===0){for(let j=0;j<e.cells.length;j++){if(!locked(e.cells[j])){select(e.cells[j],e.d);put(e.ans[j]);}}}});});
  await page.waitForTimeout(800);await page.screenshot({path:'shots/g06-daily.png'});
  await solve(page);await page.waitForTimeout(3300);await page.screenshot({path:'shots/g07-daily-result.png'});
  console.log('daily done:',JSON.stringify(await page.evaluate(()=>({st:S.st,streak:streakNow(),share:shareText().split('\n').slice(0,3)}))));
  await page.click('#aAll');await page.waitForTimeout(700);await page.screenshot({path:'shots/g08-home-after.png',fullPage:true});
  await page.click('#btnStat');await page.waitForTimeout(300);await page.screenshot({path:'shots/g09-stats.png'});await page.click('#stOk');
  await page.click('#btnSet');await page.waitForTimeout(300);await page.screenshot({path:'shots/g10-settings.png',fullPage:false});
  await page.evaluate(()=>{$('sheet').scrollTop=9999;});await page.waitForTimeout(200);await page.screenshot({path:'shots/g10b-settings.png'});await page.click('#sOk');
  // the same daily for everyone: regenerate from scratch in a clean page and compare
  const firstWords=await page.evaluate(()=>S.g.find(r=>r.k==='d').e.map(e=>e[3]).join(','));
  const p2=await newPage(browser,{viewport:{width:390,height:780}});await p2.goto('about:blank');
  const ctx2=await browser.newContext();const q=await ctx2.newPage();await q.route('**/cdn.jsdelivr.net/**',r=>r.abort());await q.goto(url);await q.waitForTimeout(500);
  const again=await q.evaluate(()=>{const r=dailyRec(today());return r.e.map(e=>e[3]).join(',');});
  console.log('daily identical on a clean device:',again===firstWords);
  // reload: everything still there
  await page.reload();await page.waitForTimeout(900);
  console.log('after reload:',JSON.stringify(await page.evaluate(()=>({g:S.g.map(r=>r.id+':'+(S.p[r.id]?(S.p[r.id].done?'done':'part'):'new')),featBtn:$('feat').querySelector('.fgo').className,cards:document.querySelectorAll('#wallG .sw').length}))));
  // tomorrow: a new daily, and the streak grows
  await page.evaluate(()=>{const t=today();window.__t=t;const d=new Date(Math.floor(t/10000),Math.floor(t/100)%100-1,t%100+1);window.today=()=>ymd(d);renderHome();});
  await page.waitForTimeout(300);await page.click('#feat');await page.waitForTimeout(600);await solve(page);await page.waitForTimeout(3300);
  console.log('next day:',JSON.stringify(await page.evaluate(()=>({hash:location.hash,st:S.st,streak:streakNow()}))));
  await page.click('#aAll');await page.waitForTimeout(600);await page.screenshot({path:'shots/g11-home-streak.png'});
  // skip two days: streak resets to 1 after solving
  await page.evaluate(()=>{const t=today();const d=new Date(Math.floor(t/10000),Math.floor(t/100)%100-1,t%100+3);window.today=()=>ymd(d);renderHome();});
  console.log('after a gap, streak shown:',await page.evaluate(()=>streakNow()));
  await page.click('#feat');await page.waitForTimeout(600);await solve(page);await page.waitForTimeout(3300);
  console.log('gap day solved:',JSON.stringify(await page.evaluate(()=>S.st)));
  await page.click('#aAll');await page.waitForTimeout(400);
  // make many endless puzzles: pruning and storage size
  const many=await page.evaluate(()=>{const t0=performance.now();for(let i=0;i<40;i++){const size=[9,11,13][i%3];const recent=new Set(S.recent),W=gen().words;const r=record('g',size,1000+i,id=>recent.has(W[id])?.55:0);S.gn++;r.no=S.gn;r.id='g'+S.gn;S.g.push(r);
      if(i%2===0){const pz=puzzleOf(r);const m=buildModel(pz);let f=' '.repeat(r.n*r.n).split('');for(const e of m.ents)e.cells.forEach((c,j)=>f[c]=e.ans[j]);S.p[r.id]={f:f.join(''),t:100,h:0,k:0,done:true,rv:[]};}
      prune();}
    return {ms:Math.round(performance.now()-t0),g:S.g.length,kinds:S.g.map(r=>r.id).join(' '),bytes:JSON.stringify(S).length,pkeys:Object.keys(S.p).length};});
  console.log('after 40 more:',JSON.stringify(many));
  await page.evaluate(()=>{save();renderHome();});await page.waitForTimeout(900);await page.screenshot({path:'shots/g12-home-many.png',fullPage:true});
  console.log('errors:',page._errs);
  // dark + desktop
  const d=await newPage(browser,{viewport:{width:390,height:780},deviceScaleFactor:2,hasTouch:true,isMobile:true,colorScheme:'dark'});
  await d.goto(url);await d.waitForTimeout(1000);await d.screenshot({path:'shots/g13-home-dark.png',fullPage:true});
  const w=await newPage(browser,{viewport:{width:1280,height:800},deviceScaleFactor:1,colorScheme:'light'});
  await w.goto(url);await w.waitForTimeout(1000);await w.screenshot({path:'shots/g14-home-desk.png'});
  await w.click('.sz[data-new="11"]');await w.waitForTimeout(600);await w.click('#hOk');await w.waitForTimeout(300);await w.screenshot({path:'shots/g15-desk-11.png'});
  console.log('errors dark/desk:',d._errs,w._errs);
  await browser.close();
})().catch(e=>{console.error(e);process.exit(1);});
