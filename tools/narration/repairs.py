"""Restore missing words in public-domain readings with an explicit edit list.

The edit list names the narrator's original recordings, chapters and offsets
in hundredths of a second. Do not use this on a publisher's master.
Use the original narrator where parallel passages are available. A separate,
clearly identified Cedar insert can fill an entire missing verse. No voice
imitation, pitch changes or time stretching. Only the edit joins
are faded, for 4 ms, to avoid clicks. The original file remains intact.
"""
from __future__ import annotations
import subprocess
import hashlib
import json
import os
from pathlib import Path

import imageio_ffmpeg
import numpy as np

HZ = 44100

def samples(centiseconds):
    return round(centiseconds * HZ/100)


def assemble(record, data, sources):
    """Return cut list and credits for each edit in the finished audio."""
    pieces=[]
    receipts=[]
    previous=data['lo']
    def add(src,lo,hi,gain=0):
        if not 0<=lo<hi or abs(gain)>6:raise ValueError('Invalid audio segment')
        if (src['tr']!=record['tr'] or src['reader']!=record['reader'] or
            src['voice']!='librivox' or not src.get('credit','').startswith('https://librivox.org/')):
            raise ValueError('Use only same-reader public-domain LibriVox material')
        pieces.append((src['audio'],lo,hi,gain))
    for repair in data.get('restores',[]):
        start=repair['at']
        end=repair.get('end',start)
        if not previous<start<=end<data['hi']:raise ValueError('Edit outside chapter')
        add(record,previous,start)
        receipt=dict(verse=repair['verse'],text=repair['text'],at=start,end=end,fromReadings=[])
        for label,lo,hi,*level in repair['pieces']:
            source=sources[record['tr']+'/'+label.split(':')[0]]
            gain=level[0] if level else 0
            add(source,lo,hi,gain)
            receipt['fromReadings'].append(dict(ref=label,url=source['url'],reader=source['reader'],
                start=lo,end=hi,dB=gain))
        if (supplement:=repair.get('synthetic')):
            # Keep all generated material separate and verifiable. Never accept
            # an input path from the edit list or silently substitute a voice.
            base=Path(os.environ.get('EMMAUS_SUPPLEMENT_DIR','../supplements'))
            src=base/record['tr']/(data['name']+'.m4a')
            meta=json.loads(src.with_suffix('.json').read_text())
            lo,hi,gain=supplement['start'],supplement['end'],supplement['dB']
            if (repair['pieces'] or meta['voice']!='cedar' or
                not 0<=lo<hi<=round(meta['d']*100) or abs(gain)>6 or
                meta['sha256']!=supplement['sha256'] or
                hashlib.sha256(src.read_bytes()).hexdigest()!=meta['sha256']):
                raise ValueError('Unverified supplemental reading')
            receipt['synthetic']={**supplement,'voice':'Cedar (AI)','engine':meta['engine']}
            pieces.append((src,lo,hi,gain))
        receipts.append(receipt)
        previous=end
    add(record,previous,data['hi'])
    return pieces,receipts


def combine(record,data,sources,destination):
    pieces,receipts=assemble(record,data,sources)
    ff=imageio_ffmpeg.get_ffmpeg_exe()
    def read(file,start,end,gain):
        # Use the same decode path on both sides of the splice. Full decode
        # avoids accumulated inaccuracies from seeking in long VBR files.
        raw=subprocess.check_output([ff,'-nostdin','-v','error','-i',str(file),'-ss',str(start/100),
            '-t',str((end-start)/100),'-vn','-ac','1','-ar',str(HZ),'-f','f32le','pipe:1'])
        signal=np.frombuffer(raw,dtype='<f4').copy()
        n=samples(end-start)
        if abs(len(signal)-n)>82:raise ValueError('Source too short for requested range')
        if len(signal)>n:signal=signal[:n]
        if len(signal)<n:signal=np.pad(signal,(0,n-len(signal)))
        fade=np.linspace(0,1,round(.004*HZ))
        signal[:len(fade)]*=fade
        signal[-len(fade):]*=fade[::-1]
        if gain:signal*=10**(gain/20)
        return signal
    mixed=any(r.get('synthetic') for r in receipts)
    artist=record['reader']+(' + Cedar (AI)' if mixed else '')
    comment=('Includes a supplemental AI reading. See accompanying credits.' if mixed else
             'Edited from readings by the same narrator. See accompanying credits.')
    audio=np.concatenate([read(*p) for p in pieces])
    peak=np.max(abs(audio))
    if peak>.976:audio*=.976/peak
    subprocess.run([ff,'-nostdin','-v','error','-y','-f','f32le','-ar',str(HZ),'-ac','1','-i','pipe:0',
        '-c:a','libmp3lame','-b:a','160k','-map_metadata','-1','-metadata','artist='+artist,
        '-metadata','album='+record['tr']+' • LibriVox, edited for Emmaus',
        '-metadata','title='+data['name']+' (edited)',
        '-metadata','comment='+comment,
        str(destination)],input=audio.tobytes(),check=True)
