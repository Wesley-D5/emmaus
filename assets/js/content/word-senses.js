// An editor's guide to a family of uses, kept separate from the meaning
// assigned to any one occurrence. Each example opens its verified entry.
export const wordSenses=[
  ['A word, an account or a person','Logos can be a message, an answer or an account someone must give. John also uses it as a title. Follow what the word does in each sentence.',
    ['G3056','John 1:1','A title'],['G3056','Mark 7:29','An answer'],['G3056','Romans 14:12','An account'],['G3056','Mark 4:14','A message']],
  ['What was spoken?','Rhēma can name a spoken word or the matter being discussed. A shift of speaker or a change from speech to memory helps narrow it down.',
    ['G4487','Matthew 12:36','An utterance'],['G4487','Luke 2:19','A matter'],['G4487','Luke 1:37','A promise']],
  ['Where is love visible?','This noun names love. Its object and the actions around it show how it takes shape in a particular relationship.',
    ['G0026','1 Corinthians 13:4','Patience'],['G0026','John 15:13','Sacrifice'],['G0026','John 13:35','Discipleship']],
  ['Two verbs for love','Some readers hear a change of emphasis when Peter answers with a different verb. John also varies the words for knowing and tending in this conversation. The verbs alone cannot prove two ranks of love.',
    ['G0025','John 21:15','Jesus asks'],['G5368','John 21:15','Peter replies'],['G0025','Matthew 5:44','A command']],
  ['When grace becomes thanks','Charis can describe favor someone shows, a gift received or the gratitude that follows. Watch who gives and who responds.',
    ['G5485','Luke 1:30','Favor'],['G5485','Ephesians 2:8','A gift'],['G5485','1 Corinthians 15:57','Gratitude']],
  ['What can you trust?','Pistis can refer to trust placed in someone, the reliability that earns trust or a reason to be confident.',
    ['G4102G','Matthew 8:10','Trust'],['G4102H','Romans 3:3','Reliability'],['G4102G','Acts 17:31','Proof']],
  ['Wind, breath and spirit','Sometimes pneuma names a movement of air. Elsewhere it describes someone’s inner life or refers to God’s Spirit. The word alone does not tell us whose spirit is in view.',
    ['G4151H','John 3:8','A wind'],['G4151G','Matthew 26:41','A willing spirit'],['G4151G','Romans 8:16','Two witnesses']],
  ['Who has gathered?','Ekklēsia names an assembly of people. The setting tells you whether this is a gathering of believers, a crowd or a civic meeting.',
    ['G1577','Romans 16:5','A home'],['G1577','Acts 19:32','A crowd'],['G1577','Acts 19:39','A civic meeting']],
  ['What does peace do?','Eirēnē can be a greeting or a description of a relationship restored. The people, the setting and the verb bring the sense into focus.',
    ['G1515','John 20:19','A greeting'],['G1515','Ephesians 2:14','Reconciliation'],['G1515','Philippians 4:7','A guard']],
  ['When does sorrow turn to change?','Repentance involves a change of direction. Read the words for sorrow, turning and action separately to see how each writer connects them.',
    ['G3341','Matthew 3:8','The fruit'],['G3341','2 Corinthians 7:10','The turning point']],
  ['Hunger and justice','A translation may use righteousness, justice or the language of being right with God. Ask who acts, and what counts as right in this passage.',
    ['G1343','Matthew 5:6','A longing'],['G1343','Matthew 6:33','A priority'],['G1343','Romans 4:3','A gift']],
  ['A body, a person or a life','Nephesh can refer to a living creature, a person or the self who feels hunger and thirst. Look for what this life is doing before deciding how to hear “soul.”',
    ['H5315K','Genesis 2:7','A living being'],['H5315J','Genesis 12:5','People'],['H5315G','Psalm 42:2','The self'],['H5315L','Ecclesiastes 6:7','Appetite']],
  ['When breath becomes wind','Ruach has a range that includes wind, breath and spirit. Watch for weather, a body coming alive or the words that identify whose spirit is meant.',
    ['H7307H','Genesis 8:1','Wind'],['H7307H','Ezekiel 37:5','Breath'],['H7307G','Ezekiel 37:14','God’s Spirit']],
  ['A kindness that endures','Chesed can describe care between people or God’s enduring love. Pay attention to what each person actually does for someone else.',
    ['H2617A','Ruth 1:8','Family care'],['H2617A','Psalm 136:1','Love that stays'],['H2617A','Micah 6:8','A way to live']],
  ['Whose well-being?','Shalom can describe peace, safety or how well a person or a whole city is doing. Read for the people included in the wish.',
    ['H7965G','Numbers 6:26','A blessing'],['H7965I','Jeremiah 29:7','A city'],['H7965I','Jeremiah 29:11','A people']],
  ['Events and words','Davar can name a matter, an event or what someone says. In Genesis 15:1 it does two of these jobs just a few words apart.',
    ['H1697I','Genesis 15:1','The events'],['H1697G','Genesis 15:1','The message'],['H1697G','Psalm 119:105','The guide']],
  ['Learning the way','Torah can mean instruction, including a parent’s teaching. Look at who teaches, what they teach and what the listener is being asked to do.',
    ['H8451','Proverbs 1:8','A parent'],['H8451','Psalm 1:2','A life of study'],['H8451','Micah 4:2','The nations']],
  ['The inner life','The Hebrew heart can be a place of thought, desire or grief. Read the verbs beside it before limiting the word to an emotion.',
    ['H3820A','Proverbs 4:23','Choices'],['H3820A','Genesis 6:6','Grief'],['H3820A','Psalm 51:10','Renewal']],
  ['One form, different referents','Look at the verbs and the words that qualify elohim. The same Hebrew spelling can refer to Israel’s God or to a group.',
    ['H0430G','Genesis 1:1','The creator'],['H0430J','Exodus 20:3','Other gods'],['H0430G','Psalm 82:1','The judge'],['H0430J','Psalm 82:1','The assembly']],
  ['Why the small capitals?','Many English Bibles use LORD to represent the four Hebrew consonants YHWH. Compare how the same name sounds in a conversation and in a song.',
    ['H3068G','Exodus 3:15','Moses'],['H3068G','Psalm 23:1','A shepherd']]
];
export const guidesById=new Map();
for(const row of wordSenses){
  const [title,meaning,...examples]=row;
  const guide={title,meaning,examples};
  for(const [id] of examples)guidesById.set(id,guide);
}
export const sameSentence=[
  ['Matthew 12:36','G3056','G4487','What people say and what they must give for it'],
  ['John 21:15','G0025','G5368','Jesus’ question and Peter’s answer'],
  ['Genesis 15:1','H1697I','H1697G','What happened and what God says'],
  ['Psalm 82:1','H0430G','H0430J','The judge and the assembly'],
  ['Ephesians 2:8','G5485','G4102G','Grace and trust'],
  ['Galatians 5:22','G0026','G4102H','Love and faithfulness'],
  ['Acts 2:38','G3340','G0907','Turning and baptism'],
  ['Psalm 51:10','H3820A','H7307G','A clean heart and a steady spirit'],
  ['Genesis 1:1','H0430G','H0853','Who creates and what is created']
];
