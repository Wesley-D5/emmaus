// Match portable.py after the edition has been checked. A printed word may
// have multiple pronunciations. Overrides are local to its exact verse.
export function writtenParts(raw='') {
  const value=raw.replace(/[\u200b\u00ad\[\]{}]/g,'').replace(/[‘’\x60]/g,"'")
    .replace(/–/g,'-').replace(/—/g,' — ').replace(/--/g,' — ')
    .replace(/([\p{L}\p{N}_])\s+('s)(?![\p{L}\p{N}_])/gu,'$1$2').trim();
  return value?value.split(/\s+/u):[];
}

// Keep indexes in the printed verse. A dash can split one printed word
// into several spoken units. A detached possessive can join the previous
// word. Never let either change the highlights on the rest of the line.
function printedIndexes(line) {
  const positions=[];
  let previous='';
  for(const [i,raw] of (line.match(/\S+/gu)||[]).entries()) {
    const units=writtenParts(raw);
    for(const part of units) {
      if(!(/^'s(?![\p{L}\p{N}_])/u.test(part)&&/[\p{L}\p{N}_]$/u.test(previous)))positions.push(i);
      previous=part;
    }
  }
  return positions;
}

export function pronounce(line,tags,words,trace) {
  const parts=writtenParts(line).map(w=>{
    if(!Object.hasOwn(words,w))throw Error('No pronunciation for this edition');
    return words[w];
  });
  if(tags){
    if(tags.length%2)throw Error('Incomplete pronunciation');
    for(let i=0;i<tags.length;i+=2) {
      const index=tags[i];
      if(!Number.isInteger(index)||index<0||index>=parts.length||typeof tags[i+1]!=='string')
        throw Error('Invalid word position');
      parts[index]=tags[i+1];
    }
  }
  if(trace) {
    const locate=/—|--|[\u200b\u00ad\[\]{}]|\s['‘’\x60]s/u.test(line)?printedIndexes(line):null;
    if(!locate||locate.length===parts.length) {
      let at=0;
      for(let i=0;i<parts.length;i++){
        const part=parts[i];
        if(!part)continue;
        if(/[\p{L}\p{N}]/u.test(part))trace.push([at,locate?locate[i]:i]);
        at+=Array.from(part).length+1;
      }
    }
  }
  return parts.filter(Boolean).join(' ');
}

// Shorter first phrases reduce startup cost. Split only at a space, preferring
// sentence or clause boundaries. Preserve every sound of the printed verse.
export function phrases(line,short=false) {
  const pieces=[];
  for(let start=0;start<line.length;) {
    const remaining=line.length-start;
    const max=short&&!pieces.length?92:184;
    let end=line.length;
    if(remaining>max+15) {
      let best=-Infinity;
      const stop=Math.min(start+max,line.length-24);
      for(let i=start+Math.min(36,Math.floor(remaining*.32));i<=stop;i++){
        if(line[i]!==' ')continue;
        const c=line[i-1];
        const priority='.?!…'.includes(c)?130:';:—'.includes(c)?76:c===','?51:0;
        const value=priority-Math.abs(i-start-max*.8)*.53;
        if(value>best){end=i;best=value;}
      }
      if(best===-Infinity)end=line.lastIndexOf(' ',start+199);
      if(end<=start||end>start+199)throw Error('Phrase cannot be read');
    }
    const ps=line.slice(start,end);
    const last=ps.at(-1);
    let pause='.?!…'.includes(last)?.47:';:—'.includes(last)?.26:last===','?.19:.11;
    if(end===line.length)pause=Math.max(.2,pause);
    pieces.push({ps,pause});
    start=end+1;
  }
  return pieces;
}

export function voiceScript({lines,key},entry,title,words) {
  if(!entry||entry[0]!==key||!title)throw Error('This voice needs a matching edition');
  const positions=lines.map(()=>[]);
  const out=lines.map((text,v)=>pronounce(text,entry[1][v],words,positions[v]));
  if(!out.some(Boolean)||out.some((p,i)=>!p&&/[\p{L}\p{N}]/u.test(lines[i])))throw Error('Incomplete narration');
  return {title,verses:out,positions};
}
