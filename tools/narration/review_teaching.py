"""Test lesson speech with a second acoustic model and combine the alignments.

Examples: chapter numbers spoken as words are sometimes represented by a single
numeral, and book / chapter labels are sometimes omitted by speech-to-text.
Neither model's transcript is supplied to the user or used to edit Bible text.
"""
from argparse import ArgumentParser
from pathlib import Path
import json
import os
import re
import time

import numpy as np
from rapidfuzz.distance import Levenshtein
import transcribe
from listen_test import spoken,ROOT


def aligned(expected,heard,stamps):
    at=np.full(len(expected),-1,'int32')
    inserts=[]
    for op,i,j,u,v in Levenshtein.opcodes(expected,heard):
        if op=='equal':at[i:j]=stamps[u:v]
        if op=='insert' and v-u>=15:inserts.append((i,int(stamps[u]),heard[u:v]))
    return at,inserts


def normalize(tokens):
    out=[]
    stamps=[]
    for t,word in tokens:
        w=spoken(word)
        if w:
            out.append(w)
            stamps.extend([t]*len(w))
    return ''.join(out),np.asarray(stamps,'int32')


def evidence(ch,marks,first,second):
    text=''
    lines=[]
    for index,line in enumerate(ch['lines']):
        for part in line.splitlines():
            txt=spoken(part)
            if txt:lines.append((index,part,len(text),len(text)+len(txt)))
            text+=txt
    a,aa=aligned(text,*normalize(first))
    b,bb=aligned(text,*normalize(second))
    hits=(a>=0)|(b>=0)
    out=[]
    for i,x,l,r in lines:
        m=hits[l:r]
        k=int(m.sum())
        f=round(k/len(m),3)
        badm=np.flatnonzero(~m)
        clusters=np.split(badm,np.flatnonzero(np.diff(badm)>1)+1)
        gap=max(clusters,key=len)
        if f<.70 and len(m)-k>=3 or len(gap)>=8:
            t=marks[i]
            anchors=np.flatnonzero(m)
            if len(anchors):
                p=int(anchors[0]+l)
                t=round(float(max(a[p],b[p]))/100,1)
            excerpt=x
            if len(excerpt)>195:
                ix=int(len(excerpt)*gap[0]/len(m))
                excerpt=x[max(0,ix-58):ix+94]
            out.append([i+1,t,f,excerpt,text[l+int(gap[0]):l+int(gap[-1])+1]])
    for i,stamp,part in aa:
        for j,stamp2,heard in bb:
            if abs(stamp-stamp2)<165 and abs(i-j)<25:
                out.append([0,stamp/100,0,'Possible repetition '+text[i-15:i+20],part])
    return round(float(hits.mean()),5),out


def main():
    p=ArgumentParser()
    p.add_argument('batches',nargs='+',type=Path)
    p.add_argument('--asr',type=Path,default=Path('human'))
    p.add_argument('--quality',type=Path,default=Path('quality'))
    p.add_argument('--voices',nargs='+',default=['olive','cedar'])
    p.add_argument('--threads',type=int,default=1)
    p.add_argument('--media',type=Path,default=ROOT/'data/audio/studio')
    p.add_argument('--match',default='.*')
    p.add_argument('--summary',action='store_true')
    args=p.parse_args()
    vocab={i:(' ' if c=='|' else c.lower()) for c,i in json.loads((args.asr/'vocab.json').read_text()).items()}
    engine=None
    start=time.monotonic()
    n=flags=processed=missing=0
    hours=0.
    for source in args.batches:
        for voice in args.voices:
            extra='-cedar' if voice=='cedar' else ''
            for line in source.open():
                item=json.loads(line)
                name=item['id']+'-'+str(item['ch'])
                if not re.fullmatch(args.match,name):continue
                path=args.media/(item['tr']+extra)/(name+'.m4a')
                test=args.quality/('reports'+extra)/item['tr']/(name+'.json')
                dest=args.quality/('proof'+extra)/item['tr']/(name+'.json')
                if not path.is_file() or not test.is_file():
                    missing+=1;continue
                dig=json.loads(path.with_suffix('.json').read_text())
                ref=json.loads(test.read_text())
                if ref['sha']!=dig['sha256'] or dig['k']!=item['key']:
                    missing+=1;continue
                data=json.loads(dest.read_text()) if dest.is_file() else {}
                if data.get('sha')!=ref['sha']:
                    if args.summary:missing+=1;continue
                    if engine is None:engine=transcribe.model(args.asr/'float.onnx',args.threads)
                    x=transcribe.audio(path)
                    txt,times=transcribe.transcribe(x,engine,vocab)
                    data={'sha':ref['sha'],'text':txt,'times':times.tolist()}
                    processed+=1;hours+=dig['d']/3600
                n+=1
                score,faults=evidence(item,dig['m'],ref['tokens'],zip(data['times'],data['text']))
                changed=data.get('fit')!=score or data.get('review')!=faults
                if changed:
                    data.update({'fit':score,'review':faults})
                    dest.parent.mkdir(exist_ok=True,parents=True)
                    tmp=dest.with_suffix('.tmp'+str(os.getpid()))
                    tmp.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
                    tmp.replace(dest)
                flags+=len(faults)
                for issue in faults:print('CHECK',voice,name,*issue,flush=True)
                if not args.summary and changed and (processed<=3 or processed%5==0):
                    speed=round(hours*3600/(time.monotonic()-start),1)
                    print(time.strftime('%H:%M:%S'),processed,voice,name,score,round(hours,3),'h',speed,'x',flush=True)
    print('Reviewed',n,'new',processed,'flags',flags,'missing',missing,flush=True)


if __name__=='__main__':main()
