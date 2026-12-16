import {text,heading,scripture,callout,word,practice,observe,decision,arrange,journey,gallery,steps,thread,compare,cards,timeline,layers,quiz,reflect,lesson} from '../workshop.js';

export default {

  id:'esther',book:'est',title:'Esther and the Royal Seal',
  subtitle:'Follow a dangerous letter from the banquet hall to the streets of Susa.',
  description:'Read Esther as a story about who gets to speak, who has to listen, and what a city remembers. Keep a private record of what the king has missed. Use it to read a pair of banquets, a sleepless night, a second decree and the difficult ending behind a feast.',
  color:'magenta',glyph:'quill',level:'Foundations',art:'susa',
  outcomes:[
    'Describe dramatic irony by naming the people who hold different pieces of information',
    'Make a map of the characters who can cross the boundaries around Esther',
    'Test competing interpretations of an unexplained coincidence',
    'Compare two royal letters phrase by phrase and identify who is in danger',
    'Trace the change from a royal celebration to an annual practice of giving'
  ],
  lessons:[
    lesson('display','The Guest Who Never Arrived','Esther 1:12','Choose which moment to paint in a story that begins with an astonishing inventory.','susa','city',11,[
      text('Imagine a royal painter with space for just one picture of an extraordinary week. The commission comes from the palace. It should show what makes this king great. What would you put in the middle of the picture?',
        'Before you decide, make a little ledger with two headings. Write “On display” on one side and “Out of sight” on the other. Keep it somewhere handy. By the end of this course, it will contain information that several people in the palace would pay dearly to have.'),
      heading('Think like the royal painter','A matter of scale'),
      scripture('Esther 1:1–4',['127 provinces','citadel of Susa','180 days','he displayed'],'Circle a number for distance or extent and a number for time. How big would the picture have to be?'),
      callout('The name on the invitation','The Berean Standard Bible calls this Persian king Xerxes. Readers of other translations may find Ahasuerus here. Try comparing the opening verse in the King James Version. This course follows the ten chapters of Esther in the Hebrew Bible. Some Christian Bibles also include additional scenes preserved in Greek.'),
      observe('A room full of choices','Esther 1:6–7','Find a detail above the guests, something under them and something a single guest can hold.',[
        ['silver rings','Follow the cords up from the hanging fabric to the pillars. Someone has spent money even on the fastenings.'],
        ['mosaic pavement','The floor beneath the couches gets an inventory of precious materials.'],
        ['each with a different design','The narrator has come close enough to pick out the differences between individual cups.']
      ],'The view has moved from the eastern and western reaches of an empire to the rim of a drinking cup. Ask what sort of person gets this kind of attention next.'),
      text('A much shorter sentence takes us into another room. Vashti is giving a banquet of her own. How many items of furniture can you list from her celebration? If your answer is zero, leave that side of the canvas blank for a moment.'),
      scripture('Esther 1:9–12',['also gave a banquet','royal crown','to display her beauty','refused to come'],'Read the two uses of display in this chapter together. First the king shows his wealth. Now he has a particular person in mind.'),
      practice('An empty space','Esther 1:12','Give three possible reasons for the queen’s decision. Then cross out every reason you cannot quote from this verse.',
        'The narrator reports a refusal, followed by the king’s anger. We can imagine a wide range of motives. We never hear the queen explain herself.',
        'That absence matters when the men who advise the king start providing an interpretation of her action.'),
      decision('Who is telling the story now?','Read the speech in verses 16 to 20. Which of these sentences would you put under your picture?',[
        ['The queen refuses an order.','Esther 1:12','This is a description of what happened. It leaves the future open.'],
        ['All wives are about to despise their husbands.','Esther 1:17–18','This is the counselor’s forecast. Read it in his voice. The narrator has given us no survey of the households of Persia.'],
        ['An imperial order can produce honor.','Esther 1:20','This is the counselor’s promise. Imagine coming back in a month to check whether it worked. What evidence would count?']
      ],'Speech inside a story has a speaker, an audience and something it is trying to accomplish. Write down whose interests the counselor names.'),
      heading('The first letter','How to spread news'),
      scripture('Esther 1:21–22',['sent letters','each province','their own language'],'The decision goes out in the scripts and languages of the whole kingdom.'),
      steps('Try the joke aloud',[
        ['State the fear','The women of the kingdom may hear about one act of resistance.'],
        ['Announce the solution','A proclamation about authority in every household must go to every province.'],
        ['Listen for the snag','Imagine a household receiving this extraordinary instruction. What is the first question a curious reader of the letter might ask?']
      ]),
      text('A painter eager to please the palace could finish the picture without a single person in it. The floor and curtains would be more than enough. A painter following the narrator might choose a messenger returning through an empty door. The question of who can make whom come and go will return with much higher stakes.'),
      quiz(
        ['Who predicts that wives across the empire will hear of Vashti’s action?',['The queen','One of the king’s advisers','A woman at the second banquet'],1,'Memucan presents that fear when he addresses the king and princes.'],
        ['What information does the first chapter leave open?',['Vashti’s explanation','The response of the king','Whether Vashti hosted a banquet'],0,'The narrator reports action in both rooms and the king’s anger. We hear no explanation from the queen.'],
        ['Why can the proclamation sound funny?',['Its writer forgets where Susa is','It is written in one obscure language','The remedy could spread the very news the advisers fear'],2,'An empire-wide order invites questions about the event that prompted it.']
      ),
      reflect('Describe the picture you decided to paint. Which sentence from the chapter gives it its meaning?')
    ]),
    lesson('two-names','Two Names and a Secret','Esther 2:7','Keep two accounts of a coronation. See how the palace version changes when you hear a family story.','gate','city',11,[
      text('Suppose you have the job of preparing a short announcement for the royal household. The king has chosen a new queen. There will be gifts and a holiday. What can you tell everyone about Esther?',
        'Wait before you publish. In this chapter the reader knows a great deal that the people at the celebration may never have heard. A difference in knowledge like that lets a story carry two meanings at once.'),
      heading('Who can choose?','An order from the palace'),
      scripture('Esther 2:2–4',['in each province','under the care of Hegai','pleases the king'],'Count the people who help make this decision. Which voices are missing from the discussion?'),
      text('It is tempting to imagine a contest with volunteers who may return to their families when it ends. Test that picture against the directions for the next morning.'),
      observe('Follow the doors','Esther 2:14','Trace the movement of a young woman through one evening and morning. What would permit her to go back?',[
        ['in the evening','She enters the king’s quarters for a night. The story describes the arrangement without telling us what she feels.'],
        ['a second harem','Morning brings a move to a different part of the royal household, under another official. Look at the word used for the women there.'],
        ['summoned her by name','Her future access depends on a decision made by the king.']
      ],'Leave room for the lives of the women who disappear from the narrative. The palace has taken control of where they live.'),
      callout('Read the verbs with care','The narrator can tell us both that Esther found favor and that she was taken. Those details can coexist. The account of the king’s feelings gives us very little evidence about hers.'),
      heading('The family version','A break in the official account'),
      scripture('Esther 2:5–7',['a Jewish man','Hadassah','Esther','as his own daughter'],'Collect a name, a community and a relationship that matter before anyone in the palace meets Esther.'),
      cards('Fill in the family record',[
        ['What was Esther also called?','Hadassah. We learn both names in the sentence that describes the loss of her parents.','Esther 2:7'],
        ['Why does the story mention Jerusalem?','Her family’s history reaches back to the exile from Jerusalem. Read the line of ancestors carefully before deciding which generation made the journey.','Esther 2:5–6'],
        ['Who is Mordecai to her?','He is a relative who has raised her as his daughter. We later learn that her father was his uncle.','Esther 2:15'],
        ['Where could you find him most days?','Walking in front of the court, trying to learn how Esther is doing. The limits on his access become part of the story.','Esther 2:11']
      ]),
      practice('One sentence too many','Esther 2:10','Look over the facts on your family record. Which might get you into trouble if you put them in the royal announcement?',
        'Mordecai has instructed Esther to keep quiet about her people and family. We have just been handed precisely the information she is keeping to herself.',
        'The narrator gives the instruction without naming the threat. Keep the reason open for now.'),
      scripture('Esther 2:16–18',['seventh year','royal crown','Esther’s banquet','gave gifts'],'Compare the year with [[Esther 1:3]]. The narrative has moved us forward several years in a few paragraphs.'),
      decision('Where would you end the chapter?','Choose a closing image, then see what kind of question it leaves behind.',[
        ['The crown','Esther 2:17','This would answer the question posed by the king’s advisers. Someone has succeeded Vashti. Is the royal problem the only problem in this story?'],
        ['The secret','Esther 2:20','The narrator repeats the instruction about Esther’s identity after the banquet. A reader has reason to wonder how long a public figure can stay anonymous in this way.'],
        ['An entry in a book','Esther 2:21–23','The actual ending records a service to the king. The account tells us who reported it and who received the credit. Does anyone receive a reward?']
      ],'The chapter could have ended with a party. Keep a place in your ledger for what the last scene adds.'),
      arrange('A message crosses the gate','Put the discovery in the order it reaches the official record.',[
        ['Two guards conspire','Esther 2:21','The danger to the king comes from within his household.'],
        ['Mordecai learns the plan','Esther 2:22','The man at the gate has a route into the palace.'],
        ['Esther reports it','Esther 2:22','She passes on the information in Mordecai’s name.'],
        ['An investigation follows','Esther 2:23','The report is checked, and a written record survives.']
      ],'Who remains unrecognized in one part of this chapter? Who is named for an act of loyalty in the other?'),
      quiz(
        ['Which detail belongs in the public announcement?',['Esther’s lineage','Her caretaker’s instructions','The royal banquet'],2,'The king celebrates his new queen publicly. Esther still keeps her family background quiet.'],
        ['What does the second harem tell us?',['The women go on to another royal household arrangement','They all return to their families','They can call on the king whenever they wish'],0,'The account describes where they go in the morning and who can summon them.'],
        ['Which question remains when the written record closes the chapter?',['Was the report verified?','Will anyone honor Mordecai?','Who told the king?'],1,'The plot is verified, and Esther names Mordecai. No reward is reported here.']
      ),
      reflect('Write two sentences for the royal announcement. Then write a private note to yourself about what the announcement leaves out.')
    ]),
    lesson('one-man','What the King Never Asks','Esther 3:8','Compare the incident at the gate with the version that reaches the throne. Identify the missing questions.','messenger','scroll',11,[
      text('The opening words of chapter three are a small trap. After these events the king honors someone. Say the name you are expecting before you turn the page. If you have kept the last entry in your ledger, you may be in for a surprise.'),
      compare('Whose name belongs here?',['The official record','Esther 2:22–23'],['The next honor','Esther 3:1'],[
        ['Mordecai','Haman','A man whose service we have just witnessed disappears from view. Someone introduced for the first time receives the promotion.'],
        ['in the presence of the king','King Xerxes','The same ruler is present in both sentences. How much of what he hears stays with him?']
      ],'The opening offers no explanation of why Haman is honored. Hold on to that gap.'),
      heading('A refusal at the gate','Watch the size of the claim'),
      scripture('Esther 3:2–5',['at the king’s gate','Day after day','he was a Jew','filled with rage'],'Listen for who tells whom about Mordecai. Which pieces of information has Haman seen for himself?'),
      callout('One question we cannot settle','Mordecai has told his coworkers that he is Jewish. The narrator leaves the exact reason for his refusal to bow unexplained. Other biblical characters bow to people. Look at Abraham in [[Genesis 23:7]]. Be cautious about turning one man’s action into a prohibition for a whole people.'),
      steps('How the charge grows',[
        ['One man','At the gate, one man declines to honor the new official. Other servants ask about the command of the king.'],
        ['A whole people','In [[Esther 3:6]] Haman learns which people Mordecai belongs to. He chooses to target everyone who shares that identity.'],
        ['The royal interest','When he addresses the king, Haman turns his personal grievance into a charge of disloyalty to the state. Listen for the change in pronouns.']
      ]),
      observe('Read the accusation as an investigator','Esther 3:8','Locate three moves in one sentence. Find a vague description, a statement about difference and a charge that needs proof.',[
        ['a certain people','Listen for the name Haman leaves out. A king who agrees to this proposal could do so without knowing whom it targets.'],
        ['Their laws are different','Distinct practices are presented as a reason for suspicion. What would count as evidence that these practices harm anyone?'],
        ['they do not obey the king’s laws','What the king hears about a whole population is far larger than what the narrator showed us at one gate.']
      ],'Check the last page of your ledger. What did one member of this supposedly disloyal people do for the king?'),
      text('The reader can already contradict part of the accusation. The palace has a written record of Mordecai’s loyalty, and the person who passed on his warning is the queen. The king has the means to check the claim. Watch his hands to find out what he actually does.'),
      scripture('Esther 3:9–11',['ten thousand talents','signet ring','as you please'],'The money sounds impressive. Keep your attention on the small object that changes hands.'),
      decision('Ask one question before the seal comes off','Imagine you can interrupt this audience once. Pick a question. Then open the passage that could have informed an answer.',[
        ['Which people do you mean?','Esther 3:6','The narrator names the Jews in telling us Haman’s intention. The wording of his speech to the king obscures the identity of the intended victims.'],
        ['Where is your evidence?','Esther 2:21–23','A report of a plot against the king prompted an investigation. Compare the speed with which the king accepts this much larger accusation.'],
        ['Who gets what they own?','Esther 3:13','The letters authorize plunder. Think about how that provision gives a potential attacker a material interest in carrying out the order.']
      ],'Each question calls for information the king could have sought before giving away his authority. The story records none of them in his reply.'),
      heading('One date for the empire','Waiting for Adar'),
      timeline('A deadline enters the story',[
        ['First month','The lot','Esther 3:7','The narrator supplies a name for the lot. It is called Pur. Make a note of that word for the last lesson.'],
        ['Day thirteen','The scribes','Esther 3:12','In that same month, royal scribes turn Haman’s commands into a letter bearing the king’s name.'],
        ['Twelfth month','The appointed day','Esther 3:13','The thirteenth day of Adar is the intended date of the attack. The letter creates a long interval of waiting for people around the kingdom.']
      ]),
      practice('Two sounds from one city','Esther 3:15','Write a sound cue for the last sentence of the chapter. Begin inside with two men and end outside with the city.',
        'The king and Haman sit down to drink. Susa is in confusion. You might hear a cup touch a table and then an anxious crowd.',
        'The narrator does not give us a list of individual reactions in the streets. The next chapter will bring us close enough to hear one person cry out.'),
      quiz(
        ['Which name does the king first honor after the investigation in chapter two?',['Mordecai','Haman','Hegai'],1,'We expect a reward for Mordecai. The next chapter opens with Haman’s promotion.'],
        ['Which item gives the order the force of the king’s authority?',['A goblet','The lot','His signet ring'],2,'Haman chooses the wording. The letter carries the royal seal.'],
        ['Where could the king look for evidence against Haman’s generalization?',['The record of a report from the gate','The design of the gold cups','The name of the twelfth month'],0,'The royal record preserves evidence of a Jewish man acting to protect the king.']
      ),
      reflect('Write a short account of the audience for someone in the streets of Susa. What would that person need to know about the gap between the evidence and the claim?')
    ]),
    lesson('the-messenger','The Person Between Them','Esther 4:14','Deliver the messages between Mordecai and Esther. Watch who gives the last set of instructions.','susa','dust',12,[
      text('You need an actor for Mordecai and an actor for Esther. They stand at opposite ends of a stage. You are going to perform the conversation that gives the book its most famous line. Before you start, check the guest list. Can those two people even see each other?',
        'For the first half of this scene our main character will be the person doing most of the walking.'),
      scripture('Esther 4:1–3',['middle of the city','only as far as the king’s gate','in every province'],'Mark a place where the city can hear the cry and a boundary that the mourner cannot cross in these clothes.'),
      practice('The first parcel','Esther 4:4–5','Stand on Esther’s side of the stage. What can you send that might immediately solve the problem you know about? What happens to it?',
        'Esther has been told about Mordecai. She sends him clothes to replace the sackcloth. He refuses them.',
        'We do not know exactly what she expected. What she sends next is a person with a question.'),
      arrange('Walk the message through','Set the exchanges in order. Keep track of which crossing carries a paper and which carries a warning.',[
        ['Hathach goes out','Esther 4:5–6','An official assigned to Esther meets Mordecai in the city square.'],
        ['A copy goes in','Esther 4:7–9','The messenger can give Esther the terms of the decree and the plea to intervene.'],
        ['The rule goes out','Esther 4:10–12','Esther explains the danger of approaching the king without a summons.'],
        ['A question comes in','Esther 4:13–14','Mordecai challenges the suggestion that the palace can keep her safe.'],
        ['A request goes out','Esther 4:15–17','Esther asks Mordecai to gather the Jews in the city. This time he follows her instructions.']
      ],'The account names Hathach early in the exchange and later speaks of messages going back and forth. Let the actor playing the messenger decide where to stand during the pauses.'),
      observe('What exactly travels inside?','Esther 4:8','Look for the document, the act of interpreting it, and a change in the pronoun attached to the threatened people.',[
        ['a copy','Mordecai has a piece of the king’s own correspondence. A letter designed to spread danger will help someone understand it.'],
        ['show and explain','The messenger needs to do more than put a document into the queen’s hands.'],
        ['her people','In the palace this is dangerous information. Mordecai now wants Esther to act on precisely the connection she has kept private.']
      ],'Try reading the final request once as a messenger who knows Esther’s identity and once as someone hearing it for the first time. The text does not settle exactly what Hathach knows.'),
      heading('Two different dangers','The long pause'),
      scripture('Esther 4:11',['without being summoned','gold scepter','thirty days'],'How much control does Esther have over the gesture that could save her life? The last number changes the force of the word queen.'),
      decision('Test the argument','Listen to three versions of Mordecai’s reply. Which part would be hardest to hear from inside the palace?',[
        ['You are in danger here too.','Esther 4:13','Mordecai disputes the protective power of the palace. The decree applies to an entire people, wherever they live.'],
        ['Help can come from somewhere else.','Esther 4:14','Mordecai expresses confidence in deliverance while leaving its source unnamed. His words about Esther’s own family are severe.'],
        ['Who knows?','Esther 4:14','His best-known appeal takes the form of a question. Listen to the difference between inviting someone to consider a possibility and claiming certainty about her future.']
      ],'You can hear confidence and uncertainty in the same speech. Keep both when you retell it.'),
      callout('Handle a familiar line gently','A line about a particular time and place can sound inspiring on a wall. Inside the scene it is addressed to a woman who might die. Avoid using someone else’s dangerous choice as an easy instruction for a person whose circumstances you only partly understand.'),
      scripture('Esther 4:15–17',['assemble all the Jews','my maidens','I will go','Esther had instructed him'],'Look at the membership of the two groups who will fast and the different actions Esther asks of them.'),
      compare('Who gives the instruction?',['A private secret','Esther 2:20'],['A public response','Esther 4:17'],[
        ['Mordecai had instructed','Esther had instructed','The same kind of language now runs in the other direction.'],
        ['She obeyed','Mordecai went','Each person has acted on a direction from the other. What has Esther had to learn before she can give hers?']
      ],'Notice the development in their relationship without making either of them disappear from the solution.'),
      text('Let the lights come down on your stage. A person outside the palace has reached someone inside. A woman inside has organized people on both sides of the wall. One boundary still remains, and crossing it depends on an invitation that has yet to come.'),
      quiz(
        ['What stops Mordecai at the gate in this scene?',['The rule about sackcloth','A missing copy of the decree','The end of the business day'],0,'The account gives a precise rule about the clothing he wears in mourning.'],
        ['Which point does Mordecai leave as a question?',['Whether Esther lives in the palace','Whether a decree has been written','Whether her place in the kingdom is for this very time'],2,'He is sure help will arise and asks Esther to consider the possibility of her own role.'],
        ['Which change becomes clear in the last verse?',['Mordecai is appointed king','Mordecai follows Esther’s instructions','Hathach is revealed as the enemy'],1,'The exchange reverses the direction of the instruction from chapter two.']
      ),
      reflect('If you played the messenger, which words would you hesitate to deliver? Describe the pause and the reason for it.')
    ]),
    lesson('one-night','One Sleepless Night','Esther 6:1','Place the two banquets on either side of a long night. Read the same event through three different sets of eyes.','susa','stars',12,[
      text('It is the third day. Esther has changed her clothes. She stands in a place where the law lets the king decide in an instant whether she may live. Take a breath before reading on. You know of at least two things she needs from him. How many can she ask for before she even speaks?'),
      gallery('susa','Across the court','The queen in a long red robe stands at a distance from the king in a hall lined with columns.','Use the painting as a stage plan. Select the details that control what we can see, then check them against the story.',[
        [45,73,'The open court','Esther 5:1','The narrator places the king facing the entrance. The artist has supplied the columns, gardens and light. What would be lost if the king faced the other way?'],
        [67,61,'The queen','Esther 5:1','The text says she wore royal attire. The painter chose the red fabric. There is a considerable distance to cross before she can touch anything in the king’s hand.'],
        [94,46,'The throne','Esther 5:2','The king must make a visible gesture. Read the sentence slowly and wait to move Esther until that gesture has been made.']
      ],'The point of view matters. Imagine seeing the extended scepter from behind the throne and then through Esther’s eyes.'),
      scripture('Esther 5:2–3',['found favor','extended the gold scepter','your request'],'The immediate danger passes. What would you ask for next?'),
      decision('Predict her next line','The king is ready to hear her request. Try each answer against its place in the story.',[
        ['Spare the lives of my people.','Esther 7:3','That request will come. Consider how much more the king will know by the time he hears it.'],
        ['Come to a banquet today.','Esther 5:4','She invites the king and Haman to eat that very day. Her first spoken request after the risk is an invitation.'],
        ['Come to another banquet tomorrow.','Esther 5:8','This is what she asks when offered another chance at the first banquet. The invitation opens a full night in the middle of the action.']
      ],'Readers have proposed many explanations for the delay. The story never gives us Esther’s inner monologue. We can say more about what the delay allows to happen.'),
      heading('The hours before morning','Who knows what?'),
      scripture('Esther 5:12–13',['no one but me','invited back tomorrow','none of this satisfies me'],'Haman has his own explanation for being on the guest list. Identify the one person in the city who can spoil his happiness.'),
      text('In Haman’s house his friends and his wife suggest a terrible way to deal with Mordecai. Haman likes the proposal. He plans to ask the king for permission in the morning. In a different room, sleep has deserted the king.'),
      observe('Read yourself to sleep','Esther 6:1–3','Find the ordinary difficulty, the book that comes off the shelf and the answer that creates a problem for the king.',[
        ['sleep escaped the king','The narrator never tells us what kept him awake. Spend a moment in the uncertainty.'],
        ['Book of Records','We have already seen an entry made in this book. Imagine recognizing the names as they are spoken.'],
        ['Nothing has been done for him','Here is the answer to the unfinished question in chapter two. A man has saved the king and received no reward.']
      ],'Revisit your first prediction in chapter three. It took an unexpectedly long time to get back to this question.'),
      arrange('A collision of plans','Put the two men in the right order at the start of the audience. Who has the chance to speak first?',[
        ['The king learns of an unpaid debt','Esther 6:3','Now he is looking for someone who can design a suitable honor.'],
        ['Haman arrives with a request','Esther 6:4','The man he wants to see killed is the very man the king wants to reward.'],
        ['A question without a name','Esther 6:6','The king asks for advice about honoring a man. Haman supplies a name in his own thoughts.'],
        ['A very public honor','Esther 6:8–9','The suggestion involves the king’s own robe, his horse and the service of a nobleman.'],
        ['The king supplies the name','Esther 6:10','Haman must perform every detail of the celebration he designed for himself.']
      ],'Tell this scene to someone who has never heard it, keeping the king’s question exactly as it stands. Do they catch the double meaning before Haman does?'),
      compare('Read the proclamation twice',['In the proposal','Esther 6:9'],['In the street','Esther 6:11'],[
        ['through the city square','through the city square','Haman chose the audience for the honor he now has to perform.'],
        ['the man whom the king is delighted to honor','the man whom the king is delighted to honor','The words hardly move. The man in the saddle makes all the difference.']
      ],'This is dramatic irony. The audience can hear something in the words that the person speaking them first failed to hear.'),
      callout('How to talk about providence','Many readers see God’s care in a night that gathers so many unlikely circumstances. In this form of Esther the narrator does not explicitly name God. You can discuss the grounds for a theological reading while still noticing the quiet way the story is told.'),
      quiz(
        ['What can we say with confidence about Esther’s second invitation?',['She arranged the king’s insomnia','It leaves a night between the two meals','She has already exposed Haman'],1,'The delay gives the action of chapter six room to unfold. Her private reasoning is left open.'],
        ['What is missing from the king’s first question to Haman about honor?',['The name of the recipient','Any reference to honor','A request for advice'],0,'Haman fills in the gap with himself. The reader has already seen the record opened.'],
        ['Where does Mordecai go after the parade?',['To the second banquet','Into exile','Back to the gate'],2,'Esther 6 returns him to the gate while Haman hurries home in grief.']
      ),
      reflect('Write a two-line program note for the night scene. First describe what the narrator shows. Then label and explain your interpretation of the coincidence.')
    ]),
    lesson('two-letters','Why the Story Cannot End Here','Esther 8:8','Set the two decrees side by side. Work out what a royal seal can accomplish and what even a king says he cannot do.','scrolls','scroll',13,[
      text('The second banquet has just begun. The guest of honor has spent the morning doing the very thing he hoped someone would do for him. He has gone home in grief and been hurried out again. Now the king asks Esther his question one more time.',
        'Listen for paired words in the answer. They help us hear how she brings the private danger and the public danger into a single sentence.'),
      observe('Two halves of a request','Esther 7:3–4','Find the life the king can see, the lives he cannot see, and the first person plural that joins them.',[
        ['grant me my life','She starts with the person sitting across from the king. Who could threaten the queen?'],
        ['the lives of my people','The other half of the sentence brings a community into the room. A judgment about one life will involve many others.'],
        ['my people and I','The two halves of the request are now the subject of a single verb. Read what has been done to them.']
      ],'The identity that Mordecai once told Esther to keep quiet now gives her plea its force.'),
      scripture('Esther 7:5–6',['Who is this','Haman','stood in terror'],'Remember the question we wanted to ask the king in chapter three. He has finally asked a question of his own.'),
      practice('Follow the king out of the room','Esther 7:7–8','What do you know about Haman’s reason for staying with Esther that the king may have missed while he was in the garden?',
        'The narrator says Haman stays to plead for his life. The king returns at the moment Haman is falling onto the couch and interprets what he sees as a threat to the queen.',
        'Once again, a difference in knowledge changes how two people might describe the same sight.'),
      text('An attendant mentions what Haman prepared for Mordecai. He adds a few words identifying Mordecai as the person who saved the king. This morning that information came out of an old book. By evening it can be used in an argument before the throne. Haman dies by the means intended for Mordecai.'),
      heading('Freeze the story here','A test for an ending'),
      cards('What has been resolved?',[
        ['Who will manage Haman’s property?','Esther receives the estate and places Mordecai over it. Their family relationship is now known at court.','Esther 8:1–2'],
        ['Who has the king’s ring?','The king recovers it from Haman and entrusts it to Mordecai.','Esther 8:2'],
        ['What is due to happen on the thirteenth of Adar?','The old letters are still out there. Read one of them again from the point of view of someone who lives a long way from Susa.','Esther 3:13']
      ]),
      scripture('Esther 8:3–5',['once again','weeping','gold scepter','revoke the letters'],'Esther needs another audience with the king. Where have we seen that particular gesture before?'),
      observe('Two clauses that pull apart','Esther 8:8','Find permission for a new action and the rule that keeps the first action in force.',[
        ['you may write','The king offers Esther and Mordecai an opportunity to produce a second document.'],
        ['royal signet ring','The same object can give authority to two very different orders.'],
        ['cannot be revoked','The king presents this as a limit on what a sealed decree allows. It is one of the rules of this story.']
      ],'A reader in a far province could now receive two orders carrying the same royal authority. What would that reader need to compare?'),
      compare('Read both letters',['First decree','Esther 3:13'],['Second decree','Esther 8:11–12'],[
        ['destroy, kill, and annihilate','destroy, kill, and annihilate','The second letter uses the same terrifying sequence of verbs. Name the people authorized to act in each letter.'],
        ['to plunder their possessions','to plunder their possessions','This provision survives the reversal. We will need it when we read the account of what actually happens.'],
        ['the thirteenth day','the thirteenth day','The second letter takes effect on the same date as the first. No one has removed the date from the calendar.']
      ],'The second letter expressly permits the Jews to gather and defend themselves against those hostile to them. Its wording about destruction and plunder also raises hard questions. Read the whole of both letters before deciding how to summarize them.'),
      callout('A detail worth sitting with','The Berean wording of the second decree includes women and children. A responsible reading can take seriously the Jews’ need to survive an attempt to destroy them and the disturbing breadth of the language used in response. Read on to distinguish a permission from the account of actions taken.'),
      practice('Return to the streets','Esther 8:15–16','Compare the last sounds you heard in Susa after the first letter with what the city does when Mordecai comes out in royal clothes.',
        'Confusion has given way to shouting and rejoicing. For the Jews the change is described as light and gladness. Adar is still ahead of them.',
        'The city responds to the possibility of survival before the danger has passed.'),
      quiz(
        ['What does Esther join together in her request?',['Her life and the lives of her people','The king’s crown and his throne','Two requests for money'],0,'The two halves of the petition bring a whole people into the audience with the king.'],
        ['Why does the death of Haman leave a serious problem?',['The king cannot find his ring','The first decree is still in force','Mordecai has disappeared'],1,'The letters have reached every province. Their author’s death does not undo them.'],
        ['Which detail is shared by both decrees?',['The author who dictates the words','The people authorized to act','The appointed day'],2,'Both date the action to the thirteenth of Adar. The second letter gives the threatened people authority to assemble in defense.']
      ),
      reflect('Write two sentences for a reader who stops at the end of chapter seven. What good news has reached the palace? What news is still needed in the provinces?')
    ]),
    lesson('remember','What the City Remembers','Esther 9:22','Finish the calendar, face the violence of the ending and design an exhibit with three objects from Esther.','feast','dawn',12,[
      text('A family is setting out food. A child asks why the celebration falls on this day. You have been reading Esther from the beginning. How far back would you have to go to give that child an answer?',
        'Start with the calendar on the wall. Then work backward until you reach a word you wrote down several lessons ago. The book will give you a way to tell the story that takes both fear and relief seriously.'),
      heading('The day marked in advance','The thirteenth of Adar'),
      scripture('Esther 9:1–2',['had hoped','overturned','those who sought to harm them'],'Read the first sentence once from the perspective of those who expected to attack and once from the perspective of the people targeted in chapter three.'),
      text('Numbers in this book have described the reach of an empire and the length of a celebration. Here the numbers count lives lost. The narrative speaks of enemies and of Jewish communities defending themselves. It also reports Esther’s request to extend the action in Susa for a second day. Let yourself register how severe the outcome is.'),
      thread('A phrase the narrator keeps repeating',[
        ['Haman’s sons','Esther 9:10','The account pauses at the end of a list of names to point out that the Jews left the plunder alone.'],
        ['The second day in Susa','Esther 9:15','After reporting more deaths in the city, the narrator again points to what people left untouched.'],
        ['The provinces','Esther 9:16','The account speaks of defense and relief from enemies. Even after its largest number it makes the same observation about plunder.']
      ]),
      decision('What can a repeated phrase establish?','Imagine two readers arguing about the end of the book. Choose the claim you would be most prepared to defend with evidence.',[
        ['The second decree had forbidden plunder.','Esther 8:11','Read the end of the decree carefully. It explicitly allows taking possessions. The repeated detail in the account of the fighting is surprising for that reason.'],
        ['The people declined a permission the king had given.','Esther 9:15–16','This is a close description of the evidence. You can go on to discuss what that choice suggests about motive.'],
        ['Every question about the violence is now settled.','Esther 9:13','The detail about possessions answers a specific question. We still face Esther’s request for another day and the account of further deaths.']
      ],'People in danger have gained relief. People have also died. You can hear the reason for celebration and still bring moral questions to this account.'),
      heading('Two days of rest','An explanation for the calendar'),
      timeline('When can the table be set?',[
        ['Adar thirteen','The appointed day','Esther 9:16–17','In the provinces, people assemble and defend themselves. The narrative dates the action to the thirteenth.'],
        ['Adar fourteen','A difference between places','Esther 9:17–18','Outside Susa people rest and feast. In the city the action continues through a second day.'],
        ['Adar fifteen','Rest in Susa','Esther 9:18','The city now rests and celebrates. The difference between the dates has an explanation inside the story.']
      ]),
      observe('An invitation for next year','Esther 9:20–22','Find how often the event should be marked, what the people gained, and who must be remembered when food is shared.',[
        ['annual celebration','The letter turns a response to a particular event into a practice for later years.'],
        ['rest from their enemies','The appointed days commemorate relief. Compare the dates of rest with the dates on which people fought.'],
        ['to one another and to the poor','The instructions carry the celebration beyond a single household. Imagine who receives a parcel this year.']
      ],'Compare this distribution of gifts with the first banquet. Who has the power to give something away now?'),
      practice('A name rescued from the enemy’s calendar','Esther 9:26–28','Find the word that gives the celebration its name. Look back to its first appearance. Who was using it, and with what intention?',
        'The name Purim recalls Pur, the lot cast before Haman to determine the date. The object associated with a plan for destruction gives a name to the memory of survival.',
        'The letter names generations, families, provinces and cities. The scale of the story has expanded again.'),
      scripture('Esther 9:29–32',['Queen Esther daughter of Abihail','wrote with full authority','peace and truth','Esther’s decree'],'At the beginning a royal letter about a woman went out in many languages. At the end a woman writes with authority under her own name.'),
      steps('Curate a three-object exhibit',[
        ['Choose something that travels','A copy of a decree, a parcel of clothes or a gift of food will do. Write a label naming its sender and recipient.'],
        ['Choose something that changes hands','Consider the signet ring. Trace the different futures imagined by two people who use it.'],
        ['Choose something that preserves memory','Try the book read during the sleepless night or the calendar of the festival. Explain what would be lost if that object vanished.']
      ]),
      callout('A living celebration','Purim is a Jewish festival. This lesson has followed the explanation the book gives for it. Reading an ancient account is one way to begin learning about a tradition that living Jewish communities continue to celebrate. Leave room for those communities to speak about the festival in their own voices.'),
      scripture('Esther 10:3',['second only','the good of his people','speaking peace'],'In a book full of speech, who gets the last description of what good speech can do?'),
      quiz(
        ['What does the account of the fighting say three times?',['All the provinces celebrated on the same day','The Jews left the plunder untouched','The king recalled his first letter'],1,'The repeated phrase marks a contrast between the terms of the decree and the actions described.'],
        ['What earlier event gives Purim its name?',['The casting of a lot','A coronation','The discovery of a report'],0,'The festival’s name recalls the lot called Pur in chapter three.'],
        ['Which practice belongs to the instructions for remembering?',['Making a new royal robe','Holding an audience at the palace','Sending gifts to one another and to the poor'],2,'The annual celebration makes room for generosity beyond one’s own table.']
      ),
      reflect('Write the three exhibit labels in your notebook. Add a final line naming one question about Esther that you would still bring to a reading group.')
    ])
  ]
};
