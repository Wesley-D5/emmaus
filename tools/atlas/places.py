"""Build the offline place index from OpenBible's JSONL export. No network.

Source https://github.com/openbibleinfo/Bible-Geocoding-Data (CC BY 4.0).
Adapted names, selected identifications and chapter links. The status flags are
conservative display categories for Emmaus, not probabilities or a consensus.
"""
from pathlib import Path
import json
import collections
import re
import subprocess
import sys

ROOT=Path(__file__).resolve().parents[2]
FOLDER=Path(sys.argv[1] if len(sys.argv)>1 else '.')
BOOKS=json.loads(subprocess.check_output(['node','--input-type=module','-e',
    'import { BOOKS } from "./assets/js/lib/ref.js";console.log(JSON.stringify(BOOKS))'],cwd=ROOT))
verse_num={}
idx=0
for bn,b in enumerate(BOOKS,1):
    for c,n in enumerate(b['v'],1):
        for v in range(1,n+1):
            verse_num[f'{bn:02d}{c:03d}{v:03d}']=idx
            idx+=1
assert idx==31102
modern={d['id']:d for d in map(json.loads,open(FOLDER/'modern.jsonl'))}
out=[]
snags=[]
cited=set()
undetermined={'eden-1','babylon-2','babylon-3','nod','azazel','holy-place-1','most-holy-place-1','nohah','biziothiah','bamah'}
tentative={'emmaus','golgotha','mount-sinai','mount-horeb','ophir','sodom','gomorrah','tarshish-1','tarshish-2','ur-1','red-sea','garden-of-gethsemane','ai-1','ararat','mount-ararat'}
for d in map(json.loads,open(FOLDER/'ancient.jsonl')):
    refs=[]
    for v in d.get('verses',[]):
        if v['sort'] not in verse_num:
            snags.append((d['url_slug'],v['usx'],v['sort']))
            continue
        refs.append(verse_num[v['sort']])
        cited.add(v['sort'][:5])
    if not refs:continue
    name=re.sub(r' \d+$','',d['friendly_id'])
    slug=d['url_slug']
    options=[]
    for assoc in json.loads(d['extra']).get('associations',[]):
        place=modern.get(assoc.get('modern_id'))
        if not place or not place.get('lonlat'):continue
        lon,lat=map(float,place['lonlat'].split(','))
        if not (-13<lon<73 and 6<lat<49):continue
        options.append([assoc.get('score',0),assoc['name'],round(lon,5),round(lat,5)])
    options.sort(key=lambda p:-p[0])
    kind=next((t for t in d['types'] if t!='special'),'place')
    item={'id':slug,'uid':d['id'],'name':name,'kind':kind,'refs':sorted(set(refs))}
    if not options or slug in undetermined or options[0][0]<=0:
        item['status']='unlocated'
    else:
        score,site,lon,lat=options[0]
        second=options[1][0] if len(options)>1 else 0
        status='known'
        if slug in tentative or score<470 or second>=score*.65:status='debated'
        elif score<785 or second>=score*.35:status='proposed'
        if kind in ['region','mountain range','river','valley','body of water','natural area','people group','road','mountain pass','wadi','district in settlement','canal','island']:
            item['area']=True
        item.update(point=[lon,lat],site=site,status=status)
        if status=='debated':
            alt=[o[1:] for o in options[1:] if o[0]>0 and o[1]!=site and o[2:]!=[lon,lat]][:3]
            if alt:item['alternatives']=alt
    out.append(item)
out.sort(key=lambda p:(-len(p['refs']),p['name']))
assert len(set(p['id'] for p in out))==len(out)
dest=ROOT/'assets/js/content/atlas'
dest.mkdir(exist_ok=True,parents=True)
(dest/'places.js').write_text('// OpenBible.info Bible Geocoding, adapted under CC BY 4.0. Rebuild with tools/atlas/places.py.\nexport const PLACES = [\n'+
    ',\n'.join('  '+json.dumps(item,ensure_ascii=False,separators=(',',':')) for item in out)+'\n];\n')
print('Places',len(out),'references',sum(len(p['refs']) for p in out),'chapters',len(cited),collections.Counter(p['status'] for p in out))
if snags:print('Verse numbering differences',len(snags),snags[:20])
