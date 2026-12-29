import {plain} from './spelling.js';

// An English phrase may carry several Hebrew or Greek words. Only link distinct
// occurrences when both the ordered match and the expected count agree.
// Numbers always refer to the token's position among uses of that lemma.
const highlights={
  'G3341 2 Corinthians 7:10':[
    [/repentance(?= unto)/giu,[[0]],['ASV']]
  ],
  'G1515 Philippians 4:7':[
    [/peace(?=, which)/giu,[[0]],['NLT']]
  ],
  'G5485 John 1:16':[
    [/one gracious blessing after another/giu,[[0,1]],['NLT']]
  ],
  'G1515 John 14:27':[
    [/peace/giu,[[0],[1]]]
  ],
  'G0026 1 John 4:8':[
    [/love(?=\P{L}*$)/giu,[[0]]]
  ],
  'G0025 1 John 4:19':[
    [/love|loved/giu,[[0],[1]]]
  ],
  'G0025 John 21:15':[
    [/love(?= me)|lovest(?= thou me)/giu,[[0]]]
  ],
  'G5368 John 21:15':[
    [/love(?= you| thee)|affection/giu,[[0]]]
  ],
  'H8451 Psalm 1:2':[
    [/instruction|law|it/giu,[[0],[1]],['CSB','NLT']]
  ],
  'H2617A Ruth 1:8':[
    [/kindness(?=, as)/giu,[[0]],['NIV']]
  ],
  'H0430G Psalm 82:1':[
    [/God(?= standeth| hath stood)/giu,[[0]],['ASV','YLT']]
  ],
  'H0430J Psalm 82:1':[
    [/God(?= doth judge)/giu,[[0]],['YLT']],
    [/rulers/giu,[[0]],['NASB']]
  ],
  'H7307H Ezekiel 37:9':[
    [/winds|breath|it/giu,[[0],[1],[3],[2]],['CSB','NIV']],
    [/to the winds|breath|winds/giu,[[0,1],[3],[2]],['NLT']],
    [/wind|winds|breath|Spirit/giu,[[0],[1],[2],[3]]]
  ],
  'H7307H Exodus 14:21':[
    [/east wind/giu,[[0]],['NLT']]
  ],
  'G4151H John 3:8':[
    [/wind(?= blows)|spirit/giu,[[0],[1]],['NLT']],
    [/wind|spirit/giu,[[0],[1]]]
  ],
  'G0026 1 Corinthians 13:4':[
    [/love|it(?= does not boast)/giu,[[0],[1],[2]],['NIV','BSB']],
    [/love(?= is patient)|love does not envy or boast/giu,[[0],[1,2]],['ESV']],
    [/love(?= is patient)|love is not jealous or boastful/giu,[[0],[1,2]],['NLT']],
    [/love|charity/giu,[[0],[1],[2]]]
  ],
  'G0782 2 Corinthians 13:12':[
    [/greet(?= one another)/giu,[[0]],['NRSV','CSB']]
  ],
  'G0782 2 Corinthians 13:13':[
    [/greet(?= you)|send you greetings/giu,[[0]],['NRSV','CSB']]
  ],
  'H0877 Jeremiah 2:13':[
    [/cracked cisterns/giu,[[0,1]],['NLT']],
    [/cisterns|wells/giu,[[0],[1]]]
  ],
  'H3925G Jeremiah 9:20':[
    [/teach(?= your daughters)/giu,[[0]],['NIV','NLT']]
  ],
  'H1692 Jeremiah 13:11':[
    [/clings?|cleaveth|cleave|fastened|bound/giu,[[0],[1]]]
  ],
  'H0784 Jeremiah 20:9':[
    [/like a fire(?=\.)/giu,[[0]],['NLT']]
  ],
  'H7965I Jeremiah 29:7':[
    [/peace and prosperity|well-being|prosperity|prospers?|thrives?|peace|welfare/giu,[[0],[1],[2]]]
  ],
  'H6780 Jeremiah 33:15':[
    [/shoot(?= of righteousness)/giu,[[0]],['YLT']]
  ],
  'H1865 Jeremiah 34:17':[
    [/freedom(?= for you|, each)/giu,[[0],[1]],['BSB']],
    [/freedom(?= to your|’ for you)|release(?= to your| to you)/giu,[[0],[1]],['NIV','NRSV']],
    [/freedom|liberty|release|free/giu,[[0],[1]]]
  ],
  'H3196 Jeremiah 35:6':[
    [/wine/giu,[[0],[1]]]
  ],
  'G0057 Acts 17:23':[
    [/unknown(?= god)/giu,[[0]]]
  ],
  'G1831 Acts 16:18':[
    [/come out|came out|come forth|came forth|left/giu,[[0],[1]]]
  ],
  'H5775 Ecclesiastes 10:20':[
    [/a bird(?= in the sky)/giu,[[0]],['NIV']]
  ],
  'H6256 Ecclesiastes 3:1':[
    [/time(?= for every event)/giu,[[0]],['NASB']]
  ],
  'H1892 Ecclesiastes 1:2':[
    [/absolute futility|futile/giu,[[0,1],[2,3],[4]],['CSB']],
    [/utterly meaningless|meaningless/giu,[[0],[1],[2,3],[4]],['NIV']],
    [/futility|futilities|futile|vanity|vanities/giu,[[0],[1],[2],[3],[4]]]
  ],
  'H4672 Ecclesiastes 8:17':[
    [/find/giu,[[0],[1],[2]],['NHEB']],
    [/comprehend|find|discover/giu,[[0],[1],[2]]]
  ],
  'H3701G Ecclesiastes 5:10':[
    [/silver|money/giu,[[0],[1]]]
  ],
  'G3598 Mark 10:52':[
    [/way(?![\s\S]*\bway\b)/giu,[[0]],['ASV','ESV','KJV']]
  ],
  'G2945 Mark 3:34':[
    [/around(?= him)/giu,[[0]],['NHEB']]
  ],
  'G1247 Mark 10:45':[
    [/served|serve|ministered|minister/giu,[[0],[1]]]
  ],
  'G3624G Mark 11:17':[
    [/house|temple/giu,[[0],[1]],['NLT']]
  ],
  // Two tokens make one place name. Each half has its own observation.
  'H5875 Judges 15:19':[
    [/en|hak{1,2}ore/giu,[[0],[1]]],
    [/spring|the one who cried out|fountain|him who is calling/giu,[[0],[1]],['NLT','YLT']]
  ],
  'H8462 Judges 20:18':[
    [/first|commencement/giu,[[0],[1]]]
  ],
  'H2474 Judges 5:28':[
    [/window(?= Sisera)/giu,[[0]],['NLT']]
  ],
  'H4672 Job 28:12':[
    [/find(?= wisdom)/giu,[[0]],['NLT']]
  ],
  'H6501 Job 39:5':[
    [/wild (?:ass|donkey)(?= (?:go )?free)/giu,[[0]]]
  ],
  'H4941H Isaiah 1:17':[
    [/justice(?=, correct)/giu,[[0]],['ESV']]
  ],
  'H1319 Isaiah 40:9':[
    [/messenger of good news/giu,[[0,1]],['NLT']]
  ],
  'H0216 Isaiah 49:6':[
    [/light(?= (?:for|to|of) (?:the )?(?:gentiles|nations))/giu,[[0]]]
  ],
  'G1510 John 1:1':[
    [/existed|was/giu,[[0],[1],[2]],['NLT']]
  ],
  'G3056 Acts 19:38':[
    [/a case/giu,[[0]],['NLT']]
  ],
  'G1242 Hebrews 9:16':[
    [/covenant(?= is)/giu,[[0]],['YLT']]
  ],
  'G5544 Romans 2:4':[
    [/kind(?=, tolerant)/giu,[[0]],['NLT']],
    [/(?:kindness|goodness)(?=[\s\S]*\b(?:kindness|goodness)\b)/giu,[[0]]]
  ],
  'G5543 Romans 2:4':[
    [/(?:kindness|goodness)(?![\s\S]*\b(?:kindness|goodness)\b)/giu,[[0]]]
  ],
  'G4491 Romans 11:18':[
    [/the root/giu,[[0,1]],['NLT']]
  ],
  'H5158A Job 6:15':[
    [/seasonal brook/giu,[[0,1]],['NLT']],
    [/torrent-bed|seasonal streams|torrential streams|intermittent streams|streams|freshets|wadis?|brooks?/giu,[[0],[1]]]
  ],
  'H2603A Job 19:21':[
    [/(?:have )?(?:mercy|pity)/giu,[[0],[1]]]
  ],
  'H6213H Job 31:15':[
    [/created both me and my servants/giu,[[0,1]],['NLT']],
    [/made|make/giu,[[0],[1]]]
  ],
  'H8085G Job 37:2':[
    [/listen|hear/giu,[[0],[1]]],
    [/listen closely|listen carefully|keep listening|just listen|hear attentively|hearken diligently/giu,[[0,1]]]
  ],
  'H1543 Judges 1:15':[
    [/springs|Gulloth/giu,[[0],[1],[2]]],
    [/upper and lower springs|springs/giu,[[0],[1,2]],['BSB','NIV','CSB','NLT']]
  ],
  'H1755 Judges 2:10':[
    [/generation/giu,[[0],[1]]]
  ],
  'H2472 Judges 7:13':[
    [/dream/giu,[[0],[1]]],
    [/this dream, and in my dream|dream/giu,[[0],[1]],['NLT']]
  ],
  'H4910 Judges 8:23':[
    [/rule/giu,[[0],[1],[2]]],
    [/rule|nor will my son/giu,[[0],[1],[2]],['BSB','NLT']]
  ],
  'H0539 Isaiah 7:9':[
    [/stand firm in (?:your )?faith|(?:your )?faith is firm|stand firm|firm in faith|stand|firm|give credence|stedfast|believe|established|last/giu,[[0],[1]]]
  ],
  'H7307G Isaiah 11:2':[
    [/spirit/giu,[[0],[1],[2],[3]]]
  ],
  'H5337 Isaiah 36:18':[
    [/deliver(?:ed)?|rescue[ds]?|saved?/giu,[[0],[1]]]
  ],
  'H5162G Isaiah 40:1':[
    [/comfort/giu,[[0],[1]]]
  ],
  'H5162G Isaiah 66:13':[
    [/comforteth|comforts|comforted|comfort|consoled/giu,[[0],[1],[2]]],
    [/comfort you there in Jerusalem|comforts/giu,[[1,2],[0]],['NLT']]
  ],
  'H7462B Isaiah 40:11':[
    [/shepherd|tend|feedeth/giu,[[0],[1]],['NASB','YLT']],
    [/tends?|feed|protects|shepherd/giu,[[1],[0]]]
  ],
  'H3701G Isaiah 55:1':[
    [/money|silver|all free/giu,[[0],[1]]]
  ],
  'G4102G Romans 1:17':[
    [/faith from (?:start to finish|first to last)|from start to finish by faith|faith/giu,[[0,1],[2]],['BSB','NLT','NIV']],
  ],
  'G2919 Romans 2:1':[
    [/condemn|say they are wicked and should be punished|judge/giu,[[0],[1],[2]],['NLT']],
    [/judgment|judging|judges|judgest|judge/giu,[[0],[1],[2]]]
  ],
  'G0936 Romans 5:17':[
    [/reigned|reign|exercised? dominion/giu,[[0],[1]]],
    [/rule|live in triumph/giu,[[0],[1]],['NLT']]
  ],
  'G0189 Romans 10:17':[
    [/hearing|heard/giu,[[0],[1]],['NIV']],
    [/heard|report/giu,[[0],[1]],['NRSV','CSB','YLT']]
  ],
  'G1249 Romans 13:4':[
    [/servants?|ministers?|ministrant/giu,[[0],[1]]]
  ],
  'G2919 Romans 14:13':[
    [/judging|judgment|judge|condemning|make up your mind|determine|resolve|decide/giu,[[0],[1]]]
  ],
  'G4355 Romans 15:7':[
    [/accepted|accept|welcomed|welcome|received|receive/giu,[[0],[1]]]
  ]
};
export function alignedTerms(id,ref,tr,verse,n){
  if(n<1)return null;
  for(const [pattern,groups,translations] of highlights[id+' '+ref]||[]){
    if(translations&&!translations.includes(tr))continue;
    if(groups.flat().length!==n)continue;
    const bounds=new RegExp('(?<![\\p{L}\\p{N}])(?:'+pattern.source+')(?![\\p{L}\\p{N}])',pattern.flags);
    const matches=[...verse.matchAll(bounds)];
    if(matches.length!==groups.length)continue;
    if(groups[0].length>1&&!matches[0][0].includes(' '))continue;
    return matches.map((m,j)=>({start:m.index,end:m.index+m[0].length,indexes:groups[j]}));
  }
  return null;
}

// Only add a translation clue where the reader could otherwise draw a false
// one-to-one link. Do not label an English phrase if the detail is implicit.
const wording={
  'G4102H Romans 3:3 NLT':'The NLT turns the question around and asks whether God will be unfaithful. Compare the positive noun in the BSB.',
  'G0026 1 John 4:9 NLT':'Here the NLT expresses the noun for love with the verb “loved.”',
  'G5485 John 1:16 NLT':'The NLT carries the two occurrences of grace in a single phrase describing one blessing after another.',
  'H0853 Genesis 1:1 *':'There is no separate English word to highlight. Tap 1 and 2 to see what the Hebrew points to.',
  'H0430J Psalm 82:1 YLT':'Young’s reads the final occurrence as God judging. Compare the plural group in the BSB and the rulers of the NASB.',
  'H7307H Ezekiel 37:9 NLT':'The NLT combines the first two addresses and moves the call to the breath ahead of the four winds.',
  'G4151H John 3:8 YLT':'Young’s reads Spirit both times. Most editions here give the first occurrence as wind. Listen for the movement and the sound.',
  'G0026 1 Corinthians 13:4 NLT':'The second English phrase carries the last two Greek occurrences. Tap it again to follow the next one.',
  'G0026 1 Corinthians 13:4 ESV':'The second English phrase carries the last two Greek occurrences. Tap it again to follow the next one.',
  'H0877 Jeremiah 2:13 NLT':'The Hebrew says cisterns twice. The NLT folds the two descriptions into one phrase.',
  'H3925G Jeremiah 9:20 NIV':'The Hebrew verb appears once. The NIV repeats it to make the second group of learners clear.',
  'H3925G Jeremiah 9:20 NLT':'The Hebrew has one command to teach. The NLT repeats it in the second half.',
  'H3871 Jeremiah 17:1 NLT':'This translation describes stony hearts. Compare the writing tablets in the BSB to see the Hebrew picture.',
  'H5162H Jeremiah 18:8 NLT':'The NLT tells you the result. God will spare the nation. Compare the BSB for the verb describing the change of course.',
  'H0784 Jeremiah 20:9 NLT':'The NLT repeats the picture for the heart and bones. The Hebrew names the fire once.',
  'H8254 Jeremiah 32:9 NLT':'The NLT speaks of paying. Compare the next verse for how the silver was measured.',
  'H3976 Jeremiah 32:10 NLT':'The NLT mentions weighing the silver and leaves the instrument unstated. The BSB names the scales.',
  'H1865 Jeremiah 34:17 BSB':'The final “freedom” in this translation explains the previous one. The Hebrew has two uses.',
  'H1865 Jeremiah 34:17 NIV':'The final “freedom” explains the previous one. The Hebrew uses the word twice.',
  'H1865 Jeremiah 34:17 NRSV':'The final “release” explains the second use of the Hebrew noun.',
  'H2940 Jeremiah 48:11 NLT':'The NLT describes the result as smooth. The Hebrew names the flavor and says it has stayed the same.',
  'H5518A Ecclesiastes 7:6 NLT':'The NLT keeps the sound of the fire and leaves out the pot. Compare the BSB to see the second half of the Hebrew wordplay.',
  'H2142 Ecclesiastes 9:15 NLT':'The NLT makes the failure to remember concrete. Nobody thinks to thank the rescuer.',
  'H2142 Ecclesiastes 12:1 NLT':'The Hebrew gives a positive command to remember. The NLT expresses it as a warning against forgetting.',
  'H4672 Ecclesiastes 11:1 NLT':'In this version profits flow back to the sender. The Hebrew verb pictures the sender finding what was sent.',
  'H5775 Ecclesiastes 10:20 NIV':'Two descriptions reach the listener. The first Hebrew expression names a bird. The second pictures a creature with wings.',
  'H5315L Ecclesiastes 6:7 NLT':'The NLT leaves the appetite implicit in a description of people who never have enough. Compare the word for the soul in the YLT.',
  'H8085G Ecclesiastes 5:1 CSB':'The CSB brings out obeying as a response to what is heard. The BSB puts the emphasis on listening.',
  'H8085G Ecclesiastes 5:1 NLT':'The NLT pictures open ears where the BSB speaks of listening.',
  'H6256 Ecclesiastes 3:1 NASB':'The NASB uses “time” twice. The second one carries this Hebrew word. The first goes with a different Hebrew noun for an appointed season.',
  'H1892 Ecclesiastes 1:2 NLT':'The NLT puts everything first and compresses five uses of the Hebrew noun into two statements. Use the dots to hear what each beat contributes.',
  'H3701G Ecclesiastes 5:10 NIV':'The Hebrew repeats the word for money in the first half. This translation leaves the object of “enough” for you to supply.',
  'H3701G Ecclesiastes 5:10 NLT':'Where the Hebrew names money twice, the NLT lets you complete the thought after “enough.”',
  'H4672 Ecclesiastes 8:17 NLT':'This translation condenses the argument into two statements. Follow the three Hebrew verbs using the numbered buttons.',
  'G3056 Mark 8:32 NHEB':'Here the NHEB lets the previous sentence supply what Jesus said. The Greek names the message. Compare the wording in the BSB.',
  'H0241G Job 36:15 CSB':'The CSB describes instruction through suffering. The Hebrew pictures someone opening a person’s ear.',
  'H2617A Job 6:14 YLT':'This edition takes the difficult line in terms of shame. Compare the BSB for a reading about kindness to a friend.',
  'H2600 Job 1:9 NLT':'The NLT makes the challenge a statement about a good reason. Other editions ask whether Job serves God for nothing.',
  'H0518A Job 8:4 NLT':'Here the NLT uses “must have” to express Bildad’s certainty. Compare the opening words in the KJV and BSB.',
  'H6016A Job 24:10 NLT':'The Hebrew pictures a bundle of grain. The NLT tells you what the workers are doing without naming the bundle.',
  'H5410A Job 28:7 NLT':'The NLT follows the treasures hidden from sight. The Hebrew mentions the path to them.',
  'H3448 Isaiah 11:1 NLT':'The NLT identifies the family by David’s name. The Hebrew names Jesse, David’s father.',
  'H5650 Isaiah 49:6 NLT':'The NLT describes the assignment here without repeating the word for servant. Compare verse five.',
  'H1319 Isaiah 40:9 NLT':'The Hebrew repeats the description of the messenger. The NLT states it once and keeps the repeated call to shout.',
  'H2420 Judges 14:14 NLT':'Here the riddle is what the guests are still trying to figure out. The NLT leaves the noun implicit.',
  'H2420 Judges 14:14 NIV':'The NIV mentions giving the answer. The Hebrew names the riddle that needs solving.',
  'H3820A Judges 18:20 NRSV':'The NRSV gives the priest’s decision. Compare the Hebrew image of what happens to his heart.',
  'H4541A Judges 17:4 NIV':'The NIV uses a single word for the object. Compare the two expressions in the KJV.',
  'H3490 Isaiah 1:17 NLT':'The NLT uses the plural to speak about children as a group.',
  'G3056 John 6:60 NLT':'In the NLT, “this” points back to the teaching. The Greek names it with the word logos.',
  'G3049 Romans 4:4 NLT':'The NLT contrasts what a worker earns with a gift. The Greek uses a verb about how the wages are counted.',
  'G4973 Romans 4:11 NLT':'The NLT draws the sign and seal into one picture. Compare the two nouns in the BSB.',
  'G4491 Romans 11:18 NLT':'The Greek uses the word for root twice. The NLT condenses the comparison. Switch to the BSB to see the two clauses.',
  'G5544 Romans 2:4 NLT':'The NLT has “kind” here and “kindness” later. The Greek uses a noun here and a related adjective in the second clause.',
  'G5287 Hebrews 3:14 NLT':'The NLT turns this noun into a phrase about trusting. Compare “confidence” in the BSB.'
};
export function wordingNote(id,ref,tr){
  return wording[id+' '+ref+' '+tr]||wording[id+' '+ref+' *']||'';
}


export const gloss=raw=>String(raw||'').replace(/[‹›\[\]⟨⟩]/gu,'').replace(/[.,;:?!“”"()¶]/gu,'').replace(/\s+/g,' ').trim();
export const isReal=t=>t&&/[A-Za-z]/.test(t)&&t!=='null';
const anchorList=(story,row)=>{
  const result=(story?.[4]||'').split('|').filter(Boolean);
  const exact=gloss(row?.[2]);
  if(isReal(exact))result.push(exact,exact.replace(/^(?:and |the |a |an |to |it |he |she |we |they |is |was )+/i,''));
  return [...new Set(result.map(w=>w.trim()).filter(v=>v&&!/[/()]/.test(v)))];
};
const escapeReg=s=>s.replace(/[.*+?^$()|[\]\\]/g,'\\$&');
function matchedSpans(text,anchors,count){
  for(const value of anchors){
    const matches=[...text.matchAll(new RegExp('(?<![\\p{L}\\p{N}])'+escapeReg(value)+'(?![\\p{L}\\p{N}])','igu'))];
    if(matches.length!==count)continue;
    return matches;
  }
  return [];
}
function guessedTerms(text,anchors,n){
  if(!n)return [];
  return matchedSpans(text,anchors,n).map((m,i)=>({start:m.index,end:m.index+m[0].length,indexes:[i]}));
}
export function splitVerse(text,spans,highlight){
  if(!spans.length)return {runs:[text],count:0};
  let last=0;const runs=[];
  for(const {start,end,indexes} of spans){
    runs.push(text.slice(last,start),highlight(text.slice(start,end),indexes));
    last=end;
  }
  runs.push(text.slice(last));
  return {runs,count:spans.length};
}

// With no explicit alignment, prefer silence to guessing at which repeated
// occurrence a phrase contains. The reader and coverage check share this rule.
export function wordMarks(id,story,tr,verse,terms,current=0){
  if(id==='H0853'&&terms.every(w=>/^(and )?\[obj\]$/i.test(w?.[2])))return {targets:terms.length,spans:[]};
  const row=terms[current];
  const equal=terms.every(w=>!!w?.[5]===!!row?.[5]&&plain(gloss(w?.[2]))===plain(gloss(row?.[2])));
  const targets=!row?.[5]&&(equal||story?.[6]&&terms.every(w=>!w?.[5]))?terms.length:0;
  const spans=story&&alignedTerms(id,story[0],tr,verse,targets);
  return {targets,spans:spans||guessedTerms(verse,anchorList(story,row),targets)};
}
