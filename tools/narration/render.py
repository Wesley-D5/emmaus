"""Render complete, time-aligned local Emmaus readings with Kokoro on Apple Silicon.

Input is JSON Lines from chapters.mjs or lessons.mjs. No text is sent to a service.
Resume and re-run safely: each completed track is committed by atomic rename,
then its metadata. Build-time data stays under data/audio, never in the app shell.
"""
from __future__ import annotations
import argparse
import concurrent.futures
import functools
import hashlib
import json
import math
import os
import re
import subprocess
import sys
import time
from pathlib import Path

import numpy as np
from misaki import en, espeak
from num2words import num2words
from readings import key_for, context_for, apply_context

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
SR = 24000
# Preserve Michael's natural breath and lower register, with a little softness
# in the consonants. A brighter, conversational read for the guided classes.
PROFILES = {
    'cedar': ({'am_michael': .76, 'bm_george': .16, 'am_fenrir': .08}, .94),
    'olive': ({'af_heart': .65, 'bf_emma': .2, 'af_bella': .15}, .92),
}
REVISION = '2026-12-15.1'
FRACTIONS = {'1/2':'one half','1/3':'one third','2/3':'two thirds','1/4':'one quarter','3/4':'three quarters'}

def fraction(match):
    num, part = match.groups()
    spoken = FRACTIONS[part]
    if not num:
        return spoken
    return num + ' and ' + spoken.replace('one ', 'a ')

def clean(text):
    text = text.replace('\u200b','').replace('\u00ad','').replace('’',"'").replace('‘',"'")
    text = text.replace('`',"'").replace('–','-').replace('—',' — ').replace('--',' — ')
    text = text.replace('[','').replace(']','').replace('{','').replace('}','')
    text = re.sub(r'(?<=\w)\s+([\x27]s)\b',r'\1',text)
    text = re.sub(r'\b(?:(\d+) )?(1/2|1/3|2/3|1/4|3/4)\b',fraction,text)
    text = re.sub(r'\b([0-9]+):([0-9]+)\b',r'\1 verse \2',text)
    text = re.sub(r'(?<=\d)\s*[-—]\s*(?=\d)',' through ',text)
    text = re.sub(r'\b(\d+)(st|nd|rd|th)\b',lambda m:num2words(int(m[1]),to='ordinal'),text)
    text = re.sub(r'\b\d{1,3}(?:,\d{3})+\b|\b\d+\b',lambda m:num2words(int(m[0].replace(',',''))).replace(' and ', ' ').replace(',', ''),text)
    text = text.replace(' I AM ', ' I am ')
    # Set small-cap Lord and long all-caps quotations in spoken case, so the
    # voice doesn't spell out regular English words letter by letter.
    text = re.sub(r'\b[A-Z]{2,}\b', lambda m: {'YHWH':'Yahweh','II':'the second','III':'the third','AM':'am','BC':'B.C.','AD':'A.D.'}.get(m[0],m[0].capitalize()),text)
    text = re.sub(r'\b([A-Z][a-z]+)-(?=[A-Za-z])',r'\1 ',text)
    return ' '.join(text.split())

def dictionary_for(teaching=False):
    words={}
    dictionary = (HERE/'pronunciation.tsv').read_text()
    if teaching: dictionary += '\n' + (HERE/'teaching.tsv').read_text()
    for line in dictionary.splitlines():
        if not line or line.startswith('#'): continue
        word,ps = line.split()
        words[word] = ps
    return words

def speech_model(teaching=False):
    g2p = en.G2P(fallback=espeak.EspeakFallback(False))
    for word,ps in dictionary_for(teaching).items():
        g2p.lexicon.golds[word] = ps
        g2p.lexicon.golds[word+"'s"] = g2p.lexicon._s(ps)
    return g2p

def revision_stamp(teaching):
    paths=[HERE/'pronunciation.tsv']
    if teaching: paths.append(HERE/'teaching.tsv')
    return tuple(p.stat().st_mtime_ns for p in paths)

class Studio:
    def __init__(self, directory, engine, voices, profile):
        self.directory = Path(directory).absolute()
        self.vocab = json.loads((self.directory/'_kokoro_vocab.json').read_text())['vocab']
        self.engine = str(Path(engine).resolve())
        self.proc = None
        self.g2p = speech_model()
        self.teaching = False
        self.revision = revision_stamp(False)
        self.words = dictionary_for()
        self.profile = profile
        blend, self.rate = PROFILES[profile]
        with np.load(voices, allow_pickle=False) as packs:
            self.style = sum(packs[k] * w for k,w in blend.items()).reshape(-1,256)
        self.preview = False
        self.count = 0

    @functools.lru_cache(maxsize=12000)
    def phonemes(self, text, fixes=()):
        spoken = clean(text)
        if not spoken: return ''
        ps, tokens = self.g2p(spoken,preprocess=False)
        if '❓' in ps: raise ValueError(f'Unspoken tokens {[(w.text,w.phonemes) for w in tokens if w.phonemes is None]} in {spoken[:100]}')
        if fixes: ps=apply_context(tokens, fixes)
        # Strip silent punctuation and avoid tokens the model doesn't know.
        ps = ''.join(c for c in ps if c in self.vocab and c not in '“”"()')
        if not any(c.isalpha() for c in ps) and any(c.isalpha() for c in spoken):
            raise ValueError(f'Empty pronunciation for {spoken}')
        return ' '.join(ps.split())

    def close(self):
        if self.proc:
            self.proc.stdin.close()
            self.proc.wait(timeout=15)
            self.proc = None

    def synth(self, ps, rate):
        ids = [0] + [self.vocab[p] for p in ps] + [0]
        assert 3 <= len(ids) <= 256
        data = json.dumps({'ids':ids, 'style':self.style[len(ps)-1].tolist(), 'rate':rate}).encode() + b'\n'
        for attempt in range(3):
            if self.proc is None:
                self.proc = subprocess.Popen([self.engine, self.directory], stdout=subprocess.PIPE, stdin=subprocess.PIPE,
                    env={**os.environ, 'KOKORO_HYBRID_ROWS':os.environ.get('KOKORO_HYBRID_ROWS','6,11')})
            try:
                self.proc.stdin.write(data)
                self.proc.stdin.flush()
                info = json.loads(self.proc.stdout.readline())
                if 'error' in info: raise RuntimeError(info['error'])
                audio = np.frombuffer(self.proc.stdout.read(info['n'] * 4), dtype='<f4')
                if len(audio) != info['n']: raise EOFError()
                break
            except (OSError, json.JSONDecodeError, EOFError) as err:
                self.proc.kill()
                self.proc.wait()
                self.proc = None
                if attempt == 2: raise err
        if len(info['frames']) != len(ids) or abs(sum(info['frames'])*600 - len(audio)) > 600:
            raise ValueError('Unaligned frame count')
        if not np.isfinite(audio).all() or np.max(np.abs(audio)) < .015:
            raise ValueError('Missing/invalid waveform')
        self.count += 1
        return audio, info['frames']

    def prepare(self, lessons):
        stamp=revision_stamp(lessons)
        if lessons != self.teaching or stamp != self.revision:
            self.teaching=lessons
            self.g2p=speech_model(lessons)
            self.words=dictionary_for(lessons)
            self.phonemes.cache_clear()
            self.revision=stamp

    def render(self, item):
        lessons = item['tr'] == 'lessons'
        self.prepare(lessons)
        lines = item['lines']
        marks, pieces, total = [None] * len(lines), [], 0
        chunks, show = [], []
        if item.get('title'):
            chunks.append((self.phonemes(item['title']), [], .68))
        fixes = context_for(item)
        used = set()
        def spoken(text, cue, line=1):
            slot=(cue,line)
            if slot in fixes: used.add(slot)
            return self.phonemes(text, fixes.get(slot,()))
        if lessons:
            for idx,text in enumerate(lines):
                lines_in_cue = [spoken(t,idx+1,j) for j,t in enumerate(text.split('\n'),1) if t.strip()]
                if any(sound.startswith('=') for _,_,sound in fixes.get((idx+1,1),())):
                    if len(lines_in_cue)!=1:
                        raise ValueError('A dry take needs a one-word cue')
                    chunks.append((lines_in_cue[0],[(idx,0)],.59))
                else:
                    chunks.extend(segment(lines_in_cue,idx,.59))
        else:
            chunks.extend(segment([spoken(t,i) for i,t in enumerate(lines,1)]))
        if used != set(fixes):
            raise ValueError(f'Missing cues for pronunciation {set(fixes)-used}')
        rate = self.rate
        if not lessons and item['id'] in ('psa','lam','sng','job'):
            rate -= .025
        while chunks:
            ps, where, pause = chunks.pop(0)
            try:
                sound, frames = self.synth(ps,rate)
            except RuntimeError:
                if len(ps) < 70: raise
                cut = ps.rfind(' ',0,len(ps)//2+12)
                if cut < 10: raise
                chunks[:0] = [(ps[:cut],[(i,j) for i,j in where if j<cut],.18),
                    (ps[cut+1:],[(i,j-cut-1) for i,j in where if j>cut],pause)]
                continue
            # Retain consonants and breath. Trim only very quiet lead/tail,
            # then reserve distinct silences for clauses and full sentences.
            voiced = np.flatnonzero(np.abs(sound)>.0028)
            lo = max(0, int(voiced[0]) - 2160)
            hi = min(len(sound), int(voiced[-1]) + 2880)
            part = sound[lo:hi].copy()
            fade = min(len(part)//2,192)
            ramp = np.linspace(0,1,fade,dtype=np.float32)
            part[:fade] *= ramp
            part[-fade:] *= ramp[::-1]
            for i,j in where:
                offset = max(0, sum(frames[:j+1])*600 - lo - 900)
                if marks[i] is None: marks[i] = round((total+offset)/SR,3)
            if self.preview: show.append([round(total/SR,3),round(len(part)/SR,3),ps])
            pieces.append(part)
            total += len(part)
            if not chunks: pause = .85
            pad = max(0, round(SR*pause) - 4200)
            if pad:
                pieces.append(np.zeros(pad,np.float32))
                total += pad
        if not total or any(t.strip() and marks[i] is None for i,t in enumerate(lines)):
            raise ValueError('Incomplete narration')
        sound = np.concatenate(pieces)
        rms = float(np.sqrt(np.mean(np.square(sound))))
        peak = float(np.max(np.abs(sound)))
        if not .006 < rms < .2 or peak > 1.8: raise ValueError(f'Unexpected levels {rms} {peak}')
        # Comfortable narration level, with a soft knee only on transient peaks.
        sound *= min(2.2, .082/rms)
        edge = np.abs(sound)>.78
        sound[edge] = np.sign(sound[edge])*(.78+.135*np.tanh((np.abs(sound[edge])-.78)/.135))
        if self.preview: print(json.dumps(show,ensure_ascii=False),flush=True)
        return sound, dict(d=round(total/SR,3), m=marks, k=item['key'], voice=self.profile, engine=REVISION,readings=key_for(item,self.words))

def segment(lines, block=None, endpause=.75):
    # Mark verse starts in phoneme space before chunking. The model returns a
    # duration for each token, so a verse spanning two sentences needs no guess.
    seq = ''
    starts = []
    for i,p in enumerate(lines):
        if not p: continue
        if seq: seq += ' '
        if block is None or not starts: starts.append((i if block is None else block,len(seq)))
        seq += p
        if block is not None and seq[-1] not in '.?!:;…': seq += '.'
    if not seq: return []
    # Split at sentence endings, otherwise at a clause or word boundary. Never
    # discard overflow. A wrong cutoff here used to cost the end of long verses.
    chunks = []
    pos = 0
    while pos < len(seq):
        remaining = len(seq)-pos
        if remaining <= 215:
            end = len(seq)
        else:
            upper = min(pos+210,len(seq)-48)
            candidates = [k for k in range(pos+52,upper+1) if seq[k]==' ']
            if not candidates: raise ValueError(f'Cannot split {seq[pos:pos+100]}')
            def quality(k):
                p = seq[k-1]
                punctuation = 130 if p in '.?!…' else 76 if p in ';:—' else 51 if p==',' else 0
                return punctuation - abs(k-pos-172)*.46
            end = max(candidates,key=quality)
        ps = seq[pos:end]
        pause = endpause if end==len(seq) else .44 if ps[-1] in '.!?…' else .28 if ps[-1] in ':;—' else .19 if ps[-1]==',' else .1
        chunks.append((ps,[(i,j-pos) for i,j in starts if pos<=j<end],pause))
        pos = end+1
    return chunks

def write_json(file, data):
    tmp = file.with_suffix('.pending')
    tmp.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
    tmp.replace(file)

def encode(path, sound, meta, label):
    import imageio_ffmpeg
    tmp = path.with_suffix('.pending.m4a')
    cmd = [imageio_ffmpeg.get_ffmpeg_exe(),'-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','pipe:0',
        '-c:a','aac_at','-b:a','64000','-movflags','+faststart','-metadata','title='+label,
        '-metadata','artist=Emmaus • '+meta['voice'].title()+' (AI)','-metadata','album=Emmaus',str(tmp)]
    subprocess.run(cmd,input=sound.astype('<f4',copy=False).tobytes(),check=True)
    size = tmp.stat().st_size
    if size < meta['d']*4000: raise ValueError('Truncated encode')
    tmp.replace(path)
    meta['bytes'] = size
    meta['sha256'] = hashlib.sha256(path.read_bytes()).hexdigest()
    return meta

def run():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('input', type=Path)
    ap.add_argument('--model',type=Path,required=True)
    ap.add_argument('--worker',type=Path,required=True)
    ap.add_argument('--voices',type=Path,default=ROOT/'data/tts/voices.bin')
    ap.add_argument('--out',type=Path,default=ROOT/'data/audio/studio')
    ap.add_argument('--profile',choices=PROFILES,default='cedar')
    ap.add_argument('--match',default='.*')
    ap.add_argument('--preview',action='store_true')
    ap.add_argument('--force',action='store_true')
    args=ap.parse_args()
    studio=Studio(args.model,args.worker,args.voices,args.profile)
    studio.preview=args.preview
    start = time.monotonic()
    duration, count, skipped, errors = 0,0,0,0
    def commit(pending):
        nonlocal count,duration
        if not pending: return
        path,future,track = pending
        meta = future.result()
        write_json(path.with_suffix('.json'),meta)
        duration += meta['d']
        count += 1
        elapsed = time.monotonic()-start
        print(time.strftime('%H:%M:%S'), count,track,meta['d'], 'seconds', round(duration/3600,3),'h total',round(duration/elapsed,1),'x real time',flush=True)
    with concurrent.futures.ThreadPoolExecutor(1) as pool, args.input.open() as fh:
        pending = None
        for line in fh:
            item = json.loads(line)
            directory = args.out/item['tr']
            track = item['id']+'-'+str(item['ch'])
            full = item['tr']+'/'+track
            if not re.fullmatch(r'[a-zA-Z0-9-]+/[a-zA-Z0-9-]+',full): raise ValueError(full)
            if not re.fullmatch(args.match, full): continue
            directory.mkdir(parents=True,exist_ok=True)
            path = directory/(track+'.m4a')
            record = path.with_suffix('.json')
            studio.prepare(item['tr']=='lessons')
            if not args.force and path.exists() and record.exists():
                old = json.loads(record.read_text())
                if old.get('readings') == key_for(item,studio.words) and old.get('engine')==REVISION and old['k']==item['key'] and old['voice']==args.profile and old['bytes']==path.stat().st_size:
                    skipped += 1
                    continue
            try:
                snd, m = studio.render(item)
            except Exception as exc:
                import traceback
                traceback.print_exc()
                errors += 1
                print('FAIL',full,repr(str(exc))[:300],flush=True)
                if errors>=10: raise
                continue
            commit(pending)
            pending = (path,pool.submit(encode,path,snd,m,item.get('title') or item.get('label') or track),full)
        commit(pending)
    studio.close()
    print('Finished',count,'skipped',skipped,'errors',errors,'phrases',studio.count,flush=True)
    if errors: sys.exit(1)

if __name__ == '__main__': run()
