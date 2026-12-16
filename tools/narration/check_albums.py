"""Confirm each original lesson digest and the audio at both sides of each
chapter question's joins, including the pause before revealing the answer."""
from pathlib import Path
import sys,json,hashlib,av,numpy as np
from collections import Counter
root=Path(__file__).resolve().parents[2]
stage=Path(sys.argv[1])
def decode(p):
    with av.open(str(p)) as source:
        return np.concatenate([f.to_ndarray().flatten() for f in source.decode(audio=0)])
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
counts=Counter();cached=None;known=set();minfit=1
for file in sorted((root/'data/editions').glob('lessons*/*.json')):
    meta=json.loads(file.read_text())
    dest=stage/meta['asset']
    if not dest.is_file() and '--sample' in sys.argv:continue
    src=root/'data/audio/studio'/file.parent.name/file.with_suffix('.m4a').name
    assert dest.stat().st_size==meta['bytes']
    if dest not in known:
        assert digest(dest)==meta['sha256']
        known.add(dest)
    if 'start' not in meta:
        assert digest(src)==meta['sha256']
        counts['lessons']+=1
    else:
        if cached!=dest:
            data=decode(dest)
            cached=dest
        original=decode(src)
        start=round(meta['start']*24000)
        size=min(len(original),int(meta['d']*24000))
        for index in [1600,round(meta['m'][1]*24000),max(0,size-48000)]:
            lo,hi=max(index,1024),min(index+24000,size-256)
            a=original[lo:hi]; b=data[start+lo:start+hi]
            sim=float(a@b)/(float(a@a)*float(b@b))**.5 if a@a>0 and b@b>0 else 0
            minfit=min(sim,minfit)
            if sim<.996:raise ValueError((file.name,start,index,sim))
            counts['probes']+=1
        counts['questions']+=1
    if sum(counts.values())%1000==0:print(counts,round(minfit,5),flush=True)
if not '--sample' in sys.argv:assert counts['questions']==2378 and counts['lessons']>=542
print('PASS',counts,'lowest correlation',round(minfit,5),'files',len(known))
