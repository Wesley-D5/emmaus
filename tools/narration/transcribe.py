"""Produce local character time stamps for aligning public-domain readers."""
from pathlib import Path
import argparse
import json
import subprocess
import time

import imageio_ffmpeg
import numpy as np
import onnxruntime as ort


def model(path, threads):
    so = ort.SessionOptions()
    so.intra_op_num_threads = threads
    so.inter_op_num_threads = 1
    so.add_session_config_entry('session.intra_op.allow_spinning', '0')
    return ort.InferenceSession(str(path), so, providers=['CPUExecutionProvider'])


def audio(path, start=0, duration=99999):
    cmd = [imageio_ffmpeg.get_ffmpeg_exe(), '-loglevel', 'error', '-ss', str(start),
           '-i', str(path), '-t', str(duration), '-f', 'f32le', '-ar', '16000', '-ac', '1', '-']
    return np.frombuffer(subprocess.check_output(cmd), np.float32)


def transcribe(samples, engine, vocab, seconds=16):
    chunk, overlap = seconds * 16000, 16000
    n = len(samples)
    text, times = [], []
    for start in range(0,n,chunk):
        lo, hi = max(0,start-overlap), min(n,start+chunk+overlap)
        if hi-lo<1600: break
        x = samples[lo:hi]
        values = ((x-np.mean(x))/np.sqrt(x.var()+1e-7))[None,:]
        logits = engine.run(None, {'input_values': values})[0][0]
        indices = logits.argmax(1)
        at = np.where((indices>3)&(indices!=np.roll(indices,1)))[0]
        for i in at:
            t=lo+i*320+160
            if start<=t<start+chunk:
                text.append(vocab[indices[i]])
                times.append(t//160)
    return ''.join(text),np.array(times,dtype='int32')


def glitches(times,peak):
    # A quantized model can miss a whole window even in a clean recording.
    # Require 3+ seconds with actual speech before a second, FP32 pass.
    gaps=[]
    for a,b in zip([0,*times],[*times,len(peak)]):
        if b-a>290 and np.mean(peak[a:b]>.016)>.10:
            x=max(0, int(a)//100*100-100)
            y=min(len(peak), int(b)//100*100+200)
            if gaps and x<gaps[-1][1]: gaps[-1][1]=y
            else:gaps.append([x,y])
    return gaps


def save(path, text, times, peak):
    path.parent.mkdir(parents=True,exist_ok=True)
    tmp=path.with_suffix('.tmp.npz')
    np.savez_compressed(tmp,txt=text,times=times,peak=peak.astype('float16'))
    tmp.replace(path)


def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--sources',type=Path,default=Path('sources.json'))
    ap.add_argument('--model',type=Path,default=Path('model_quantized.onnx'))
    ap.add_argument('--fp32',type=Path,default=Path('float.onnx'))
    ap.add_argument('--vocab',type=Path,default=Path('vocab.json'))
    ap.add_argument('--threads',type=int,default=3)
    ap.add_argument('--repair-only',action='store_true')
    ap.add_argument('--verify-only',action='store_true')
    ap.add_argument('--filter',default='')
    args=ap.parse_args()
    vocab={i:(' ' if c=='|' else c.lower()) for c,i in json.loads(args.vocab.read_text()).items()}
    engine=repair=None
    for entry in json.loads(args.sources.read_text()):
        source=Path(entry['audio'])
        if args.filter not in str(source): continue
        target=Path(entry['coded'])
        if not source.is_file(): continue
        if not target.exists():
            if args.repair_only or args.verify_only:continue
            if engine is None:engine=model(args.model,args.threads)
            x=audio(source)
            peak=np.max(np.abs(x[:len(x)//160*160].reshape(-1,160)),axis=1)
            text,times=transcribe(x,engine,vocab)
            save(target,text,times,peak)
            print(time.strftime('%H:%M:%S'),source,len(peak)/100,flush=True)
        else:
            with np.load(target) as d:
                text,times,peak=str(d['txt']),d['times'],d['peak']
        gaps=glitches(times,peak)
        if not gaps:continue
        print('Review',target,gaps,flush=True)
        if args.verify_only:continue
        if repair is None:repair=model(args.fp32,args.threads)
        for a,b in gaps:
            start=max(0,a-100)
            x=audio(source,start/100,(b+100-start)/100)
            more,t=transcribe(x,repair,vocab,10)
            t+=start
            u,v=np.searchsorted(t,[a,b])
            left,right=np.searchsorted(times,[a,b])
            if v-u>right-left:
                text=text[:left]+more[u:v]+text[right:]
                times=np.concatenate((times[:left],t[u:v],times[right:]))
        if len(times)!=len(text) or min(np.diff(times))<0:raise ValueError(target)
        save(target,text,times,peak)
        more=glitches(times,peak)
        if more:print('Check again',target,more,flush=True)


if __name__=='__main__':main()
