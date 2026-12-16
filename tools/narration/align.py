"""Align existing recordings to the Emmaus text by matching a CTC transcript.

The transcript supplies timestamps only. It never changes the displayed Bible.
All times in the alignment pass are centiseconds. The exported cues use seconds.
See README.md for input provenance and the review workflow.
"""
from __future__ import annotations
from argparse import ArgumentParser
from pathlib import Path
import hashlib
import json
import re
import subprocess
import sys

from num2words import num2words
from repairs import assemble, combine
import imageio_ffmpeg
import numpy as np
from rapidfuzz.distance import Levenshtein
from rapidfuzz.fuzz import ratio

ROOT = Path(__file__).resolve().parents[2]
VERSION = 'align-3'

def letters(s):
    return re.sub('[^a-z]', '', s.lower())

def spoken_letters(line):
    """Normalize numbers in the text only. Never re-index ASR timestamps."""
    def number(m):
        return num2words(int(m[0].replace(',',''))).replace(' and ',' ')
    return letters(re.sub(r'\b\d{1,3}(?:,\d{3})+\b|\b\d+\b',number,line))

def transcript(record):
    with np.load(record['coded']) as f:
        heard = str(f['txt'])
        times = f['times']
        peak = f['peak'].astype('float32')
    keep = np.array([i for i,c in enumerate(heard) if 'a' <= c <= 'z'])
    return heard, times, peak, times[keep]

def align(record, chapters):
    heard, times, peak, stamps = transcript(record)
    tr = record['tr']
    text = ''
    chapters_at = []
    for book, ch in record['refs']:
        c = chapters[tr, book, ch]
        heading = ('psalm' if book=='psa' else 'chapter') + letters(num2words(ch))
        text += heading
        verses = []
        for v in c['lines']:
            word = spoken_letters(v)
            verses.append((len(text), len(text) + len(word)))
            text += word
        chapters_at.append((book,ch,c,verses))
        if tr=='ASV': text+='endof'+heading
    if tr=='KJV' and not record.get('intact'):text+='endofsection'
    # An ASR substitution never determines the start of a phrase. Require a
    # small run of matched letters to avoid catching a credit or chapter label.
    match = np.full(len(text), -1, 'int32')
    anchors = np.full(len(text), -1, 'int32')
    for tag, a, b, p, q in Levenshtein.opcodes(text, letters(heard)):
        if tag != 'equal': continue
        match[a:b] = stamps[p:q]
        if b-a >= 4:
            anchors[a:b] = stamps[p:q]
    valid = np.flatnonzero(anchors >= 0)
    if not len(valid): raise ValueError('No matching phrases')
    # Extract non-speech intervals from the recording itself. These are used for
    # physical cuts, while the recognised phonemes give precise verse cues.
    # Exact zero is unusual in live recordings. Learn the idle level from
    # the quietest frames, without classifying a soft syllable as a pause.
    floor = np.clip(np.percentile(peak, 7) * 2.7, .008, .031)
    active = np.flatnonzero(peak > floor)
    a = np.concatenate(([0], active))
    b = np.concatenate((active, [len(peak)]))
    gap = (b-a >= 23)
    pauses = list(zip(a[gap].tolist(),b[gap].tolist()))
    def pause_before(at, window=230, ahead=38):
        choices = [(l,r) for l,r in pauses if at-window < r <= at+ahead and l<at]
        return max(choices, key=lambda g:min(g[1]-g[0],95)-abs(g[1]-at)*.89, default=None)
    def pause_after(at):
        choices = [(l,r) for l,r in pauses if at-38 <= l < at+240 and r>at]
        return max(choices, key=lambda g:min(g[1]-g[0],100)-abs(g[0]-at)*.92, default=None)
    def words(lo,hi):
        x,y = np.searchsorted(times,[lo,hi])
        return heard[x:y].strip()
    def edges(x,y):
        strong = valid[np.searchsorted(valid,x):np.searchsorted(valid,y)]
        if not len(strong):
            nearby = np.flatnonzero(match[x:y]>=0)+x
            if not len(nearby): return None, None, y-x, y-x
            strong = nearby
        u,v = int(strong[0]),int(strong[-1])
        left,right = anchors[u],anchors[v]
        if left<0: left=match[u]
        if right<0: right=match[v]
        # Extend to the less distinctive initial and final syllables only if
        # they are neighbours, never across a long pause.
        start, end = u, v
        for i in range(u-1,max(u-21,x-1),-1):
            if match[i]<0: continue
            if left - match[i] > 67: break
            left,start = match[i],i
        for i in range(v+1,min(v+21,y)):
            if match[i]<0: continue
            if match[i] - right > 67: break
            right,end = match[i],i
        return int(left),int(right), start-x,y-1-end
    def boundary(target, at, forward, span=1150):
        # Find the quiet interval whose neighbouring words most closely match
        # the opening/closing phrases. This protects labels that go unspoken.
        def merit(g):
            l,r = g
            s = letters(words(r-9,r+1500)) if forward else letters(words(l-1500,l+17))[::-1]
            if not s:return -1000
            def match(n):
                return max(ratio(target[:n],s[:i]) for i in range(max(2,n-9),n+6))
            match_quality = .68*match(46)+.32*match(16)
            pos=r if forward else l
            return match_quality + min(6.5,(r-l)/15) - min(12,abs(pos-at)*.013)
        choices = [(l,r)for l,r in pauses if abs((r if forward else l)-at)<span]
        selected=max(choices,key=merit,default=None)
        if selected and merit(selected)>54: return selected
        return pause_before(at) if forward else pause_after(at)
    result = []
    for number,(book,ch,chapter,verses) in enumerate(chapters_at):
        x,y = verses[0][0], verses[-1][1]
        name = book+'-'+str(ch)
        issues, weak, cues = [], [], []
        first,last,miss_lo,miss_hi = edges(x,y)
        if first is None: raise ValueError(f'No match for {name}')
        initial, final = first,last
        score = float(np.mean(match[x:y]>=0))
        if score < .73: issues.append('text')
        # Identify the spoken heading just before the first verse. Remove the
        # LibriVox credits and end tag only at a verified quiet interval.
        body_gap=boundary(text[x:y][:64],first,True,7200 if number==0 else 1150)
        end_gap=boundary(text[x:y][-64:][::-1],last,False,3000 if number==len(chapters_at)-1 else 1150)
        if body_gap:first=body_gap[1]+6
        if end_gap:last=end_gap[0]-6
        if (miss_lo>8 and first>=initial-30) or first-initial>180: issues.append('head')
        if (miss_hi>8 and last<=final+30) or final-last>180: issues.append('tail')
        body_at = body_gap[1] if body_gap else first
        tail = end_gap[0] if end_gap else last
        head = body_at
        if tr=='BSB' or record.get('intact'):
            lo,hi = 0,len(peak)
        else:
            label_gap = None
            if body_gap:
                label_gap = pause_before(body_gap[0], window=540, ahead=-23)
                # Look for the longest likely break ending before the label.
                options = [(a,b)for a,b in pauses if body_gap[0]-465<b<body_gap[0]-28]
                if options:
                    label_gap=max(options,key=lambda g:min(155,g[1]-g[0])-abs(body_gap[0]-g[1]-120)*.36)
            gap = body_gap
            if label_gap:
                label = words(label_gap[1]-8,body_gap[0]+22)
                contains_credit = re.search(r'chapter.*chapter|end of|of section|record|libri|volunt|domain|armant|bible|public|penfold|section',label)
                expected = ('psalm' if book=='psa' else 'chapter') + letters(num2words(ch))
                correct = ratio(letters(label),expected)>52
                if label and not contains_credit and len(label)<=47 and correct:
                    gap = label_gap
                    head = gap[1]
                else:
                    issues.append('heading')
            else:
                issues.append('start')
            if not end_gap: issues.append('end')
            lo = max(0,gap[1] - min(42,(gap[1]-gap[0])//2)) if gap else max(0,first-42)
            hi = min(len(peak),end_gap[0] + min(80,(end_gap[1]-end_gap[0])//2)) if end_gap else min(len(peak),last+65)
            if not number and (lo<900 or lo>5500): issues.append('intro')
            if tr in ('KJV','ASV') and (first-lo < 140 or first-lo>630): issues.append('length')
        for vi,(i,j) in enumerate(verses,1):
            if j==i:
                cues.append(None)
                continue
            start,stop,skip,_ = edges(i,j)
            fit=float(np.mean(match[i:j]>=0))
            if fit<.53 or skip>18 or start is None:
                weak.append([vi,round(fit,2),skip])
            if start is None:
                start = round(float(np.interp(i, valid, anchors[valid])))
            start -= min(skip*10,65)
            if vi==1 and body_gap: start=body_at+2
            if cues and start<=max((s for s in cues if s is not None),default=0): issues.append('order')
            cues.append(max(0,start-12))
        if weak: issues.append('verses')
        gaps = np.diff([s for s in cues if s is not None]+[hi])
        if min(gaps)<40:issues.append('timing')
        if tr!='BSB' and number and lo < result[-1]['hi']-4: issues.append('overlap')
        if (hi-lo)/(y-x)<6 or (hi-lo)/(y-x)>21: issues.append('speed')
        data = dict(name=name,tr=tr,idx=number,lo=lo,hi=hi,at=first,last=last,
            score=round(score,4),issues=issues,weak=weak,missing=[miss_lo,miss_hi],cues=cues,
            heading=words(lo,first),ending=words(last+18,hi),prev=words(max(0,lo-390),lo),after=words(hi,hi+390),
            k=chapter['key'],body=body_at,tail=tail,original=record['audio'],seconds=len(peak)/100)
        result.append(data)
    return result

def cut(record, data, dest, force=False, catalog=None):
    source=Path(record['audio'])
    voice=record['voice']
    directory=dest/record['tr']
    directory.mkdir(exist_ok=True,parents=True)
    path=directory/(data['name']+'.mp3')
    card=path.with_suffix('.json')
    lo,hi = data['lo'],data['hi']
    marks=[round(max(0,t-lo)/100,2) if t is not None else None for t in data['cues']]
    length=round((hi-lo)/100,2)
    # A few public-domain recordings place a last clause after the next
    # chapter heading. Retain it at the printed verse, skipping the heading.
    extra=data.get('append')
    if extra:
        if record.get('intact') or not (hi<=extra[0]<extra[1]<=round(data['seconds']*100)):
            raise ValueError('Invalid supplemental passage')
        length=round(length+(extra[1]-extra[0])/100,2)
    restores=data.get('restores',[])
    if restores:
        if extra or source.resolve()==path.resolve():raise ValueError('Source must stay intact')
        pieces,receipts=assemble(record,data,catalog)
        length=round(sum(end-start for _,start,end,_ in pieces)/100,3)
        for edit in restores:
            delta=sum(p[2]-p[1] for p in edit['pieces'])+edit['at']-edit.get('end',edit['at'])
            if (s:=edit.get('synthetic')):delta+=s['end']-s['start']
            for v in range(edit['verse'],len(marks)):
                if marks[v] is not None:marks[v]=round(marks[v]+delta/100,3)
            for verse,offset in edit.get('cueOffsets',{}).items():
                # A single restored passage can span a verse boundary.
                if not 0<offset<delta or not edit['verse']<int(verse)<=len(marks):
                    raise ValueError('Invalid in-passage cue')
                marks[int(verse)-1]=round((edit['at']-lo+offset)/100,3)
    valid=[t for t in marks if t is not None]
    if not valid or min(valid)<0 or max(valid)>=length or any(a>=b for a,b in zip(valid,valid[1:])):
        raise ValueError(f"Invalid cues {data['name']} {marks}")
    info=dict(d=length,m=marks,k=data['k'],voice=voice,reader=record['reader'],engine=VERSION,
        start=round(lo/100,2),source=record['url'])
    if extra:info['ranges']=[[lo,hi],extra]
    if restores:
        info['restores']=receipts
        if any(edit.get('synthetic') for edit in restores):
            info.update(mixed=True,reader=record['reader']+' + Cedar')
    if record.get('credit'):info['credit']=record['credit']
    if record.get('entry'):info['entry']=record['entry']
    if path.exists() and card.exists() and not force:
        old=json.loads(card.read_text())
        if all(old.get(k)==v for k,v in info.items()) and old['bytes']==path.stat().st_size:return
    if source.resolve()!=path.resolve():
        tmp=path.with_suffix('.pending.mp3')
        if restores:
            combine(record,data,catalog,tmp)
        elif extra:
            # Reassemble from two losslessly decoded pieces, with a single
            # high-bitrate encode. The time ranges include the natural pauses.
            args=['-ss',str(lo/100),'-t',str((hi-lo)/100),'-i',str(source),
                  '-ss',str(extra[0]/100),'-t',str((extra[1]-extra[0])/100),'-i',str(source),
                  '-filter_complex','[0:a][1:a]concat=n=2:v=0:a=1[a]','-map','[a]',
                  '-c:a','libmp3lame','-b:a','160k']
        else:
            # Preserve original MP3 frames. Chapter boundaries lie in silence.
            args=['-ss',str(info['start']),'-i',str(source),'-t',str(length),
                  '-map','0:a:0','-c:a','copy']
        if not restores:
            subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-nostdin','-v','error','-y',
                *args,'-map_metadata','-1','-metadata','artist='+record['reader'],
                '-metadata','album='+record['tr']+' • LibriVox','-metadata','title='+data['name'],str(tmp)],check=True)
        if tmp.stat().st_size<length*4500: raise ValueError('Short cut '+str(path))
        tmp.replace(path)
    info.update(bytes=path.stat().st_size,sha256=hashlib.sha256(path.read_bytes()).hexdigest())
    tmp=card.with_suffix('.pending.json')
    tmp.write_text(json.dumps(info,ensure_ascii=False,separators=(',',':'))+'\n')
    tmp.replace(card)

def main():
    ap=ArgumentParser(description=__doc__)
    ap.add_argument('--sources',type=Path,default=Path('sources.json'))
    ap.add_argument('--chapters',type=Path,required=True)
    ap.add_argument('--out',type=Path,default=ROOT/'data/audio/readers')
    ap.add_argument('--report',type=Path,default=Path('aligned'))
    ap.add_argument('--fixes',type=Path,default=Path('fixes.json'))
    ap.add_argument('--match',default='.*')
    ap.add_argument('--refresh',action='store_true')
    ap.add_argument('--cut',action='store_true')
    ap.add_argument('--strict',action='store_true')
    args=ap.parse_args()
    sources=json.loads(args.sources.read_text())
    fixes=json.loads(args.fixes.read_text()) if args.fixes.exists() else {}
    catalog={s['tr']+'/'+b+'-'+str(n):s for s in sources for b,n in s['refs'] if s['voice']=='librivox'}
    wanted={s['tr']for s in sources}
    chapters={(c['tr'],c['id'],c['ch']):c for c in map(json.loads,args.chapters.open()) if c['tr'] in wanted}
    args.report.mkdir(exist_ok=True,parents=True)
    total=flags=missing=0
    for record in sources:
        if not re.search(args.match,record['audio']): continue
        npz=Path(record['coded'])
        target=args.report/(record['tr']+'-'+npz.stem+'.json')
        if not npz.is_file() or not Path(record['audio']).is_file():
            missing+=1
            continue
        if not target.exists() or args.refresh:
            results=align(record,chapters)
            target.write_text(json.dumps(results,ensure_ascii=False,indent=1))
        else:
            results=json.loads(target.read_text())
        for data in results:
            if record.get('include') and data['name'] not in record['include']: continue
            if data['name'] in record.get('exclude',[]):continue
            total+=1
            name=record['tr']+'/'+data['name']
            if name in fixes:
                edits=fixes[name]
                data.update({k:v for k,v in edits.items() if k in ('lo','hi','append','restores')})
                for vi, t in edits.get('marks',{}).items():data['cues'][int(vi)-1]=t
                if edits.get('reviewed'):data['issues']=[]
            if data['issues']:
                flags+=1
                print(name,','.join(set(data['issues'])),data['heading'],data['ending'],data['missing'],data['weak'][:3])
            if args.cut:cut(record,data,args.out,catalog=catalog)
    print('Total',total,'flagged',flags,'missing source files',missing)
    if args.strict and (flags or missing): sys.exit(1)

if __name__=='__main__':main()
