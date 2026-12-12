"""Build the universal clue bank: old themed clues + the new batches. Runs the quality checks."""
import json,re,sys,collections
pool=json.load(open('build/pool.json'))
def internal(s):
    s=s.lower().replace('ʼ','').replace('’','')
    s=re.sub('o[ʻ‘]','ö',s);s=re.sub('g[ʻ‘]','ğ',s);s=s.replace('sh','ş').replace('ch','ç');return s
bank={}   # internal -> [display, clue]
old=json.load(open('gen/old_clues.json'))
OVERRIDE={'savol':'Javobdan oldin keladi. Oxiriga soʻroq belgisi qoʻyiladi.'}
for k,(d,q,th) in old.items(): bank[k]=[d,OVERRIDE.get(k,q)]
problems=[]
for f in ('c1','c2','c3','c4','c5'):
    try: lines=open('gen/%s.txt'%f,encoding='utf-8').read().split('\n')
    except FileNotFoundError: continue
    for ln in lines:
        if not ln.strip(): continue
        if ' = ' not in ln: problems.append('BAD LINE '+ln); continue
        d,q=ln.split(' = ',1); d=d.strip(); q=q.strip(); k=internal(d)
        if k in bank: problems.append('DUP %s (%s)'%(d,f)); continue
        if k not in pool: problems.append('NOT IN POOL %s'%d)
        elif pool[k]['d']!=d: problems.append('SPELLING %s vs pool %s'%(d,pool[k]['d']))
        bank[k]=[d,q]
AB='abdefghijklmnopqrstuvxyzöğşç'
for k,(d,q) in bank.items():
    if not all(c in AB for c in k): problems.append('ALPHABET %s'%d)
    if not (3<=len(k)<=8): problems.append('LENGTH %s %d'%(d,len(k)))
    if len(q)>112: problems.append('LONG %d %s | %s'%(len(q),d,q))
    if re.search(r"['‘’`]",q): problems.append('MARK %s | %s'%(d,q))
    if '«' in q or '»' in q or '“' in q or '”' in q: problems.append('QUOTES %s | %s'%(d,q))
    toks=[internal(t) for t in re.findall(r"[A-Za-zʻʼ‘’]+",q)]
    stem=k if len(k)<=4 else k[:max(4,len(k)-2)]
    for t in toks:
        if (len(k)<=3 and t==k) or (len(k)>3 and t.startswith(stem)):
            problems.append('ANSWER IN CLUE %s | %s'%(d,q)); break
for p in problems: print(p)
print('bank',len(bank),'lens',sorted(collections.Counter(len(k) for k in bank).items()),'problems',len(problems))
out=sorted(bank.items(),key=lambda kv:(len(kv[0]),kv[0]))
json.dump([[d,q] for k,(d,q) in out],open('gen/bank.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
open('gen/bank_text.txt','w',encoding='utf-8').write('\n'.join(q for k,(d,q) in out))
import os; print('bank.json bytes',os.path.getsize('gen/bank.json'))
