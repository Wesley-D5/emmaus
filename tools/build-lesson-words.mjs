// Share this builder with the forms index so a new lesson can never go
// missing from a word page simply because the Greek and Hebrew did not change.
import fs from 'node:fs';
import {loadAllCourses} from '../assets/js/content/courses/index.js';
import {pathToFileURL} from 'node:url';
export async function indexLessonWords(check=false){
  const lessons={};
  const courses=await loadAllCourses();
  for(const c of courses)for(const l of c.lessons){
    const uses=new Map();
    for(const [i,b] of l.blocks.entries()){
      const ids=new Set([...JSON.stringify(b).matchAll(/\{\{([HG]\d+[A-Za-z]?)/g)].map(m=>m[1]));
      if(b.strong)ids.add(b.strong);
      for(const key of ids){
        const rank=b.strong===key?(b.type==='trace'?3:2):1;
        if(rank<=(uses.get(key)?.rank||0))continue;
        uses.set(key,{rank,block:i});
      }
    }
    for(const [id,{rank,block}] of uses){
      (lessons[id]??=[]).push({course:c.id,name:c.title,id:l.id,title:l.title,art:l.art||c.art,block,play:rank===3});
    }
  }
  const file=new URL('../assets/js/content/lex-lessons.json',import.meta.url);
  const content=JSON.stringify(lessons)+'\n';
  if(check){
    if(fs.readFileSync(file,'utf8')!==content)throw Error('Run node tools/build-lesson-words.mjs');
  }else fs.writeFileSync(file,content);
  return lessons;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const index=await indexLessonWords(process.argv.includes('--check'));
  console.log(Object.values(index).flat().length+' lesson links for '+Object.keys(index).length+' words');
}
