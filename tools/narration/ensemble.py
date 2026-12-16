"""Time-aligned, multiple-reader scenes from the BSB.

The renderer exports a single gapless track. Cues land in the rests *between*
readers so an entire part can be taken by a learner with no audible overlaps.
"""
from argparse import ArgumentParser
from pathlib import Path
import sys, time, json, hashlib
import numpy as np
from misaki import en, espeak
from render import (ROOT, SR, Studio, PROFILES, encode, write_json, segment,
                    dictionary_for, clean, speech_model)
from readings import apply_context

# Mixes are original teaching voices, with a separate dialect flag.
CAST={
 'sage':({'bm_george':.77,'bm_daniel':.2,'am_michael':.03},.945,1),
 'clay':({'am_onyx':.58,'am_michael':.28,'am_fenrir':.14},.953,0),
 'aspen':({'am_fenrir':.67,'am_michael':.19,'am_puck':.14},.945,0),
 'stone':({'bm_george':.6,'am_michael':.35,'bm_daniel':.05},.93,1),
 'elm':({'bm_fable':.85,'bm_george':.15},.98,1),
 'reed':({'am_puck':.72,'am_fenrir':.18,'am_michael':.1},.94,0),
 'port':({'am_echo':.72,'am_michael':.28},.945,0),
 'oak':({'am_michael':.38,'am_onyx':.22,'bm_george':.25,'am_fenrir':.15},.91,0),
 'laurel':({'bf_emma':.81,'bf_alice':.19},.985,1),
 'dove':({'af_heart':.32,'af_bella':.46,'af_nova':.22},.94,0),
 'lily':({'bf_isabella':.65,'bf_emma':.35},.965,1),
 'almond':({'af_kore':.67,'af_heart':.21,'af_sarah':.12},.94,0),
 'iris':({'bf_alice':.75,'bf_lily':.25},.96,1),
 'blue':({'af_sarah':.7,'af_kore':.3},.935,0),
 'brook':({'af_heart':.2,'af_nicole':.35,'af_sky':.45},.94,0)}
CAST.update({name:(blend,speed,0) for name,(blend,speed) in PROFILES.items()})

def fixes_for(cues):
    data={}
    for row in (Path(__file__).with_suffix('.tsv')).read_text().splitlines():
        if not row or row.startswith('#'):continue
        name,index,word,occurrence,sound=row.split()
        if name==cues['ch']:
            target=int(index)-1
            if not (0<=target<len(cues['lines'])):raise ValueError(row)
            data.setdefault(target,[]).append((word,int(occurrence),sound))
    return data

def tts_models():
    uk=en.G2P(british=True,fallback=espeak.EspeakFallback(british=True))
    us=speech_model(True)
    for name,phonemes in dictionary_for(True).items():
        uk.lexicon.golds[name]=phonemes
        uk.lexicon.golds[name+"'s"]=uk.lexicon._s(phonemes)
    return us,uk

def render_scene(item,studio,g2ps,styles,debug=False):
    marks=[]
    pieces=[]
    total=0
    fixes=fixes_for(item)
    pauses=[]
    for i,(part,voice) in enumerate(zip(item['lines'],item['voices'],strict=True)):
        blend,speed,brit=CAST[voice]
        studio.style=styles[voice]
        model=g2ps[brit]
        txt=clean(part).replace('“','').replace('”','').strip()
        ps,tokens=model(txt,preprocess=False)
        if '❓' in ps:raise ValueError('Unknown pronunciation in '+part)
        if i in fixes:ps=apply_context(tokens,fixes[i])
        ps=' '.join(''.join(c for c in ps if c in studio.vocab and c not in '“”"()').split())
        if not any(c.isalpha() for c in ps):raise ValueError('No pronunciation for '+part)
        if debug:print(i+1,voice,txt,ps,flush=True)
        # Rest between lines is based on the speaker's unfinished thought.
        rest=.44
        if i+1==len(item['lines']):rest=.75
        elif item['ch']=='response':rest=.37 if i%2==0 else .56
        elif txt.endswith((',',':','—',';','–')):rest=.22
        elif not txt.endswith(('.','!','?','’')):rest=.21
        elif voice==item['voices'][i+1]:rest=.36
        elif txt.endswith('?'):rest=.56
        elif part.endswith('”') and item['lines'][i+1][0].islower():rest=.23
        if item['ch']=='response':
            # Give each repetition a little space to breathe.
            speed+=([.006,0,-.011,.009,-.005,.002][(i//2)%6])
        first=True
        chunks=segment([ps],endpause=rest)
        while chunks:
            seq,_,pause=chunks.pop(0)
            try:
                signal,frames=studio.synth(seq,speed)
            except RuntimeError:
                if len(seq)<70:raise
                cut=seq.rfind(' ',0,len(seq)//2+12)
                if cut<8:raise
                chunks[:0]=[(seq[:cut],[],.17),(seq[cut+1:],[],pause)]
                continue
            active=np.flatnonzero(np.abs(signal)>.0018)
            if not len(active):raise ValueError('Silent cue')
            audio=signal[max(0,active[0]-1900):active[-1]+2201].copy()
            ramp=np.linspace(0,1,min(130,len(audio)//2),dtype=np.float32)
            audio[:len(ramp)]*=ramp
            audio[-len(ramp):]*=ramp[::-1]
            rms=float(np.sqrt(np.mean(audio**2)))
            audio*=min(1.72,max(.67,.082/rms))
            if first:
                first=False
                # The end of this turn will be the exact beginning of the
                # next. The script can pause without making a learner hear
                # their line first.
                marks.append(round(total/SR,4))
            pieces.append(audio)
            total+=len(audio)
            silence=max(1320,round(pause*SR)-3300)
            pieces.append(np.zeros(silence,np.float32))
            total+=silence
        pauses.append(rest)
    out=np.concatenate(pieces)
    peak=np.abs(out)>.76
    out[peak]=np.sign(out[peak])*(.76+.155*np.tanh((np.abs(out[peak])-.76)/.155))
    return out,dict(k=item['key'],voice='ensemble',d=round(len(out)/SR,4),m=marks,engine='2026-12-15.1')

def main():
    ap=ArgumentParser()
    ap.add_argument('file',type=Path)
    ap.add_argument('--voices',type=Path,default=ROOT/'data/tts/voices.bin')
    ap.add_argument('--model',type=Path,required=True)
    ap.add_argument('--worker',type=Path,required=True)
    ap.add_argument('--out',type=Path,default=ROOT/'data/audio/studio/ensemble')
    ap.add_argument('--force',action='store_true')
    ap.add_argument('--debug',action='store_true')
    ap.add_argument('--only',nargs='+')
    args=ap.parse_args()
    args.out.mkdir(parents=True,exist_ok=True)
    stamp=hashlib.sha256(Path(__file__).read_bytes()).hexdigest()[:16]
    studio=Studio(args.model,args.worker,args.voices,'cedar')
    with np.load(args.voices,allow_pickle=False) as packs:
        styles={k:sum(w*packs[name] for name,w in v[0].items()).reshape(-1,256) for k,v in CAST.items()}
    g2ps=tts_models()
    count=skipped=0
    start=time.monotonic()
    seconds=0
    try:
        for item in map(json.loads,args.file.open()):
            assert item['tr']=='ensemble' and item['id']=='play'
            if args.only and item['ch'] not in args.only:continue
            path=args.out/('play-'+item['ch']+'.m4a')
            meta=path.with_suffix('.json')
            fingerprint=stamp+'-'+hashlib.sha256(json.dumps(fixes_for(item)).encode()).hexdigest()[:12]
            if meta.exists() and path.exists() and not args.force:
                previous=json.loads(meta.read_text())
                if previous['k']==item['key'] and previous.get('version')==fingerprint and path.stat().st_size==previous['bytes']:
                    skipped+=1
                    continue
            audio,info=render_scene(item,studio,g2ps,styles,args.debug)
            info['version']=fingerprint
            result=encode(path,audio,info,item['label'])
            write_json(meta,result)
            count+=1
            seconds+=result['d']
            print(count,item['ch'],result['d'],'s',round(seconds/(time.monotonic()-start),1),'x',flush=True)
    finally:
        studio.close()
    print('Finished',count,'scenes',skipped,'unchanged',round(seconds/60,1),'minutes',flush=True)

if __name__=='__main__':
    main()
