import {sentenceStudies} from './sentence-studies.js';
import {WORD_NOTES} from './word-notes.js';
// One occurrence at a time. The first is the default only when someone
// arrives from the dictionary without a particular verse in view.
// Reference, local sense, observation, illustration, trigger words, next text.
const foundation={
 ...WORD_NOTES,
 G3056:[
  ['John 1:1','The Word','John gives a person a title. Keep reading and the Word takes on flesh. By verse 17 the story gives you a name, Jesus Christ.','logos','Word','John 1:14–18',[
    ['Before anything began','Genesis starts with what God did. John starts with someone who was already there. Watch the change from “was” in verse 1 to “were made” in verse 3.','Genesis 1:1'],
    ['In relationship','The little word “with” changes the picture. John lets you see the Word in relationship with God before you see anything made through him.','John 1:2–3'],
    ['Who the Word is','Here “God” tells us something about the Word. Read the last two clauses together. How can someone be with God and also be described as God?','John 1:14–18']
  ]],
  ['Mark 7:29','An answer','Jesus points back to the mother’s own reply. What changes when she puts the dogs under the table? The children can eat while the crumbs are already falling.','feast','answer|reply|saying|word|said|answered|response','Mark 7:27–30'],
  ['Mark 8:32','An unwelcome prediction','Peter has just called Jesus the Christ. Now Jesus speaks plainly of death and rising. The message is what Jesus has said in the preceding verse, the very thing Peter immediately contests.','road','message|saying|word|matter|this|statement|these things','Mark 8:29–33'],
  ['Mark 13:31','Words that last','Watch the contrast in one sentence. Heaven and earth can pass away. The words of the speaker outlast both. The Greek noun is plural here.','stars','words','Mark 13:28–32'],
  ['Mark 4:14','A message','A farmer sows it. People hear it. In the next sentence the seed stands for a message that can be snatched away before it takes root.','sower','word|message','Mark 4:14–20'],
  ['John 6:60','A difficult teaching','The listeners have heard a long speech about bread and life. A single Greek noun gathers up the teaching they are struggling to accept.','bread','teaching|saying|statement|speech|word','John 6:58–66'],
  ['Matthew 12:36','An account','Surprise. In this sentence the careless “word” is rhēma. Logos is the account someone must give for having said it.','scribe','account|answer|accounting|reckoning','Matthew 12:33–37'],
  ['Acts 19:38','A legal complaint','Listen for the courts and the charges. In Ephesus the word belongs to a dispute that the craftsmen can bring before officials.','courtyard','complaint|matter|case|grievance|charge','Acts 19:35–41'],
  ['John 1:14','The Word','A title from the opening line now has a body. Follow the change from a world made through the Word to people who say they saw his glory.','logos','Word','John 1:1–3'],
  ['Matthew 8:8','A command','A centurion knows what an order can do across a distance. He believes Jesus can speak and heal without coming under his roof.','house','word|command','Matthew 8:8–10'],
  ['John 4:50','A promise to trust','The father has heard that his son will live. He sets out for home before he has seen the result. The next scene lets him check the time.','road','word|said|told','John 4:51–53'],
  ['Romans 14:12','An account','Paul turns the question of judging a neighbor around. Each person will answer to God for their own life.','scribe','account|answer|accountable|reckoning','Romans 14:10–13'],
  ['John 17:17','God’s word','Jesus is praying for his disciples. Listen back to verse 14 to find what he has given them and where it came from.','night-watch','word|message','John 17:14–19'],
  ['Hebrews 4:12','God’s searching word','This word does something to the hearer. Follow the movement inward from what a person does to what a person thinks and intends.','first-light','word|reckoning','Hebrews 4:11–13'],
  ['Revelation 19:13','The Word of God','The storyteller gives the rider a name. Compare the other names on the page and ask what each tells you about this figure.','crown','Word','Revelation 19:11–16']
 ],
 G2316:[
  ['John 1:1','God','The same Greek noun appears twice, with two different jobs. First the Word is with God. Then John tells us what the Word was.','logos','God','John 1:1–3',[
    ['With God','The ending of the word changes after the preposition translated “with.” This clause describes a relationship.','John 1:2'],
    ['The Word was God','In the Greek order, the term for God comes before the verb. The article on “Word” helps you identify the one being described.','John 1:14']
  ]]
 ],
 G1510:[
  ['John 1:1','Was','A tiny verb carries the opening sentence. Say the sentence slowly. With each repetition the author adds something new.','logos','was','John 1:3',[
    ['Existence','At the beginning the Word already was. When do the made things enter this account?','John 1:3'],
    ['Relationship','What follows the verb this time puts the Word in company with God.','John 1:2'],
    ['Description','This use links the Word with a statement about who the Word is.','John 1:14']
  ]]
 ],
 G0746:[['John 1:1','The beginning','The opening sounds like Genesis. Hear the first few words again and notice who is present before the account mentions the creation of anything else.','logos','beginning','Genesis 1:1']],
 G4314:[['John 1:1','With','The Word is described in relation to God. The next verse repeats this little word before the Gospel turns to what came into being.','logos','with','John 1:2']],
 G4561:[['John 1:14','Flesh','Use the two halves of the sentence together. The Word takes on human life and the people who saw him describe sharing space with him.','logos','flesh|human','John 1:17–18']]
};

// Keep the established starting passages, then add the new examples.
export const STORIES={...foundation};
for(const [id,rows] of Object.entries(sentenceStudies))STORIES[id]=[...(foundation[id]||[]),...rows];
