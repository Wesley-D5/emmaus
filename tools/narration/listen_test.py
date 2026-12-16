"""Decode and check a reading against the source text with an independent ASR.

A weak match is a review flag, not evidence that a name was read incorrectly.
This output is for local QA. It must never be served as Scripture or a transcript.
"""
from __future__ import annotations
from argparse import ArgumentParser
from pathlib import Path
import hashlib
import json
import re
import subprocess
import sys
import time
import unicodedata

import imageio_ffmpeg
import numpy as np
from num2words import num2words
from rapidfuzz.distance import Levenshtein
import sherpa_onnx

ROOT=Path(__file__).resolve().parents[2]

def engine(path,threads):
    return sherpa_onnx.OfflineRecognizer.from_nemo_ctc(
        model=str(path/'model.int8.onnx'),tokens=str(path/'tokens.txt'),num_threads=threads)

def decode(path):
    raw=subprocess.check_output([imageio_ffmpeg.get_ffmpeg_exe(),'-nostdin','-v','error','-xerror',
        '-i',str(path),'-map','0:a:0','-ar','16000','-ac','1','-f','f32le','-'])
    x=np.frombuffer(raw,np.float32)
    peak=np.max(np.abs(x[:len(x)//160*160].reshape(-1,160)),axis=1)
    return x,peak

def chunks(peak):
    # Place cuts in silence to avoid dropping a syllable between ASR windows.
    active=np.flatnonzero(peak>.005)
    intervals=np.flatnonzero(np.diff(active)>=13)
    cand=(active[intervals]+active[intervals+1])//2
    length=active[intervals+1]-active[intervals]
    start,n=0,len(peak)
    while n-start>3060:
        best=min(start+2180,n-890)
        valid=np.flatnonzero((cand>=start+1250)&(cand<=min(n-480,start+3000)))
        if len(valid):
            scores=np.minimum(length[valid],92)-np.abs(cand[valid]-best)/14
            end=int(cand[valid[np.argmax(scores)]])
        else:
            end=best
        yield start,end
        start=end
    yield start,n

def transcribe(rec,x,peak):
    tokens=[]
    for a,b in chunks(peak):
        stream=rec.create_stream()
        stream.accept_waveform(16000,np.pad(x[a*160:b*160],(3200,3840)))
        rec.decode_stream(stream)
        result=stream.result
        for word,ts in zip(result.tokens,result.timestamps):
            tokens.append([int(max(a,min(b,a+round(ts*100)-20))),word])
    return tokens

def spoken(s):
    s=unicodedata.normalize('NFKD',s.lower())
    # Both the synthesizer and recognizer are free to expand a number.
    s=re.sub(r'\b\d{1,3}(?:,\d{3})+\b|\b\d+\b',lambda m:num2words(int(m[0].replace(',',''))).replace(' and ',' '),s)
    return re.sub('[^a-z]','',s)

def analyze(ch,marks,tokens):
    expected=spoken(ch.get('title',''))
    bounds=[]
    for line in ch['lines']:
        txt=spoken(line)
        bounds.append((len(expected),len(expected)+len(txt)))
        expected+=txt
    heard=''; stamps=[]
    for t,chunk in tokens:
        v=spoken(chunk)
        if not v:continue
        heard+=v
        stamps.extend([t]*len(v))
    matches=np.full(len(expected),-1,'int32')
    breaks=[]
    for op,i,j,u,v in Levenshtein.opcodes(expected,heard):
        if op=='equal':matches[i:j]=stamps[u:v]
        elif max(j-i,v-u)>=18:
            breaks.append([int(stamps[min(u,len(stamps)-1)]) if stamps else 0,op,max(j-i,v-u)])
    total=int(np.sum(matches>=0))
    weak=[];drift=[]
    for n,(a,b) in enumerate(bounds):
        if a==b:continue
        s=matches[a:b]
        anchors=np.flatnonzero(s>=0)
        ratio=len(anchors)/(b-a)
        target=marks[n]
        if ratio<.70 and (b-a-len(anchors)>10 or ratio<.28):
            weak.append([n+1,round(ratio,3),b-a])
        if not len(anchors) or target is None:continue
        offset=anchors[0]
        if offset<=5:
            delta=round(float(s[offset])/100-target-offset*.069,2)
            if abs(delta)>2.25:drift.append([n+1,delta])
    return {'fit':round(total/max(1,len(expected)),4),'expected':len(expected),'recognized':len(heard),
        'weak':weak,'gaps':breaks,'drift':drift}

def audit(rec,ch,path,meta,report):
    digest=hashlib.sha256(path.read_bytes()).hexdigest()
    if meta['k']!=ch['key'] or meta['bytes']!=path.stat().st_size or meta['sha256']!=digest:
        raise ValueError('Reading or text has changed')
    if len(ch['lines'])!=len(meta['m']):raise ValueError('Wrong cue count')
    times=[n for n in meta['m'] if n is not None]
    if not times or any(a>=b for a,b in zip(times,times[1:])) or min(times)<0 or max(times)>=meta['d']:
        raise ValueError('Invalid timeline')
    if any(t.strip() and mark is None for t,mark in zip(ch['lines'],meta['m'])):
        raise ValueError('Missing cue')
    if report.exists():
        old=json.loads(report.read_text())
        if old.get('sha')==digest:return None
    x,peak=decode(path)
    if abs(len(x)/16000-meta['d'])>.18:raise ValueError('Decoded duration mismatch')
    if not np.all(np.isfinite(x)):raise ValueError('Invalid waveform')
    rms=float(np.sqrt(x.dot(x)/len(x)))
    active=np.flatnonzero(peak>.005)
    if not len(active) or not .013<rms<.24:raise ValueError('Silence or unexpected loudness')
    silent=int(max(np.diff(active),default=0))
    tokens=transcribe(rec,x,peak)
    analysis=analyze(ch,meta['m'],tokens)
    result={'sha':digest,'d':meta['d'],'rms':round(rms,4),'peak':round(float(peak.max()),4),
        'overs':int(np.sum(np.abs(x)>.995)),'silence':silent/100,'tail':(len(peak)-int(active[-1]))/100,
        **analysis,'tokens':tokens}
    report.parent.mkdir(exist_ok=True,parents=True)
    tmp=report.with_suffix('.tmp')
    tmp.write_text(json.dumps(result,ensure_ascii=False,separators=(',',':')))
    tmp.replace(report)
    return result

def run():
    ap=ArgumentParser(description=__doc__)
    ap.add_argument('source',type=Path)
    ap.add_argument('--model',required=True,type=Path)
    ap.add_argument('--reports',type=Path,default=Path('reports'))
    ap.add_argument('--media',type=Path,default=ROOT/'data/audio/studio')
    ap.add_argument('--threads',default=2,type=int)
    ap.add_argument('--match',default='.*')
    ap.add_argument('--wait',type=int,default=0,help='Max seconds to wait per missing track during rendering')
    ap.add_argument('--stop-file',type=Path,help='If present the render job has ended')
    args=ap.parse_args()
    rec=engine(args.model,args.threads)
    start=time.monotonic()
    errors=skipped=missing=duration=count=flags=0
    for line in args.source.open():
        ch=json.loads(line)
        name=f"{ch['tr']}/{ch['id']}-{ch['ch']}"
        if not re.fullmatch(args.match,name):continue
        path=args.media/(name+'.m4a')
        card=path.with_suffix('.json')
        until=time.monotonic()+args.wait
        while not card.exists() and time.monotonic()<until:
            if args.stop_file and args.stop_file.exists():break
            time.sleep(1)
        if not card.exists() or not path.exists():
            missing+=1
            if args.wait:print('MISSING',name,flush=True)
            continue
        try:
            meta=json.loads(card.read_text())
            result=audit(rec,ch,path,meta,args.reports/(name+'.json'))
            if result is None:skipped+=1;continue
            duration+=meta['d'];count+=1
            r=result
            if r['fit']<.86 or r['silence']>2.2 or r['gaps'] or r['weak'] or r['drift'] or r['overs']>5:
                flags+=1
                print('REVIEW',name,r['fit'],r['weak'][:4],r['gaps'][:4],r['drift'][:4],flush=True)
            if count<=5 or count%10==0:
                print(time.strftime('%H:%M:%S'),count,name,round(duration/3600,2),'h',round(duration/(time.monotonic()-start),1),'x',flush=True)
        except Exception as e:
            errors+=1
            print('FAIL',name,repr(e),flush=True)
            if errors>=12: raise
    print('Finished',count,'skipped',skipped,'errors',errors,'missing',missing,'review',flags,flush=True)
    if errors or missing:sys.exit(1)
if __name__=='__main__':run()
