// Random play on generated krossvords: thousands of taps, keys, hints and setting changes. Nothing may throw; state must stay sane.
const {newPage,chromium}=require('./shot.js');
(async()=>{
  const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
  const page=await newPage(browser,{viewport:{width:375,height:700},deviceScaleFactor:1,hasTouch:true,isMobile:true});
  await page.goto('file:///home/claude/kalava/app/index.html');await page.waitForTimeout(600);
  const res=await page.evaluate(async()=>{
    const sleep=ms=>new Promise(r=>setTimeout(r,ms));let seed=12345;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};
    S.seenHow=true;const log=[];let acts=0;
    for(let round=0;round<18;round++){
      const size=[9,11,13][round%3];
      if(round%6===5){go('d'+today());}else newEndless(size);
      await sleep(60);
      if(!G){log.push('no game in round '+round);continue;}
      S.confirm=round%4!==3;S.script=round%5===4?'new':'lat';applyAll();
      const n=G.m.n,keys='abdefghijklmnopqrstuvxyzöğşç';
      for(let i=0;i<350;i++){acts++;const x=rnd();
        if(x<.30){const cells=[...document.querySelectorAll('#grid .c')];cells[Math.floor(rnd()*cells.length)].click();}
        else if(x<.62){put(keys[Math.floor(rnd()*keys.length)]);}
        else if(x<.70){const e=curEnt();if(e){const j=e.cells.indexOf(G.cur);if(j>=0)put(e.ans[j]);}}
        else if(x<.78){back();}
        else if(x<.84){stepClue(rnd()<.5?1:-1);}
        else if(x<.88){moveBy(rnd()<.5?1:-1,0);moveBy(0,rnd()<.5?1:-1);}
        else if(x<.91){$('cbody').click();}
        else if(x<.935){$('btnMenu').click();const b=['mL','mW','mC','mF'][Math.floor(rnd()*4)];if($(b))$(b).click();else closeSheet();}
        else if(x<.95){$('btnList').click();const li=document.querySelectorAll('#lists li');li[Math.floor(rnd()*li.length)].click();}
        else if(x<.96){openSettings();const b=['oC','oK'][Math.floor(rnd()*2)];$(b).click();closeSheet();}
        else if(x<.965){document.dispatchEvent(new KeyboardEvent('keydown',{key:['Tab','Enter','ArrowLeft','ArrowUp',' ','Backspace',"'",'h','c','s','o','g'][Math.floor(rnd()*12)],bubbles:true}));}
        if(!G){log.push('lost game');break;}
        // invariants
        if(G.p.f.length!==n*n){log.push('fill length');break;}
        if(G.cur<0||G.m.cells[G.cur].blk){log.push('cursor on a block');break;}
        for(const e of G.m.ents){if(e.ok&&!entFilledOK(e)){log.push('ok flag on a wrong word '+e.s);break;}}
        if(G.p.done)break;
      }
      // then finish it properly
      if(G&&!G.p.done){S.confirm=true;applyAll();for(const e of G.m.ents){for(let j=0;j<e.cells.length;j++){if(G.p.done)break;if(!locked(e.cells[j])){select(e.cells[j],e.d);put(e.ans[j]);}}}}
      if(!G||!G.p.done)log.push('not finished in round '+round+' '+(G&&G.pz.id));
      await sleep(30);closeSheet();go('');await sleep(40);
    }
    await sleep(3200);
    return {acts,log,st:S.st,g:S.g.length,bytes:JSON.stringify(S).length,home:!$('home').hidden,cards:document.querySelectorAll('#wallG .sw').length};
  });
  console.log(JSON.stringify(res));console.log('errors:',page._errs);
  // small and odd screens
  for(const [name,w,h] of [['small',320,568],['landscape',844,390],['tablet',768,1024]]){
    const p=await newPage(browser,{viewport:{width:w,height:h},deviceScaleFactor:2,hasTouch:true,isMobile:true});
    await p.goto('file:///home/claude/kalava/app/index.html');await p.waitForTimeout(900);
    const ov=await p.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+1);
    await p.screenshot({path:'shots/s-'+name+'-home.png'});
    await p.evaluate(()=>{S.seenHow=true;go(4);});await p.waitForTimeout(600);
    await p.evaluate(()=>{const es=G.m.ents;es.forEach((e,k)=>{if(k%3===0){for(let j=0;j<e.cells.length;j++){if(!locked(e.cells[j])){select(e.cells[j],e.d);put(e.ans[j]);}}}});});
    await p.waitForTimeout(900);await p.screenshot({path:'shots/s-'+name+'-game.png'});
    console.log(name,'home overflows sideways:',ov,'| cell px:',await p.evaluate(()=>$('tray').style.getPropertyValue('--cs')),'errors',p._errs);
  }
  await browser.close();
})().catch(e=>{console.error(e);process.exit(1);});
