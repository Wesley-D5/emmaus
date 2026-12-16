"""Prepare only Emmaus original teaching recordings for a static release.

The large voice tracks go in a separate staging directory. Never packages
translation narration, licensed masters, user imports, work logs or keys.
Requires PyAV. Remux the brief chapter questions into a seekable album
for each book. The AAC packets are copied without recompression.
"""
from __future__ import annotations
from collections import defaultdict
from pathlib import Path
from fractions import Fraction
import argparse, av, hashlib, json, os, re, shutil
ROOT=Path(__file__).resolve().parents[2]
BASE=ROOT/'data/audio/studio'
RATE=24000
def sha(path):return hashlib.sha256(path.read_bytes()).hexdigest()
def save(path,value):
    path.parent.mkdir(exist_ok=True,parents=True)
    new=path.with_suffix('.pending')
    new.write_text(json.dumps(value,ensure_ascii=False,separators=(',',':'))+'\n')
    new.replace(path)

def album(rows,dest,voice,book):
    starts=[]
    clock=0
    args={'movflags':'+faststart'}
    out_stream=None
    with av.open(str(dest),mode='w',format='mp4',options=args) as target:
        target.metadata.update({'title':book.upper()+' · Chapter questions','artist':'Emmaus • '+voice.title()+' (AI)','album':'Emmaus'})
        for file,meta in rows:
            with av.open(str(file)) as src:
                s=src.streams.audio[0]
                fmt=s.codec_context
                if s.time_base!=Fraction(1,RATE) or fmt.name!='aac' or fmt.sample_rate!=RATE or fmt.channels!=1:raise ValueError('Mismatched stream')
                if out_stream is None:
                    out_stream=target.add_stream_from_template(s)
                    out_stream.time_base=s.time_base
                    config=fmt.extradata
                if fmt.extradata!=config:raise ValueError('Mismatched AAC parameters')
                start=None
                for packet in src.demux(s):
                    if packet.pts is None or not packet.size:continue
                    if start is None:
                        start=clock-packet.pts
                        starts.append(round(start/RATE,6))
                    if clock!=packet.pts+start:raise ValueError(f'Unexpected gap at {file.stem}')
                    p=av.Packet(bytes(packet))
                    p.stream=out_stream
                    p.pts=p.dts=clock
                    p.duration=1024
                    p.time_base=Fraction(1,RATE)
                    target.mux(p)
                    clock+=1024
                if start is None or not -.02<(clock-start)/RATE-meta['d']<.15:
                    raise ValueError('Duration mismatch '+file.stem)
    with av.open(str(dest)) as src:
        last=sum(p.size>0 for p in src.demux(audio=0))
        if last*1024!=clock:raise ValueError('Album is incomplete')
    return starts

def paired(file,voice):
    meta=json.loads(file.with_suffix('.json').read_text())
    assert meta['voice']==voice and meta['bytes']==file.stat().st_size and meta['sha256']==sha(file)
    return {k:meta[k] for k in ('m','d','voice','k')}

def build(out,stamp,only):
    total=0;counts=defaultdict(int)
    timing=ROOT/'data/editions'
    for group,voice in [('lessons','olive'),('lessons-cedar','cedar')]:
        assets=out/('audio-'+voice+'-'+stamp)
        assets.mkdir(exist_ok=True,parents=True)
        tally=defaultdict(dict)
        for path in sorted((BASE/group).glob('*.m4a')):
            slug=path.stem
            if not re.fullmatch('[a-z0-9-]+',slug):continue
            if slug.startswith('discover-'):
                _,book,n=slug.split('-')
                if only and book!=only:continue
                tally[book][int(n)]=(path,paired(path,voice))
            elif not only:
                meta=paired(path,voice)
                if not slug.startswith(('atlas-','gallery-')):
                    sources=ROOT/'assets/js/content/narration'
                    course=next((p.stem for p in sources.glob('*.json') if slug.startswith(p.stem+'-') and slug[len(p.stem)+1:] in json.loads(p.read_text())),None)
                    if not course:raise ValueError('Unknown lesson '+slug)
                target=assets/(slug+'-'+sha(path)[:14]+'.m4a')
                if not target.exists() or sha(target)!=sha(path):shutil.copyfile(path,target)
                meta.update(asset=target.relative_to(out).as_posix(),bytes=target.stat().st_size,sha256=sha(target))
                save(timing/group/(slug+'.json'),meta)
                counts[group]+=1
        for book,chapters in tally.items():
            rows=[chapters[i] for i in range(1,max(chapters)+1)]
            tmp=out/(voice+'-'+book+'.tmp')
            starts=album(rows,tmp,voice,book)
            digest=sha(tmp)
            target=assets/('questions-'+book+'-'+digest[:14]+'.m4a')
            tmp.replace(target)
            for (path,meta),offset in zip(rows,starts):
                meta.update(asset=target.relative_to(out).as_posix(),start=offset,sha256=digest,bytes=target.stat().st_size)
                save(timing/group/(path.stem+'.json'),meta)
                counts['questions-'+voice]+=1
        assert len(list(assets.glob('*.m4a')))<=1000
        if not only:assert counts['questions-'+voice]==1189
        total+=sum(p.stat().st_size for p in assets.glob('*.m4a'))
    print('Complete',dict(counts),total,'bytes')
if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('out',type=Path)
    parser.add_argument('stamp')
    parser.add_argument('--sample',default='')
    a=parser.parse_args()
    if not re.fullmatch(r'[0-9]+(\.[0-9]+)*',a.stamp):raise ValueError('Invalid edition')
    if a.out.resolve().is_relative_to(ROOT):raise ValueError('Use a separate build directory')
    build(a.out.resolve(),a.stamp,a.sample)
