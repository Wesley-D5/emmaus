"""Compare two independent time-coded recognizers for chapter omissions.

Run after align.py. The output is a work list, never an automatic correction.
Each span is in centiseconds from the start of the source file. A span with
few letters on both transcriptions is worth hearing even with a high average
match across the chapter.
"""
from __future__ import annotations
from pathlib import Path
from align import spoken_letters
import re, argparse, json, bisect
import numpy as np
from rapidfuzz.distance import Levenshtein

def letters(s):return re.sub('[^a-z]', '', s.lower())

def decoded(path):
    if not path or not path.exists():return None
    with np.load(path) as raw:
        text=str(raw['txt']).lower()
        return text,raw['times']

def compare(target, data, code, min_gap):
    if not code:return []
    text,times=code
    a,b=np.searchsorted(times,[data['lo'],data['hi']])
    sample=text[a:b]
    offsets=[a+i for i,c in enumerate(sample) if 'a'<=c<='z']
    heard=letters(sample)
    if not heard:return []
    pos=0
    start=0
    result=[]
    def time(n):
        return int(times[offsets[max(0,min(n,len(heard)-1))]])
    def check(x,y):
        before=target[start:x]
        sound=heard[pos:y]
        if len(before)-len(sound)>=min_gap or (
            len(sound)-len(before)>=min_gap*2 and start and x<len(target)):
            result.append([start,x,time(pos),time(y),before,sound])
    for op,i,j,p,q in Levenshtein.opcodes(target,heard):
        if op!='equal' or j-i<6:continue
        check(i,p)
        start=j
        pos=q
    check(len(target),len(heard))
    return result

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--sources',type=Path,default=Path('complete.json'))
    parser.add_argument('--chapters',type=Path,required=True)
    parser.add_argument('--report',type=Path,default=Path('aligned'))
    parser.add_argument('--second',type=Path,default=Path('independent'))
    parser.add_argument('--out',type=Path,default=Path('audit.json'))
    parser.add_argument('--tr',default='')
    parser.add_argument('--gap',type=int,default=14)
    parser.add_argument('--fixes',type=Path,default=Path('fixes.json'))
    args=parser.parse_args()
    fixes=json.loads(args.fixes.read_text()) if args.fixes.exists() else {}
    chapters={}
    for line in args.chapters.read_text().splitlines():
        c=json.loads(line)
        if not args.tr or c['tr']==args.tr:
            chapters[c['tr']+'/'+c['id']+'-'+str(c['ch'])]=c
    flags={}
    total=twice=0
    for entry in json.loads(args.sources.read_text()):
        tr=entry['tr']
        if args.tr and tr!=args.tr:continue
        path=Path(entry['coded'])
        ref=args.report/(tr+'-'+path.stem+'.json')
        if not ref.exists():continue
        a=decoded(path)
        if a is None:continue
        b=decoded(args.second/tr/path.name)
        for d in json.loads(ref.read_text()):
            name=d['name']
            if (entry.get('include') and name not in entry['include']) or name in entry.get('exclude',[]):continue
            key=tr+'/'+name
            patch=fixes.get(key,{})
            d.update({k:patch[k] for k in ('lo','hi') if k in patch})
            lines=chapters[key]['lines']
            total+=1
            twice+=b is not None
            words=[spoken_letters(t) for t in lines]
            target=''.join(words)
            bounds=np.cumsum(list(map(len,words))).tolist()
            first=compare(target,d,a,args.gap)
            second=compare(target,d,b,args.gap-3)
            keep=[]
            for i,j,t,v,x,y in first:
                overlap=[z for z in second if z[1]>=i-6 and z[0]<=j+6]
                if b is not None and not overlap:continue
                row={'verse':bisect.bisect_right(bounds,i)+1,'end':bisect.bisect_left(bounds,j)+1,
                     'time':t,'until':v,'expected':x,'heard':y,'second':overlap[0][5] if overlap else None}
                keep.append(row)
                print(key,str(row['verse'])+'-'+str(row['end']),round(t/100,2),len(x)-len(y),x[:45],'/'+y[:45],'' if overlap else '?')
            if keep:flags[key]=keep
    args.out.write_text(json.dumps(flags,ensure_ascii=False,indent=1))
    print('Total',total,'with two transcripts',twice,'chapters to review',len(flags))

if __name__=='__main__':main()
