"""Build the installable (PWA) package from app/index.html."""
import re, shutil, os, json, zipfile, hashlib
root='/home/claude/kalava'; out=root+'/pwa/kalava'
shutil.rmtree(out,ignore_errors=True); os.makedirs(out+'/fonts'); os.makedirs(out+'/icons')
s=open(root+'/app/index.html',encoding='utf-8').read()
fd=root+'/fontsv2/node_modules/@fontsource-variable/'
FONTS=(('piazzolla','5.3.0','piazzolla-latin-opsz-normal.woff2'),('piazzolla','5.3.0','piazzolla-latin-ext-opsz-normal.woff2'),
       ('onest','5.3.1','onest-latin-wght-normal.woff2'),('onest','5.3.1','onest-latin-ext-wght-normal.woff2'))
for pkg,ver,f in FONTS:
    assert json.load(open(fd+pkg+'/package.json'))['version']==ver
    shutil.copy(fd+pkg+'/files/'+f,out+'/fonts/'+f)
    url='https://cdn.jsdelivr.net/npm/@fontsource-variable/%s@%s/files/%s'%(pkg,ver,f)
    assert url in s,url; s=s.replace(url,'fonts/'+f)
for pkg in ('piazzolla','onest'):
    lic=fd+pkg+'/LICENSE'
    if os.path.exists(lic): shutil.copy(lic,out+'/fonts/LICENSE-%s.txt'%pkg.capitalize())
assert 'cdn.jsdelivr.net' not in s
a='<meta name="viewport" content="width=device-width, initial-scale=1">'
assert a in s
s=s.replace(a,'<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">')
s=re.sub(r'<meta name="claude:search" content="[^"]*">\n','',s)
head='''<script>window.KALAVA_APP=1;</script>
<meta name="description" content="Kalava: oʻzbekcha krossvordlar. Har kuni yangi krossvord, cheksiz toʻplam, internetsiz ham ishlaydi.">
<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#ECEBF1" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0C0F2E" media="(prefers-color-scheme: dark)">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="Kalava">
<link rel="apple-touch-icon" href="icons/icon-180.png">
<link rel="icon" type="image/png" sizes="192x192" href="icons/icon-192.png">
<style>
/* installed app: keep clear of the notch and the home indicator */
#home{padding-top:calc(20px + env(safe-area-inset-top));padding-left:calc(16px + env(safe-area-inset-left));padding-right:calc(16px + env(safe-area-inset-right));padding-bottom:calc(56px + env(safe-area-inset-bottom))}
.top{padding-top:calc(6px + env(safe-area-inset-top))}
.kb{padding-bottom:calc(10px + env(safe-area-inset-bottom))}
.sheet{padding-bottom:calc(24px + env(safe-area-inset-bottom))}
#game.listopen .lists{padding-top:env(safe-area-inset-top);padding-bottom:calc(28px + env(safe-area-inset-bottom))}
</style>
'''
s=s.replace('</title>\n','</title>\n'+head,1)
sw_reg="\n<script>if('serviceWorker' in navigator){window.addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{});});}</script>\n</body>"
s=s.replace('\n</body>',sw_reg,1)
open(out+'/index.html','w',encoding='utf-8').write(s)
ver=hashlib.sha1(s.encode()).hexdigest()[:10]
manifest={"name":"Kalava","short_name":"Kalava","description":"Oʻzbekcha krossvordlar","lang":"uz","id":"./","start_url":"./","scope":"./","categories":["games","education"],"display":"standalone","orientation":"portrait","background_color":"#ECEBF1","theme_color":"#ECEBF1",
 "icons":[{"src":"icons/icon-192.png","sizes":"192x192","type":"image/png"},{"src":"icons/icon-512.png","sizes":"512x512","type":"image/png"},{"src":"icons/icon-maskable-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]}
json.dump(manifest,open(out+'/manifest.webmanifest','w',encoding='utf-8'),ensure_ascii=False,indent=1)
sw='''// Kalava offline cache. Bump happens automatically: the version below changes with every build.
const CACHE='kalava-%s';
const SHELL=['./','index.html','manifest.webmanifest',__FONTS__,'icons/icon-180.png','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
  // page: network first (so new puzzles arrive), cache when offline; everything else: cache first
  if(req.mode==='navigate'){e.respondWith(fetch(req).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put('index.html',cp));return r;}).catch(()=>caches.match('index.html')));return;}
  e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp));return r;})));
});
''' % ver
sw=sw.replace("__FONTS__",",".join("'fonts/%s'"%f for _,_,f in FONTS)).replace("['./','index.html','manifest.webmanifest',,","['./','index.html','manifest.webmanifest',")
assert '__FONTS__' not in sw
open(out+'/sw.js','w',encoding='utf-8').write(sw)
print('pwa build',ver,len(s.encode()),'bytes html')
