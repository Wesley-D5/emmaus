import {text,heading,scripture,callout,word,practice,observe,evidence,decision,arrange,journey,voices,gallery,steps,thread,compare,cards,timeline,layers,quiz,reflect,lesson} from '../workshop.js';

export default {

  id:'daniel',book:'dan',title:'Daniel After Dark',
  subtitle:'A sleepless palace, a sealed den and a court above the sea. Walk into the strange nights of Daniel.',
  description:'Start with a tray of food in a school for exiles. Finish beside a river with questions even the dreamer cannot answer. Along the way read royal correspondence, build a statue from memory and change seats between the audience and the judge. Learn to read a vision while leaving room for its mysteries.',
  color:'violet',glyph:'star',level:'Deep Dive',art:'lion',
  outcomes:[
    'Follow the changes of name, language and storyteller in Daniel',
    'Read a court story from the position of two people with different amounts of power',
    'Distinguish what a vision shows from what its interpreter explains',
    'Trace the connections between the court stories and the later visions',
    'Describe the hope offered to people who never live to see a rescue'
  ],
  lessons:[
    lesson('tray','Four Places at the King’s Table','Daniel 1:17','Join four students on their first day in Babylon. Which gifts can they accept?','exile','city',12,[
      text('The tray has arrived. Four students in a strange city have been given a place in a school most of the children of the empire will never see. They are about to eat the same food as the king. One of them has decided that he cannot take it.',
        'Leave him looking at the tray. Go back to the opening of the book and find out what these four are doing in Babylon. As you go, keep two running lists. What has the king managed to take? What does the narrator say that God gives? Leave plenty of room on the second list.'),
      journey('court',0,'Start at the other end of the road','Stand outside Jerusalem. Follow the articles taken from the temple, then move to the next stop and listen for the order about people.','There are two kinds of treasure in the opening scene. We know where the articles will be stored. The rest of the book gives us a much less predictable story about the people.'),
      scripture('Daniel 1:1–4',['besieged it','the Lord delivered','the house of God','language and literature'],'Two sentences give different answers to the question of who is in charge of this journey. Make room for both answers.'),
      text('Conquest comes very close to home for these young men. Someone else will now make decisions about the language of their education, the work they will do, the names by which they will be called and the contents of their bowls. Read the list in verses three through seven as a set of instructions for turning a child of Judah into a servant of Babylon.',
        'The young men come from families with standing. Other captives might have envied their prospects. They can be privileged among the people who have been carried off and still have lost a great deal. A reader who holds both things together is ready to meet the official who looks after them.'),
      arrange('The order at court','Place these items in the order in which the narrator first brings them up. What surprises you about the last item?',[
        ['A siege','Daniel 1:1','A king comes to the city where another king rules.'],
        ['A treasury','Daniel 1:2','Articles from the house of God are placed in a new house.'],
        ['A school curriculum','Daniel 1:4','The selected students must be taught to read the literature of their captors.'],
        ['A daily ration','Daniel 1:5','The king has made provision for their food and drink.'],
        ['A set of names','Daniel 1:6–7','Only now do we meet four particular young men by name. We immediately learn their new names too.']
      ],'The decisions are already in motion when the narrator finally lets us meet the students. Imagine introducing yourself on the day your name changes.'),
      heading('A quiet negotiation','The first risk'),
      observe('What does the official see?','Daniel 1:8–10','Find Daniel’s decision, the way he communicates it, a gift from God and the fear that survives the gift.',[
        ['made up his mind','There is a conviction before a conversation.'],
        ['asked','Daniel gives the man responsible for him a chance to reply.'],
        ['favor and compassion','These are the first personal gifts we hear about in Babylon.'],
        ['my head','The court official pictures the consequences for himself if a student looks ill.']
      ],'The official has both compassion and a very good reason for being cautious. Which of his concerns can Daniel do something about?'),
      decision('Propose a test','The chief official fears what the king might see. Which plan takes that particular fear seriously? Open each possibility before checking the steward’s response.',[
        ['Explain the new names','Daniel 1:6–7','The change of names matters to the reader. A discussion of names will leave the official with his uncomfortable question about faces.'],
        ['Set a short trial with a visible result','Daniel 1:11–14','Daniel asks the steward for ten days, proposes a comparison and gives him discretion about what happens next.'],
        ['Ask to leave the school','Daniel 1:18–19','The students remain in training and eventually enter the service of the king. Daniel has found a way to make a particular request.']
      ],'Follow the conversation down one level of the staff. The person who consents to the ten days is the steward.'),
      evidence('What went into the food?','Daniel 1:8–12','Separate what Daniel tells us from explanations someone might reasonably suggest.',[
        ['Daniel is concerned about defilement.','stated','The narrator gives that reason twice as Daniel makes his decision and voices it.'],
        ['The passage names a particular animal served on the tray.','out','It names the king’s food and wine. You can search these lines without finding an animal.'],
        ['The food had previously been offered to an idol.','open','That suggestion might explain the objection. We are not given the history of the food in these verses.'],
        ['The proposed alternative includes water.','stated','Water is the drink named in the request.']
      ],'Keep the question open. A dietary rule, an association with worship or the terms of dependence on the king would lead to different readings of the scene.'),
      practice('Ten and ten','Daniel 1:14–20','Read until you hear a number twice. What is being measured the first time? Who does the measuring the second time?',
        'The steward agrees to ten days and assesses appearances. At the end of the training the king questions the young men and finds them ten times better than his own experts.',
        'The repetition is delightful, but look for the cause of the wisdom in verse seventeen. The narrator credits a giver. The school menu is a poor place to start looking for the secret of Daniel’s dreams.'),
      scripture('Daniel 1:17–21',['God gave','visions and dreams','the king spoke','King Cyrus'],'Circle a gift given to all four, then underline a special ability that belongs to one student.'),
      text('The last name in this chapter is a surprise. We have spent our time under a king of Babylon. Suddenly the storyteller lets us look ahead as far as Cyrus. Keep a finger here when the next story takes you back to Nebuchadnezzar. The servant is going to be around to see a change of rulers.',
        'Now look back at the tray. A student who accepted a Babylonian education was able to draw a line at dinner. The exact reason for that line remains difficult to recover. The way he attends to the person on the other side of the table is there for us to study.'),
      quiz(
        ['Who agrees to try the ten days?',['The king','The steward','The king of Judah'],1,'Follow the change of listener in verse eleven. The steward carries out the comparison.'],
        ['Which gift does the narrator single out for Daniel?',['A private treasury','An exemption from learning the language','Insight into visions and dreams'],2,'All four are given understanding. Verse seventeen adds a particular skill for Daniel.'],
        ['Which event lies furthest ahead in the opening chapter?',['The mention of Cyrus','The change of names','The examination at court'],0,'The closing line gives us a view beyond the king who ordered the training.']
      ),
      reflect('Write the first sentence of a letter from the steward to a friend after the ten days. What might he remember about Daniel’s request?')
    ]),
    lesson('stone','The King Who Cannot Sleep','Daniel 2:28','Rebuild a dream and try to keep track of everyone whose life depends on getting it right.','palace','stars',12,[
      text('Tell me what my dream means. First, tell me what I dreamed.',
        'Imagine hearing that request from a frightened child in the middle of the night. Now imagine hearing it from a man who can destroy your whole household with a word. Put the people who work for this man in a line outside his bedroom. Start with the experts. Who else is going to lose sleep before morning?'),
      scripture('Daniel 2:8–12',['tell me the dream','No one on earth','except the gods','all the wise men of Babylon'],'Watch for a shift from the people in the room to a much larger group.'),
      practice('The king’s test','Daniel 2:1–9','Two different explanations sometimes come up for the king’s demand. He could have forgotten the dream. He could want to test the people who claim to understand it. Which one does his own speech give you reason to take seriously?',
        'The king tells the experts what their ability to recount his dream will demonstrate. He suspects they can invent a plausible interpretation and wait for circumstances to change.',
        'Readers differ about the firmness of the king’s decision and what he remembers. Try explaining the scene with just the suspicion and the demand he states aloud.'),
      word('H7328','Listen for this Aramaic noun for a secret or mystery. In the second chapter it travels from a group of friends asking for help to a conversation at the highest level of government. Who can reveal a secret like this one?'),
      text('Try a small experiment with the original language view. Open the fourth verse of this chapter. Look for the point where the speakers address the king in Aramaic. The book carries on in Aramaic all the way through chapter seven. Two very different dreams will stand at the ends of this long stretch. Save your drawing of the statue for later.'),
      arrange('An answer takes shape','Arrange the steps Daniel takes before he tells the king anything about the dream.',[
        ['Question the captain','Daniel 2:14–15','The order has already reached the people charged with carrying it out. Daniel asks why it is so urgent.'],
        ['Request time','Daniel 2:16','There is a lovely tension here. The king has just accused his experts of trying to buy time.'],
        ['Gather friends','Daniel 2:17–18','The three students from the first chapter become partners in a request for mercy.'],
        ['Give thanks','Daniel 2:19–23','After a night vision, the first speech we hear addresses the giver.'],
        ['Ask for lives to be spared','Daniel 2:24','Daniel speaks about all the wise men of Babylon when he goes back to the captain.']
      ],'Underline the name of someone whose life is at stake even though we have never heard him speak.'),
      compare('Who gets the credit?',['At home','Daniel 2:19–23'],['Before the king','Daniel 2:26–30'],[
        ['He reveals','reveals mysteries','A claim first made in praise becomes a public answer to the king.'],
        ['You have given me wisdom','not because I have more wisdom','Daniel can receive a gift and still refuse the role of solitary genius.']
      ],'The little word that means us at the end of the prayer makes room for the friends who have shared this long night.'),
      heading('Close your eyes after the reading','Make a drawing'),
      scripture('Daniel 2:31–35',['head of the statue','its feet','a stone','a great mountain'],'Sketch the statue from the head down. Start a second sketch of the same place after the wind has passed.'),
      layers('Reconstruct the statue',[
        ['Head of gold','Daniel 2:37–38','Here Daniel gives you a name. The king hearing the story is looking at himself.'],
        ['Silver above bronze','Daniel 2:32','Trace the change of material at the chest and arms and again at the belly and thighs.'],
        ['Legs of iron','Daniel 2:40','Daniel draws attention to the crushing strength of the fourth kingdom.'],
        ['Feet of iron and clay','Daniel 2:41–43','Strength and brittleness share a pair of feet. Look where the stone lands.']
      ],'stack','Stand back. A small break at the bottom can bring the whole weight of the figure down. The head cannot protect itself by being valuable.'),
      evidence('Label the second drawing','Daniel 2:44–45','Use only Daniel’s explanation here. Decide which captions you can put under the picture.',[
        ['God establishes a kingdom that lasts.','stated','The ending of the other kingdoms is set beside the permanence of this one.'],
        ['A team of quarry workers cuts the stone.','out','Human hands are explicitly excluded.'],
        ['The verse supplies a calendar date for the event.','out','It situates the event in the days of those kings. No calendar date is supplied.'],
        ['A particular modern nation is the successor to the last empire.','open','That proposal would require an argument from somewhere else. No modern nation is named here.']
      ],'Interpreters have long debated which empires follow Babylon in this sequence. Make one careful statement about the stone that will still stand if your sequence changes.'),
      text('Read to the end of the chapter. Daniel receives honors, and at his request his friends take positions in the province of Babylon. The dream has turned out rather well for the four of them.',
        'It has also told the most powerful listener in the room that his place in the history of the world is temporary. He has heard a story about a statue with a golden head. Turn the page just far enough to find out what he builds.'),
      quiz(
        ['What do the court experts and Daniel agree about?',['Ordinary human expertise cannot supply this answer','The king will forget the dream by noon','No one can ever hear from heaven'],0,'Daniel takes the experts’ account of human limits seriously. He has more to say about the God of heaven.'],
        ['Where does the stone hit?',['The golden head','The feet','The arms'],1,'The point at which the materials are mixed proves especially vulnerable.'],
        ['Whose safety does Daniel request when he returns to the captain?',['Only his own','Only the three friends','The wise men of Babylon'],2,'The scope of the plea in verse twenty-four reaches beyond the little group at home.']
      ),
      reflect('If the king kept a sketch of his dream beside his bed, which part would be hardest for him to look at in the morning? Give a line from Daniel’s interpretation.')
    ]),
    lesson('signal','When the Music Starts','Daniel 3:18','Hear an official ceremony from two seats and read the answer of the three friends before you know how it ends.','furnace','fire',11,[
      text('Try reading the first seven verses of Daniel three to a friend. Each time you reach the instruments, ask your listener to tap the table. If you run out of breath during a list of officials, you may stop and take another.',
        'The ceremony has a built-in advantage over any single listener. Everyone else can hear the same signal. At the right moment, on an enormous open plain, anyone still standing will suddenly be very easy to see.'),
      journey('court',2,'Find a place in the crowd','Zoom in on the location suggested for the plain. Which details can you locate with confidence from the story? Which have the map makers had to estimate?','The province is named in the first verse. The precise location of Dura is uncertain. The repeated information the writer offers concerns the object on the plain and the people summoned to it.'),
      compare('Remember the other statue?',['A dream at night','Daniel 2:31–35'],['A royal dedication','Daniel 3:1–3'],[
        ['head of the statue','golden statue','Gold was assigned to a particular part of the first statue. Listen to the way the new one is introduced.'],
        ['a stone','set it up','The dream showed a statue falling. The new scene keeps reminding us who has put one up.']
      ],'It is tempting to invent a private speech in which the king announces that he intends to overturn the dream. The link between the stories is strong. His private thoughts remain his own.'),
      practice('Read the soundtrack','Daniel 3:4–12','Speak the list of instruments each time you meet it. Put one finger on the command, another on the account of the crowd, and a third on the charge brought to the king.',
        'The instructions become an event and then a piece of testimony. Anyone who has read this far already knows the cue. The repetition gives us a sense of how a whole assembly could learn it.',
        'The accusation gives the young men an identity, a place in government and a religious offense. Look at the last verse of chapter two. Who asked for the appointments that now make the three so conspicuous?'),
      heading('The most important pause','Stop at verse eighteen'),
      scripture('Daniel 3:14–18',['from my hands','the God whom we serve','even if','let it be known'],'Read the king’s last question twice. Leave the outcome of the scene outside the room for a moment.'),
      decision('Which answer did they give?','Try each description against the end of the speech. Choose the closest one and say what has happened to the offer of a second chance.',[
        ['We need another performance before we decide','Daniel 3:15','A fresh cue is part of the king’s offer. The young men give their reply before the instruments sound again.'],
        ['Our choice depends on seeing a rescue','Daniel 3:18','The friends put the possibility of no intervention on the table. Their decision survives it.'],
        ['We will refuse even if we have to face the consequences','Daniel 3:16–18','The men speak of the power of the God they serve and say what they mean to do in either case.']
      ],'The three friends give an answer together. For the first time since the great ceremony started we hear a group that has learned a different response to the signal.'),
      text('Tell a version of the scene that ends at the pause. What have you learned about the three students? Carry that answer with you when the storyteller goes on. Someone listening to this chapter may have lived through a terrible loss. A promise that every faithful person will survive every danger would ask these three speakers to say more than they do.'),
      arrange('Watch the king count','Track the change in the king’s report and the investigation that follows it.',[
        ['Three are bound','Daniel 3:20–21','Notice the care the narrator takes to describe their clothes.'],
        ['A question for the advisers','Daniel 3:24','The king wants another set of witnesses to confirm what has happened.'],
        ['Four are walking','Daniel 3:25','Along with the count, the king reports a change in the condition of the men.'],
        ['Three are called out','Daniel 3:26','The king uses their names. He also identifies the one they serve.'],
        ['The officials come close','Daniel 3:27','Only now can they test the evidence of their eyes with another sense.']
      ],'Think of how close you would have to stand to tell whether a coat smelled of smoke.'),
      observe('A witness changes his language','Daniel 3:25–28','Find the phrase the king first uses for the fourth figure, the sense of smell, and the explanation he offers afterward.',[
        ['a son of the gods','This is a comparison made by the astonished king in this translation.'],
        ['no smell of fire','The detail brings us right up to the clothing the writer took care to describe.'],
        ['His angel','The king describes a messenger sent by the God of the three friends.']
      ],'Some Christians see a personal appearance of Christ here. Be able to say what the king himself calls the figure before describing a later reading.'),
      callout('A troubling decree','Read verse twenty-nine slowly. The king is now prepared to punish anyone who insults the God of the three men. Compare this threat with the one at the beginning of the chapter. What has changed about his use of power? What has stayed in place?'),
      text('Try a final sound experiment. Say the king’s question about rescue in verse fifteen. Have someone else speak the last sentence of his decree in verse twenty-nine. The ruler has managed to supply an answer to his own question. The three friends supplied theirs before the outcome was clear.'),
      quiz(
        ['When do the friends commit to refusing worship?',['After they see the fourth figure','Before they know how the king will respond','When they smell their clothing'],1,'Their speech ends before the king’s new order. The sequence gives weight to the words about what might happen.'],
        ['Who first reports seeing four?',['Daniel','The herald','Nebuchadnezzar'],2,'The report is put in the mouth of the man who has just asked how many went in.'],
        ['Why is the last decree unsettling?',['It keeps the threat of severe punishment','It removes all the officials from office','It orders a new statue'],0,'The object of his defense has changed. The king continues to govern worship with threats.']
      ),
      reflect('Imagine a listener who already knows the ending. Which line would you ask them to slow down for, and what might they hear this time?')
    ]),
    lesson('hand','A Letter and a Line of Writing','Daniel 5:23','Read two royal stories with a pencil on the pronouns. Let a hand on a palace wall take you back to Jerusalem.','banquet','scroll',13,[
      text('Someone has sent a letter to the whole world. The writer is a king. At first the letter sounds like an announcement of great success. A few paragraphs in, a man is eating grass. The most curious thing happens to the voice telling the story right around the time the man loses his place among human beings.',
        'Give yourself three small parts to read. Take the king’s own words, the voice of a storyteller watching the king from outside and the voice that interrupts him on his roof. Use the same voice for the beginning and the end of the letter.'),
      scripture('Daniel 4:1–4',[],'Notice how wide the address is, how early the writer gives away the ending and what was going well when trouble arrived.'),
      layers('Who depends on the tree?',[
        ['Birds in the branches','Daniel 4:12','High up in the tree there is room to make a home.'],
        ['Food for all','Daniel 4:12','Follow the fruit from the leaves out to the creatures it feeds.'],
        ['Animals in the shade','Daniel 4:12','Think about a hot afternoon in the field. The tree makes a world underneath itself.'],
        ['Roots in the ground','Daniel 4:14–15','The command to cut down the tree includes a limit. Something is to stay in the earth.']
      ],'stack','Read the description of the king in chapter two, verse thirty-eight. Can you work out who the tree is before Daniel tells us?'),
      practice('Read the interpreter’s face','Daniel 4:19–27','Look for the pause before Daniel speaks. Who reassures him? Underline two things the king could do now, while he still has power.',
        'The dream troubles Daniel, and the man who dreamed it tells him to go ahead. Daniel wishes the interpretation on the king’s enemies. There is room in the story for concern about a ruler whose pride threatens others.',
        'The advice concerns right action and mercy to the oppressed. If you pictured a magnificent tree with no one under it, sketch in the lives of some of the people affected by the king’s choices.'),
      journey('court',3,'Go up on the roof','Read the boast over the city. For every word the king uses to claim credit for what he sees, imagine a person missing from his account.','The vision of the tree gave us many living things in one picture. The speech above Babylon has room for a single great builder.'),
      observe('Listen for a change of speaker','Daniel 4:30–34','Find the king’s claim, the interruption, an outside report and the moment the king can tell his story again.',[
        ['I myself','The speaker places himself at the center of the achievement.'],
        ['a voice came from heaven','The words have barely left the king’s mouth.'],
        ['He ate grass','The king is now the subject of a story someone tells about him.'],
        ['looked up to heaven','The king speaks in the first person again and his gaze has changed direction.']
      ],'Read the last verse of this chapter and the opening message in the same breath. What can the letter writer now say from experience?'),
      text('A king becomes like an animal. A tree with a reach that looked almost limitless is cut back to a stump. And the first voice we hear on the other side of that experience belongs to the king himself. He gets to tell the story of his own humiliation.',
        'In the next chapter another king needs to hear it. All the elements of a great celebration are ready. One decision about the drinking vessels connects this feast with the opening lines of the entire book.'),
      compare('Trace the missing articles',['When the city fell','Daniel 1:1–2'],['At the banquet','Daniel 5:1–4'],[
        ['the house of God','the temple','At both ends of this journey the writer tells us which building the items came from.'],
        ['treasury','drank','Something carried away for storage has become a prop in a very public performance.']
      ],'Imagine telling the story from the position of an exile who remembers the day the vessels left home. Which words of praise would be hardest to hear now?'),
      scripture('Daniel 5:5–6',['the fingers','near the lampstand','his knees knocked together'],'Watch how quickly attention moves from a fragment of a body on a wall to the whole body of the terrified king.'),
      decision('You have one minute to brief the king','Daniel spends a surprising amount of his speech telling an old story. Why is it worth the time?',[
        ['To introduce a completely unfamiliar ruler','Daniel 5:22','The sentence that turns the old story toward Belshazzar says he knew about it. This is a reminder with consequences.'],
        ['To show what the king knew when he acted','Daniel 5:18–23','The story of the first king gives Daniel a way of describing the responsibility of the second.'],
        ['To increase the offer of a reward','Daniel 5:17','Daniel sets the gifts aside before he begins. Hear how he separates the reading from the payment.']
      ],'Watch for the second hand in verse twenty-three. One has written on the wall. The other holds something the king needs at every moment.'),
      cards('Read the verdict in plain language',[
        ['What has been counted?','The days of the reign. They have reached their end.','Daniel 5:26'],
        ['Who has been weighed?','The king himself has come up short on the scales.','Daniel 5:27'],
        ['What has been divided?','The kingdom is given to the Medes and Persians.','Daniel 5:28']
      ]),
      text('Go to the last three verses and read the account of the honors that Daniel receives. How long can the title last under the king who grants it? The narrator lets the ceremony go ahead and then gives us the news of the night.',
        'In one chapter a man eventually tells the whole world what he learned. In the next, a man who already knew the story hears a line of writing he cannot read. Knowledge of a story and the humility to receive it are two different accomplishments.'),
      quiz(
        ['Which people does Daniel mention in his advice about mercy?',['The oppressed','The visiting musicians','The royal scribes'],0,'Verse twenty-seven gives a social dimension to what the king can do about his pride.'],
        ['When does the king resume speaking for himself in chapter four?',['While he is still boasting on the roof','As he looks up to heaven','After Belshazzar sees the hand'],1,'Follow the pronouns across the account of his time with the animals.'],
        ['Why does the earlier story matter at the feast?',['Both kings have the same dream','Daniel needs to find the vessels','The second king already knows the first king’s experience'],2,'The words about what Belshazzar knew make the old story part of the charge.']
      ),
      reflect('Write one sentence about a tree from the point of view of someone in its shade. Where would you insert that sentence in the speech on the roof?')
    ]),
    lesson('window','A Window and a Stone','Daniel 6:10','Spend a night in two places. Listen for the detail we never learn about the man in the den.','lion','dawn',11,[
      text('There are two places you could spend the night in this story. One is the palace. The other is a pit with lions in it. Which room do you expect the storyteller to take you into after dark? Write down three sights or sounds you remember from the night before you look at the page.',
        'Many of us have a picture in mind of an old man peacefully resting against a great warm animal. Keep your picture. We will come back to it when the king gets up in the morning.'),
      scripture('Daniel 6:1–5',['three administrators','Daniel','no negligence','the law of his God'],'Look for a promotion, an inquiry into a person’s work and a change in the direction of the inquiry.'),
      evidence('Check the signatures','Daniel 6:6–9','Read the proposal closely. Can you tell who has actually been consulted?',[
        ['The speakers claim agreement among all the administrators.','stated','The proposal opens with a large claim about agreement. Think back to the number of administrators.'],
        ['Daniel took part in drafting the proposal.','open','The speakers claim widespread agreement. The narrator gives no scene of Daniel helping them, and the earlier plan gives us excellent reason to doubt it.'],
        ['The ban will last for a whole year.','out','The request specifies thirty days.'],
        ['The speakers want a document that cannot be changed.','stated','They supply a reason for getting the king’s signature now.']
      ],'If you were Darius, whose absence from this meeting might have prompted you to send for one more opinion?'),
      journey('court',9,'Look out of the window','Start where the windows point. Trace the distance between the center of Daniel’s working life and the city that still gives direction to his prayers.','The journey on the map is a journey of attention here. Nothing in this verse tells us that Daniel has left the house.'),
      observe('What changes at home?','Daniel 6:10','Find evidence of what Daniel knows, where he looks, what he does in addition to praying and whether this is a new habit.',[
        ['learned','The change in the law has reached him.'],
        ['toward Jerusalem','The upper room has an orientation that matters to the writer.'],
        ['gave thanks','The content of the prayer is left largely private. This particular action is named.'],
        ['as he had done before','The decree has changed the significance of a familiar action.']
      ],'A drawing of this moment might show Daniel dramatically throwing open a pair of shutters. See whether you can find that gesture in the line you have just read.'),
      thread('Why this direction?',[
        ['A prayer in Jerusalem','1 Kings 8:46–49','Solomon imagines a day when people taken captive will pray toward their land, city and temple. What does he ask God to do?'],
        ['A siege','Daniel 1:1–2','At the beginning of the book the city looks like a place the king of Babylon can dispose of.'],
        ['A room far away','Daniel 6:10','Now Jerusalem directs the habits of a trusted official in another kingdom.']
      ]),
      text('The king is caught in the plot too. Watch him work until sundown in verse fourteen. The man whose order was supposed to make him the only possible recipient of requests cannot grant the one thing he desperately wants.',
        'Pay attention to the way he speaks as Daniel is taken away. The signal of a change in the king is a sentence addressed to someone over whom his power has just proved terribly effective.'),
      scripture('Daniel 6:16–20',['serve continually','a stone','sleep fled from him','a voice of anguish'],'Count the times you hear the king describe Daniel’s service. Which description of a night indoors belongs to Daniel?'),
      gallery('lion','Give the painter a turn','A male lion rests in a shaft of morning light with a second animal barely visible in the darkness.','An imagined still moment in the den. Check what the artist has been free to supply.',[
        [48,43,'A second animal','Daniel 6:22','The word for lions is plural. You can paint more than one animal, but Daniel does not give a census of the den.'],
        [76,36,'Light across the face','Daniel 6:19','We know how early the king set off. We do not know where a shaft of light first entered the pit.'],
        [72,82,'A quiet paw','Daniel 6:23','The account tells us what the witnesses discover about Daniel’s body. It leaves the posture of the animals open.']
      ],'An illustration makes choices that the text can leave open. Go back to your picture of the night. How much comes from the narrator and how much from an illustrator or your own imagination?'),
      practice('Ask the question at dawn','Daniel 6:20–23','Speak the king’s question as if you have had no sleep. Wait a few seconds. Now listen to the first thing Daniel says in reply. Who does he want to live?',
        'The greeting wishes life to the king. In the answer Daniel speaks about innocence in the sight of God and about doing the king no wrong. That second claim deserves a hearing because Daniel really did go on praying after the decree.',
        'The narrator has shown us the difference between honest service to a ruler and compliance with the plot against Daniel. Go back to the inquiry into his work at the beginning.'),
      callout('Do not skip the next verse','The order in verse twenty-four extends to the families of the accusers. Read Deuteronomy 24:16 alongside it. You can take the deliverance of Daniel seriously and still ask hard questions about the justice of the king’s response.'),
      text('We know about the entertainment the king missed, his food and the loss of his sleep. We know what Daniel said in the morning. The night in the den itself has been left almost entirely to us. The writer knows exactly where to put a listener who is waiting for an answer.'),
      quiz(
        ['Where do the officials first try to find fault?',['In Daniel’s administration','In the den','In his education as a boy'],0,'The shift to a religious charge follows their failure to establish corruption at work.'],
        ['Which detail links the upper room to a prayer of Solomon?',['An invitation to the king','The direction of Jerusalem','A set of palace seals'],1,'Solomon envisages prayer from captivity toward the city and the house.'],
        ['Whose loss of sleep does the storyteller describe?',['The chief official’s','Daniel’s','The king’s'],2,'After the sealing, the account accompanies Darius back to the palace.']
      ),
      reflect('Make two lists of things you could draw in a picture of this night. Label one list with verse numbers and the other with the word imagination.')
    ]),
    lesson('court','A Seat Above the Sea','Daniel 7:14','Move your chair from the shore of a stormy sea into a courtroom. Pay attention to who gets to speak and who gets to rule.','glory','waters',13,[
      text('Take out your two sketches from the night of the king’s dream. If you do not have them, sketch a statue with four different metals on one page and a mountain on another. You are going to need the backs of both sheets.',
        'Check the name of the ruler in the first line of chapter seven. We have been to his banquet and heard about his death. Now we go back in time and listen to a man who worked for him describe the things he saw in his sleep.'),
      journey('court',5,'Which world are we in?','Find Babylon on the map. Now listen for the first place that appears in the dream. Can you plot that scene with the same kind of pin?','Daniel gives us a year in a reign, a place where he is lying down and a scene in a vision. A map helps with the first setting. A drawing will be more useful for the second.'),
      scripture('Daniel 7:1–4',['his bed','four winds','four great beasts','like a lion','the mind of a man'],'Turn over the statue page. Draw the outline of the sea and try to keep pace with the changes in the first creature.'),
      cards('A field guide to a dream',[
        ['What happens to the lion’s wings?','They are torn off. Its posture and mind become strikingly human. Remember the king whose hair grew like feathers.','Daniel 7:4'],
        ['What does the second animal hold?','The creature resembling a bear has three ribs in its mouth. Listen for the command about eating.','Daniel 7:5'],
        ['What comes in fours on the third?','Four wings and four heads interrupt the resemblance to a leopard.','Daniel 7:6'],
        ['Which familiar animal gives the fourth its name?','Daniel compares its terror and describes its teeth and horns. You have to draw this one without a familiar animal name.','Daniel 7:7']
      ]),
      text('Stay with the fourth animal. First you can see its size and what it does to everything beneath its feet. Then your attention narrows to the horns. A small horn appears. Now you are looking at eyes and listening to a mouth. What could a reader use that narrowing field of view to notice about power?'),
      observe('A change of venue','Daniel 7:8–10','Find the sound of the horn, the furniture that arrives, the one who takes a seat and the last objects opened in the scene.',[
        ['words of arrogance','The little horn commands our attention for a moment.'],
        ['thrones','A different kind of authority enters the picture.'],
        ['Ancient of Days','White hair and clothing appear against the fire of the throne.'],
        ['the books','The business of a court can begin. Someone has been keeping a record.']
      ],'The noise continues in the next verse. For a moment we can hear the horn while we are looking at the court. Which would you trust to have the last word?'),
      heading('Turn over the mountain page','Draw an arrow'),
      scripture('Daniel 7:13–14',['the clouds of heaven','approached the Ancient of Days','was given','an everlasting dominion'],'Draw the movement of the human figure. Label the destination of the arrow with the words of the vision.'),
      practice('Ask the interpreter','Daniel 7:15–18','For a moment you are standing among the attendants. Daniel asks for the truth of the matter. How many of the details in your drawing does the first short answer actually explain?',
        'The interpreter gives us four kings and the saints who will receive the kingdom. There is no long account of wings, ribs or teeth. Daniel is still curious about the fourth creature and goes on asking questions.',
        'Use that first short answer as a check on your reading. Can a person hear what you have to say about the details and still recognize the answer the attendant gives?'),
      compare('Who receives the kingdom?',['In the vision','Daniel 7:13–14'],['In the explanation','Daniel 7:26–27'],[
        ['was given','will be given','Both passages speak about a gift of authority. Look closely at the recipients.'],
        ['everlasting dominion','everlasting kingdom','The length of the rule distinguishes it from the brief appearances of the creatures.']
      ],'Readers have understood the human figure as representing the holy people, as an individual ruler, or as a ruler who represents his people. Keep both descriptions on your page.'),
      thread('Where the image travels',[
        ['A comparison at night','Daniel 7:13','Listen to the words Daniel uses for what he saw coming with the clouds.'],
        ['A question at a hearing','Mark 14:61–62','Hear Jesus answer in a setting where other people are sitting in judgment over him. Which familiar image appears?'],
        ['A vision among lampstands','Revelation 1:12–15','Notice how the description of a human figure now includes features you might recognize from the Ancient of Days.']
      ]),
      text('There is a painful stretch of time inside this vision. In verses twenty-one and twenty-two the horn is prevailing against the saints right up to the arrival of judgment in their favor. Say the word until slowly. How would this account sound to someone living on the first side of it?',
        'At the end of the chapter Daniel has an explanation and a pale face. Allow those two facts to sit together. The experience of hearing the vision can include the cost to the people in it.'),
      quiz(
        ['What signals the move back in time?',['A new language in the first verse','The return to a year of Belshazzar','A change in Daniel’s name'],1,'The banquet has already ended in the account we were reading. This dream takes us back to the first year of that reign.'],
        ['Where does the figure in the clouds go in Daniel’s account?',['To the Ancient of Days','To the fourth beast','To the palace roof'],0,'The destination is specified in the second half of verse thirteen.'],
        ['What does the first explanation identify?',['The name of every horn','The location of the sea','Four kings and the people who receive the kingdom'],2,'The short reply concerns the change of rule. Details of the fourth creature draw further questions.']
      ),
      reflect('Place your sketches side by side. Write a caption for the vision of power a king sees, and another for the vision of power an exile sees.')
    ]),
    lesson('books','The Man Who Opened a Book','Daniel 9:18','Watch an experienced interpreter become a puzzled reader. Follow a number from an old prophecy into a prayer.','scrolls','scroll',12,[
      text('Picture Daniel at his desk. On one side put a report of something a messenger told him. On the other put a collection of words from a prophet who lived through the fall of Jerusalem. Give him a pen. What would you expect the interpreter of royal dreams to write after reading the two documents?',
        'We will work on the two sides of the desk in turn. First find the ram and the goat. These are among the friendliest images in the book for a beginning interpreter. They come with labels.'),
      journey('court',6,'An address inside a vision','Open the stop at the citadel and then the one at the canal. Listen for Daniel’s effort to understand what he has seen. Who directs the explanation?','The book lets us watch the interpreter asking for an interpretation. The sequence takes some of the embarrassment out of having questions of our own.'),
      scripture('Daniel 8:19–22',['ram','Media and Persia','Greece','four kingdoms'],'Use the names the messenger actually supplies. Leave any labels for individual kings in a separate column.'),
      evidence('Read the key to the picture','Daniel 8:20–22','Try to account for every name and number in the explanation before you reach for a history book.',[
        ['The two horns of the ram are associated with Media and Persia.','stated','The messenger gives the names together in the first sentence.'],
        ['The goat is associated with the king of Greece.','stated','The animal and its large horn both have an explanation.'],
        ['The replacement kingdoms have the same strength as the earlier power.','out','The explanation draws attention to a difference in power.'],
        ['You can give the first king a personal name from historical sources.','open','The message provides a description of the ruler. Matching him with a named person needs further information.']
      ],'Keep this key beside the earlier visions. You can make comparisons across chapters, but check before carrying a label from one image to another.'),
      practice('Go back to work','Daniel 8:26–27','List four things that happen to Daniel at the end. Which ones are about his body? Which is about his responsibilities? How much does he say he understands?',
        'Daniel is exhausted, lies ill for days, gets up and goes about the king’s business. He is still confounded. The explanation has left him with a genuine task and genuine bewilderment.',
        'Close that side of the desk. On the next page we have moved to another reign, and now Daniel is doing something available to any reader of this course. He opens an earlier book.'),
      heading('Seventy years','An older voice'),
      compare('Read over Daniel’s shoulder',['A letter to exiles','Jeremiah 29:10–13'],['A reader in exile','Daniel 9:1–4'],[
        ['seventy years','seventy years','Jeremiah speaks about time for Babylon. Daniel is thinking about desolation in Jerusalem.'],
        ['pray to Me','prayer and petition','Something the letter anticipates becomes an action in the life of its reader.']
      ],'Imagine someone hearing the promise and deciding there is nothing left to do. Read the next three verses of the letter to them.'),
      observe('Who belongs in the prayer?','Daniel 9:5–8','Find an admission, a failure to hear, a group spread over great distances and the generation before the speaker.',[
        ['we have sinned','The person speaking places himself in the group.'],
        ['not listened','Prophets spoke to people at every level of society.'],
        ['near and far','The prayer can include people the speaker cannot see.'],
        ['our fathers','The speaker names a past in which he has a share.']
      ],'In the chapter about the lions Daniel defended his conduct before the king. Here he can speak as a member of a people who have acted wrongly. What different questions are being asked in those two settings?'),
      scripture('Daniel 9:17–19',['Your desolate sanctuary','Your great compassion','listen','forgive','hear and act'],'Try the last verse aloud. Allow the calls for help to come close together.'),
      decision('What is the case for mercy?','Listen once more for the ground on which Daniel makes his request.',[
        ['The record of the petitioners','Daniel 9:18','The prayer explicitly rules out an appeal to the group’s righteous acts.'],
        ['The compassion of the one addressed','Daniel 9:18–19','The character and the name of God come together in the last lines of the appeal.'],
        ['Daniel’s standing at court','Daniel 9:17','He speaks of himself here as a servant. He makes no appeal to a government office.']
      ],'The prayer ends with a city and a people who bear a name. Think back to what happened to the names of the four students in the opening scene.'),
      layers('Follow the answer',[
        ['When the petition began','Daniel 9:23','The messenger tells Daniel when an answer went out.'],
        ['While the prayer continued','Daniel 9:20–21','The writer remembers what he was saying and even the time of day.'],
        ['A new way of counting','Daniel 9:24','The seventy years lead into seventy weeks. Listen to the list of things to be accomplished for the people and the city.']
      ],'stack','Circle the words in the last list that would address a problem you heard Daniel confess.'),
      text('Interpreters disagree about how to count the weeks in the final lines of this chapter, which events mark their beginning and end, and how the anointed figure relates to the rest of the Bible. Before trying a proposed calendar, give it a simple test. How well does it account for what Daniel has been asking about?',
        'Return to the pen on the desk. The part of this chapter that takes us longest to say aloud is the prayer. A reader who only copies the numbers will come away with very little of Daniel’s own speech.'),
      quiz(
        ['Which image comes with an explicit reference to Greece?',['The goat','The tree','The statue’s feet'],0,'The messenger gives the identification in chapter eight.'],
        ['What does Daniel do with the promise he finds in Jeremiah?',['He sends a new decree','He builds a monument','He turns to prayer'],2,'The account moves straight from his reading to his petition.'],
        ['What does the messenger say about the timing of the answer?',['It waited for a change of king','It went out at the beginning of the petitions','It came only after the seventy weeks'],1,'Read the account of the messenger’s arrival alongside his report about the beginning.']
      ),
      reflect('Choose a line from the letter in Jeremiah and write a one-sentence request in response. Which people would you include in the word we?')
    ]),
    lesson('shine','What the Stars Remember','Daniel 12:3','Follow the wise from the school in Babylon to a place among the stars. Find an answer for those who never see a morning like Daniel’s.','stars','stars',12,[
      text('At the beginning of this course you were looking at a tray of food. We are going to finish looking at the stars. The people who connect the two pictures have a particular gift. They can help someone else understand.',
        'Start by the river in chapter ten. The man who has explained the dreams of kings is lying face down. Someone will have to help him get up before the long account of kings and kingdoms can begin.'),
      journey('court',8,'Listen beside the river','Move to the great river. Compare the materials in this description with the ones you put in the statue in the second lesson. Wait for the sound of the voice.','A description can start with things you can sketch and finish with something a pencil would struggle to capture. Which part of this experience would you have to tell someone about in words?'),
      observe('A long wait and an early answer','Daniel 10:10–13','Find a gesture, a direction to Daniel, the day his words were heard and the length of the delay described by the speaker.',[
        ['a hand touched me','The recovery begins with contact.'],
        ['Stand up','Notice what Daniel’s body is still doing when he obeys.'],
        ['the first day','The messenger takes Daniel back to the very beginning of his effort to understand.'],
        ['twenty-one days','The speaker describes opposition and help beyond what Daniel could see.']
      ],'Compare the report about when the prayer was heard with the arrival of Gabriel in chapter nine. Can someone be heard before they receive a reply?'),
      practice('Three touches','Daniel 10:10–19','Look for three moments of contact. What becomes possible each time? Listen to the last invitation Daniel gives the speaker.',
        'A hand helps the trembling man rise. A touch on the lips is followed by speech. A further touch brings strength. Daniel can finally invite the speaker to go on.',
        'Keep those little movements of hands and lips in your mind as you read the enormous movements of rulers in the next chapter. This message reaches a person whose strength has very nearly given out.'),
      heading('A way into a crowded chapter','Change the subject of your sentences'),
      steps('Make two passes through chapter eleven',[
        ['First pass','Open Daniel 11:5–12. Say only the words that point north and south, then list the verbs that describe what the rulers are doing. Keep two columns. Leave space when a pronoun is hard to follow.'],
        ['Second pass','Move to Daniel 11:30–35. This time mark people whose names would seldom appear at the head of a royal decree. Look for the people who know, the ones who teach and the ones who fall.'],
        ['Ask a different question','Set the lists beside each other. If you were one of the people in the second list, what would you most need to know about the ambitions of the people in the first?']
      ]),
      scripture('Daniel 11:32–35',['people who know their God','instruct many','a little help','the wise will fall'],'Stop after the claim about the people who teach. What cost comes into view in the very same sentence?'),
      compare('Two outcomes for the faithful',['A morning in the den','Daniel 6:21–23'],['A time of resistance','Daniel 11:32–35'],[
        ['no wounds','they will fall','One story allows a king to examine an unharmed body. The other requires a reader to reckon with real losses.'],
        ['trusted in his God','know their God','The two passages each describe a relationship to God. Their accounts of what happens next differ sharply.']
      ],'Remember the words of the three friends before the furnace. What would be missing from this book if everyone received a public rescue within a few hours?'),
      text('Chapter divisions can make a long speech feel like separate documents. Try starting at the last verse of chapter eleven and keep going through the first four verses of chapter twelve. Listen for words about time that tie one page to the other.'),
      scripture('Daniel 12:1–4',['written in the book','sleep in the dust','will awake','like the stars'],'Draw a line down to the dust and another up to the stars. Where is the turning point?'),
      cards('Follow the wise',[
        ['Who receives instruction in Babylon?','Young people selected for a school at court. The narrator credits God with the understanding given to four of them.','Daniel 1:17'],
        ['Who gives instruction in the time of distress?','People with insight teach many others, even when they themselves are vulnerable.','Daniel 11:33'],
        ['Who shines at the end?','The wise and those who lead many to righteousness are described in the language of the sky.','Daniel 12:3']
      ]),
      evidence('One last question','Daniel 12:8–13','Read the question and the last answer to Daniel without filling the space between them with a calendar of your own.',[
        ['Daniel admits he has heard something he cannot understand.','stated','The admission is an unusually honest beginning to a question.'],
        ['Every remaining mystery is explained to Daniel immediately.','out','The reply speaks of words remaining closed and sealed.'],
        ['The last line gives Daniel a direction and a promise.','stated','He is to go on his way. Rest and a future inheritance are held out to him.'],
        ['The speaker gives the present reader enough information to name a date in our calendar.','open','An argument about a calendar would require decisions about starting points and the events in view. The passage addresses Daniel directly.']
      ],'There are numbers here that serious readers have spent lifetimes studying. Be just as attentive to what the last line asks of the person listening.'),
      text('Go back to the drawing of an empty palace bedroom or a quiet den. A night that ends with a living man answering a call at dawn is a wonderful story. The book has made room for a larger hope by the time it reaches the dust of the earth.',
        'Leave one final note for the four students on their first day in Babylon. They have been told that knowledge will make them useful to a king. You have seen what their understanding can mean to people far beyond the palace.'),
      quiz(
        ['What does Daniel need before he can listen to the long message?',['A new office','Help to stand, speak and recover his strength','A new Babylonian name'],1,'Follow the touches and the gradual recovery of speech and strength.'],
        ['Why read the end of chapter eleven with the opening of twelve?',['The same king writes both as a letter','Both report a new siege of Babylon','The hope of awakening follows an account in which the wise can fall'],2,'The losses of those who instruct others give weight to the promise about the wise.'],
        ['What can Daniel do before he understands everything?',['Go on his way','Name every ruler','Open all the sealed words'],0,'The final instruction and promise address a man who has just admitted his limits.']
      ),
      reflect('Write a short note to a teacher whose work was easy to overlook. Which picture from the last page of Daniel would you send along with it?')
    ])
  ]
};
