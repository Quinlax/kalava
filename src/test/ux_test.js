// Interaction checks on the hosted (installable) build: Back button, sheets, scroll restore, settings, transfer code, install card.
const { chromium, devices } = require('/opt/npm-tools/node_modules/playwright');
const url='http://localhost:8765/';
(async()=>{
  const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
  const ctx=await browser.newContext({...devices['iPhone 13'],colorScheme:'light'});
  const page=await ctx.newPage();const errs=[];page.on('pageerror',e=>errs.push(e.message));page.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
  await page.goto(url);await page.waitForTimeout(1200);
  console.log('ios install card:',JSON.stringify(await page.evaluate(()=>({shown:!$('inst').hidden,text:$('inst').textContent}))));
  await page.screenshot({path:'shots/u01-ios-home.png'});
  await page.click('#instX');await page.waitForTimeout(200);
  console.log('card dismissed:',await page.evaluate(()=>$('inst').hidden&&S.instX===1));
  // scroll restore + back button
  await page.evaluate(()=>window.scrollTo(0,900));await page.waitForTimeout(200);
  const y0=await page.evaluate(()=>window.scrollY);
  await page.locator('#wall .sw').nth(3).click();await page.waitForTimeout(700);
  console.log('opened:',await page.evaluate(()=>location.hash+' how='+!$('sheet').hidden+' hist='+history.length));
  await page.goBack();await page.waitForTimeout(400);
  console.log('back #1 (closes how-to):',await page.evaluate(()=>location.hash+' sheet='+!$('sheet').hidden+' game='+!$('game').hidden));
  await page.click('#btnMenu');await page.waitForTimeout(300);await page.goBack();await page.waitForTimeout(400);
  console.log('back #2 (closes menu):',await page.evaluate(()=>location.hash+' sheet='+!$('sheet').hidden+' game='+!$('game').hidden));
  await page.click('#btnList');await page.waitForTimeout(300);await page.screenshot({path:'shots/u02-list.png'});await page.goBack();await page.waitForTimeout(400);
  console.log('back #3 (closes list):',await page.evaluate(()=>location.hash+' list='+$('game').classList.contains('listopen')));
  // menu → settings → close via button, then Back must leave to home in one step
  await page.click('#btnMenu');await page.waitForTimeout(200);await page.click('#mS');await page.waitForTimeout(200);await page.click('#sOk');await page.waitForTimeout(400);
  console.log('after closing settings by button:',await page.evaluate(()=>location.hash+' sheet='+!$('sheet').hidden));
  await page.goBack();await page.waitForTimeout(600);
  console.log('back #4 (home, scroll restored):',await page.evaluate(()=>'home='+!$('home').hidden+' y='+window.scrollY),'was',y0);
  // typing by tapping keys in an endless krossvord, timer toggle, new script
  await page.evaluate(()=>window.scrollTo(0,0));await page.click('.sz[data-new="11"]');await page.waitForTimeout(700);
  const first=await page.evaluate(()=>{const e=curEnt();return {ans:e.ans,q:e.q};});
  for(const ch of first.ans)await page.tap(`.k[data-k="${ch}"]`);
  await page.waitForTimeout(900);
  console.log('typed first word by taps:',await page.evaluate(()=>G.m.ents.filter(e=>e.ok).length),'clock running:',await page.evaluate(()=>G.p.t>=0&&G.started));
  await page.click('#btnMenu');await page.click('#mS');await page.waitForTimeout(200);await page.click('#oK');await page.waitForTimeout(200);
  await page.click('[data-s="new"]');await page.waitForTimeout(300);await page.click('#sOk');await page.waitForTimeout(300);
  console.log('timer hidden + new script:',JSON.stringify(await page.evaluate(()=>({clockHidden:$('clock').hidden,clue:$('ctext').textContent,title:$('gTitle').textContent,keys:[...document.querySelectorAll('.k.sp')].map(k=>k.textContent).join('')}))));
  await page.screenshot({path:'shots/u03-newscript.png'});
  await page.click('#btnMenu');await page.click('#mS');await page.click('[data-s="lat"]');await page.waitForTimeout(200);await page.click('#oK');await page.waitForTimeout(200);
  // transfer code round trip
  await page.evaluate(()=>{$('sheet').scrollTop=9999;});await page.click('#bCopy');await page.waitForTimeout(400);
  const code=await page.evaluate(()=>exportCode());
  console.log('code length:',code.length,'fallback box or toast:',await page.evaluate(()=>!!$('bkOut')||!$('toast').hidden));
  await page.screenshot({path:'shots/u04-settings-bottom.png'});
  const snap=await page.evaluate(()=>JSON.stringify({p:Object.keys(S.p).sort(),st:S.st,gn:S.gn,g:S.g.map(r=>r.id)}));
  const ctx2=await browser.newContext({...devices['Pixel 7'],colorScheme:'dark'});const q=await ctx2.newPage();const errs2=[];q.on('pageerror',e=>errs2.push(e.message));
  await q.goto(url);await q.waitForTimeout(900);
  await q.click('#btnSet');await q.waitForTimeout(200);await q.evaluate(()=>{$('sheet').scrollTop=9999;});await q.click('#bLoad');await q.waitForTimeout(300);
  await q.fill('#bkTa','nonsense');await q.click('#bkGo');await q.waitForTimeout(300);console.log('bad code toast:',await q.evaluate(()=>$('toast').textContent));
  await q.fill('#bkTa',code);await q.screenshot({path:'shots/u05-transfer.png'});await q.click('#bkGo');await q.waitForTimeout(600);
  const snap2=await q.evaluate(()=>JSON.stringify({p:Object.keys(S.p).sort(),st:S.st,gn:S.gn,g:S.g.map(r=>r.id)}));
  console.log('transfer identical:',snap===snap2,'| cards on new device:',await q.evaluate(()=>document.querySelectorAll('#wallG .sw').length));
  // Android install prompt
  console.log('instX not transferred:',await q.evaluate(()=>S.instX===undefined));await q.evaluate(()=>{const e=new Event('beforeinstallprompt');e.prompt=()=>{window.__prompted=1;};window.dispatchEvent(e);});await q.waitForTimeout(300);
  await q.screenshot({path:'shots/u06-android-install.png'});
  await q.click('#instGo');await q.waitForTimeout(200);console.log('android install button -> prompt called:',await q.evaluate(()=>window.__prompted===1));
  console.log('errors:',errs,errs2);
  await browser.close();
})().catch(e=>{console.error(e);process.exit(1);});
