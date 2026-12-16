"""Refine verse seeks using two alignments and the reader's actual pauses.

Run after align.py, once for each transcription directory. This makes a new
candidate fixes file, preserves hand edits, and lists cues to hear by ear.
The source audio, compressed frames and chapter bounds remain unchanged.
"""
from __future__ import annotations
from pathlib import Path
import argparse, bisect, json, re
import numpy as np
from align import spoken_letters
from rapidfuzz.fuzz import ratio


class Evidence:
    def __init__(self, path):
        with np.load(path) as f:
            self.times = f['times'].tolist()
            self.text = str(f['txt']).lower()
            peak = f['peak'].astype('float32')
        level = np.clip(np.percentile(peak, 7)*2.3, .006, .025)
        loc = np.flatnonzero(peak > level)
        pair = np.flatnonzero(np.diff(loc) >= 10)
        self.starts = loc[pair+1].tolist()
        self.ends = loc[pair].tolist()

    def agreement(self, t, expected):
        """Match the actual first words. A long later match cannot dominate."""
        a = bisect.bisect_left(self.times, t-2)
        b = bisect.bisect_right(self.times, t+1340)
        heard = re.sub('[^a-z]', '', self.text[a:b])
        def match(n):
            n=min(n,len(expected))
            return max(ratio(expected[:n], heard[:j]) for j in range(max(1,n-5),n+6))
        return round(.57*match(12)+.43*match(38),2)

    def boundary(self, t, near=35):
        # Both speech recognizers place the first timestamp a little way
        # into the word. Choose a gap ending close to the expected onset.
        a = bisect.bisect_left(self.starts, t-near)
        b = bisect.bisect_right(self.starts, t+22)
        if a==b:return None
        def merit(i):
            d = self.starts[i]-t
            return min(46,self.starts[i]-self.ends[i])*.28-abs(d+2)-max(0,d-8)*1.35
        i = max(range(a,b),key=merit)
        r,l=self.starts[i],self.ends[i]
        # Avoid both the release of the previous word and the initial fricative.
        return r-min(13,(r-l)//2),r-l


def decide(a,b,evidence,text,prior):
    score=lambda at: max(x.agreement(at,text) for x in evidence)
    qual=None
    if b is None or abs(b-a)<=24:
        at=min(a,b) if b is not None else a
    else:
        # A clear opening phrase in either recognizer beats a disputed cue.
        x,y=score(a),score(b)
        qual=(x,y)
        if abs(x-y)<4 and abs(a-b)<=48:at=min(a,b)
        else:at=b if y>x+1 else a
    gate=evidence[0].boundary(at)
    if gate and abs(gate[0]-at)<=36 and gate[0]>prior+35:
        at=gate[0]
    else:
        # For continuously voiced sentences, a short lead-in is preferable.
        at=max(prior+1,at-7)
    return at,qual


def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--sources',type=Path,default=Path('complete.json'))
    ap.add_argument('--chapters',type=Path,required=True)
    ap.add_argument('--report',type=Path,default=Path('aligned'))
    ap.add_argument('--second',type=Path,default=Path('independent'))
    ap.add_argument('--out',type=Path,default=Path('seek-fixes.json'))
    ap.add_argument('--fixes',type=Path,default=Path('fixes.json'))
    ap.add_argument('--match',default='.')
    args=ap.parse_args()
    edits=json.loads(args.fixes.read_text()) if args.fixes.exists() else {}
    chapters={}
    for line in args.chapters.read_text().splitlines():
        m=json.loads(line)
        if re.search(args.match,m['tr']):
            chapters[m['tr']+'/'+m['id']+'-'+str(m['ch'])]=m['lines']
    n=duo=total=move=uncertain=0
    for item in json.loads(args.sources.read_text()):
        tr=item['tr']
        if not re.search(args.match,tr):continue
        raw=Path(item['coded'])
        filename=tr+'-'+raw.stem+'.json'
        base=args.report/filename
        alt=args.second/'marks'/filename
        other=args.second/tr/raw.name
        if not raw.exists() or not base.exists(): continue
        evidence=[Evidence(raw)]
        dual=alt.exists() and other.exists()
        if dual:
            evidence.append(Evidence(other))
            alternate={v['name']:v for v in json.loads(alt.read_text())}
        for data in json.loads(base.read_text()):
            name=data['name']
            if (item.get('include') and name not in item['include']) or name in item.get('exclude',[]):continue
            key=tr+'/'+name
            lines=chapters[key]
            otherdata=alternate.get(name,{}) if dual else {}
            if otherdata and otherdata['original']!=data['original']:raise ValueError('Conflicting files '+key)
            othercues=otherdata.get('cues',[None]*len(lines))
            n+=1
            duo+=bool(otherdata)
            patch=edits.setdefault(key,{})
            marks=patch.setdefault('marks',{})
            previous=patch.get('lo',data['lo'])-1
            hi=patch.get('hi',data['hi'])
            for i,(a,b,line) in enumerate(zip(data['cues'],othercues,lines,strict=True),1):
                if a is None:continue
                total+=1
                j=str(i)
                manual=j in marks
                if manual or i==1:
                    at=marks.get(j,a)
                else:
                    at,quality=decide(a,b,evidence,spoken_letters(line),previous)
                    if quality and abs(a-b)>=60 and (max(quality)<77 or abs(quality[0]-quality[1])<8):
                        print(key,i,'disputed',a,b,at,quality,line[:48])
                        uncertain+=1
                if not previous<at<hi or i>1 and at<previous+29:
                    print(key,i,'order',previous,a,b,at,hi,line[:48])
                    uncertain+=1
                if at!=a:
                    marks[j]=at
                    if not manual and abs(at-a)>=40:move+=1
                previous=at
    args.out.write_text(json.dumps(edits,separators=(',',':')))
    print('Chapters',n,'dual',duo,'cues',total,'moved over 400 ms',move,'to hear',uncertain)

if __name__=='__main__':main()
