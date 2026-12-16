// Construct the small on-device download index from completed, paired media.
// Files in progress and material outside the two approved roots are excluded.
import {readFileSync,readdirSync,writeFileSync,existsSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';

export function inventory(root){
  const index=Object.create(null);
  const dir=join(root,'data/audio');
  for(const kind of ['readers','studio']){
    const base=join(dir,kind);
    if(!existsSync(base))continue;
    for(const group of readdirSync(base).sort()){
      if(!/^(?:[A-Z]{3,5}|ensemble|lessons(?:-cedar)?)$/.test(group))continue;
      for (const f of readdirSync(join(base,group)).sort()){
        if(!/^[a-z0-9-]+\.json$/.test(f))continue;
        const path=kind+'/'+group+'/'+f.slice(0,-5);
        const meta=readFileSync(join(dir,path+'.json'));
        const data=JSON.parse(meta);
        const media=join(dir,path+(kind==='readers'?'.mp3':'.m4a'));
        if(!existsSync(media)||!data.sha256||!data.bytes||statSync(media).size!==data.bytes)continue;
        const tag=createHash('sha256').update(meta).digest('hex').slice(0,20);
        index[path]=[data.bytes+meta.length,tag];
      }
    }
  }
  writeFileSync(join(root,'assets/js/content/sizes.json'),JSON.stringify(index)+'\n');
  console.log('Downloadable tracks',Object.keys(index).length);
}
if(process.argv[1]===fileURLToPath(import.meta.url))inventory(fileURLToPath(new URL('../../',import.meta.url)));
