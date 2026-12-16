"""Make pronunciation entries for the optional in-browser Cedar reader.

The public dictionary is unordered with respect to the text. Store pronunciations
once per word, then only sparse per-chapter exceptions for stress and homographs.
Generate from chapters.mjs in a private build directory, not in the repository.
"""
from __future__ import annotations
from collections import Counter, defaultdict
from pathlib import Path
from functools import lru_cache
from difflib import SequenceMatcher
import argparse, json, re, time
from render import speech_model, clean
from readings import context_for, apply_context

ap=argparse.ArgumentParser(description=__doc__)
ap.add_argument('source',type=Path)
ap.add_argument('output',type=Path)
ap.add_argument('--vocab',type=Path,default=Path(__file__).resolve().parents[2]/'data/voice/cedar.json')
ap.add_argument('--sample',type=int,default=0)
args=ap.parse_args()
args.output.mkdir(parents=True,exist_ok=True)
start=time.time()
def save(name,value):
    p=args.output/name
    p.parent.mkdir(parents=True, exist_ok=True)
    q=p.with_suffix('.writing')
    q.write_text(json.dumps(value,separators=(',',':'),ensure_ascii=False)+'\n')
    q.replace(p)
def readable(units):
    whole=''.join(u.phonemes+u.whitespace for u in units)
    return ' '.join(''.join(c for c in whole if c in vocab and c not in '“”"()').split())
vocab=json.loads(args.vocab.read_text())
def compact(source):
    source=source.replace('\u200b','').replace('\u00ad','').replace('’',"'").replace('‘',"'")
    source=source.replace(chr(96),"'").replace('–','-').replace('—',' — ').replace('--',' — ')
    source=source.translate(dict.fromkeys(map(ord,'[]{}')))
    source=re.sub(r"(?<=\w)\s+('s)\b",r'\1',source)
    return ' '.join(source.split())
def spaces(words):
    return [w for w in words.split(' ') if w]
model=speech_model()
stats=Counter()
counts=defaultdict(Counter)
gap=Counter()
ignore=Counter()
@lru_cache(maxsize=10000)
def pronunciations(raw,fixes):
    phrase=clean(raw)
    if not phrase:return ()
    ps,tokens=model(phrase,preprocess=False)
    if fixes: apply_context(tokens,fixes)
    if any(x.phonemes is None for x in tokens):raise ValueError('Unknown word in '+phrase)
    batches=[]
    cur=[]
    for unit in tokens:
        cur.append(unit)
        if unit.whitespace:
            batches.append(readable(cur))
            cur=[]
    if cur:batches.append(readable(cur))
    words=spaces(phrase)
    # Allow a tagger to treat a compound as a single token.
    if len(batches)!=len(words):
        pieces=[]
        for token in tokens:
            if ' ' in token.text:
                pieces.append(readable([token]))
                pieces.extend(['']*token.text.count(' '))
            elif not pieces or whitespace:pieces.append(readable([token]))
            else:pieces[-1]+=readable([token])
            whitespace=token.whitespace
        if len(pieces)==len(words):batches=pieces
        else:
            raise ValueError('Tagger split discrepancy for '+phrase)
    # Map groups produced by number and compound expansion back to surface forms.
    chunks=spaces(compact(raw))
    lens=[1]*len(chunks)
    if len(words)!=len(chunks):
        lens=[len(spaces(clean(w))) if re.search(r"[\d-]|^II|^[A-Z]{2}",w) else 1 for w in chunks]
        if sum(lens)!=len(words):
            lens=[len(spaces(clean(w))) for w in chunks]
        if sum(lens)!=len(words):
            # Keep speech contextual for multi-word expansions, such as 4 1/2.
            # Only the alignment to printed words changes. Do not re-pronounce.
            gap['joined']+=1
            expected=[part for w in chunks for part in spaces(clean(w))]
            owners=[i for i,n in enumerate(lens) for _ in range(n)]
            sizes=[0]*len(lens)
            for tag,i,j,a,b in SequenceMatcher(None,expected,words,autojunk=False).get_opcodes():
                if tag=='equal':
                    for u in owners[i:j]:sizes[u]+=1
                elif b>a:
                    base=owners[min(i,len(owners)-1)]
                    end=owners[max(0,j-1)] if i<j else base
                    for k in range(b-a):
                        sizes[base+int((end-base+1)*k/(b-a))]+=1
            lens=sizes
    result=[]
    for word,n in zip(chunks,lens):
        part,batches=batches[:n],batches[n:]
        result.append((word,' '.join(p for p in part if p)))
    if ' '.join(ps for _,ps in result if ps)!=readable(tokens):
        raise ValueError('Context pronunciation mismatch for '+phrase)
    return tuple(result)
headings={}
source=args.output/'pronunciation-work.jsonl'
with source.open('w') as work:
    for ix,item in enumerate(map(json.loads,args.source.open())):
        if args.sample and ix>=args.sample:break
        track=item['tr']+'/'+item['id']+'-'+str(item['ch'])
        name=item['id']+'-'+str(item['ch'])
        if name not in headings: headings[name]=' '.join(ps for _,ps in pronunciations(item['title'],()) if ps)
        fixes=context_for(item)
        pitches=[]
        for v,line in enumerate(item['lines'],1):
            units=pronunciations(line,fixes.get((v,1),()))
            if len(units)!=len(spaces(compact(line))):raise ValueError((track,v,line))
            for w,ps in units:
                counts[w][ps]+=1
                if re.search('[a-zA-Z0-9]',w) and not ps:ignore[w]+=1
            pitches.append(units)
            stats['lines']+=1
            stats['words']+=len(units)
        print(json.dumps([track,item['key'],pitches],ensure_ascii=False,separators=(',',':')),file=work)
        stats['tracks']+=1
        if ix<3 or (ix+1)%100==0:
            print(ix+1,track,round(time.time()-start,1),'s',len(counts),dict(gap),flush=True)
dictionary={word:counter.most_common(1)[0][0] for word,counter in sorted(counts.items())}
save('words.json',dictionary)
save('headings.json',headings)
pool=defaultdict(dict)
for track,key,verses in map(json.loads,source.open()):
    patch={}
    for v,verse in enumerate(verses):
        row=[]
        for i,(w,ps) in enumerate(verse):
            if ps!=dictionary[w]:
                row.extend([i,ps])
                stats['adjusted']+=1
        if row:patch[v]=row
    book,n=track.split('-')
    pool[book][n]=[key,patch]
for book,items in pool.items():save('exceptions/'+book+'.json',items)
print('Check silent forms',ignore.most_common(75))
print('Finished',stats,dict(gap),'seconds',round(time.time()-start,2))
