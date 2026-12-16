import {text,heading,scripture,callout,word,practice,observe,evidence,decision,arrange,journey,voices,gallery,steps,thread,compare,cards,timeline,layers,quiz,reflect,lesson} from '../workshop.js';

export default {

  id:'advent',book:'luk',title:'Voices of Advent',
  subtitle:'Take a part in eight readings from Luke and Matthew. Follow a promise from the incense to the road out of Bethlehem.',
  description:'A listening course for one reader, a family or a group. Hear each story in its own Gospel, speak the lines of a visitor or a host and make a small program of readings to share. Discover who sings, who has to wait and who carries the news beyond the room.',
  level:'Foundations',color:'sky',glyph:'star',art:'shepherds',
  outcomes:[
    'Read the openings of Luke and Matthew as two distinct accounts',
    'Compare the questions asked by Mary and Zechariah',
    'Hear the older songs and promises inside the poems in Luke',
    'Distinguish details supplied by each Gospel from the choices in a Christmas picture',
    'Prepare a short reading for several voices with a question for the listeners'
  ],
  lessons:[
    lesson('incense','Waiting Outside','Luke 1:21','Begin with a crowd waiting for one voice. Step inside the sanctuary to find out why it will be a long wait.','temple','light',11,[
      text('Imagine waiting outside a building for someone to finish work. The usual time passes. Someone glances toward the door. Another person asks what could be taking so long.',
        'Luke gives us a place inside and outside the sanctuary. He also gives us time with the person who will have the last word in this scene. Listen for the moment when the story leaves the priest and follows his wife.'),
      scripture('Luke 1:1–4',['eyewitnesses','carefully investigated','orderly account','Theophilus'],'Before the crowd assembles, someone addresses a reader by name. What has that reader already received? What does the writer hope the account will give him?'),
      observe('Meet a household','Luke 1:5–10','Find a description of both spouses, the grief they have lived with and a sound you might hear outside the sanctuary.',[
        ['Both of them were righteous','How early does the story give this assessment? Notice it before trying to explain what follows.'],
        ['no children','Luke brings age and childlessness together. Be careful about supplying a moral reason for either.'],
        ['the whole congregation was praying','Picture the people outside at a particular hour. What is Zechariah doing on the other side of the door?']
      ],'The early description of the couple will matter when the story takes up the question of what the priest believes.'),
      voices('Between the altar and the door','silence','Luke 1:5–25','Zechariah','Try the part of the priest. Give his question time to land. Keep listening after his voice drops out and notice how many people are still waiting.',
        'The visitor comes to speak good news. The priest who normally serves at this hour leaves trying to make himself understood with his hands. Which words of Elizabeth do you remember?'),
      heading('A prayer and a people','How large is the answer?'),
      layers('Listen for three circles',[
        ['A household','Luke 1:13–14','A child will have a name. What response does the angel predict inside the family? How far will that response spread?'],
        ['A people','Luke 1:15–16','Hear what the child will be filled with and what he will do for many in Israel. Which direction will they turn?'],
        ['Generations','Luke 1:17','What will happen between parents and children? Follow the sentence all the way to what it means to prepare a people.']
      ],'stack','A reply that begins by naming a person’s prayer reaches far beyond the house where a child will grow up.'),
      compare('Listen for an older promise',['A prophet','Malachi 4:5–6'],['A messenger','Luke 1:16–17'],[
        ['Elijah','Elijah','In which sense will John go ahead of the Lord? Pay attention to the words about spirit and power.'],
        ['hearts of the fathers','hearts of the fathers','Which relationships come into the discussion of a people being ready?']
      ],'Read the final line of Malachi too. What makes the turning of hearts a matter of urgency there?'),
      practice('Come back outside','Luke 1:18–23','Put a finger after the priest’s question. What answer does Gabriel give about his own identity? Then put a finger beside the explanation for the silence. What can the people outside actually know about that conversation?',
        'The angel says where he stands and who sent him. He connects the silence with Zechariah’s failure to believe words that will be fulfilled at the proper time.',
        'The people see the priest’s gestures and conclude that he has seen a vision. Luke has let the reader hear a great deal more.'),
      scripture('Luke 1:24–25',['five months','for me','among the people'],'Give Elizabeth the closing lines. Which part of what she says is about the Lord’s action and which part names the way life has felt among other people?'),
      callout('When someone else is waiting','Elizabeth is allowed to name a burden she has carried among people. Her story gives no timetable for another household. Keep that in mind if you read it in a room where someone else knows the pain of waiting.'),
      quiz(
        ['What are the people outside doing when the angel first appears?',['Arguing about a name','Praying','Returning to Galilee'],1,'Luke places the congregation in prayer at the hour of incense.'],
        ['Where does the promise about fathers and children find an earlier echo?',['The end of Malachi','The tower of Babel','The division of the land'],0,'The passage in Malachi also names Elijah.'],
        ['Whose voice closes this part of the account?',['Gabriel’s','The crowd’s','Elizabeth’s'],2,'Elizabeth speaks about what the Lord has done for her.']
      ),
      reflect('Write one sentence the waiting crowd might honestly say at the door and a second sentence that only someone inside could report. What has the reader been trusted to hear?')
    ]),
    lesson('greeting','Two Questions for Gabriel','Luke 1:34','Leave the people waiting at the temple and listen as a young woman in Nazareth wonders about a greeting.','annunciation','light',11,[
      text('The visitor is familiar to us now. We know his name, where he stands and what happened to the last person who asked him a question. This time he is sent to a town in Galilee.',
        'Before playing the scene, try to predict three things the visitor will say. Listen for a phrase that sounds familiar and a name we have yet to hear in his announcements.'),
      scripture('Luke 1:26–29',['the sixth month','Nazareth','house of David','what kind of greeting'],'Luke introduces a time, a place and a family connection. What part of the meeting troubles Mary before she hears anything about a child?'),
      voices('A question from Mary','mary','Luke 1:26–38','Mary','Try Mary’s part. Leave a breath between the question and the words that explain why she is asking it. Then listen for the person in her family whom Gabriel mentions.',
        'Mary is given a greeting, a promise and news about someone else. Which of these is she thinking about in the line after the angel departs? The story gives us a journey in place of an answer about her private thoughts.'),
      compare('A question on each side of the journey',['In the temple','Luke 1:18–20'],['In Nazareth','Luke 1:34–38'],[
        ['How can I be sure','How can this be','Read the questions slowly. Where is the concern about certainty most explicit?'],
        ['my wife','I am a virgin','Each person gives the messenger information about a human circumstance.'],
        ['my words','your word','The angel speaks about words that will be fulfilled. At the end of the second scene the listener herself speaks of a word being fulfilled for her.']
      ],'The difference in the replies matters as much as the difference in the questions. Gabriel names unbelief in one exchange. Listen to what Elizabeth will say about Mary in [[Luke 1:45]].'),
      gallery('annunciation','The space for a reply','A messenger in a sunlit doorway extends a hand toward Mary, seated in a simple house with a loom.','Imagine this instant of the meeting without sound. Visit four parts of the painting before you place the voices back into the scene.',[
        [13,52,'Threads at rest','Luke 1:26–27','The artist suggests ordinary work with a loom. What details of Mary’s daily life can you actually learn from Luke’s introduction?'],
        [44,34,'A greeting','Luke 1:28','The painter has given the messenger an open hand. Which words could you imagine accompanying that gesture?'],
        [63,65,'A familiar room','Luke 1:29','The jars have stayed where they were. What has changed in the room before Mary asks a question?'],
        [79,43,'Listening','Luke 1:34–38','Choose the line you think Mary is about to say. What small change would you make in her posture if you wanted to show a moment a little later?']
      ],'Read only the sentences about Mary’s thoughts and words. How much will a thoughtful artist still have to choose?'),
      heading('A much older household','A name repeated'),
      observe('The promise in the middle','Luke 1:30–33','Find what Mary is to call the child, the name of the earlier king and the words about how long this reign will last.',[
        ['the name Jesus','The child is to have a name that the mother is instructed to give. Compare the naming instruction to the priest.'],
        ['the throne of His father David','The connection to David has moved from an introduction to the household into a promise concerning authority.'],
        ['His kingdom will never end','Read the line before this one. Which other way of speaking about duration do you hear there?']
      ],'Notice how a message addressed to a particular person in a particular town widens to include a whole people.'),
      practice('An older promise about a house','2 Samuel 7:12–16','Listen for the words about a descendant, a throne and a son. Which part has to do with building a house? Which part speaks of a future longer than any one human life?',
        'The promise to David speaks of a descendant who will build a house for God’s name. It goes on to speak of the endurance of the throne and the house of David.',
        'Gabriel brings the throne and the length of the reign into the news given to Mary. Keep track of the details from the earlier paragraph he does not repeat, including the words about discipline.'),
      thread('Three ways of hearing about a word',[
        ['A speaker','Luke 1:35–37','The messenger ends with a statement about what God says. What news about a relative leads into it?'],
        ['A listener','Luke 1:38','Find the name Mary uses for herself. How would you say this line so that both words about service and words about willingness can be heard?'],
        ['A second listener','Luke 1:41–45','Elizabeth speaks of the person who believed. What does she hear before the first movement described here?']
      ]),
      decision('Choose the last line of a reading','You are preparing this scene to be read aloud to a group. Try each stopping point and name the effect of ending there.',[
        ['At the promise of a kingdom','Luke 1:32–33','A royal future fills the room. What question would the listener miss?'],
        ['At the departure of the angel','Luke 1:38','Mary gets to answer the messenger. We also feel the quiet after he leaves.'],
        ['On the way to another house','Luke 1:39–40','A promise is followed by a decision to travel. Who is about to hear Mary’s own greeting?']
      ],'Stopping points give weight to particular words. Make sure the people listening know which part of the longer account you have chosen.'),
      quiz(
        ['What troubles Mary near the beginning of the meeting?',['The kind of greeting she hears','The size of the crowd','The time of the census'],0,'She wonders about the greeting before the fuller announcement comes.'],
        ['Which earlier king is named in the promise about a throne?',['Saul','Solomon','David'],2,'The angel names the throne of David in the message about Jesus.'],
        ['Whose pregnancy supplies the clock for the six months?',['Anna’s','Elizabeth’s','A neighbor’s in Nazareth'],1,'Gabriel supplies the connection with Elizabeth when he answers Mary’s question.']
      ),
      reflect('Read the two questions for Gabriel aloud. Write a note to a listener about one difference that can be heard in the words and another that comes from the replies.')
    ]),
    lesson('two-songs','The Women in the Doorway','Luke 1:45','Listen to a blessing and a song. Hear what happens to rulers, hungry people and a promise made to Abraham.','house','garden',10,[
      text('The greeting in Nazareth troubled Mary. Now she is the one doing the greeting. She has traveled into the hill country, and Luke takes us to a house where the sound of her voice has an extraordinary effect.',
        'Try to tell the story up to the point when Elizabeth begins to speak. Which of Mary’s words can you quote? Which details of the response can you describe?'),
      observe('An arrival in the hill country','Luke 1:39–45','Find the sound that reaches Elizabeth, the movement that follows and the word Elizabeth uses to interpret that movement.',[
        ['heard Mary’s greeting','We hear that Mary greeted Elizabeth. Luke lets us listen to what happens to Elizabeth before giving us a speech from Mary.'],
        ['the baby leaped in her womb','Who else is involved in this meeting? What happens to Elizabeth in the same sentence?'],
        ['for joy','When Elizabeth tells Mary what happened, she gives a meaning to the movement. Which promise about John in [[Luke 1:14]] might you remember?']
      ],'Count the blessings in Elizabeth’s speech. Pay attention to what she says about believing.'),
      voices('Two voices in one room','song','Luke 1:39–56','Elizabeth','Try Elizabeth’s part and hear Mary’s reply. Read her question about being honored as a real question. What might change in the room as you speak?',
        'The first woman calls the second blessed. The second imagines generations using that word about her. Follow the song outward until a household becomes a people and the people are connected to an ancestor.'),
      scripture('Luke 1:46–50',['my soul','my Savior','His servant','from generation to generation'],'Make a circle with your hands. Enlarge it each time another group enters the song. Where do you first need to move your hands?'),
      heading('Who changes places?','A poem in pairs'),
      arrange('Build the middle of the poem','Which change comes first? Keep each pair together and watch where Mary goes after speaking about the hungry.',[
        ['Proud thoughts are scattered','Luke 1:51','The first image has to do with the action of an arm and the thoughts of hearts.'],
        ['Rulers descend and the humble rise','Luke 1:52','Draw the direction of each movement. Which person has already spoken of her own humble position?'],
        ['The hungry are filled and the rich leave empty','Luke 1:53','What would you see if you watched these two groups walk away from a table?'],
        ['Israel receives help','Luke 1:54–55','The closing lines return us to a servant and bring in a promise made long ago.']
      ],'The poem moves from the servant who is singing to Israel called God’s servant. What holds these two ends of the song together?'),
      practice('An older woman’s song','1 Samuel 2:1–8','Stand beside Hannah as she prays. Find the hungry, the people with plenty and two verbs about height. How many of the changes in Mary’s poem can you hear here?',
        'Hannah speaks of people who once had enough bread hiring themselves out for food. The hungry experience a change as well. Then the language turns to being brought down and raised up.',
        'Listen for the person lifted from the dust and for the people beside whom that person sits. Now read [[Luke 1:52–53]] again. What does each speaker want us to picture?'),
      thread('Mercy reaches back',[
        ['A widened promise','Genesis 12:1–3','When Abram is called to leave home, who stands to benefit beyond the family?'],
        ['People remembered','Exodus 2:23–25','An earlier cry is heard. What does God remember and which ancestors are named?'],
        ['An ending about the future','Luke 1:54–56','At the end of the song listen for one of those names again. Which final word stretches the promise forward?']
      ]),
      decision('Choose a line to repeat','If a group were answering the reader with a repeated line, where would you like the group to come in?',[
        ['At the first mention of joy','Luke 1:44–47','You would be able to carry a sound from Elizabeth’s blessing right into Mary’s song.'],
        ['After the hungry are filled','Luke 1:53','A response here would give listeners time to imagine a reversal in which full and empty change places.'],
        ['At the promise to Abraham','Luke 1:54–55','A response here would keep the last word of the poem in the air after the reader stops.']
      ],'This is a modern way to read the poem together. Luke gives us the words of the speakers, leaving us to choose how to perform the reading in our room.'),
      quiz(
        ['Who interprets the leap as an expression of joy?',['Elizabeth','The neighbors','Zechariah'],0,'Elizabeth describes the movement to Mary in her own words.'],
        ['What pair belongs to the line about hunger?',['Priests and singers','Travelers and hosts','The hungry and the rich'],2,'One group receives good things and the other goes away empty.'],
        ['Who is named in the final line of Mary’s praise?',['David','Abraham','Elijah'],1,'The conclusion recalls a promise to Abraham and his descendants.']
      ),
      reflect('Choose two lines that belong together. Write down which voice you would like to read each line and how long you would leave the room quiet between them.')
    ]),
    lesson('tablet','The Message on the Tablet','Luke 1:63','Find the smallest possible part for a silent reader. Follow it into one of the longest speeches in the opening chapters.','scroll','scroll',10,[
      text('Give someone a piece of paper and ask them to keep quiet until a signal. Everyone else has a suggestion for the name of a child. How much authority could a person with a pencil have over the outcome?',
        'For this reading, an extra voice will tell us what Zechariah writes. You can take that part yourself and hold the written words up before you read them.'),
      scripture('Luke 1:57–59',['her neighbors and relatives','rejoiced with her','after his father'],'Remember the angel’s prediction about the people who would rejoice. Does their joy mean they already understand what name the child will carry?'),
      voices('One name in two forms','name','Luke 1:57–80','Zechariah','Take the father’s part. Make a distinction between the short sentence on the tablet and the speech that comes after his tongue is released. Listen for the first person he addresses directly as “you, child.”',
        'The reading gives the father two ways to communicate. The neighbors and relatives have an important question in between. Notice how much of the long answer comes before the name of the child’s work.'),
      evidence('What did the neighbors hear?','Luke 1:59–66','Check a report someone might carry away from the house. Pay attention to the difference between speech and writing.',[
        ['Elizabeth announces the name before the tablet appears.','stated','Her answer is direct. The people then object that the family has no one by this name.'],
        ['Zechariah first announces the name aloud and then asks for a tablet.','out','He asks for a writing surface while still unable to speak. The opening of his mouth follows.'],
        ['The neighbors themselves had heard Gabriel give the instruction.','open','We have a report of what Gabriel said inside the temple. This paragraph never tells us who else had heard an account of that instruction.']
      ],'When you tell the story, let Elizabeth have the clarity and priority Luke gives her. What does the written sentence add?'),
      heading('A father finds his voice','Notice where he begins'),
      observe('The first lines after the silence','Luke 1:67–75','Find the action of the Spirit, the house from which help comes and the purpose named after the words about deliverance.',[
        ['filled with the Holy Spirit','What word does the narrator use for what the priest is about to do? Recall what happened when Elizabeth heard a greeting.'],
        ['house of His servant David','The speaker is a priest. The family he now names is a royal one. Whose earlier words in this chapter would help a reader hear that name?'],
        ['serve Him without fear','Listen for the time span at the very end of the passage. How much of a life might be affected by this deliverance?']
      ],'John is a very new member of one family. His father begins with memories that go back beyond David to Abraham.'),
      practice('The moment the father turns','Luke 1:76–79','Imagine the priest looking directly at his child. Where would the movement of his head fit best? Find a title for the child, the work of the child and the first hint of light.',
        'The words “And you, child” turn the speech toward a particular listener. The title is prophet of the Most High. Preparation and the knowledge of salvation are part of the work.',
        'Pay attention to the word translated “Dawn” here. Where does the light come from? Where are the people who most need it? Which part of their bodies needs guidance?'),
      compare('Two descriptions of the same task',['In the temple','Luke 1:16–17'],['Beside the child','Luke 1:76–77'],[
        ['go on before the Lord','go on before the Lord','The child’s work is related to someone else who is coming.'],
        ['a people prepared','prepare the way','The first image concerns a people and the second gives us a route. What would it mean to bring these together?']
      ],'If you were reading the two passages for listeners who had never heard them before, which repeated words would you slow down for?'),
      thread('From darkness to a road',[
        ['A people in darkness','Isaiah 9:2','What changes for people living in the shadow of death? Picture how much of the road they can now see.'],
        ['A path for feet','Luke 1:78–79','Read the end of the father’s speech again. Which direction does the light give to feet?'],
        ['A voice in the wilderness','Luke 3:2–6','When John reappears as an adult, what happens to paths and rough places in the quotation Luke gives us?']
      ]),
      text('Now try the scene again with your piece of paper. At the end of the speech turn the paper over. Write one word for the future Zechariah imagines for people who are still in darkness.'),
      quiz(
        ['Which person says the name aloud before the tablet appears?',['Elizabeth','The priest','A neighbor'],0,'Elizabeth answers the proposal to use the father’s name.'],
        ['What question spreads through the hill country?',['How much did the tablet cost?','What will this child become?','Who will buy the house?'],1,'The question about the child’s future leads into the prophecy.'],
        ['What kind of path closes the speech?',['A path to the market','The road to Nazareth','The path of peace'],2,'The last image concerns light guiding feet into peace.']
      ),
      reflect('Give yourself four lines on a small piece of paper. Put the name on the first, the neighbors’ question on the second and two phrases from the father’s answer on the last two.')
    ]),
    lesson('night','What the Shepherds Can Check','Luke 2:12','Find three versions of the same detail, one for a reader, one for shepherds and one for people hearing their news.','shepherds','stars',11,[
      text('Two announcements begin this part of the story. One comes from the emperor. It moves people to towns where they can register. The next reaches people in the middle of a night’s work. How does that message get people moving?',
        'Make a small list of anything in the story a person could go into the town and check. Leave a second column for things the same person could never work out just by looking.'),
      scripture('Luke 2:1–7',['a decree','Nazareth','Bethlehem','While they were there','manger'],'Start as wide as the empire. Then narrow your attention until you can see the place where Mary lays her child. Which family name has helped bring them here?'),
      word('G2646','The word rendered “inn” here in the Berean Standard Bible can also refer to a guest room. Compare [[Luke 22:11]]. Then look up the place where the Samaritan takes the wounded man in [[Luke 10:34]]. Check whether the underlying word is the same before deciding what kind of building you would draw.'),
      evidence('Commission a picture','Luke 2:4–7','A painter is trying to decide which details are essential to the account. Check the proposed captions before the first coat of paint goes on.',[
        ['The baby is placed in a manger.','stated','Luke gives the action to Mary and tells us what she wrapped the child in.'],
        ['A particular innkeeper speaks to Joseph at a door.','open','The verses give a reason for using the manger. We have no scene of a conversation at a door.'],
        ['Joseph was registering in a city with no connection to his family.','out','The account specifically connects the city of David with the house and line of David.']
      ],'An artist has to make decisions about a building, an hour and the people nearby. Label the decisions so a viewer knows which details are supplied by the picture.'),
      voices('A night watch','shepherds','Luke 2:1–20','Shepherds','Read the line in which the shepherds decide what to do next. In a group, have everyone speak the line together. Notice whose words they take as the reason to set out.',
        'The first message in the chapter orders a registration. The shepherds themselves put their decision to go to Bethlehem into words. What did the angel give them that they can now look for?'),
      gallery('shepherds','Looking past the fire','Shepherds and sheep gather around a fire on a dark hillside. The shepherds turn as light falls across the field.','Begin in the dark and work toward the town. Look for one thing the artist has added to help us see at night.',[
        [24,76,'An ordinary watch','Luke 2:8','What had brought people to these fields before the light appeared?'],
        [49,46,'A sudden turn','Luke 2:9–10','Listen for the first emotion named. What are the first words addressed to these people?'],
        [79,20,'Light from above','Luke 2:13–14','In the painting the light takes up a whole corner of the sky. Which two places are named in the line of praise?'],
        [91,53,'A few lights in town','Luke 2:15','Imagine hearing the shepherds decide to go. Does Luke tell us what happens to the fire or the sheep?']
      ],'The story tells us about a night in the fields. It leaves the artist to decide how much of the village is visible from there.'),
      thread('One object in three tellings',[
        ['For the reader','Luke 2:7','You know about the manger before anyone in the field does.'],
        ['For the shepherds','Luke 2:10–12','What will make the baby recognizable? What do the names for the child tell you beyond what the shepherds will be able to see?'],
        ['For a wider audience','Luke 2:16–18','What do the shepherds find, and what message do they spread after seeing it?']
      ]),
      practice('Two kinds of response','Luke 2:18–20','Read only the verbs for a moment. Assign each to the hearers, to Mary or to the shepherds. Which responses could a person passing through the town have observed?',
        'The listeners are amazed. Mary treasures and ponders. The shepherds go back glorifying and praising God. The narrator gives us access to more than we could have heard on the street.',
        'Go back to the line of the heavenly host. Who is doing something very similar by the last verse?'),
      quiz(
        ['Which family connection explains Joseph’s journey?',['The house of David','The priestly division of Abijah','The tribe of Asher'],0,'Luke names both the city of David and Joseph’s ancestry.'],
        ['What is part of the sign for the shepherds?',['A list of visitors','A baby lying in a manger','An empty room'],1,'The sign includes the wrapping and the place where the child is lying.'],
        ['What does Luke say Mary does with what she has heard?',['She registers again','She goes back into the fields','She treasures and ponders it'],2,'Luke turns from the response of the hearers to the private response of Mary.']
      ),
      reflect('Choose one sentence the shepherds could report from sight and one sentence they could report only because they had been told. How do the two sentences work together?')
    ]),
    lesson('arms','A Child in His Arms','Luke 2:30','Go back to the temple with a family and hear what two people who have been waiting say about a child.','courtyard','city',10,[
      text('At the beginning of Luke, people stood outside the temple waiting for a priest. Now another household brings a child to Jerusalem and we meet two more people who know something about waiting.',
        'Give the first listener a place to stand near the entrance. The other has spent so much time here that it may feel like home. Who will arrive in time to meet the family?'),
      practice('What the family brings','Luke 2:21–24','Read the two quotations in the account. Which one concerns a firstborn son? Which one names birds? Compare [[Leviticus 12:6–8]] and pay attention to the alternative it supplies.',
        'The presentation of the child and the offering are described together. Leviticus provides for someone unable to afford a lamb to bring birds.',
        'The offering may tell us something about the family’s means at this moment. It supplies very little basis for an account of their finances throughout the life of Jesus.'),
      voices('A song of dismissal','simeon','Luke 2:21–38','Simeon','Read as Simeon. Try holding something in your arms as you speak. Listen for the change from words addressed to God to words addressed to Mary.',
        'Luke places speech about what the whole world will see in the mouth of someone who can hold this child in his arms. Then the speaker turns toward one particular listener and a very personal cost.'),
      observe('How the meeting happens','Luke 2:25–28','Find the hope that occupies Simeon, the limit placed on his waiting and what brings him to the temple courts.',[
        ['the consolation of Israel','This name for the hope of Israel may bring to mind words of comfort. Try the beginning of [[Isaiah 40:1–2]].'],
        ['before he had seen','Simeon has been given a promise about something his own eyes will see. Look at how he describes his eyes in his speech.'],
        ['Led by the Spirit','The Spirit is mentioned more than once in this introduction. What different actions or relationships are described?']
      ],'The meeting has two sides. The family comes to follow the Law. The narrator gives a different reason why Simeon is present at this hour.'),
      scripture('Luke 2:29–32',['in peace','my eyes','the Gentiles','Your people Israel'],'Listen for the relationship between a servant and the one he addresses. Where does the speaker move from his own experience to the experience of peoples?'),
      compare('Light reaches beyond one people',['A servant’s work','Isaiah 49:6'],['A child in the temple','Luke 2:30–32'],[
        ['a light','a light','Read the image aloud in each setting. Which people are being addressed and which are being spoken about?'],
        ['salvation','salvation','How far does the speaker in Isaiah expect this to reach? What has Simeon already seen?']
      ],'Let the lines about Israel in both settings remain on the page as you listen to the reach of the promise.'),
      heading('The next words','One blessing with an edge'),
      evidence('A speech to a mother','Luke 2:33–35','You are choosing lines for a reading. Which statement about these verses could you put in an introduction?',[
        ['The parents are amazed.','stated','The response of both parents comes before the words to Mary.'],
        ['The child will meet only approval.','out','The sign will be spoken against and the speaker describes both rising and falling.'],
        ['Mary knows the precise date of a future sorrow.','open','The sharp image concerns her own soul. The words leave both a date and a particular scene unnamed.']
      ],'If you ended the reading at the words about light, how much of what Simeon has to say would your audience miss?'),
      thread('Hear Anna’s part',[
        ['Her history','Luke 2:36–37','Give this woman time for a name, a family and a long history of worship. What has filled both her days and her nights?'],
        ['Her timing','Luke 2:38','Which words bring her into the scene at just the right moment? What are the two actions with which she responds?'],
        ['A town in Galilee','Luke 2:39–40','The family leaves Jerusalem. Imagine the conversations that might continue there after Anna has begun speaking to the people who were waiting.']
      ]),
      quiz(
        ['Why does the family come to Jerusalem?',['To introduce Simeon to Anna','To follow what the Law requires','To visit Herod'],1,'The narrator emphasizes the requirements concerning presentation and offering.'],
        ['To whom does Simeon speak about his own eyes?',['Mary','The priest','God'],2,'He takes the child in his arms and blesses God. The words to Mary come later.'],
        ['What does Luke tell us about Anna’s words?',['Whom she told about the child','The exact words of a long song','Her instructions for the trip home'],0,'Luke names a group waiting for the redemption of Jerusalem and tells us she spoke to them.']
      ),
      reflect('Anna speaks to people who have been waiting. Choose one line from Simeon’s speech that you would want to share with them. What might you need to explain about the rest of his words?')
    ]),
    lesson('dream','Joseph Wakes Up','Matthew 1:24','Change Gospels. Lay a dream beside a genealogy and hear a silent man answer by changing his plans.','lamps','stars',10,[
      text('For a few minutes leave the shepherds in Luke’s fields. Turn to Matthew. Listen for a different set of opening sounds. First there is the rhythm of one generation after another. Then the rhythm of a household is interrupted.',
        'You are going to read a passage in which Joseph makes decisions, considers what has happened and hears an instruction. How many words are you given to speak as Joseph?'),
      scripture('Matthew 1:1–6',['son of David','son of Abraham','Ruth','David'],'Begin with the two names in the first sentence. Which way does the list then take you through the generations? Find a woman whose story you can read in a short book of her own.'),
      practice('Where a rhythm changes','Matthew 1:12–17','Listen to the pattern that links one father to another. Pay special attention to the description of Joseph and the way Jesus enters the sequence.',
        'The line takes us to Joseph, the husband of Mary. Read how Matthew relates the birth of Jesus to Mary. Try to keep the wording of that line in your ear as you turn the page.',
        'The narrator then gives us a way of grouping the names. What turning points in the life of a people organize this family story?'),
      voices('A dream for the son of David','joseph','Matthew 1:18–25','The angel','Speak the messenger’s part. Give the opening name and the words about fear a little space. Who gets to explain the other name near the end of the reading?',
        'The voice of Joseph is absent from the script because Matthew supplies actions in place of a spoken reply. The family line we just heard helps the listener hear the address to the son of David.'),
      heading('Two names for one child','Follow the explanations'),
      observe('A reversal of intention','Matthew 1:18–21','Find Joseph’s first plan, the way the angel addresses him and the reason given for the child’s name.',[
        ['divorce her quietly','Which two things about Joseph does the narrator name before telling us his intention?'],
        ['Joseph, son of David','Hear the genealogy again in the greeting. Which part of the proposed change concerns Mary?'],
        ['He will save His people from their sins','The angel supplies an explanation for the name Joseph is to give. What is the danger named in this sentence?']
      ],'Matthew gives us an intention, time to consider and a message that changes the plan. Which detail tells you when the messenger appears?'),
      thread('A second name',[
        ['A sign','Isaiah 7:10–14','Look for the king at the start of the conversation and the household addressed just before the sign. Read the last name aloud.'],
        ['A quotation','Matthew 1:22–23','The narrator brings a line from the prophet into this account. Who translates the significance of the name for the reader?'],
        ['A promise','Matthew 28:18–20','At the other end of the Gospel listen for a promise of presence. Which part of the opening interpretation of Immanuel do you hear again?']
      ]),
      compare('A word and a waking action',['In the dream','Matthew 1:20–21'],['When Joseph wakes','Matthew 1:24–25'],[
        ['embrace Mary','embraced Mary','One line concerns something Joseph has been afraid to do. What changes on waking?'],
        ['give Him the name Jesus','gave Him the name Jesus','The second instruction reaches its fulfillment after the birth. Who carries it out?']
      ],'Read the greeting and the two instructions again. Then let another reader answer with only the actions from the last two verses.'),
      evidence('One Gospel at a time','Matthew 1:18–25','Check the notes of a listener who has already heard the opening chapters of Luke.',[
        ['Joseph hears from an angel in a dream.','stated','Matthew names the person, the messenger and how the message comes.'],
        ['The angel in Joseph’s dream is named Gabriel.','open','Luke names Gabriel in his opening scenes. This paragraph gives the messenger no name.'],
        ['The angel instructs Joseph to dismiss Mary quietly.','out','That was the earlier intention. The angel directs him to receive Mary as his wife.']
      ],'Now turn back to [[Luke 1:31]]. Who receives the naming instruction there? Which name is given in both announcements?'),
      quiz(
        ['Whose name in the genealogy returns in the angel’s address to Joseph?',['David’s','Ruth’s','Jacob’s'],0,'Joseph is addressed as son of David.'],
        ['Which name does Matthew explain with the words “God with us”?',['John','Immanuel','Joseph'],1,'The explanation comes with the quotation from the prophet.'],
        ['How does the narrator show Joseph’s response?',['A song at the temple','A speech to the neighbors','Actions matching the instructions'],2,'Joseph’s decisions show what he has done with the message.']
      ),
      reflect('Make two columns on a page for Joseph’s intention before the dream and his actions afterward. Write the words from the dream that connect the two. What would a listener learn if you read only those three lines?')
    ]),
    lesson('another','Another Way Home','Matthew 2:12','Follow visitors, a king and a family on the move. Prepare a reading that gives Luke and Matthew each a voice.','stars','stars',12,[
      text('Two voices speak about worship in the capital. One belongs to visitors who have traveled a great distance. The other belongs to a man with the power to send people on an errand. How long will it take a listener to decide what each one means?',
        'Keep a map beside the conversation. Give each person a different mark. Move the marks only when the account tells you that someone has moved. The last part of the account concerns families forced to flee and families who lose children.'),
      observe('A question in Jerusalem','Matthew 2:1–4','Find the location of the birth, the title the visitors give to the child and the response of the city.',[
        ['Bethlehem in Judea','This is information the reader already has. Where do the travelers ask their question?'],
        ['King of the Jews','A person with a royal title is already in the scene. Imagine hearing these words in his company.'],
        ['all Jerusalem with him','The disturbance spreads beyond the king. Which people are called upon for information?']
      ],'Watch the difference between having the name of a town and actually setting out for it.'),
      voices('A request for directions','visitors','Matthew 2:1–15','The visitors','Speak the opening question. Listen to Herod’s words when he sends the visitors out. Stay for the warning that changes their journey home.',
        'The visitors put their purpose into words and we see them carry it out. The king borrows the language of worship. The warning to Joseph gives us a very different account of his intentions.'),
      journey('child',1,'Trace the change of route','Move from Jerusalem to Bethlehem. Find where the family goes next. Listen for the separate warning that affects the visitors and the warning Joseph receives after they leave.',
        'The map follows the family after Bethlehem. We hear only that the visitors return to their own country by another way. Matthew gives us no itinerary for that trip.'),
      compare('A small place in two readings',['The prophet','Micah 5:2'],['The answer in the city','Matthew 2:5–6'],[
        ['Bethlehem','Bethlehem','A question about where the child will be born elicits the name of a place in an older promise.'],
        ['small','by no means least','How might a town of little size gain great significance?'],
        ['ruler','ruler','What image of the work of a ruler does the reply in Matthew add?']
      ],'Listen for the work of a shepherd in [[2 Samuel 5:1–3]]. Whom are people speaking to there? Bring the name back to the opening line of Matthew.'),
      evidence('A familiar picture at the door','Matthew 2:9–12','You are introducing a painting of three visitors beside a manger. What can this paragraph tell the audience?',[
        ['The visitors enter a house.','stated','The text mentions a house and names the child and His mother.'],
        ['The party consists of exactly three people.','open','The list of gifts has three kinds of treasure. It supplies no count of the people bringing them.'],
        ['The visitors return directly to Herod to make their report.','out','A warning in a dream leads them home by a different route.']
      ],'You can enjoy a picture that brings several readings together. A good caption will let a viewer retrace the choices that have gone into the picture.'),
      heading('A story that goes into the night','Stay for the next paragraph'),
      practice('An old line about a son','Matthew 2:13–15','Notice the hour at which Joseph acts. Find the line from the prophet and read it in [[Hosea 11:1–2]]. Whom does Hosea name as the child? Which child is now traveling into Egypt?',
        'Hosea speaks of Israel loved as a child and called out of Egypt. The following lines turn to the people’s painful history of turning away.',
        'Matthew brings that older story into the journey of Jesus. Hold on to the image of a beloved son and look at how much of the life of Israel one short quotation can recall.'),
      thread('Make space for grief',[
        ['A city in mourning','Matthew 2:16–18','Matthew gives the scene a voice from Jeremiah. If you are reading in a group, allow some quiet after these words.'],
        ['A voice heard','Jeremiah 31:15–17','Who is weeping? Read the lament slowly before moving to the promise in the lines that follow it.'],
        ['A cautious return','Matthew 2:19–23','How many decisions does Joseph have to make about the journey home? Which fear affects the last part of the route?']
      ]),
      steps('Plan a reading for your room',[
        ['Choose two speakers from Luke','Give one reader a line from Elizabeth or Mary and another a line from the shepherds or Simeon. Ask what has been heard or seen in each scene.'],
        ['Give Matthew a fresh beginning','Let the next reader introduce Joseph by the name of his ancestor. Hear the instructions about the child and the words about another way home.'],
        ['Leave a question with the audience','Ask which person was most changed by something they heard. Invite a reply with a line from the reading. Leave room for someone who remembers the grief in the story.']
      ]),
      quiz(
        ['Where do the visitors first ask their question?',['In Egypt','In Jerusalem','In Nazareth'],1,'They ask in Jerusalem about a birth the narrator has already located in Bethlehem.'],
        ['Which number comes from the list of gifts?',['Three kinds of treasure','Three nights in the city','Three kings by name'],0,'The text names gold, frankincense and myrrh. The size of the party remains open.'],
        ['Who is called a child in the opening of Hosea eleven?',['The emperor','Herod','Israel'],2,'The line about a son comes from a recollection of Israel and the journey out of Egypt.']
      ),
      reflect('Give your reading a title and write the last question you will ask the room. Make a note of one place where you want to let the listeners sit in silence.')
    ])
  ]
};
