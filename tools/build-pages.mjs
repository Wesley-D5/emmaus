// Pack the checked-in static version for GitHub Pages. The signed-in edition
// is built separately with build-online.mjs and has its own config.
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {existsSync,mkdtempSync,readFileSync,renameSync,rmSync,writeFileSync,mkdirSync} from 'node:fs';
import {dirname,join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {strict as assert} from 'node:assert';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const temp=mkdtempSync(join(tmpdir(),'emmaus-shell-'));
const manifest=join(root,'assets/js/app/bundle.json');
const generated=/^assets\/(?:js\/(?:app\/reader|content\/(?:classes|chapters|offline))|css\/reader)-([0-9a-f]{14})\.(?:js|css|json)$/;
const digest=b=>createHash('sha256').update(b).digest('hex').slice(0,14);
function check(name,bytes) {
  const match=generated.exec(name);
  assert(match&&digest(bytes)===match[1],'Unexpected bundle file '+name);
}
function put(file,data) {
  const target=join(root,file);
  mkdirSync(dirname(target),{recursive:true});
  writeFileSync(target+'.pending',data);
  renameSync(target+'.pending',target);
}

try {
  execFileSync(process.execPath,[join(root,'tools/build-online.mjs'),temp,'--pages'],{stdio:'inherit'});
  const r=file=>readFileSync(join(temp,file));
  const {files,pack,version,core}=JSON.parse(r('precache.json'));
  const current=[...files.filter(n=>generated.test(n)),pack].sort();
  assert.equal(current.length,5);
  const main=current.find(n=>n.startsWith('assets/js/app/'));
  assert(r('index.html').includes(main));
  assert(r(main).includes('../../../config.js'));
  for(const file of current)check(file,r(file));
  for(const file of files)assert(existsSync(join(temp,file))||existsSync(join(root,file)),file);
  for(const name of core)assert(files.includes(name));
  const old=existsSync(manifest)?JSON.parse(readFileSync(manifest)):{current:[],previous:[]};
  // Keep the previous JS and CSS for open tabs during a deployment. The
  // install-only archive has already been unpacked by the previous worker.
  // Never delete an edited asset or a file outside the generated set.
  const previous=(JSON.stringify(current)===JSON.stringify(old.current)?old.previous:old.current)
    .filter(name=>!name.startsWith('assets/js/content/offline-'));
  const obsolete=[...new Set([...old.current,...old.previous])]
    .filter(name=>!current.includes(name)&&!previous.includes(name));
  for(const f of obsolete){assert(generated.test(f));if(existsSync(join(root,f)))check(f,readFileSync(join(root,f)))}
  for(const name of current)put(name,r(name));
  put('assets/js/app/bundle.json',JSON.stringify({current,previous})+'\n');
  for(const name of ['precache.json','sw.js','index.html'])put(name,r(name));
  for(const f of obsolete)if(existsSync(join(root,f)))rmSync(join(root,f));
  console.log('Static reader '+version+' ready.');
} finally {
  rmSync(temp,{recursive:true,force:true});
}
