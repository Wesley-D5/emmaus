// Edition offsets are one-based. A negative index is a combined expression.
// Distinguish a source word without separate translated text (0) from a gap.
export function positions(at){
  return Array.isArray(at)?at:at?[Math.abs(at)]:[];
}
export function linkedWords(row,source){
  const [translations,links]=row;
  const reverse=translations.map(()=>[]);
  links.forEach((at,i)=>{
    if(!source[i])return;
    for(const j of positions(at))if(reverse[j-1]&&!reverse[j-1].includes(i))reverse[j-1].push(i);
  });
  return reverse;
}
export function phraseGroup(row,reverse,index,focus){
  const [parts,links]=row;
  const wanted=focus==null?positions(links[index]):[focus+1];
  const targets=wanted.filter(n=>n>0&&n<=parts.length);
  const members=[...new Set(targets.flatMap(n=>reverse[n-1]))].sort((a,b)=>a-b);
  const text=targets.map(n=>parts[n-1]).join(' ').replace(/^[^\p{L}]+|[^\p{L}\p{M}]+$/gu,'');
  const partial=members.some(i=>positions(links[i]).some(n=>!targets.includes(n)));
  return {targets,members,text,partial};
}
