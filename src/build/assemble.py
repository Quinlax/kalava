"""Assemble index.html from frozen grids + clue files."""
import json,sys,os,re
root='/home/claude/kalava'
IV,BK,IN,PO,CR,SA,EM,TU,TE,AU,MG='#F1E7CF','#17131C','#1B2260','#A8132B','#C2203B','#E8A81C','#0E6F52','#1F9A98','#14777B','#3E1545','#B21B5F'
# One bolt of ikat per krossvord: motif family, palette (0 ground, 1 light outline, 2-4 colours, 5 dark line), seed.
CLOTH={
 'dasturxon':('gul',  [PO,IV,SA,IN,EM,BK],101),
 'toshkent': ('oy',   [IN,IV,TU,SA,CR,'#0D1034'],202),
 'bozor':    ('tumor',[SA,IV,IN,PO,EM,BK],303),
 'toy':      ('abr',  [IV,BK,SA,EM,MG,BK],404),
 'sahna':    ('bodom',[AU,IV,SA,TU,CR,'#1C0A20'],505),
 'xarita':   ('gul',  [TE,IV,IN,SA,CR,'#0B2F33'],606),
 'sport':    ('shona',[EM,IV,SA,MG,IN,'#062B20'],707),
 'maktab':   ('oy',   [IV,IN,CR,SA,EM,BK],808),
 'jonivor':  ('bodom',['#9A3F1C',IV,BK,SA,TU,'#2A0F06'],909),
 'hovli':    ('tumor',[IV,EM,PO,SA,IN,BK],1010),
 'hunar':    ('abr',  ['#213C94',IV,CR,SA,TU,'#0D1034'],1111),
 'fasl':     ('shona',[MG,IV,SA,IN,EM,'#3A0A20'],1212),
}
spec=json.load(open(root+'/content/puzzles.json',encoding='utf-8'))
puzzles=[]; missing=0
for i,sp in enumerate(spec):
    g=json.load(open(root+'/content/grid_%s.json'%sp['theme'],encoding='utf-8'))
    cf=root+'/content/clues_%s.json'%sp['theme']
    clues=json.load(open(cf,encoding='utf-8')) if os.path.exists(cf) else {}
    ents=[]
    for w in g['words']:
        q=clues.get(w['d'])
        if not q: q='['+w['d']+']'; missing+=1
        disp=clues.get('@spell',{}).get(w['d'],w['d'])
        ents.append({'d':w['dir'],'r':w['cells'][0][0],'c':w['cells'][0][1],'s':disp,'q':q})
    puzzles.append({'id':i+1,'title':sp['title'],'n':len(g['rows']),'rows':g['rows'],'cloth':{'fam':CLOTH[sp['theme']][0],'pal':CLOTH[sp['theme']][1],'seed':CLOTH[sp['theme']][2]},'entries':ents})
bank=json.load(open(root+'/gen/bank.json',encoding='utf-8')); tpl=json.load(open(root+'/gen/tpl.json'))
data=json.dumps({'puzzles':puzzles,'bank':bank,'tpl':tpl},ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
gen=open(root+'/gen/gen.js',encoding='utf-8').read().split("if(typeof module!=='undefined')")[0].replace("'use strict';\n",'')
html=open(root+'/app/template.html',encoding='utf-8').read()
assert '/*__GEN__*/' in html and '/*__DATA__*/null' in html
html=html.replace('/*__GEN__*/',gen).replace('/*__DATA__*/null',data)
open(root+'/app/index.html','w',encoding='utf-8').write(html)
print('bank',len(bank),'puzzles',len(puzzles),'missing clues',missing,'bytes',len(html.encode()))
