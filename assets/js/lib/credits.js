import {courseSources} from '../content/course-sources.js';
import {h} from './dom.js';
import {allCredits} from './reading-notes.js';
import {BOOKS} from './ref.js';
import {TRANSLATIONS} from './bible.js';
import {AUDIO_BASE} from './audio.js';
import {GUESTS} from '../content/guest-readers.js';
import {RECORDING_NOTES} from '../content/recording-notes.js';
import {yltReader} from '../content/ylt-readers.js';
import {painting} from './painting.js';
import {icon} from './icons.js';

const link=(href,text)=>h('a',{href,target:'_blank',rel:'noopener noreferrer'},text);
export const more=(href,label,ico='arrow-r')=>h('a.front-more',{href},label,h('i',{'aria-hidden':'true',html:icon(ico)}));
const cc=()=>link('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0');
const credit=(name,...body)=>h('div.credit',h('b',name),h('p',body));
const section=(name,...body)=>h('section.card.set-card',h('h2',name),body);
const group=(title,...body)=>h('details.byline',h('summary',title),body);

function originals(open){
  const play=(label,src)=>h('audio',{controls:true,preload:'none','aria-label':label,src:new URL('readers/KJV/'+src,AUDIO_BASE).href});
  const notice=play('Recording and distribution notice','notice.mp3');
  const bible=play('Original KJV recording','gen-1.mp3');
  const note=h('p',{'aria-live':'polite'});
  const parts=h('select',{'aria-label':'Original chapter'});
  const books=h('select',{'aria-label':'Original book'},BOOKS.map((b,i)=>h('option',{value:i},b.name)));
  function change(){
    const b=BOOKS[books.selectedIndex];
    const chapter=Number(parts.value)||1;
    const file=b.id+'-'+chapter;
    const guest=GUESTS['KJV/'+file];
    bible.pause();
    bible.src=new URL('readers/KJV/'+(guest?'original/':'')+file+'.mp3',AUDIO_BASE).href;
    bible.setAttribute('aria-label',b.name+' '+chapter+' read by Dan Wagner');
    note.textContent=guest?'In the main reader, '+guest.name+' reads this chapter. The original audio here may skip or repeat words.':'The reader uses this chapter recording with added verse timing.';
  }
  books.onchange=()=>{
    parts.replaceChildren(...BOOKS[books.selectedIndex].v.map((_,i)=>h('option',{value:i+1},'Chapter '+(i+1))));
    change();
  };
  parts.onchange=change;
  books.onchange();
  bible.onplay=()=>notice.pause();
  notice.onplay=()=>bible.pause();
  const halt=()=>{notice.pause();bible.pause()};
  const el=h('details.byline.asi#asi',{open,ontoggle:()=>{if(!el.open)halt()}},
    h('summary','Original KJV album and recording notice'),
    h('p','The King James Version read by Rev. Dan Wagner for Audio Scriptures International. This personal library includes the original recording of all 1,189 chapters and the original message from ASI.'),
    h('b','Audio Scriptures International’s message'),notice,
    h('p','Please listen to the terms in this recording before sharing. ASI requires the complete recording with this notice. Contact ASI for commercial use. ',
      link('https://www.audiotreasure.com/AT_KJVA.htm','Original album and terms')),
    h('div.byline-selects',h('label.field',books),h('label.field',parts)),bible,note);
  return {el,halt};
}

function annotations() {
  const notes=[];
  for(const tr of ['KJV','ASV','YLT'])for(const b of BOOKS)for(let c=1;c<=b.v.length;c++){
    const key=tr+'/'+b.id+'-'+c;
    const note=RECORDING_NOTES[key], guest=GUESTS[key];
    if (!note&&!guest)continue;
    notes.push(h('li',h('a',{href:'#/read/'+b.id+'/'+c+'?t='+tr},tr+' · '+b.name+' '+c),
      h('span',guest?'Guest reader · '+guest.name:note?.note)));
  }
  return group('Chapter notes and guest readers',h('ul.byline-notes',notes));
}

import {staticHost} from './distribution.js';
export function aboutPage(ctx){
  const open=ctx.query?.has('kjv');
  const asi=staticHost?{el:null,halt(){}}:originals(open);
  const art=painting('road');
  const readers=new Set();
  for(const b of BOOKS)for(let c=1;c<=b.v.length;c++){
    const name=yltReader(b.id,c);if(name)readers.add(name);
  }
  const el=h('div.preferences',
    h('header.about-title',art.el,h('div',h('div.kicker','About Emmaus'),h('h1','On the road together'),
      h('p','Two people walk home with a stranger. By the time they recognize their guest, they have heard their whole story differently.'),
      more('#/read/luk/24/13','Read Luke 24'))),
    h('div.settings.about-grid',
      h('div.set-stack',
        section('Voices',
          credit('Berean Standard Bible','Bob Souer reads the full Bible. Additional online readings by Barry Hays and Jordan Gilbert. ',
            link('https://bereanbible.com/audio/','Berean Bible recordings')),
          staticHost?credit('King James Version',link('https://librivox.org/bible-complete-king-james-version/','Michael Armenta’s reading for LibriVox'),
            ', ',link('https://librivox.org/bible-kjv-01-03-genesis-exodus-and-leviticus/','Darren L. Slider on Genesis through Leviticus'),
            ' and other ',link('https://librivox.org/','LibriVox'),' readers. The player names the reader for each chapter. Spoken Psalm headings and closing notes to the letters vary by recording. Cedar follows the text displayed here.'):credit('King James Version','Dan Wagner reads the Bible for Audio Scriptures International. Guest voices from ',
            link('https://librivox.org/','LibriVox'),' cover 30 chapters in the reader.'),asi.el,
          credit('American Standard Version',link('https://librivox.org/holy-bible-complete-american-standard-version/','Ron Altman’s complete reading'),
            ' with a second ',link('https://librivox.org/isaiah-from-american-standard-version-1007/','LibriVox recording of Isaiah'),' for chapter 63.'),
          credit('Young’s Literal Translation','Drawn from ',link('https://librivox.org/group/434','LibriVox'),'. Readers include '+[...readers].join(', ')+'.'),
          credit('Listening with the text','The voice menu names the reader for each chapter. Recordings can differ from the printed edition. We added verse timings and corrected some missing, repeated or misplaced passages. Four YLT chapters include short AI readings by Cedar.'),
          staticHost?credit('On-device narration',link('https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX','Kokoro for ONNX'),
            ' runs on your device through ',link('https://github.com/microsoft/onnxruntime','ONNX Runtime Web'),'. The model provider receives a download request. No chapter text is sent to it. ',
            link(new URL('../../../data/voice/NOTICE.txt',import.meta.url).href,'Model and voice credits'),', ',link(new URL('../../../data/voice/kokoro-LICENSE.txt',import.meta.url).href,'Apache License 2.0'),', ',
            link(new URL('../../../data/voice/onnxruntime-LICENSE.txt',import.meta.url).href,'MIT License'),', ',link(new URL('../../../data/voice/onnxruntime-NOTICES.txt',import.meta.url).href,'Software notices')):annotations(),
          credit('Cedar and Olive','Two AI voices created for Emmaus with ',link('https://huggingface.co/hexgrad/Kokoro-82M','Kokoro'),
            ' and ',link('https://github.com/mattmireles/kokoro-coreml','Kokoro for Core ML'),'. Cedar reads the text of each local edition. Both voices teach classes and guide atlas journeys. Pronunciations can vary, especially for names and ancient languages.'),
          credit('Online audio','The ESV.org player is provided by ',link('https://www.esv.org/resources/audio-player/','Crossway'),
            '. Links to other publisher readings open outside Emmaus. These services require a connection and have their own terms.'),
          more('#/listen','Listen and choose a voice'))),
      h('div.set-stack',
        section('Text and scholarship',
          credit('Scripture','The BSB, KJV, ASV, YLT and NHEB texts come from the ',link('https://github.com/scrollmapper/bible_databases','scrollmapper Bible databases'),'. Other translations retain their respective publishers’ rights. Use this library privately.'),
          group('Translation notices',TRANSLATIONS.filter(t=>t.notice).map(t=>credit(t.id,t.notice))),
          credit('Hebrew, Greek and lexicons','TAHOT, TAGNT, TBESH and TBESG by Tyndale House, Cambridge. ',
            link('https://github.com/STEPBible/STEPBible-Data','STEPBible Data'),', ',cc(),'. We reformatted the tags and lexicons for the reader. ',link('https://www.stepbible.org','STEPBible.org')),
          credit('Cross-references','Selected references from ',link('https://www.openbible.info/labs/cross-references/','OpenBible.info'),' under CC BY.'),
          credit('Courses and chapter guides','Written for Emmaus. Read the surrounding text and compare other interpretations. Illustrations made with AI are artistic interpretations. The links to ',link('https://bibleproject.com/classroom/','BibleProject Classroom'),' and its reading resources open the originals.'),
          ...Object.values(courseSources).map(({title,rows})=>group('Sources for '+title,
            ...rows.map(([subject,links])=>credit(subject,
              ...links.flatMap(([label,url],i)=>i?[', ',link(url,label)]:[link(url,label)]),'.')))),
          group('Historical voices and study notes',allCredits()),
          credit('Independent project','The publishers, BibleProject, Logos and the people credited here do not sponsor or endorse Emmaus.')),
        section('The atlas',
          credit('Places and verse links','Adapted from ',link('https://github.com/openbibleinfo/Bible-Geocoding-Data','OpenBible.info Bible Geocoding Data'),', ',cc(),'. Emmaus groups proposed locations, adjusts names and references, and shows a representative site. Routes are illustrative.'),
          credit('Terrain and water',link('https://www.naturalearthdata.com/','Natural Earth'),', ',link('https://www.ncei.noaa.gov/products/etopo-global-relief-model','NOAA ETOPO 2022'),
            ' and ',link('https://registry.opendata.aws/terrain-tiles/','Mapzen terrain tiles'),' including U.S. Geological Survey and NOAA data. ',link('https://github.com/tilezen/joerd/blob/master/docs/attribution.md','Elevation credits')),
          more('#/atlas','Explore the atlas')),
        section('Make it yours',
          credit('Typefaces','Fraunces, Literata, Inter, Atkinson Hyperlegible Next and Noto Serif Hebrew under the SIL Open Font License.'),
          credit('Keyboard','Use ⌘K or / to open search and commands. In the reader, ← and → change chapters. F switches focus mode on and off.'),
          more('#/settings','Reading and storage settings')))));
  return {el,title:'About',mounted(){art.mount();if(open&&asi.el)requestAnimationFrame(()=>asi.el.scrollIntoView({block:'center'}))},
    destroy(){art.destroy();asi.halt()}};
}
