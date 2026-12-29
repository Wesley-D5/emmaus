// Each comparison has a bounded passage and a primary source per voice.
import {h} from './dom.js';
import {BOOKS} from './ref.js';
const groups=[
  {
    title:'What happens at the table?',url:'1co/11/24',ref:'1 Corinthians 11:23–29',
    matches:[['1co',11,17,34],['1co',10,16,17],['mat',26,26,29],['mrk',14,22,25],['luk',22,14,20]],
    prompt:'Read Paul’s account of the meal. What does he ask the church to remember? In verses 17–22, who has been going hungry?',
    rows:[
      ['Catholic','The Catechism teaches that the substance of the bread and wine changes into Christ’s body and blood. Their outward appearances remain.','Catechism §§1374–1377','https://www.vatican.va/content/catechism/en/part_two/section_two/chapter_one/article_3/v_the_sacramental_sacrifice_thanksgiving_memorial_presence.index.html'],
      ['Confessional Lutheran','The Augsburg Confession affirms that Christ’s body and blood are truly present and given to those who eat. Article X makes that claim without defining a change of substance.','Augsburg Confession X','https://bookofconcord.org/augsburg-confession/of-the-lords-supper/'],
      ['Southern Baptist','The confession describes a symbolic act of obedience. Eating and drinking recall Christ’s death and anticipate his return.','Baptist Faith and Message VII','https://bfm.sbc.net/bfm2000/']
    ],
    question:'All three traditions remember Jesus’ death. Does remembering settle the question of how Christ is present? Compare 1 Corinthians 10:16–17 with 11:24–26.'
  },
  {
    title:'Who is the Word?',url:'jhn/1/1',ref:'John 1:1–18',
    matches:[['jhn',1,1,18],['jhn',3,16,18],['deu',6,4,9],['mrk',12,28,34]],
    prompt:'Start with the claim that God is one in Deuteronomy 6:4. Then follow the word “Word” from John 1:1 to 1:14. Who takes on flesh?',
    rows:[
      ['Jewish Scripture','The Shema calls Israel to hear and to love the one God with undivided loyalty. This is a Jewish confession in its own setting. It predates the Gospel of John.','Deuteronomy 6:4–9 · Sefaria','https://www.sefaria.org/Deuteronomy.6.4-9?lang=bi'],
      ['Nicene Christianity','Christians in this tradition read John’s Word as the eternal, divine Son who became human in Jesus. Notice both the relationship with God and the attribution of divinity in the opening sentence.','John 1 and study notes · USCCB','https://bible.usccb.org/bible/john/1'],
      ['Islam','The Qur’an calls Jesus the Messiah, a messenger and a word from God conveyed to Mary. The same verse rejects saying “Three” and denies divine offspring. This is a distinct scripture, not a translation of John.','Qur’an 4:171','https://quran.com/an-nisa/171']
    ],
    question:'John and the Qur’an both use “word” in connection with Jesus. Which claims about his identity would the other text dispute?'
  }
];
function card(g){
  return h('section.cx-box.beliefs',h('h2',g.title),h('a',{href:'#/context/'+g.url},g.ref),h('p',g.prompt),
    g.rows.map(([name,text,label,href])=>h('details',h('summary',name),h('p',text),h('a',{href,target:'_blank',rel:'noopener noreferrer'},label+' ↗'))),
    h('p',g.question));
}
export function compareFaiths(r){
  const g=groups.find(g=>g.matches.some(([b,c,a,z])=>BOOKS[r.b].id===b&&r.c===c&&r.v>=a&&r.v<=z));
  return g?card(g):null;
}
export function faithShelf(){
  return h('section',h('h2.starter-more','Faiths & traditions'),
    h('p','Follow the same question through different texts. Open a tradition to read its position and check the source. Each example represents the named community.'),
    h('div.belief-grid',groups.map(card)));
}
