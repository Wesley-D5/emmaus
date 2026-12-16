"""Align typographical words in an edition to the recording that will play.

The transcript never becomes display or spoken text. It supplies positions only.
Raw timings are integer hundredths of a second in the original chapter track.
Missing lines keep their indices. A low-confidence verse is timed as a unit.
Run again after any retake, before building the media inventory.
"""
from __future__ import annotations
from argparse import ArgumentParser
from bisect import bisect_left
from collections import Counter
from functools import lru_cache
from pathlib import Path
import hashlib, json, re, time, unicodedata
import numpy as np
from rapidfuzz.distance import Levenshtein
from listen_test import ROOT, spoken, decode, engine, transcribe

VERSION=1
DUAL=2
HUMAN={'BSB','ASV','KJV','YLT'}

def write(path,data):
    path.parent.mkdir(exist_ok=True,parents=True)
    tmp=path.with_suffix('.words.tmp')
    tmp.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
    tmp.replace(path)

@lru_cache(maxsize=2)
def original(path):
    with np.load(path) as data:
        txt=str(data['txt'])
        ts=data['times'].tolist()
        return txt,ts

@lru_cache(maxsize=120000)
def normalize(word):
    return spoken(word)

def letters_and_times(tokens):
    letters=[]
    stamps=[]
    for t,chunk in tokens:
        chunk=normalize(chunk)
        if not chunk:continue
        letters.append(chunk)
        stamps.extend([int(t)]*len(chunk))
    return ''.join(letters),stamps

def recording(directory,reports,cache,model,path,meta,source):
    # Unedited human cuts can use the character alignment of the long master.
    # Join repairs and guest readings with unclear provenance are transcribed
    # directly from the final chapter instead.
    if directory=='readers' and source and not (meta.get('ranges') or meta.get('restores')):
        txt,ts=original(source)
        base=round(meta.get('start',0)*100)
        a=bisect_left(ts,base)
        z=bisect_left(ts,base+round(meta['d']*100))
        pairs=[(c,t-base-7) for c,t in zip(txt[a:z],ts[a:z]) if 'a'<=c<='z']
        return ''.join(c for c,_ in pairs),[t for _,t in pairs]
    existing=(reports if directory=='studio' else cache/'transcripts')/path.parent.name/path.name
    report=json.loads(existing.read_text()) if existing.exists() else {}
    if report.get('sha')!=meta['sha256']:
        if directory=='studio':return None
        media=path.with_suffix('.mp3')
        if hashlib.sha256(media.read_bytes()).hexdigest()!=meta['sha256']:raise ValueError('Changed audio')
        report={'tokens':transcribe(recognizer(model),*decode(media)),'sha':meta['sha256']}
        write(existing,report)
    return letters_and_times(report['tokens'])

@lru_cache(maxsize=1)
def recognizer(model):
    return engine(model,1)

def estimate(verse,aligned,a,lo,hi):
    """Map words to their first anchored letter, filling short recognition gaps.

    Split attached punctuation identically to the client. No estimate can
    escape the verse or displace an adjacent verse.
    """
    words=verse.split()
    if not words or lo is None:return None,None
    normalized=[normalize(w) for w in words]
    span=sum(map(len,normalized))
    if not span or hi-lo<2*len(words):return None,0.0
    mapping=aligned[a:a+span]
    count=sum(t is not None and lo-25 <= t < hi+25 for t in mapping)
    ratio=count/span
    if not count or (ratio<.32 and span>12):return None,ratio
    loc=0
    starts=[]
    lens=[]
    for w in normalized:
        size=len(w)
        pos=None
        for i,t in enumerate(mapping[loc:loc+size]):
            if t is None or not lo-28<=t<=hi+10:continue
            pos=round(t-min(26,i*5.6))
            break
        if pos is not None and (pos<lo-14 or pos>hi-4):pos=None
        starts.append(pos)
        # Very short words have a real syllable, even in connected speech.
        lens.append(min(2,max(.25,.34+size*.146)) if size else .34)
        loc+=size
    if starts[0] is None:starts[0]=lo
    # A punctuation mark standing alone is allowed to share the preceding
    # word's light. Minimize the dwell time of purely typographic tokens.
    starts.append(hi)
    i=0
    while i<len(words):
        j=i+1
        while j<len(words) and (starts[j] is None or starts[j]<=starts[i]+3*(j-i)):j+=1
        length=max(1,(starts[j]-starts[i]))
        scale=length/sum(lens[i:j])
        for k in range(i+1,j):
            starts[k]=starts[i]+round(scale*sum(lens[i:k]))
        i=j
    out=[]
    prev=lo-2
    for n,t in enumerate(starts[:-1]):
        point=min(hi-2*(len(words)-n),max(prev+2,t))
        out.append(point)
        prev=point
    if out[0]<lo or out[-1]>=hi or any(y<=x for x,y in zip(out,out[1:])):
        raise ValueError('Out of bounds')
    return out,ratio

def align(lines,marks,duration,transcript,second=None):
    text=[];offsets=[]
    offset=0
    for line in lines:
        offsets.append(offset)
        phrase=''.join(normalize(w) for w in line.split())
        text.append(phrase)
        offset+=len(phrase)
    target=''.join(text)
    def project(heard,times):
        start=bisect_left(times,base-15)
        aligned=[None]*len(target)
        for op,i,j,u,v in Levenshtein.opcodes(target,heard[start:]):
            if op=='equal':aligned[i:j]=times[start+u:start+v]
        return aligned
    # Exclude the spoken chapter title. A small margin protects the first
    # consonant when the speech model's emission time leads the boundary.
    base=round(next(t for t in marks if t is not None)*100)
    aligned=project(*transcript)
    other=project(*second) if second else None
    cues=[]
    low=[]
    fractions=[]
    for n,line in enumerate(lines):
        if not line.strip() or marks[n] is None:
            cues.append(None)
            continue
        lo=round(marks[n]*100)
        hi=round(next((t for t in marks[n+1:] if t is not None),duration)*100)
        a=offsets[n]
        z=a+len(text[n])
        if other:
            # Prefer the better supported reading in each individual verse.
            # Admit a second timing between its neighbours only when both
            # models agree on the local position in the spoken sentence.
            def available(t):return t is not None and lo-25<=t<hi+25
            left=[t if available(t) else None for t in aligned[a:z]]
            right=[t if available(t) else None for t in other[a:z]]
            if left.count(None)>right.count(None):left,right=right,left
            for i,t in enumerate(left):
                r=right[i]
                if t is not None and r is not None and abs(t-r)<25:
                    left[i]=round((t+r)/2)
            left.append(hi)
            last=lo
            for i,r in enumerate(right):
                if left[i] is None and r is not None and last<=r<=next(t for t in left[i+1:] if t is not None):
                    left[i]=r
                if left[i] is not None:last=left[i]
            aligned[a:z]=left[:-1]
        words,fit=estimate(line,aligned,a,lo,hi)
        if words is None or fit<.6:low.append([n+1,round(fit or 0,3),bool(words)])
        if fit is not None:fractions.append(fit)
        cues.append(words)
    return cues,{'match':round(sum(t is not None for t in aligned)/max(1,len(target)),4),
                 'words':sum(len(w) for w in cues if w),
                 'typographic':sum(len(t.split()) for t in lines),'low':low}

# The printed KJV appends publishers' subscriptions after the closing Amen.
# They are not spoken in the ASI recording. Do not assign them fabricated times.
def read_lines(row,directory,meta):
    lines=row['lines']
    if directory!='readers' or row['tr']!='KJV' or meta['reader']!='Dan Wagner':return lines
    if row['id'] not in 'rom 1co 2co gal eph php col 1th 2th 1ti 2ti tit phm heb'.split():return lines
    tail=re.fullmatch(r'(.+?Amen\.) ((?:The (?:first|second)|Written|It was written|Unto the Galatians).*)',lines[-1])
    return [*lines[:-1],tail[1]] if tail else lines

def human_sources(files):
    sources={}
    for f in files:
        for s in json.loads(f.read_text()):
            coded=f.parent/s['coded']
            if not coded.exists():continue
            for bk,ch in s['refs']:
                sources[(s['tr'],bk+'-'+str(ch),s['voice'],s['url'])]=coded
    return sources

def run():
    parser=ArgumentParser()
    parser.add_argument('chapters',type=Path)
    parser.add_argument('--directory',choices=['studio','readers'],default='studio')
    parser.add_argument('--reports',type=Path,required=True)
    parser.add_argument('--cache',type=Path,required=True)
    parser.add_argument('--model',type=Path)
    parser.add_argument('--sources',type=Path,nargs='+',default=[])
    parser.add_argument('--independent',type=Path,nargs='+',default=[])
    parser.add_argument('--names',nargs='+')
    parser.add_argument('--force',action='store_true')
    parser.add_argument('--strict',action='store_true')
    args=parser.parse_args()
    sources=human_sources(args.sources)
    backup=human_sources(args.independent)
    totals=Counter()
    start=time.monotonic()
    for row in map(json.loads,args.chapters.open()):
        tr=row['tr']
        if args.directory=='readers' and tr not in HUMAN:continue
        name=row['id']+'-'+str(row['ch'])
        key=tr+'/'+name
        if args.names and key not in args.names:continue
        path=ROOT/'data'/'audio'/args.directory/(key+'.json')
        status=args.cache/args.directory/(key+'.json')
        if not path.exists():
            totals['missing']+=1
            continue
        meta=json.loads(path.read_text())
        if meta['k']!=row['key'] or len(row['lines'])!=len(meta['m']):raise ValueError(key+' source mismatch')
        version=[DUAL if args.independent else VERSION,meta['sha256'],meta['k'],meta['m']]
        lines=read_lines(row,args.directory,meta)
        if lines is not row['lines']:
            version.append('subscription')
            totals['printed_notes']+=1
            totals['printed_words']+=len(row['lines'][-1].split())-len(lines[-1].split())
        old=json.loads(status.read_text()) if status.exists() and not args.force else {}
        if old.get('version')==version and meta.get('w') and len(meta['w'])==len(row['lines']):
            totals['skipped']+=1
            score=old['score']
        else:
            source=sources.get((tr,name,meta['voice'],meta.get('source')))
            transcript=recording(args.directory,args.reports,args.cache,args.model,path,meta,source)
            if transcript is None:
                totals['waiting']+=1
                continue
            second=None
            other=backup.get((tr,name,meta['voice'],meta.get('source')))
            if other and source and not (meta.get('restores') or meta.get('ranges')):
                second=recording(args.directory,args.reports,args.cache,args.model,path,meta,other)
            cues,score=align(lines,meta['m'],meta['d'],transcript,second)
            if args.directory=='readers' and (score['match']<.80 or any(not kept or ratio<.45 for v,ratio,kept in score['low'])):
                third=recording(args.directory,args.reports,args.cache,args.model,path,meta,None)
                candidate,test=align(lines,meta['m'],meta['d'],third,second or transcript)
                for i in range(len(cues)):
                    if cues[i] is None and candidate[i]:cues[i]=candidate[i]
                    elif candidate[i] is None and cues[i]:candidate[i]=cues[i]
                if test['match']>=score['match']:cues,score=candidate,test
                score['words']=sum(len(w) for w in cues if w)
                score['low']=[[v,r,bool(cues[v-1])] for v,r,_ in score['low']]
            if score['match']<.7 or any(not kept for _,_,kept in score['low']):print('REVIEW',key,score['match'],score['low'][:6])
            # Never publish markers for the previous audio over a new retake.
            if meta!=json.loads(path.read_text()):raise ValueError('Media changed during alignment '+key)
            if lines is not row['lines']:meta['postscript']=len(lines[-1].split())
            else:meta.pop('postscript',None)
            meta['w']=cues
            write(path,meta)
            write(status,{'version':version,'score':score})
            totals['new']+=1
            if totals['new']%200==0:print(totals['new'],key,round(time.monotonic()-start,1),'s',flush=True)
        for key in ['words','typographic']:totals[key]+=score[key]
    print('Finished',dict(totals))
    if args.strict and (totals['waiting'] or totals['missing'] or totals['words']!=totals['typographic']):raise SystemExit(1)

if __name__=='__main__':run()
