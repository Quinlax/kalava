"""Collect the lattice templates the generator may use, as hex rows; drop shapes with 2-letter runs or weak variety."""
import json
def runs(rows):
    n=len(rows);out=[]
    for r in range(n):
        for seg in rows[r].split('0'):
            if seg: out.append(len(seg))
    for c in range(n):
        col=''.join(rows[r][c] for r in range(n))
        for seg in col.split('0'):
            if seg: out.append(len(seg))
    return out
res={}
src={13:['build/tpl13_m8.json','gen/t13b.json'],11:['gen/t11.json'],9:['gen/t9.json']}
for n,files in src.items():
    seen=set();keep=[]
    for f in files:
        for t in json.load(open(f)):
            rows=t['rows'];rs=runs(rows)
            if any(x==2 for x in rs): continue
            words=[x for x in rs if x>=3]
            if max(words)>8: continue
            def tr(r): return [''.join(r[i][c] for i in range(n)) for c in range(n)]
            def mi(r): return [x[::-1] for x in r]
            keys={'|'.join(v) for v in (rows,mi(rows),tr(rows),mi(tr(rows)))}
            if keys&seen: continue
            seen|=keys; keep.append('.'.join('%x'%int(r,2) for r in rows))
    res[n]=keep; print(n,len(keep))
json.dump(res,open('gen/tpl.json','w'),separators=(',',':'))
