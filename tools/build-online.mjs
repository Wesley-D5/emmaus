// Build an application shell. Bible data and recordings are installed
// separately. Requires Node 22+ and esbuild. Never copies .env, git or raw materials.
import {join,resolve,relative,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {readFileSync,writeFileSync,mkdirSync,readdirSync,copyFileSync,existsSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {loadAllCourses,COURSE_IDS} from '../assets/js/content/courses/index.js';
const {build,transform}=await import(process.env.EMMAUS_BUNDLER?pathToFileURL(process.env.EMMAUS_BUNDLER).href:'esbuild');
const pages=process.argv.includes('--pages');
const root=resolve(dirname(fileURLToPath(import.meta.url)), '..');
if(!process.argv[2])throw Error('Provide an empty output directory');
const out=resolve(process.argv[2]);
if(existsSync(out)&&readdirSync(out).length)throw Error('Output must be empty');
const read=p=>readFileSync(join(root,p),'utf8');
const write=(p,bytes)=>{mkdirSync(dirname(join(out,p)),{recursive:true});writeFileSync(join(out,p),bytes);};
function files(dir,r=root){
  return readdirSync(join(r,dir),{withFileTypes:true}).filter(d=>!d.name.startsWith('.')).flatMap(d=>{
    if(d.isSymbolicLink())return [];
    const f=join(dir,d.name);
    return d.isDirectory()?files(f,r):[f];
  });
}
const hash=bytes=>createHash('sha256').update(bytes).digest('hex').slice(0,14);
function hashed(name,ext,bytes){
  const p=name+'-'+hash(bytes)+'.'+ext;
  write(p,bytes);
  console.log(p,Math.round(Buffer.byteLength(bytes)/1024)+' KiB',Math.round(gzipSync(bytes).length/1024)+' KiB gzipped');
  return p;
}
execFileSync(process.execPath,[join(root,'tools/narration/lessons.mjs'),'--verify'],{stdio:'inherit'});
const courses=await loadAllCourses();
if(courses.length!==COURSE_IDS.length)throw Error('Some courses are missing');
const courseMap=Object.fromEntries(courses.map(c=>[c.id,c]));
const classes=hashed('assets/js/content/classes','js','export default '+JSON.stringify(courseMap)+';\n');
const groupPath='../content/'+classes.split('/').pop();
const locales=Object.fromEntries(await Promise.all(files('assets/js/content/chapters').filter(p=>p.endsWith('.js')).map(async p=>[
   p.split('/').pop().slice(0,-3),(await import(pathToFileURL(join(root,p)))).default
])));
if(Object.keys(locales).length!==66)throw Error('Incomplete chapter guide');
const quizzes=hashed('assets/js/content/chapters','js','export default '+JSON.stringify(locales)+';\n');
const qp='../content/'+quizzes.split('/').pop();
const target=['safari16.4','chrome110','firefox115'];
const result=await build({
  absWorkingDir:root,entryPoints:['assets/js/main.js'],write:false,bundle:true,format:'esm',splitting:false,
  target,minify:true,charset:'utf8',legalComments:'inline',metafile:true,
  plugins:[{name:'emmaus-shell',setup(b){
    if(pages)b.onResolve({filter:/\/config\.js$/},args=>{
      if(resolve(args.resolveDir,args.path)===join(root,'config.js')){
        return {path:'../../../config.js',external:true};
      }
    });
    b.onLoad({filter:/\/config\.js$/},({path})=>path===join(root,'config.js')?{contents:read('config.js').replace('export default {','export default {online:true,')}:null);
    // The main file stays at the same depth as lib/ so URL() bases remain correct.
    b.onLoad({filter:/\/courses\/index\.js$/},()=>{
      const src=read('assets/js/content/courses/index.js');
      const a=src.indexOf('const cache ='),z=src.indexOf('export function courseMinutes');
      if(a<0||z<a)throw Error('Check catalogue imports');
      return {contents:src.slice(0,a)+'let pending;async function all(){return pending||=(import(new URL("'+groupPath+'",import.meta.url).href).then(m=>m.default).catch(e=>{pending=null;throw e}))}'+
        'export async function loadCourse(id){if(!COURSE_IDS.includes(id))return null;return (await all())[id]}'+
        'export async function loadAllCourses(){const allCourses=await all();return COURSE_IDS.map(id=>allCourses[id])}'+src.slice(z)};
    });
    b.onLoad({filter:/\/lib\/discovery\.js$/},()=>{
      const src=read('assets/js/lib/discovery.js');
      const changed=src.replace("import('../content/chapters/'+id+'.js').then(m=>m.default)",'import(new URL("'+qp+'",import.meta.url).href).then(m=>m.default[id])');
      if(changed===src)throw Error('Check chapter import');
      return {contents:changed};
    });
  }}]
});
if(result.outputFiles.length!==1||Object.keys(result.metafile.inputs).some(p=>p.endsWith('audio-series.js')))throw Error('Unexpected output');
const app=hashed('assets/js/app/reader','js',result.outputFiles[0].contents);
let html=read('tools/index.source.html');
const styles=[...html.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)];
const css=await transform(styles.map(m=>read(m[1])).join('\n'),{loader:'css',minify:true,charset:'utf8',target});
const style=hashed('assets/css/reader','css',css.code);
html=html.replaceAll(/ *<link rel="stylesheet" href="([^"]+)">\n/g,'').replace('<title>', '<link rel="stylesheet" href="'+style+'">\n  <title>').replace('assets/js/main.js',app);
write('index.html',html);

const contents=files('assets/js/content').filter(p=>p.endsWith('.json')&&!p.includes('/offline-'));
const scripts=contents.filter(p=>/\/(?:parts|narration)\//.test(p)).sort();
const booklets=Object.fromEntries(scripts.map(p=>[p,JSON.parse(read(p))]));
// A little artwork remains available when an offline reader visits a new
// lesson. Only the full painting is shown on a normal connected visit.
const sharp=createRequire(process.env.EMMAUS_BUNDLER||import.meta.url)('sharp');
const previews={};
for(const p of files('assets/art').filter(s=>/^assets\/art\/[a-z0-9-]+\.webp$/.test(s)).sort()){
  const bytes=await sharp(join(root,p)).resize({width:520,withoutEnlargement:true}).webp({quality:64,effort:4}).toBuffer();
  previews[p]=bytes.toString('base64');
}
// Keep the offline copy of lesson scripts small. The list of paths also
// supports installed browsers that cannot decode a gzip stream.
const transcripts=gzipSync(JSON.stringify(booklets),{level:9}).toString('base64');
// Bundle the 83 small motion descriptions with their previews. Opening a
// course on a phone should never need a second request per card.
const motion=Object.fromEntries(files('assets/art/motion').filter(p=>p.includes('/base-')).sort().map(p=>[p,read(p)]));
if(Object.keys(motion).length!==Object.keys(previews).length)throw Error('Incomplete preview motion');
// Portrait frames with no safe crop have their own small background.
const portraits=JSON.parse(read('tools/portrait-previews.json'));
const pack=hashed('assets/js/content/offline','json',JSON.stringify({scripts,transcripts,previews,motion,portraits})+'\n');
const staticFiles=['manifest.webmanifest',...files('assets/icons'),...files('assets/fonts'),...files('assets/art'),...contents];
for(const p of staticFiles){
  if(!/\.(json|webmanifest|webp|png|svg|woff2|txt)$/.test(p))throw Error('Check asset '+p);
  if(!pages)write(p,readFileSync(join(root,p)));
}
const core=['index.html',app,style,classes,quizzes,...(pages?['config.js','data/voice/reader.mjs','data/voice/narrate.mjs','data/voice/script.mjs']:[])];
// Six shared relief layers keep the maps usable even when the first journey
// opens offline. Load them last so an interrupted download still leaves the
// reader, fonts and transcripts available. Full chapter paintings stay opt-in.
const relief=staticFiles.filter(p=>p.startsWith('assets/art/atlas/')&&p.endsWith('.webp')).sort((a,b)=>sizeFor(a)-sizeFor(b));
function sizeFor(p){return statSync(join(root,p)).size}
const all=[...core,...staticFiles.filter(p=>!p.startsWith('assets/art/')&&!p.endsWith('.txt')&&!scripts.includes(p)),...relief];
// Don't fetch the whole illustration library on install. The service worker
// can store one painting on first use and each requested offline download.
const digest=f=>hash(readFileSync(existsSync(join(out,f))?join(out,f):join(root,f)));
const sw=read('sw.js').replace(/const VERSION = '[^']*';/,"const VERSION = 'release';");
const version=hash(sw+[...all,pack,...staticFiles.filter(p=>p.startsWith('assets/art/')&&!p.includes('/folio/')&&!p.includes('/atlas/'))].map(f=>f+digest(f)).join(''));
const manifest={version,files:all,core,pack,parts:scripts.length,previews:Object.keys(previews).length,public:pages};
write('precache.json',JSON.stringify(manifest)+'\n');
write('sw.js',sw.replace("const VERSION = 'release';","const VERSION = '"+version+"';"));
console.log(pages?'Pages shell':'Private shell',version,all.length,'files plus service worker and offline index.',scripts.length,'scripts packed.');
