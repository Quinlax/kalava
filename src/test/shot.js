const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const fs=require('fs'), path=require('path');
const FD='/home/claude/kalava/fonts/node_modules/@fontsource-variable/roboto-flex/files/';
const css=`@font-face{font-family:'Roboto Flex';font-style:normal;font-weight:100 1000;font-stretch:25% 151%;src:url(https://fonts.gstatic.com/local/latin.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;}
@font-face{font-family:'Roboto Flex';font-style:normal;font-weight:100 1000;font-stretch:25% 151%;src:url(https://fonts.gstatic.com/local/latin-ext.woff2) format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF;}`;
async function newPage(browser,opts){
  const ctx=await browser.newContext(opts);
  await ctx.route('**/cdn.jsdelivr.net/npm/@fontsource-variable/**',r=>{const m=/@fontsource-variable\/([a-z0-9-]+)@[^/]+\/files\/(.+)$/.exec(r.request().url());const f='/home/claude/kalava/fontsv2/node_modules/@fontsource-variable/'+m[1]+'/files/'+m[2];if(!fs.existsSync(f)){console.log('MISSING FONT',f);return r.abort();}r.fulfill({contentType:'font/woff2',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync(f)});});
  await ctx.route('**/fonts.gstatic.com/local/**',r=>{const f=r.request().url().includes('latin-ext')?'roboto-flex-latin-ext-full-normal.woff2':'roboto-flex-latin-full-normal.woff2';r.fulfill({contentType:'font/woff2',body:fs.readFileSync(FD+f)});});
  const page=await ctx.newPage();
  const errs=[];page.on('console',m=>{if(m.type()==='error')errs.push(m.text());});page.on('pageerror',e=>errs.push('PAGEERROR '+e.message));
  page._errs=errs;return page;
}
module.exports={newPage,chromium};
if(require.main===module){(async()=>{
  const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
  const url='file:///home/claude/kalava/app/index.html';
  const which=process.argv[2]||'all';
  // phone, light
  let page=await newPage(browser,{viewport:{width:390,height:780},deviceScaleFactor:2,hasTouch:true,isMobile:true,colorScheme:'light'});
  await page.goto(url);await page.waitForTimeout(700);
  await page.screenshot({path:'shots/01-home.png'});
  await page.click('.sw');await page.waitForTimeout(400);
  await page.screenshot({path:'shots/02-how.png'});
  await page.click('#hOk');await page.waitForTimeout(300);
  await page.screenshot({path:'shots/03-game.png'});
  // type the first across answer with on-screen keys
  const first=await page.evaluate(()=>{const e=curEnt();return e.ans;});
  for(const ch of first){await page.dispatchEvent('.k[data-k="'+ch+'"]','pointerdown');await page.waitForTimeout(40);}
  await page.waitForTimeout(700);
  // solve about half
  await page.evaluate(()=>{const es=G.m.ents;for(let k=0;k<es.length;k+=2){const e=es[k];for(let j=0;j<e.cells.length;j++){select(e.cells[j],e.d);if(!locked(e.cells[j]))put(e.ans[j]);}}select(G.m.ents[3].cells[0],G.m.ents[3].d);});
  await page.waitForTimeout(900);
  await page.screenshot({path:'shots/04-half.png'});
  await page.click('#btnList');await page.waitForTimeout(300);await page.screenshot({path:'shots/05-list.png'});
  await page.click('#btnListX');await page.click('#btnMenu');await page.waitForTimeout(300);await page.screenshot({path:'shots/06-menu.png'});
  await page.click('#mS');await page.waitForTimeout(300);await page.screenshot({path:'shots/07-settings.png'});
  await page.click('#sOk');
  await page.evaluate(()=>{const es=G.m.ents;for(const e of es){for(let j=0;j<e.cells.length;j++){if(G.p.done)return;select(e.cells[j],e.d);if(!locked(e.cells[j]))put(e.ans[j]);}}});
  await page.waitForTimeout(1500);await page.screenshot({path:"shots/08a-cele.png"});await page.waitForTimeout(1000);await page.screenshot({path:"shots/08b-bare.png"});await page.waitForTimeout(1000);
  await page.screenshot({path:'shots/08-result.png'});
  const share=await page.evaluate(()=>shareText());
  console.log('SHARE TEXT:\n'+share);
  await page.click('#aAll');await page.waitForTimeout(400);await page.screenshot({path:'shots/09-home-done.png'});
  console.log('errors phone:',page._errs);
  // dark + new script
  page=await newPage(browser,{viewport:{width:390,height:780},deviceScaleFactor:2,hasTouch:true,isMobile:true,colorScheme:'dark'});
  await page.goto(url);await page.evaluate(()=>{S.script='new';S.seenHow=true;});await page.evaluate(()=>go(1));await page.waitForTimeout(500);
  await page.evaluate(()=>{const es=G.m.ents;for(let k=1;k<es.length;k+=3){const e=es[k];for(let j=0;j<e.cells.length;j++){select(e.cells[j],e.d);if(!locked(e.cells[j]))put(e.ans[j]);}}});
  await page.waitForTimeout(900);await page.screenshot({path:'shots/10-dark-new.png'});
  console.log('errors dark:',page._errs);
  // desktop
  page=await newPage(browser,{viewport:{width:1280,height:800},deviceScaleFactor:1,colorScheme:'light'});
  await page.goto(url);await page.evaluate(()=>{S.seenHow=true;go(1);});await page.waitForTimeout(500);
  await page.keyboard.type('den');await page.waitForTimeout(300);
  await page.screenshot({path:'shots/11-desktop.png'});
  console.log('errors desktop:',page._errs);
  await browser.close();
})().catch(e=>{console.error(e);process.exit(1);});}
