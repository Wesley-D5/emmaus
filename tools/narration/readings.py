"""Contextual English pronunciations for the audio edition.

A verse or cue override addresses a specific occurrence of a written word. It
cannot insert text. Keep these tables small, and invalidate only affected tracks.
"""
from __future__ import annotations
from collections import defaultdict
from functools import lru_cache
from pathlib import Path
import hashlib
import json
import re

HERE=Path(__file__).resolve().parent

@lru_cache(maxsize=1)
def tables():
    by_track=defaultdict(lambda:defaultdict(list))
    for name in ['context.tsv','teaching-context.tsv']:
        for row in (HERE/name).read_text().splitlines():
            if not row or row.startswith('#'):
                continue
            track,line,word,occurrence,sound=row.split()
            first,_,second=line.partition('.')
            key=int(first),int(second or 1)
            entry=word,int(occurrence),sound
            slot=by_track[track][key]
            if any(existing[:2]==entry[:2] for existing in slot):
                raise ValueError('Conflicting pronunciation '+row)
            slot.append(entry)
    return {n:{k:tuple(v) for k,v in fixes.items()} for n,fixes in by_track.items()}

def context_for(item):
    return tables().get(item['tr']+'/'+item['id']+'-'+str(item['ch']),{})

def apply_context(tokens,fixes):
    for word,occurrence,sound in fixes:
        matches=[t for t in tokens if t.text.lower()==word]
        if not 0<=occurrence<len(matches):
            raise ValueError(f'Cannot find occurrence {occurrence+1} of {word}')
        if sound.startswith('='):
            # A period on a one-word cue can sound like an extra syllable.
            # Only allow this form on a single, literal word.
            if len(fixes)!=1 or any(t is not matches[0] and any(c.isalpha() for c in t.text) for t in tokens):
                raise ValueError('A dry take needs one word')
            sound=sound[1:]
            if sound!=matches[0].phonemes:
                raise ValueError('A dry take cannot change the spoken word')
            return sound
        matches[occurrence].phonemes=sound
    return ''.join(t.phonemes+t.whitespace for t in tokens)

def key_for(item,words,*,legacy=False):
    text=' '.join([item.get('title',''),*item['lines']])
    used=set(re.findall(r"[^\W\d_]+",text)).intersection(words)
    pairs=[(k,words[k]) for k in sorted(used)]
    if not legacy:
        for (index,line),entries in sorted(context_for(item).items()):
            pairs.append((index,line,entries))
    return hashlib.sha256(json.dumps(pairs,ensure_ascii=False).encode()).hexdigest()[:16]
