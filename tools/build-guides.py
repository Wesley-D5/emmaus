"""Index attributed, independently licensed reading notes. Python 3.10+, no packages.
Run in a folder containing books.json and the archives identified by study-sources.js.
For the complete production edition, invoke with --calvin. Include Clarke 2.0 and JFB 3.0.
The same CrossWire package repository supplies these public domain modules.
Source markup is decoded to text. The browser never executes downloaded markup.
"""
from pathlib import Path
from zipfile import ZipFile
from struct import iter_unpack
from xml.etree import ElementTree as ET
from collections import defaultdict, Counter
import html, json, re, zlib, unicodedata, difflib, sys

site=Path(__file__).resolve().parents[1]
dest=site/'data/lex/guides'
books=json.loads(Path('books.json').read_text())
db={b['id']: [[] for _ in b['v']] for b in books}
stats=Counter()
skipped=Counter()
counts={b['id']:b['v'] for b in books}

def plain(s):
    return ' '.join(html.unescape(re.sub(r'<[^>]+>', '',s)).replace('\xa0',' ').split())

def clean(s):
    s=re.sub(r'<note\b.*?</note>', '',s,flags=re.S|re.I)
    s=re.sub(r'<title\b.*?</title>','',s,flags=re.S|re.I)
    s=re.sub(r'<(?:div [^>]*eID=[^>]*|/p|br\s*/?|lb\s*/?|/row)>','\n',s)
    return '\n'.join(filter(None,(plain(t) for t in s.splitlines()))).strip()

def put(book,c,a,z,kind,content,meta=None):
    if not content:return
    if not 1<=c<=len(counts[book]) or not 1<=a<=z<=counts[book][c-1]:
        skipped[kind]+=1
        if skipped[kind]<8:print('Outside range',kind,book,c,a,z)
        return
    db[book][c-1].append([a,z,kind,content]+([meta] if meta else []))
    stats[kind]+=1

def sword(name,key):
    f=ZipFile(name+'.zip')
    conf=f.read(next(k for k in f.namelist() if k.endswith('.conf'))).decode()
    assert 'DistributionLicense=Public Domain' in conf
    for testament,tranche in [('ot',books[:39]),('nt',books[39:])]:
        get=lambda e:f.read(next(k for k in f.namelist() if k.endswith(testament+'.bz'+e)))
        offs=list(iter_unpack('<III',get('s')))
        index=list(iter_unpack('<III' if 'ModDrv=zCom4' in conf else '<IIH',get('v')))
        blob=get('z')
        cursor=2
        last=None
        for bk in tranche:
            cursor+=1
            for c,total in enumerate(bk['v'],1):
                cursor+=1
                chapter=index[cursor:cursor+total]
                cursor+=total
                # A SWORD passage can map several consecutive verse slots to one block.
                for a,(k,p,n) in enumerate(chapter,1):
                    if n==0 or a>1 and chapter[a-2]==(k,p,n):continue
                    z=a
                    while z<total and chapter[z]==(k,p,n):z+=1
                    if k!=last:
                        start,size,original=offs[k]
                        buffer=zlib.decompress(blob[start:start+size])
                        assert len(buffer)==original
                        last=k
                    text=buffer[p:p+n].decode('utf8',errors='replace')
                    if key=='jfb' and c==a==1:
                        # Several book prefaces are combined with the first
                        # record. Never attribute a book preface to verse 1.
                        labels=list(re.finditer(r'<title\b[^>]*>(?:CHAPTER|PSALM)\s+1\b[^<]*</title>',text))
                        if labels:text=text[labels[-1].end():]
                        elif 'INTRODUCTION' in text:
                            skipped['no JFB chapter heading']+=1
                            continue
                    if key=='henry':
                        text=re.split(r'<div\b[^>]*subType="x-preverse"[^>]*eID="pv\d+"[^>]*>|<div\b[^>]*eID="pv\d+"[^>]*subType="x-preverse"[^>]*/>',text)[-1]
                        if '<table>' in text:text=text.rsplit('</table>',1)[-1]
                    if key=='calvin':
                        # Keep only notes where the source supplies a verse label.
                        match=re.search(r'<div\b[^>]*annotateRef="(?:Bible:)?([^"]+)"',text)
                        if not match or not re.search(r'\.'+str(c)+r'\.'+str(a)+r'\b',match[1]):
                            skipped['no explicit Calvin verse']+=1
                            continue
                        text=text[match.start():]
                    text=clean(text).replace('\n--','\n')
                    if len(text)<2 or '\ufffd' in text:
                        skipped['incomplete '+key]+=1
                        continue
                    if key=='clarke' and a==1:
                        lines=re.split(r'(?:^|\n)(?=Verse 1\b)',text,maxsplit=1)
                        if c>1 and lines[0].strip():
                            put(bk['id'],c,1,total,key,lines[0].strip(),'chapter')
                        # Only keep a first-verse note with its own heading.
                        # In particular the Job and Isaiah book prefaces are truncated.
                        if len(lines)!=2:
                            skipped['no Clarke verse heading']+=1
                            continue
                        text=lines[1].strip()
                    if key=='jfb' and (bk['id'],c,a)==('rev',3,2):
                        # The two Sardis verses share slot 2 in JFB 3.0.
                        first,second=text.split('\n2. ',1)
                        assert first.startswith('1. Sardis')
                        put(bk['id'],c,1,1,key,first)
                        text='2. '+second
                    # A one-note chapter in MHCC is keyed to verse 1. Label it
                    # as a chapter reflection rather than a verse explanation.
                    if key=='henry' and a==z==1 and all(t[2]==0 for t in chapter[1:]):
                        put(bk['id'],c,1,total,key,text,'chapter')
                    else:
                        put(bk['id'],c,a,z,key,text)
        assert len(index)==cursor,(len(index),cursor)

def tyndale():
    f=ZipFile('tyndale_open-studynotes.zip')
    doc=ET.fromstring(f.read('Tyndale Open Study Notes/StudyNotes.xml'))
    names='Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Pr Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jon Mic Nah Hab Zeph Hagg Zech Mal Matt Mark Luke John Acts Rom 1Cor 2Cor Gal Eph Phil Col 1Thes 2Thes 1Tim 2Tim Titus Phlm Heb Jas 1Pet 2Pet 1Jn 2Jn 3Jn Jude Rev'.split()
    convert={label:x['id'] for label,x in zip(names,books,strict=True)}
    for item in doc:
        ref=item.findtext('refs')
        m=re.fullmatch(r'([123]?[a-zA-Z]+)\.(\d+)\.(\d+)(?:-(?:(\d+)\.)?(\d+))?',ref)
        assert m,ref
        book=convert[m[1]]
        c,v=int(m[2]),int(m[3])
        ce,ve=int(m[4] or c),int(m[5] or v)
        # Chapter 12's final clause in Revelation and 3 John's farewell
        # are the end of the preceding verse in the common local index.
        if book=='3jn' and c==1:v,ve=min(v,14),min(ve,14)
        if book=='rev' and c==12 and v==18:
            v=17
            if ce==c:ve=17
        lines=[]
        for p in item.findall('body/p'):
            for span in p.findall('span[@class="sn-ref"]'):
                prior=span.tail
                span.clear()
                span.tail=prior
            s=''.join(p.itertext()).strip()
            for line in s.split('•'):
                if line.strip():lines.append(' '.join(line.split()))
        text='\n'.join(lines)
        for i in range(c,ce+1):
            put(book,i,v if i==c else 1,ve if i==ce else counts[book][i-1],'tyndale',text,ref)

def rashi():
    # Sefaria counts a few chapter transitions and the Decalogue differently.
    # Match in canonical order and check every location against Hebrew consonants.
    def consonants(s):
        s=re.sub(r'<i class="footnote">.*?</i>', '',s)
        s=re.sub(r'<[^>]*>|\{[^}]*\}', '',s)
        return re.sub('[^א-ת]','',s)
    for b in books[:5]:
        book=b['id']
        raw=json.loads(Path('rashi-'+book+'.json').read_text())['versions'][0]
        assert raw['license']=='Public Domain' and 'Rosenbaum' in raw['versionTitle']
        source=json.loads(Path('heb-'+book+'.json').read_text())['versions'][0]['text']
        orig=json.loads((site/'data/orig'/(book+'.json')).read_bytes())
        units=[(c,v,consonants(''.join(w[0] for w in row))) for c,ch in enumerate(orig,1) for v,row in enumerate(ch,1)]
        j=0
        for c,ch in enumerate(source,1):
            data=raw['text'][c-1]
            for v,verse in enumerate(ch,1):
                span=4 if (book,c,v) in [('exo',20,13),('deu',5,17)] else 1
                first=units[j]
                last=units[j+span-1]
                x=consonants(verse)
                y=''.join(s[2] for s in units[j:j+span])
                j+=span
                confidence=difflib.SequenceMatcher(None,x,y,autojunk=False).ratio()
                if confidence<.78:
                    skipped['Rashi low match']+=1
                    print('Torah match',book,c,v,first[:2],x[:24],y[:24],round(confidence,3))
                    continue
                if len(data)<v or not data[v-1]:continue
                text='\n'.join(clean(s) for s in data[v-1] if s)
                put(book,first[0],first[1],last[1],'rashi',text,str(c)+'.'+str(v))
        assert j==len(units)


def letters(s):
    return ''.join(t for t in unicodedata.normalize('NFD',s.casefold()) if t.isalpha()).replace('ς','σ')

def note_hits(quote,occurrence,rows):
    # A strict quoted sequence identifies a particular occurrence, even when
    # the same dictionary word is repeated. A failed match stays a verse note.
    if not quote or not occurrence or occurrence=='0' or not rows:return []
    locs=[]
    for i,w in enumerate(rows):
        if len(w)<6 or not w[5]:
            locs.extend([(c,i) for c in letters(w[0])])
    stream=''.join(x[0] for x in locs)
    result=[]
    for fragment in re.split(r'\s*(?:&|…|\.{3})\s*',quote):
        q=letters(fragment)
        if not q:continue
        hits=[]
        for m in re.finditer(q,stream):
            a=m.start()
            z=m.end()-1
            if a>0 and locs[a-1][1]==locs[a][1]:continue
            if z+1<len(locs) and locs[z+1][1]==locs[z][1]:continue
            hits.append(sorted({locs[o][1] for o in range(a,z+1)}))
        if occurrence=='-1':
            for hit in hits:result+=hit
        elif occurrence.isnumeric() and 0<int(occurrence)<=len(hits):result+=hits[int(occurrence)-1]
    return sorted(set(result))

def translations():
    zf=ZipFile('tn-v93.zip')
    for bk in books:
        book=bk['id']
        file='en_tn/tn_'+book.upper()+'.tsv'
        if file not in zf.namelist():continue
        tags=json.loads((site/'data/orig'/(book+'.json')).read_bytes())
        lines=zf.read(file).decode().splitlines()[1:]
        for line in lines:
            target,uid,tags_raw,support,quote,num,body=line.split('\t')
            if ':' not in target:continue
            chapter,verses=target.split(':',1)
            if not chapter.isnumeric() or verses in ['intro','front']:continue
            c=int(chapter)
            if c<=0 or c>len(tags):continue
            text=re.sub(r'\[([^\]]+)\]\([^)]*\)',r'\1',body.replace(r'\n','\n'))
            text=re.sub(r'\(See:\s*[^()]{1,225}\)','',text,flags=re.I)
            text=re.sub(r'(?m)^[#*]+\s+','',text)
            text=plain(text.replace('**','').replace('*','').replace('\u2060','')).strip()
            if len(text)<5:continue
            for group in verses.split(','):
                m=re.fullmatch(r'\s*(\d+)(?:[-–](\d+))?\s*',group)
                if not m:continue
                a,ae=int(m[1]),int(m[2] or m[1])
                if a<1 or ae>len(tags[c-1]):continue
                clean_quote=quote.replace('\u2060','')
                matched=note_hits(clean_quote,num,tags[c-1][a-1]) if a==ae else []
                if matched:stats['matched']+=1
                put(book,c,a,ae,'notes',text,[uid,clean_quote,matched])

import base64, gzip

def add_parallel_notes():
    """Read the two additional public-domain CrossWire releases and local reading questions."""
    sword('Clarke','clarke')
    sword('JFB','jfb')
    rows=json.loads((site/'assets/js/content/reading-prompts.json').read_text())
    for book,c,a,z,body in rows:
        put(book,c,a,z,'emmaus',body)

def encode_guides(entries,total):
    # Leave the short commentary readable to older clients during an update.
    # Each part is an original row. No duplicated attribution or excerpt.
    base=[e for e in entries if e[2] in ('henry','emmaus')]
    for v in range(1,total+1):
        if not any(e[0]<=v<=e[1] for e in base):
            old=[e for e in entries if e[0]<=v<=e[1] and e[2] not in ('clarke','jfb')]
            if old:base.append(min(old,key=lambda r:len(r[3])))
    chosen={id(e) for e in base}
    packed=[e for e in entries if id(e) not in chosen]
    dump=lambda t: json.dumps(t,ensure_ascii=False,separators=(',',':'))
    buf=dump(packed).encode('utf8')
    assert len(buf)<2*1024*1024
    data=base64.b64encode(gzip.compress(buf,compresslevel=7,mtime=0)).decode('ascii')
    return dump(base+[[0,0,'gz2',data,len(buf),len(packed)]])+'\n'

def save():
    covered=Counter()
    peak=0
    empty=[]
    for book,items in db.items():
        (dest/book).mkdir(exist_ok=True,parents=True)
        for c,entries in enumerate(items,1):
            entries.sort(key=lambda row:(row[1]-row[0],row[0]))
            for v in range(1,counts[book][c-1]+1):
                kinds={r[2] for r in entries if r[0]<=v<=r[1]}
                covered[len(kinds)]+=1
                if not kinds:empty.append((book,c,v))
            target=dest/book/(str(c)+'.json')
            payload=encode_guides(entries,counts[book][c-1])
            tmp=target.with_suffix('.part')
            tmp.write_text(payload)
            tmp.replace(target)
            peak=max(peak,len(payload))
    print('Records',stats)
    print('Skipped',skipped)
    print('Verse coverage by number of sources',covered,'largest',peak)
    print('Uncovered',empty[:8])

if __name__=='__main__':
    tyndale()
    rashi()
    sword('MHCC','henry')
    sword('Wesley','wesley')
    if '--calvin' in sys.argv:sword('CalvinCommentaries','calvin')
    translations()
    add_parallel_notes()
    save()
