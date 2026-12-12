// App icons: an ivory tile with a serif K, lying on pomegranate ikat. Drawn with the game's own cloth generator.
const {newPage,chromium}=require('./shot.js');
const fs=require('fs');
(async()=>{
  const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
  const page=await newPage(browser,{viewport:{width:600,height:600},deviceScaleFactor:1});
  await page.goto('file:///home/claude/kalava/app/index.html');await page.waitForTimeout(600);
  for(const [name,size,pad] of [['icon-180',180,false],['icon-192',192,false],['icon-512',512,false],['icon-maskable-512',512,true]]){
    const url=await page.evaluate(async([S,pad])=>{
      await document.fonts.load('800 100px Piazzolla','K');
      const big=1024,c=document.createElement('canvas');
      ikat(c,{fam:'gul',pal:['#A8132B','#F1E7CF','#E8A81C','#1B2260','#0E6F52','#17131C'],seed:404,rep:1.02,nb:34},big,big);
      const x=c.getContext('2d'),t=big*(pad?.4:.48),o=(big-t)/2,r=t*.2;
      x.save();x.shadowColor='rgba(10,6,20,.55)';x.shadowBlur=big*.05;x.shadowOffsetY=big*.022;
      x.fillStyle='#FBF6EA';x.beginPath();x.roundRect(o,o,t,t,r);x.fill();x.restore();
      x.fillStyle='rgba(0,0,0,.10)';x.beginPath();x.roundRect(o,o+t-t*.035,t,t*.035,[0,0,r,r]);x.fill();
      x.fillStyle='#181C48';x.font='800 '+Math.round(t*.74)+'px Piazzolla';x.textAlign='center';x.textBaseline='alphabetic';
      const m=x.measureText('K'),h=m.actualBoundingBoxAscent;
      x.fillText('K',big/2,big/2+h/2);
      const out=document.createElement('canvas');out.width=out.height=S;const y=out.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(c,0,0,S,S);
      return out.toDataURL('image/png');
    },[size,pad]);
    fs.writeFileSync('/home/claude/kalava/pwa/icons-src/'+name+'.png',Buffer.from(url.split(',')[1],'base64'));
  }
  console.log('icons done',page._errs);
  await browser.close();
})().catch(e=>{console.error(e);process.exit(1);});
