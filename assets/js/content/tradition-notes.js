// Named sources, bounded passages, and questions for reading together.
export const comparisons=[
  {
    id:'table',topic:'Church life',tag:'Communion',
    shared:'Paul tells a divided church to remember Jesus together. The disagreement concerns what they receive at the meal.',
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
    id:'word',topic:'Across faiths',tag:'Jesus',
    shared:'These texts speak of one God. They make different claims about who Jesus is. Read each text in its own setting.',
    title:'Who is the Word?',url:'jhn/1/1',ref:'John 1:1–18',
    matches:[['jhn',1,1,18],['jhn',3,16,18],['jhn',20,28,31],['deu',6,4,9],['mrk',12,28,34]],
    prompt:'Start with the claim that God is one in Deuteronomy 6:4. Then follow the word “Word” from John 1:1 to 1:14. Who takes on flesh?',
    rows:[
      ['Jewish Scripture','The Shema calls Israel to hear and to love the one God with undivided loyalty. This is a Jewish confession in its own setting. It predates the Gospel of John.','Deuteronomy 6:4–9 · Sefaria','https://www.sefaria.org/Deuteronomy.6.4-9?lang=bi'],
      ['Nicene Christianity','Christians in this tradition read John’s Word as the eternal, divine Son who became human in Jesus. Notice both the relationship with God and the attribution of divinity in the opening sentence.','John 1 and study notes · USCCB','https://bible.usccb.org/bible/john/1'],
      ['Islam','The Qur’an calls Jesus the Messiah, a messenger and a word from God conveyed to Mary. The same verse rejects saying “Three” and denies divine offspring. This passage belongs to a different scripture.','Qur’an 4:171','https://quran.com/an-nisa/171']
    ],
    question:'John and the Qur’an both use “word” in connection with Jesus. Which claims about his identity would the other text dispute?'
  },
  {
    id:'woman',topic:'Bible images',tag:'Revelation',title:'Who is the woman clothed with the sun?',
    url:'rev/12/1',ref:'Revelation 12:1–6',
    matches:[['rev',12,1,17],['gen',37,9,11]],
    prompt:'Count the stars in Joseph’s dream in Genesis 37:9. Who does Jacob say the sun, moon and stars are? Now look at the woman’s crown.',
    shared:'Revelation calls her a sign. These two Christian readings can overlap. One sees a community in the woman. The other also sees a particular mother.',
    rows:[
      ['Israel and the Church','The study note reads the woman as God’s people across the two Testaments. Israel gives birth to the Messiah. The persecuted community continues the story.','USCCB · note on Revelation 12:1–6','https://bible.usccb.org/bible/revelation/12'],
      ['Mary and the Church','Benedict XVI sees Mary, the mother of Jesus, in the woman. He also sees the whole Church facing the dragon. For him both readings belong together.','Benedict XVI · address of 8 December 2011','https://www.vatican.va/content/benedict-xvi/en/speeches/2011/december/documents/hf_ben-xvi_spe_20111208_immacolata.html']
    ],
    question:'Who are her other children in verse 17? What does each reading help you notice about them?'
  },
  {
    id:'creation',topic:'Bible images',tag:'Creation',title:'How long is a day in Genesis?',
    url:'gen/1/5',ref:'Genesis 1:1–2:3',
    matches:[['gen',1,1,31],['gen',2,1,3],['exo',20,11,11]],
    prompt:'Pair days one and four, two and five, three and six. Which place is made ready in each first scene? What fills it in the second?',
    shared:'Both confessions affirm God as Creator. The question is how the sequence of days relates to elapsed time.',
    rows:[
      ['Seventh-day Adventist','The General Conference takes the six creation days as literal days in the recent past. A real week of creation also grounds its teaching about Sabbath.','General Conference · Affirmation of Creation','https://gc.adventist.org/official-statements/affirmation-of-creation/'],
      ['Catholic','The Catechism describes the six days followed by rest as a symbolic way of telling of God’s work. It draws attention to the order and goodness of creation.','Catechism §337','https://www.vatican.va/content/catechism/en/part_one/section_two/chapter_one/article_1/paragraph_5_heaven_and_earth.index.html']
    ],
    question:'The repeated evening and morning phrase drops out on day seven. What do you think that does to the rhythm of the story?'
  },
  {
    id:'baptism',topic:'Church life',tag:'Baptism',title:'Who should be baptized?',
    url:'act/2/38',ref:'Acts 2:37–41',
    matches:[['act',2,37,41],['act',8,35,39],['act',16,14,15],['act',16,30,34],['mat',28,18,20],['rom',6,3,5],['col',2,11,12]],
    prompt:'Peter addresses the crowd, then mentions their children. In Acts 16, whole households are baptized. Do either of these stories give everyone’s age?',
    shared:'Each community baptizes people into a life of discipleship. They differ over when faith is professed and what baptism gives.',
    rows:[
      ['Southern Baptist','A person first professes faith. Immersion then portrays sharing in Christ’s death, burial and resurrection.','Baptist Faith and Message VII','https://bfm.sbc.net/bfm2000/'],
      ['Confessional Lutheran','Baptism offers God’s grace. The confession includes children among those who should receive it.','Augsburg Confession IX','https://bookofconcord.org/augsburg-confession/of-baptism/'],
      ['Catholic','The Church baptizes infants as well as adults. It expects parents and the community to help the child grow in faith.','Catechism §§1250–1255','https://www.vatican.va/content/catechism/en/part_two/section_two/chapter_one/article_1/iv_who_can_receive_baptism.html']
    ],
    question:'Compare the jailer’s household in Acts 16:30–34 with the traveler in Acts 8:35–39. Which details are explicit and which would you have to supply?'
  },
  {
    id:'cross',topic:'Across faiths',tag:'Jesus',title:'What happened at the cross?',
    url:'jhn/19/30',ref:'John 19:16–37',
    matches:[['jhn',19,16,37],['mat',27,32,56],['mrk',15,21,41],['luk',23,32,49],['1co',15,3,4]],
    prompt:'John tells the story twice in a few lines. First watch what Jesus does in verse 30. Then watch what the soldiers conclude in verse 33.',
    shared:'The Gospel and the Qur’an make different claims about Jesus. The Qur’an is a separate scripture with its own speakers and audience.',
    rows:[
      ['Christian Scripture','John narrates the crucifixion and death of Jesus. The soldiers see that he has already died, and the narrator appeals to an eyewitness.','John 19:16–37 · USCCB','https://bible.usccb.org/bible/john/19'],
      ['Islamic Scripture','The Qur’an challenges a boast about killing the Messiah. It says those making that claim neither killed nor crucified Jesus, and that God raised him. No substitute is named in these verses.','Qur’an 4:157–158','https://quran.com/an-nisa/157']
    ],
    question:'Who claims to know what happened in each passage? Separate what each narrator says from the words quoted inside the account.'
  },
  {
    id:'peter',topic:'Church life',tag:'Authority',title:'Who or what is the rock?',
    url:'mat/16/18',ref:'Matthew 16:13–20',
    matches:[['mat',16,13,20],['mat',18,18,20],['jhn',1,42,42],['1co',3,10,11],['1pe',2,4,8]],
    prompt:'Simon names Jesus as Messiah. Jesus answers with a name for Simon. Notice how each says something about the other.',
    shared:'The name Peter and the word for rock echo each other. Readers disagree about what the wordplay implies for Peter’s authority.',
    rows:[
      ['Catholic study notes','The note hears a pun in Aramaic, where the same word can serve as name and noun. It reads Peter as the foundation of the community Jesus will build.','USCCB · notes on Matthew 16:18–19','https://bible.usccb.org/bible/matthew/16'],
      ['Reformed · John Calvin','Calvin emphasizes Christ as the foundation Peter has just confessed. He sees Peter leading at times while sharing authority with the other apostles.','Institutes IV.6.6–7','https://www.ccel.org/ccel/calvin/institutes.vi.vii.html']
    ],
    question:'In Matthew 18:18, who can bind and loose? Which part of the earlier promise to Peter is repeated, and which part is left out?'
  },
  {
    id:'servant',topic:'Across faiths',tag:'Isaiah',title:'Who is the suffering servant?',
    url:'isa/53/5',ref:'Isaiah 52:13–53:12',
    matches:[['isa',52,13,15],['isa',53,1,12],['isa',49,3,6],['act',8,26,35],['1pe',2,21,25]],
    prompt:'Mark every “we” and “he” in Isaiah 53. Before deciding who suffers, ask who is looking back and admitting a mistake.',
    shared:'These readings give different answers about the servant. One is a medieval Jewish commentary. The other is a scene in the Christian New Testament.',
    rows:[
      ['Jewish commentary · Rashi','Rashi reads the singular figure as Israel portrayed as one person. He points to other passages where the prophet addresses the people as one servant.','Rashi on Isaiah 53:3 · Chabad','https://www.chabad.org/library/bible_cdo/aid/15984/jewish/Chapter-53.htm'],
      ['Christian Scripture · Acts','An Ethiopian official asks whether the prophet is talking about himself or someone else. Philip begins with the quoted passage and tells him about Jesus.','Acts 8:26–35 · USCCB','https://bible.usccb.org/bible/acts/8']
    ],
    question:'Isaiah 49:3 names the servant. Verse 6 gives the servant a task among Israel. How does that complicate a quick answer?'
  },
  {
    id:'faith-works',topic:'Faith & grace',tag:'Good works',title:'Can faith sit still?',
    url:'jas/2/17',ref:'James 2:14–26',
    matches:[['jas',2,14,26],['eph',2,8,10],['rom',3,21,31],['rom',4,1,8],['gal',2,15,21],['gen',15,6,6]],
    prompt:'A neighbor arrives without enough clothes or food. James asks what good certain words will do. Keep that person in view as the argument turns to Abraham.',
    shared:'In a joint declaration, Catholic and Lutheran representatives agreed that good works follow God’s gift of setting people right with him. They explain the role of those works differently.',
    rows:[
      ['Catholic account','Actions made possible by grace can deepen communion with Christ. God promises to reward these acts, and the ability to do them is itself a gift.','Joint Declaration §§37–38','https://www.christianunity.va/content/unitacristiani/en/dialoghi/sezione-occidentale/luterani/dialogo/documenti-di-dialogo/1999-dichiarazione-congiunta-sulla-dottrina-della-giustificazion/en.html'],
      ['Lutheran account','God’s acceptance in Christ is complete. Its effects can grow throughout life. Good actions show what faith produces, and the promised reward remains a gift.','Joint Declaration §§37, 39','https://www.christianunity.va/content/unitacristiani/en/dialoghi/sezione-occidentale/luterani/dialogo/documenti-di-dialogo/1999-dichiarazione-congiunta-sulla-dottrina-della-giustificazion/en.html']
    ],
    question:'Read Ephesians 2:8–10 aloud. What are people saved by, and what are they created for? Try answering James’s neighbor with both verses in mind.'
  },
  {
    id:'sabbath',topic:'Across faiths',tag:'Time & worship',title:'Which day is set apart?',
    url:'exo/20/8',ref:'Exodus 20:8–11',
    matches:[['exo',20,8,11],['deu',5,12,15],['gen',2,2,3],['mrk',2,23,28],['act',20,7,7],['rom',14,5,6],['col',2,16,17]],
    prompt:'Imagine the household in this command. Who gets to rest? Read the list right through to the stranger and the animals.',
    shared:'Shabbat and the Christian Lord’s Day have different histories. Even Christian communities differ on which day to keep.',
    rows:[
      ['Jewish practice · Chabad','Shabbat begins before sunset on Friday and concludes after nightfall on Saturday. Rest, meals, prayer and time together help make it holy.','Chabad · What Is Shabbat?','https://www.chabad.org/library/article_cdo/aid/633659/jewish/Shabbat.htm'],
      ['Seventh-day Adventist','Adventists understand the command to keep the seventh day as still binding. They keep Saturday as Sabbath and connect the practice to creation.','Adventist beliefs · The Sabbath','https://adventist.org/the-sabbath/'],
      ['Catholic','The Catechism distinguishes the seventh-day Sabbath from Sunday, the day Christians in this tradition set apart to celebrate the Resurrection.','Catechism §§2174–2176','https://www.vatican.va/content/catechism/en/part_three/section_two/chapter_one/article_3/ii_the_lords_day.index.html']
    ],
    question:'Exodus points back to creation. Deuteronomy 5:15 points to slavery in Egypt. What changes when rest is also a memory of freedom?'
  },
  {
    id:'confession',topic:'Church life',tag:'Forgiveness',title:'Who needs to hear a confession?',
    url:'jas/5/16',ref:'James 5:13–18',
    matches:[['jas',5,13,18],['jhn',20,19,23],['1jn',1,8,10],['psa',32,1,5],['mat',18,15,20]],
    prompt:'In verses 14 and 16, follow who is called, who prays and who confesses. The group in view changes as the sentences unfold.',
    shared:'All three traditions make room for speaking honestly about sin. Their practices differ over who hears it and how forgiveness is announced.',
    rows:[
      ['Catholic','In the sacrament of Penance a person confesses to a priest. The Catechism calls for each mortal sin the person remembers after examining their conscience.','Catechism §§1455–1458','https://www.vatican.va/content/catechism/en/part_two/section_two/chapter_two/article_4/vii_the_acts_of_the_penitent.index.html'],
      ['Confessional Lutheran','The confession keeps private absolution, a personal announcement of forgiveness. An exhaustive list of sins is unnecessary.','Augsburg Confession XI','https://bookofconcord.org/augsburg-confession/of-confession/'],
      ['Presbyterian','The Westminster Confession calls for private confession to God and, when someone else has been wronged, willingness to acknowledge the offense to those affected.','Westminster Confession XV.6','https://www.opc.org/wcf.html']
    ],
    question:'Think about a friend you have wronged. Which parts of making things right concern God, your friend and the rest of the community?'
  },
  {
    id:'mercy',topic:'Faith & grace',tag:'Election',title:'Can a person resist grace?',
    url:'rom/9/16',ref:'Romans 9:6–24',
    matches:[['rom',9,6,24],['rom',8,28,30],['eph',1,3,14],['jhn',6,37,45],['gen',25,22,23]],
    prompt:'Before you reach the potter and the clay, read the grief in Romans 9:1–5. Whose future is Paul worried about?',
    shared:'Both accounts give God the initiative. They disagree over whether the grace that calls someone to faith can finally be refused.',
    rows:[
      ['Presbyterian','The Westminster Confession says God chooses people by grace without basing that choice on foreseen faith or actions. The Spirit brings those chosen to faith.','Westminster Confession III.5–6 and X','https://www.opc.org/wcf.html'],
      ['Pentecostal · Assemblies of God','This statement says the Holy Spirit enables a response to God. People depend on grace and can still resist it.','Assemblies of God · A Response to Reformed Theology','https://ag.org/Beliefs/Position-Papers/Reformed-Theology']
    ],
    question:'Read Romans 9:16 beside 10:9–13 and 11:30–32. Where does Paul speak about an individual response and where does he speak about whole peoples?'
  },
  {
    id:'raised',topic:'Across faiths',tag:'Resurrection',title:'What kind of body comes back?',
    url:'1co/15/35',ref:'1 Corinthians 15:35–49',
    matches:[['1co',15,12,58],['luk',24,36,43],['jhn',5,25,29],['dan',12,1,3]],
    prompt:'Hold a seed in your mind. In Paul’s picture, which things about it carry over into the plant? Which things change?',
    shared:'Both texts address doubt about raising the dead. Paul anchors his answer in Jesus’ resurrection. The Qur’an appeals here to the Creator’s power.',
    rows:[
      ['Christian Scripture','Paul compares burial and resurrection to sowing and growth. The body that can die gives way to a transformed body which death cannot touch. Christ is the first of those to rise.','1 Corinthians 15:20–23, 35–49 · USCCB','https://bible.usccb.org/bible/1corinthians/15'],
      ['Islamic Scripture','The Qur’an asks whether a person doubts that God can reassemble bones. It answers with an even more delicate detail, the tips of the fingers.','Qur’an 75:3–4','https://quran.com/al-qiyamah/3']
    ],
    question:'Why might a seed reassure one reader and a fingertip reassure another? Which detail speaks to continuity, and which to change?'
  },
  {
    id:'leaders',topic:'Church life',tag:'Ministry',title:'Who can lead a church?',
    url:'rom/16/1',ref:'Romans 16:1–7',
    matches:[['rom',16,1,7],['1ti',2,8,15],['1ti',3,1,13],['act',18,24,28],['gal',3,26,29],['1co',14,33,36]],
    prompt:'Paul introduces Phoebe to a community she is about to visit. Compare translations of the word for her service in verse 1. What does Paul ask the Romans to do for her?',
    shared:'Both statements recognize women’s service. Their disagreement concerns who may serve as pastor. A title given to Phoebe alone cannot settle that wider question.',
    rows:[
      ['Pentecostal · Assemblies of God','The statement welcomes women into pastoral leadership. It includes Phoebe among early leaders and reads her title as evidence of service as a deacon.','Assemblies of God · Women in Ministerial Leadership','https://ag.org/beliefs/position-papers/women-in-ministerial-leadership'],
      ['Southern Baptist','This confession affirms gifts for ministry among women and men. It reserves the office of pastor, elder or overseer for qualified men. It does not decide Phoebe’s title in this article.','Baptist Faith and Message VI','https://bfm.sbc.net/bfm2000/']
    ],
    question:'Read Acts 18:24–28 and 1 Timothy 2:11–12. What kinds of teaching do these scenes describe? Which details would you want to understand before connecting them?'
  },
  {
    id:'images',topic:'Bible images',tag:'Worship',title:'When does an image become an idol?',
    url:'exo/20/4',ref:'Exodus 20:4–6',
    matches:[['exo',20,3,6],['exo',25,17,22],['exo',32,1,8],['deu',4,15,19],['2ki',18,4,4],['num',21,8,9]],
    prompt:'Exodus 20 warns against making and bowing to images. Five chapters later, God asks for two gold cherubim. What are those figures meant to do?',
    shared:'Both traditions reserve worship for God. They differ over whether an image can have a place in worship without becoming its object.',
    rows:[
      ['Eastern Orthodox','The Orthodox Church in America connects images of Christ with his becoming visibly human. It distinguishes honoring an icon from the worship owed to God.','Orthodox Church in America · Incarnation','https://www.oca.org/orthodoxy/the-orthodox-faith/doctrine-scripture/the-symbol-of-faith/incarnation'],
      ['Reformed','The Heidelberg Catechism permits pictures of creatures but rejects using an image to worship God. It directs the church to the living proclamation of the Word for teaching.','Heidelberg Catechism · questions 96–98 (PDF)','https://www.crcna.org/sites/default/files/HeidelbergCatechism.pdf#page=37']
    ],
    question:'Follow the bronze snake from Numbers 21:8–9 to 2 Kings 18:4. What changed about the way people treated the same object?'
  }
];
