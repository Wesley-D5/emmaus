"""Verify the final chapter files by decoding every byte of every local MP3.

An unmodified source can be valid while a chapter cut from it is wrong. Check
decoded duration, active sound in each nonempty verse, start and end silence,
cue monotonicity, the exact edition text, filename, hash and expected reader.
Existing reports are reused only when both recording and timing hashes match.
"""
from pathlib import Path
import argparse, json, hashlib, sys, time, subprocess
import imageio_ffmpeg
import numpy as np

ROOT=Path(__file__).resolve().parents[2]
DEFAULTS={'KJV':'wagner','ASV':'altman','BSB':'souer','YLT':'librivox'}
def check(test,message):
    if not test:raise ValueError(message)

def decode(path):
    cmd=[imageio_ffmpeg.get_ffmpeg_exe(),'-nostdin','-v','error','-xerror','-i',str(path),
         '-vn','-f','s16le','-ar','12000','-ac','1','-threads','1','-']
    raw=subprocess.run(cmd,check=True,stdout=subprocess.PIPE,stderr=subprocess.PIPE)
    samples=np.frombuffer(raw.stdout,dtype='<i2')
    check(len(samples)>12000,'Impossible duration')
    x=samples[:len(samples)//120*120].reshape(-1,120).astype('float32')/32768
    return round(len(samples)/12000,4),float(np.sqrt(np.mean(np.square(x)))),np.max(np.abs(x),axis=1)

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--tr',nargs='+',choices=list(DEFAULTS),default=list(DEFAULTS))
    ap.add_argument('--chapters',type=Path,required=True)
    ap.add_argument('--media',type=Path,default=ROOT/'data/audio/readers')
    ap.add_argument('--out',type=Path,default=Path('checked'))
    ap.add_argument('--store-gaps',action='store_true',
                    help='Record measured quiet heads and tails in centiseconds after verifying the audio')
    args=ap.parse_args()
    js=(ROOT/'assets/js/content/guest-readers.js').read_text()
    guests=json.loads(js.split('export const GUESTS=',1)[1].strip().rstrip(';'))
    args.out.mkdir(exist_ok=True,parents=True)
    for tr in args.tr:
        count=errors=scanned=flags=seconds=cues=0
        start=time.time()
        output=args.out/(tr+'.json')
        prev=json.loads(output.read_text()) if output.is_file() else {}
        results={}
        for line in args.chapters.open():
            d=json.loads(line)
            if d['tr']!=tr:continue
            name=tr+'/'+d['id']+'-'+str(d['ch'])
            path=args.media/(name+'.mp3')
            try:
                card=path.with_suffix('.json').read_bytes()
                clip=json.loads(card)
                digest=hashlib.sha256(card).hexdigest()
                check(clip['bytes']==path.stat().st_size,'Changed size')
                check(clip['sha256']==hashlib.sha256(path.read_bytes()).hexdigest(),'Changed audio hash')
                check(clip['k']==d['key'],'Different translation or edition')
                check(clip['voice']==guests.get(name,{}).get('id',DEFAULTS[tr]),'Wrong reader')
                check(len(clip['m'])==len(d['lines']),'Unexpected verse count')
                check(all(t is not None or not s for t,s in zip(clip['m'],d['lines'])),'Missing cue')
                marks=[t for t in clip['m'] if t is not None]
                check(len(marks)>0 and all(a<b for a,b in zip(marks,marks[1:])),'Invalid timeline')
                check(0<=marks[0] and marks[-1]<clip['d'],'Cue outside chapter')
                if prev.get(name,{}).get('timing')==digest:r=prev[name]
                else:
                    duration,rms,peaks=decode(path)
                    check(abs(duration-clip['d'])<.18,'Decoded duration differs '+str(duration)+' vs '+str(clip['d']))
                    check(.003<rms<.38,'Suspect loudness '+str(rms))
                    limits=[round(100*t) for t in marks]+[len(peaks)]
                    for n,(a,b) in enumerate(zip(limits,limits[1:])):
                        check(np.amax(peaks[a:b],initial=0)>.008,'Silent at cue '+str(n+1))
                    active=np.flatnonzero(peaks>max(.008,rms*.17))
                    check(len(active)>0,'Silent')
                    r={'seconds':duration,'level':round(20*np.log10(float(rms)),1),
                       'lead':int(active[0]),'tail':int(len(peaks)-active[-1]-1),
                       'gap':int(np.max(np.diff(active),initial=0)),
                       'overs':int(np.count_nonzero(peaks>=.99999)),'timing':digest}
                    scanned+=1
                if r['lead']>400 or r['tail']>450 or r['gap']>560 or (tr in ['ASV','YLT'] and (r['lead']<3 or r['tail']<6)):
                    flags+=1
                    print('REVIEW',name,r['lead'],r['tail'],r['gap'])
                if args.store_gaps and clip.get('quiet')!=[r['lead'],r['tail']]:
                    clip['quiet']=[r['lead'],r['tail']]
                    payload=(json.dumps(clip,ensure_ascii=False,separators=(',',':'))+'\n').encode()
                    tmp=path.with_suffix('.pending.json')
                    tmp.write_bytes(payload)
                    tmp.replace(path.with_suffix('.json'))
                    r['timing']=hashlib.sha256(payload).hexdigest()
                results[name]=r
                seconds+=r['seconds']
                cues+=len(marks)
                count+=1
            except Exception as e:
                errors+=1
                print('ERROR',name,repr(e),getattr(e,'stderr',b'')[:140])
                if errors>=12:break
            if (count+errors)%100==0:
                output.write_text(json.dumps(results))
                print(tr,count,'decoded',scanned,'at',round(seconds/max(.01,time.time()-start)),'x real time')
        output.write_text(json.dumps(results))
        print('Total',tr,count,'hours',round(seconds/3600,3),'cues',cues,'fresh decodes',scanned,'review',flags,'errors',errors)
        if count!=1189 or errors:sys.exit(1)

if __name__=='__main__':main()
