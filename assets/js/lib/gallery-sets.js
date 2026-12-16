import {storyPrints} from '../content/story-prints.js';
import {storyFiles} from '../content/story-files.js';
import {effectsFor,paintingId,rigFiles} from './art-motion.js';
import {illustrated,chapterFiles,byImage} from './folio.js';

export const themes=[
  ['night','Night skies','n'],['water','Water','w'],['fire','Firelight','f'],
  ['flowers','In bloom','y'],['rain','Rain','r'],['story','Story art']
];
export const storyShelf=Object.entries(storyPrints).map(([key,[title,alt,reference]])=>({
  story:true,title,alt,reference,art:{key}
}));
export function themedArt(id,chapters){
  if(id==='story')return storyShelf;
  const flag=themes.find(item=>item[0]===id)?.[2];
  if(!flag)return [];
  return [...(chapters||illustrated.map(art=>({art}))),...storyShelf]
    .filter(p=>effectsFor(p.art.key).includes(flag));
}
// Always save the full picture and its motion data together. For a
// chapter, include the original 480px illustration used on smaller cards.
export function paintingFiles(key){
  if(byImage[key]){
    const id=byImage[key].ref;
    return [...chapterFiles(id),...rigFiles(id)];
  }
  if(!Object.hasOwn(storyFiles,key))return [];
  const [hash,bytes]=storyFiles[key];
  return [['../assets/art/'+key+'.webp?v='+hash,bytes,hash],...rigFiles(paintingId(key))];
}
