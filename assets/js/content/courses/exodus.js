import {text,heading,scripture,callout,word,practice,observe,decision,arrange,journey,gallery,steps,thread,compare,cards,timeline,layers,quiz,reflect,lesson} from '../workshop.js';

export default {
  id:'exodus',title:'Exodus and the Long Road to Freedom',
  subtitle:'From a basket in the reeds to a tent in the wilderness',
  description:'Follow the people who save a child, face a king and learn to live together after slavery. Test what you hear against the story’s repeated words. By the last night in camp you will have a fresh question about freedom. Who gets to live next door?',
  color:'ember',glyph:'flame',level:'Foundations',art:'crossing',book:'exo',
  outcomes:[
    'Find the small acts that undo Pharaoh’s first three plans',
    'Hear the connection between God’s name and a promise of presence',
    'Keep track of who hardens a heart in the plague stories',
    'Read the Passover as an event and a lesson taught at a table',
    'Follow a story from prose into song and back again',
    'Connect the rhythm of manna with rest for workers and animals',
    'Compare the two building projects at the foot of Sinai'
  ],
  lessons:[
    lesson('reeds','The Women Who Kept a Child Alive','Exodus 2:6','Listen for names, watch the riverbank and find a small ark.','river','waters',12,[
      text('Suppose a king could erase one name from a history book. Whose name would he choose? Perhaps a rival. Perhaps the name of the first person who refused him.',
        'Exodus gives its first ruler a title and no personal name. Then, all in one breath, it gives us the names of two midwives. Say them aloud. Shiphrah and Puah. By the time Moses is old enough to ask what happened to him, a whole company of women has already decided what kind of world they mean to live in.'),
      heading('An argument built on fear','Exodus 1'),
      practice('Listen to the king’s first speech','Exodus 1:7–10','Make two lists. Which things have happened already? Which things does the king imagine might happen?',
        'The people have grown numerous. The narrator describes a land full of life.',
        'The king asks his own people to picture war, an alliance with an enemy and an escape. No Israelite has proposed any of those things in the scene.',
        'The king turns a blessing of abundance into a reason to be afraid. Read the charge to fill the earth in [[Genesis 1:28]] and listen again.'),
      scripture('Exodus 1:11–14',['the more they were oppressed','the more they multiplied','dread'],'What happens to the policy meant to shrink the population?'),
      text('The king recruits a second audience. This time he gives instructions for a room he cannot enter at will. In a birth room, the people who will see a child first are the people who can keep it alive. The two women have access that even the king lacks.'),
      observe('Who has the last word?','Exodus 1:15–17','Find the women by name, the king’s exception to his order, and the action with which the narrator answers him.',[
        ['Shiphrah and Puah','Take the names with you through the rest of the book. For now we know more about these two women than we do about the king’s family.'],
        ['let her live','The king assumes the girls are safe to spare. Notice who will interfere with his plans in the next scene.'],
        ['they let the boys live','The women take his final expression and extend it to the very children he wants killed.']
      ],'The narrator tells you what moved them. They feared God. Look back at what the Egyptians feared in verse twelve.'),
      decision('How would you describe the midwives?','Try three captions for a painting of the women in front of the king. Which one could you defend from the narrator’s own comments?',[
        ['Two quick thinkers invent a story','Exodus 1:18–19','They give an answer about how quickly the women give birth. The text does not independently tell us whether every detail of that answer is true.'],
        ['Two women fear God and keep children alive','Exodus 1:17–21','This caption sticks to the narrator’s stated reason and the action it produces. The story adds that God treats the women well.'],
        ['Two subjects never hear the order','Exodus 1:16–18','The second audience with the king would be hard to account for. He addresses their disobedience directly.']
      ],'A strong interpretation starts with what the storyteller is prepared to say. You can mark the rest as a question.'),
      heading('A dangerous place to obey','Exodus 2'),
      scripture('Exodus 1:22–2:4',['the Nile','papyrus basket','among the reeds','at a distance']),
      text('The new order goes out to everyone. Now take a finger and trace the course of the child in chapter two. A mother hides him as long as she can. Then she carries him all the way to the river named in the order. There she puts a waterproof layer between her son and the water.',
        'A familiar picture might have the basket bobbing out of reach along a fast current. The sentence actually leaves it among reeds at the bank. A sister can watch from a distance. She will be close enough to speak at just the right time.'),
      word('H8392','A Hebrew reader meets this particular word for the basket in another water story. Look at [[Genesis 6:14]]. Noah is told to build an ark and coat it against the water. A family survives a flood in one vessel. A child survives a royal order in the other. The ordinary English word “basket” can hide the resemblance.'),
      arrange('Direct the scene at the river','Put the actions in the order an audience would see them.',[
        ['Someone waits','Exodus 2:4','The child’s sister watches.'],
        ['Someone notices','Exodus 2:5','Pharaoh’s daughter sees the basket and sends for it.'],
        ['Someone cries','Exodus 2:6','The boy’s tears are the only sound he contributes.'],
        ['Someone makes an offer','Exodus 2:7','The sister offers to find a nurse.'],
        ['Someone earns a wage','Exodus 2:8–9','The child’s own mother is paid to care for him.']
      ],'Imagine the story ending after the third action. What practical problem would the daughter still have to solve?'),
      practice('What does the daughter know?','Exodus 2:5–10','Which sentence rules out the possibility that Pharaoh’s daughter saves the child only because she mistakes him for an Egyptian?',
        'She identifies him as a Hebrew child. She can see what the order would require of her.',
        'The narrator brings compassion and recognition together. The boy becomes a son in the very household from which the order came.',
        'The story connects his name with being drawn out of water. The next great rescue in this book will involve more than one child.'),
      callout('Keep a cast list','Count the women whose actions make it possible for Moses to reach adulthood. Include the maidservant. Which of them have we heard speak? Which are still unnamed?','key'),
      quiz(
        ['Which threat does the king imagine before he imposes forced labor?',['An enemy alliance in time of war','A flood in the Nile','A revolt led by Moses'],0,'The war is part of the king’s forecast. Moses has yet to be born.'],
        ['Where does the mother leave the basket?',['At the palace gate','In reeds along the riverbank','At a well in Midian'],1,'The reeds and the watching sister locate the basket quite precisely.'],
        ['What ties the basket to Noah’s vessel?',['The wood of both is named','Both are hidden for three months','The same Hebrew noun describes them'],2,'The shared word and the waterproofing invite comparison.'],
        ['Whose quick offer brings the child back to his mother?',['His sister’s','The king’s','A midwife’s'],0,'The sister turns watching into an intervention in verse seven.']
      ),
      reflect('Write the opening sentence of this story from the standpoint of one woman on the riverbank. Which detail could she know, and which piece of the larger story would she still be missing?')
    ]),

    lesson('fire','The Question beside the Bush','Exodus 3:12','Hear the difference between asking who you are and asking who is sending you.','fire','fire',11,[
      text('The man who once watched his people labor in Egypt now watches somebody else’s sheep. At the far side of the wilderness a bush is burning. A person in a hurry might record that fact and keep walking. Moses stays long enough to notice what the fire fails to do.',
        'Before we follow him, we need the sound that crosses the distance between Egypt and this patch of ground. Turn back four verses.'),
      scripture('Exodus 2:23–25',['groaned','heard','remembered','saw','took notice'],'Read the last two sentences aloud. Make a tiny pause after each action.'),
      practice('What changes when God remembers?','Genesis 8:1–3','Try the same question in the flood account. What follows the act of remembering there?',
        'A wind passes over the earth and the water starts to go down. The scene shifts from a world under water toward dry ground.',
        'In Exodus the remembered thing is a covenant. The narrator gives three names as a reminder of the family to whom the promises were made.',
        'In both places you can describe the turning point without deciding that God had previously forgotten somebody.'),
      gallery('fire','Turn aside at the fire','A shepherd stands barefoot on a rocky slope. A bright fire shines out of a bush beside him.','An imagined view of the call. Look for what the narrator actually puts in the scene.',[
        [67,48,'A bush that remains','Exodus 3:2–3','Moses sees a difference between this fire and other fires. He decides to have a closer look.'],
        [93,49,'A man who turns','Exodus 3:4','What does God see Moses do before calling his name twice?'],
        [86,79,'Bare ground','Exodus 3:5','The place is called holy before Moses is given any work to do. He must change how he stands on it.']
      ],'The colors and the contours are the artist’s choices. The movement of looking, turning and stopping comes from the account.'),
      observe('A conversation of looks','Exodus 3:2–5','Find three moments. What does Moses notice? What does God notice? What limit does the voice set?',[
        ['not consumed','The fire is present. Its usual result is absent.'],
        ['he had gone over to look','God sees the act of looking and calls from inside the bush.'],
        ['Do not come any closer','Turning aside and taking off sandals belong to the same encounter. Attention also has a boundary.']
      ],'Listen for a fourth act of looking in verse six. Moses hides his face.'),
      heading('Two journeys in three verbs','Exodus 3'),
      scripture('Exodus 3:7–10',['I have come down','bring them up','I am sending you']),
      text('At the beginning of the speech God is the subject of the rescue. I have come down. I will bring them up. Imagine Moses waiting to hear how that will happen. The surprise comes when the person listening to the plan finds himself inside it.',
        'The larger story gives Moses good grounds for anxiety. The last time he interfered with violence in Egypt, he killed a man. When he tried to stop a quarrel the next day, one of the men challenged his right to judge them. Pharaoh sought his life. Read [[Exodus 2:11–15]] before you decide how to play the next question.'),
      decision('Answer Moses in a single line','Moses wants to know who he is to go to Pharaoh. Which answer does God give him here?',[
        ['You grew up in the right household','Exodus 2:10','We know something about his upbringing. The answer at the bush makes no appeal to those connections.'],
        ['I will be with you','Exodus 3:11–12','The sentence changes the subject from the qualifications of Moses to the presence of the one sending him.'],
        ['Your people already trust you','Exodus 4:1','Moses will shortly voice a fear about whether the people will believe him. It has not been settled by a claim about his reputation.']
      ],'The promised sign is surprising too. The people will worship at the mountain after they leave Egypt. Moses must begin the journey before that part of the answer comes into view.'),
      heading('A name for a future conversation','Exodus 3:13–15'),
      compare('Listen for the first person',['A promise','Exodus 3:12'],['A name','Exodus 3:14'],[
        ['I will surely be','I AM','The Hebrew form behind “I will be” in the promise also appears in the statement about the name. Try hearing the two replies together.'],
        ['I have sent you','has sent me','The speaker in the first reply tells Moses what he will be able to tell someone else in the second.']
      ],'Translations differ in how they carry the sense of being and becoming. Keep the shared wording alongside the covenant names in the next verse.'),
      scripture('Exodus 3:15',['the God of your fathers','Abraham','Isaac','Jacob','every generation']),
      text('If you were making a cast list for this scene, you might have written Moses, God and the flock. Yet the speech brings an entire family history up the mountain and sends a name back down to future generations. A name spoken in a remote place is supposed to travel into a crowded room.',
        'Our common convention of printing LORD in capitals stands in for the divine name in many English Bibles. It can make two different questions look alike. Who is this God? What name should I speak? Verse fifteen answers with a name and a history.'),
      practice('Let the conversation finish','Exodus 4:10–16','Write down the difficulty Moses raises about his speech. Follow the replies until another member of his family enters the plan.',
        'Moses describes his mouth and tongue as slow. He receives a renewed promise of help with speaking.',
        'Even then he asks for someone else to go. God’s anger is named, and so is Aaron. The brother will speak to the people.',
        'We leave the conversation with a shared assignment. The next person to greet Moses will be a familiar face.'),
      quiz(
        ['Which detail makes Moses stop?',['A stone rolls away','The sheep scatter','The fire fails to consume the bush'],2,'He turns aside to investigate how the bush can remain.'],
        ['What is God’s first answer to “Who am I?”',['A promise of presence','A list of relatives','Instructions for making bricks'],0,'Exodus 3:12 begins by promising to be with Moses.'],
        ['When will the people serve at the mountain?',['Before Moses goes to Egypt','After the people come out','During the building of the store cities'],1,'The sign takes the listener forward to a future gathering.'],
        ['Which family history appears both before and during the call?',['The house of Pharaoh alone','Aaron’s children','The covenant with Abraham, Isaac and Jacob'],2,'The three names tie the remembered covenant to the speaker at the bush.']
      ),
      reflect('Moses asks a question about his ability and receives an answer about company. Put his question and the reply in your own words, keeping the change of subject audible.')
    ]),

    lesson('bricks','When a King Refuses to Listen','Exodus 5:2','Put two refusals side by side and discover why the reasons behind them matter.','sinai','dust',12,[
      text('You run a brick yard. Yesterday a cart arrived with the straw your crew needed. Today there is no cart. Someone has posted a notice saying that gathering straw is now part of your job. The number of bricks due at sunset has stayed exactly the same.',
        'Who would you send to ask what went wrong? In Exodus the workers’ representatives walk straight into the throne room. What happens to them there will change how they hear the next promise of freedom.'),
      heading('An audience with Pharaoh','Exodus 5'),
      scripture('Exodus 5:1–3',['a feast','Who is the LORD','I do not know','three-day journey']),
      text('The first request has a destination and a purpose. The people are to go into the wilderness for a festival. Pharaoh answers with a question of authority. Why should this voice have any claim on his labor force?',
        'The name just given to Moses will come up repeatedly in the next few chapters. When the king says he does not know the LORD, he hands us a way to keep track of the whole contest. Listen for who learns what.'),
      observe('Read the new work order','Exodus 5:7–9','Find what the workers have to collect, what remains fixed, and the motive their employer assigns them.',[
        ['their own straw','The time cost of an essential supply has shifted to the workers.'],
        ['same quota of bricks','The measure of success remains unchanged. The king can now count the missing bricks.'],
        ['they are lazy','The king interprets a request for worship as a labor problem.']
      ],'The final sentence gives away a second purpose. An exhausted workforce has little opportunity to listen to an alternative.'),
      arrange('Where does the blame travel?','Move from the order in the palace to the question Moses finally asks.',[
        ['The order reaches the crews','Exodus 5:10–12','The workers scatter in search of stubble.'],
        ['The supervisors are beaten','Exodus 5:14','Israelite foremen are held responsible for the shortfall.'],
        ['The foremen appeal to Pharaoh','Exodus 5:15–18','They describe their treatment and hear the accusation of laziness again.'],
        ['They confront Moses and Aaron','Exodus 5:20–21','The men who came to help now seem to have placed everyone in greater danger.'],
        ['Moses takes his complaint to God','Exodus 5:22–23','He asks why the people have been harmed and why he was sent.']
      ],'Notice the careful chain. One bad order travels down through several hands. An angry question makes its way back up.'),
      heading('Two kinds of silence','Exodus 6–7'),
      compare('Who will not listen?',['An exhausted people','Exodus 6:9'],['A ruler','Exodus 7:3–5'],[
        ['did not listen','will not listen','The two audiences share a response. The narrator has a different explanation for each.'],
        ['cruel bondage','I will harden','The account names the people’s conditions and also makes a difficult claim about divine agency in the king’s refusal.']
      ],'The word “listen” alone cannot tell us whether a person is worn down, defiant or afraid. Read the words on either side of it.'),
      practice('Collect the verbs before settling the question','Exodus 8:13–19','List every way Pharaoh’s heart is described as the frogs disappear and the magicians reach the limits of their skill.',
        'In verse fifteen Pharaoh sees relief and hardens his own heart. He is the grammatical subject of the action.',
        'Verse nineteen describes the condition of his heart without naming a fresh actor. The magicians have admitted a limit, yet he will not listen.',
        'Now set [[Exodus 9:12]] alongside both. That verse explicitly gives the action to the LORD. The earlier prediction in [[Exodus 7:3]] means this language has been in view all along.'),
      decision('Which reading accounts for all three reports?','Imagine writing a note in the margin beside the word “heart.”',[
        ['The king never makes a decision','Exodus 8:15','The line after the frogs makes his response to relief part of the explanation. This note would erase an explicit action.'],
        ['Only the king ever acts','Exodus 9:12','The narrator is willing to give the LORD an active role. How that relates to the king’s own choices is a genuine question.'],
        ['Track agency each time the heart is mentioned','Exodus 9:34–35','One verse gives an action to Pharaoh and his servants. The next reports the resulting condition. Your note leaves room for the rest of the evidence as well.']
      ],'Different traditions explain the relationship between divine purpose and human choice differently. A useful first step is to keep every voice in the paragraph audible.'),
      scripture('Exodus 9:19–21',['Those among Pharaoh’s officials','feared the word','disregarded'],'Who among the Egyptians is listening now?'),
      text('A warning about hail gives some of Pharaoh’s officials time to bring their workers and animals under cover. They act on a word their king has repeatedly dismissed. The story lets us see a division inside the Egyptian court.',
        'Remember Shiphrah and Puah. Look for the verb that motivated them in chapter one. Some of the officials hear a warning, fear the word of the LORD and do something that preserves life. The comparison reaches across the line between two peoples.'),
      callout('Return to the opening question','Put [[Exodus 5:2]] beside [[Exodus 10:1–2]]. Who asks about knowing the LORD at first? Who is supposed to learn by telling this story to children and grandchildren?','question'),
      quiz(
        ['How does Pharaoh change the work?',['He lowers the quota','The workers must find their own straw','He sends the supervisors home'],1,'He removes a supply while demanding the same number of bricks.'],
        ['What explanation accompanies Israel’s silence in chapter six?',['Broken spirit and cruel bondage','A second festival','A shortage of foremen'],0,'Verse nine takes the damage caused by slavery seriously.'],
        ['What do some Egyptian officials do before the hail?',['Leave for Midian','Demand more bricks','Bring servants and animals inside'],2,'Their trust in the warning is visible in what they do.'],
        ['What happens after relief from the frogs?',['Pharaoh hardens his heart','Moses refuses to return','All the officials leave Egypt'],0,'Exodus 8:15 gives that action to the king. Other verses vary the wording.']
      ),
      reflect('Describe two people in these chapters who fail to listen. How would you tell their stories in a way that respects the different reasons the text gives?')
    ]),

    lesson('table','A Meal for People in a Hurry','Exodus 12:26–27','Read the Passover instructions with a child, a neighbor and a traveler in mind.','feast','fire',12,[
      text('There is a small household in your street. Only two people live there. Tonight every family has been told to prepare a whole animal. What happens when the two neighbors look at each other and realize they cannot possibly finish the meal?',
        'Exodus slows almost to a stop just before the flight from Egypt. We get a new calendar, an instruction about households and quite specific advice for people who live next door to one another. Why would a story in such a hurry stop here?'),
      scripture('Exodus 12:1–5',['the first month','per household','share with the nearest neighbor','sheep or the goats']),
      heading('Take a seat at three tables','A change of scale'),
      steps('Count from the smallest unit outward',[
        ['A person','The meal is apportioned with real appetites in view. Imagine counting the people in your own household. Who needs help to eat?'],
        ['A household','One animal is selected for a house. Verse four anticipates that households vary in size and arranges for sharing.'],
        ['A people','The opening instructions address an entire congregation. A practice done in many different homes can become a common memory.']
      ]),
      observe('Ready to leave','Exodus 12:11','Find three details a painter could use to make a dinner guest look like someone on a journey.',[
        ['fully dressed for travel','The clothing is already arranged for movement.'],
        ['sandals on your feet','At the bush Moses had to take his sandals off. Here the people must have theirs on.'],
        ['staff in your hand','Imagine managing a meal with one hand already occupied.']
      ],'These are details you could act out. Before a single step is taken, the people rehearse leaving.'),
      text('Now turn your attention from the diners to the door. The text locates the blood of the animal on the doorposts and the lintel. In the explanation that follows, the sign marks a house. The people are told what will happen when the LORD sees it.',
        'Keep two questions separate. What are these families instructed to do on this particular night? What are their children instructed to remember in years to come? An answer to one may help with the other.'),
      practice('Walk around the doorway','Exodus 12:21–23','Identify what is outside the house, who must stay inside it and how long that restriction lasts.',
        'The blood is applied to the lintel and doorposts. The people are told to remain inside until morning.',
        'The verbs about seeing, passing over and preventing entry explain the protective significance of the doorway in this account.',
        'The instruction creates another kind of tension. People already dressed for travel must wait.'),
      callout('Room for grief','The next passage describes the death of children and adults throughout Egypt. You can pause before reading it. Keep the losses in view when you talk about the relief of those who leave.','caution'),
      scripture('Exodus 12:29–31',['at midnight','the prisoner','loud wailing','Get up']),
      text('Listen to how far the narrator travels in a line. The sentence moves from a throne to a dungeon. The people of Egypt are heard wailing. A scene that began in an Israelite home comes to include parents behind every other door.',
        'Some readers hear an echo of the Nile and the command to kill Israel’s boys. The book also recalls a warning about the firstborn in [[Exodus 4:22–23]]. An echo can help us trace the shape of a judgment without removing the moral difficulty of the loss. Give the last sound in verse thirty a little time.'),
      heading('The table moves forward in time','Exodus 12–13'),
      decision('Who is speaking now?','A child asks why the family keeps this practice. Choose the reply that sounds most like the one in the book.',[
        ['People long ago survived a terrible night','Exodus 12:27','The event is in the past, but the answer in this verse uses “our homes.” Notice how close that word brings the past.'],
        ['This is what the LORD did for me','Exodus 13:8','The child is to hear the speaker claim a place in the story in the first person. The instruction anticipates a future setting in the land.'],
        ['No one is permitted to ask','Exodus 12:26','The instruction makes room for a question. A curious child is part of the scene the text wants to create.']
      ],'The service is an occasion to explain. The child who asks a question is doing exactly what the instructions anticipate.'),
      journey('exodus',0,'Leave with the dough','Start at Rameses. Read the travel report before moving to Succoth. What sort of preparation has the community had time for?','The meal is described in advance. The provisions for a longer trip are another matter. Verse thirty-nine tells us why the dough is still unleavened.'),
      compare('Two explanations for the bread',['On the road','Exodus 12:39'],['In a later household','Exodus 13:6–8'],[
        ['unleavened loaves','unleavened bread','A feature of a hurried departure becomes a repeated practice.'],
        ['out of Egypt','out of Egypt','The words of departure stay the same even when the speaker changes.']
      ],'A future child can see, taste and ask about an event that happened before the child was born.'),
      callout('A living practice','Passover is a living Jewish observance. The instructions in Exodus are a place to begin studying its biblical story. Jewish communities have rich and varied ways of keeping it today.','context'),
      quiz(
        ['What provision is made for a small household?',['A different date','Half the travel distance','A meal shared with a neighbor'],2,'A household can join the nearest neighbor and count the people eating.'],
        ['What delay do the travelers experience?',['They stay inside until morning','They wait a month for bread','They have to find staffs in Midian'],0,'The clothing says hurry. The instruction at the door says wait.'],
        ['What question is built into the observance?',['Who owns the land?','What does this service mean to you?','Where is the shortest road?'],1,'Exodus 12:26 anticipates a child curious about the practice.'],
        ['Why does the account mention a prisoner?',['To name a guide','To explain the calendar','To show the reach of the loss'],2,'The sentence stretches from the royal household to a dungeon.']
      ),
      reflect('Choose a physical detail of this meal. How could you explain it to a child while making room for both the joy and the grief in the story?')
    ]),

    lesson('wind','How the Wind Becomes a Song','Exodus 15:8','Watch the same crossing from a riverbank, inside a poem and in the hands of a musician.','crossing','waters',12,[
      text('Someone carried a tambourine out of Egypt. That is a small detail to hold in mind as the water closes in. Think of the things people carry when they leave a home in a hurry. Bread dough. Clothes. A staff. What else makes the journey? In these chapters we learn of an old promise packed for the road and an instrument ready for a celebration that must have been difficult to imagine.',
        'Start a little before the sea. You may expect an account of the quickest route out. The first thing we hear about the quickest route is why the people will avoid it.'),
      journey('exodus',1,'A road left untaken','Select the first two stops. Read the reason for a detour in Exodus thirteen. What does God anticipate the people may want to do?','The narrative tells us about a risk of turning back. The exact site of the crossing remains disputed. The atlas leaves the line across the water open.'),
      compare('An old promise packs its bags',['Before Joseph dies','Genesis 50:25'],['Before the crossing','Exodus 13:19'],[
        ['sons of Israel','sons of Israel','A promise made to one generation is being kept by another.'],
        ['God will surely attend to you','God will surely attend to you','Moses carries an expectation of divine attention out of the last lines of Genesis.'],
        ['my bones','my bones','Carrying bones gives a future hope physical weight.']
      ],'Try reading straight from the death of Joseph into the king who has no memory of him. The family remembers what the throne forgets.'),
      heading('Two instructions at the edge','Exodus 14'),
      scripture('Exodus 14:10–16',['no graves','Stand firm','be still','go forward']),
      decision('How can they be still and go forward?','Read the two instructions as if you had to put them into a script for a play.',[
        ['Make the last speech erase the first','Exodus 14:13–14','That would lose Moses’ assurance about who will fight. His question is whether the people have to rescue themselves from the approaching army.'],
        ['Name the speakers and stage the actions in sequence','Exodus 14:15–16','Moses first addresses the people. The LORD addresses Moses and gives him something to tell them and something to do with his own hand.'],
        ['Tell the entire crowd to lift up their staffs','Exodus 14:16','Watch the change of addressee. The command about a staff is addressed to Moses.']
      ],'The account holds divine action and human movement together. The people have a path to take only because someone else makes a way.'),
      gallery('crossing','A passage through water','An opening between dark walls of water. Travelers with lights and a child on a donkey move toward a bright horizon.','Treat the illustration as a proposal. Which choices can you verify?',[
        [56,70,'A long walk','Exodus 14:21–22','The account speaks of an entire night and of walking on dry ground. What time of day did you first imagine?'],
        [77,48,'A light ahead','Exodus 14:19–20','The pillar that had been in front moves behind the camp. A bright opening in this painting is one way to imagine dawn.'],
        [91,32,'Water held up','Exodus 14:22','Compare the walls at right and left with the language of the poem in chapter fifteen.']
      ],'A picture has to choose a viewpoint. A storyteller can move between the people walking, the pursuers and the hand stretched out above the water.'),
      practice('Whose eyes close the chapter?','Exodus 14:26–31','Mark every time we are told about what Israel sees. Notice how the account of fear has changed since verse ten.',
        'At first the people look up and see an army approaching. At the shore they see the cost of its pursuit.',
        'The narrator says they see what the LORD has done. The chapter ends with fear of the LORD and trust in the LORD and in Moses.',
        'The deaths on the shore belong to the account. Read verse thirty before listening to how the survivors sing.'),
      heading('When the voice changes','Exodus 15'),
      compare('Wind in two registers',['The crossing','Exodus 14:21–22'],['The song','Exodus 15:8'],[
        ['a strong east wind','the blast of Your nostrils','The report gives us a wind from a direction. The singer speaks directly to the one whose breath could move a sea.'],
        ['walls of water','like a wall','The song plays with the comparison and gives motion to the currents.']
      ],'Notice how easily a reader can describe the wind to someone else and how differently it feels to sing about it to God.'),
      text('The poem has room to let us hear the enemy boast in [[Exodus 15:9]]. Read the string of verbs aloud and speed up a little as the intentions pile up. Then read the first few words of the next verse very slowly. How many of those plans can survive a single breath?',
        'A song also lets a crowd say “I.” The people sing of my strength, my song and my God. Imagine the person who carried the last child through the night finally having breath to sing that line.'),
      scripture('Exodus 15:20–21',['Miriam the prophetess','tambourines and dancing','Sing to the LORD']),
      practice('Give the line to another singer','Exodus 15:1–2','Compare the first declaration here with Miriam’s words in verse twenty-one. What slight change turns a declaration into an invitation?',
        'The opening says “I will sing.” Miriam calls others to sing. Listen for the same reason in both lines.',
        'The instrument from our opening question is now in her hand. Many women respond with instruments of their own. The account has given a movement and a sound to the whole group.'),
      quiz(
        ['Whose bones travel with Moses?',['Jacob’s','Joseph’s','Aaron’s'],1,'The oath at the end of Genesis reaches into the departure.'],
        ['What keeps the people off the shorter route?',['A concern that war will prompt a return','A lack of sandals','A missing guide'],0,'Exodus 13:17 gives the reason for the detour.'],
        ['What does the poem call the wind?',['A messenger from Egypt','A river of fire','A blast from God’s nostrils'],2,'The song speaks directly to God with the imagery of breath.'],
        ['How does Miriam change the opening line?',['She turns it into a question','She calls others to sing','She names Pharaoh'],1,'A declaration becomes a shared invitation.']
      ),
      reflect('Choose a moment in this chapter and write two short lines about it. Tell a friend what happened in the first. Address a participant in the second. Which words changed?')
    ]),

    lesson('enough','How Much Is Enough?','Exodus 16:18','Work out a week of meals in a camp where the food goes bad overnight.','sinai','dust',11,[
      text('There are four people in your tent. On your first morning you bring back enough food for five. The extra portion is precious. The desert is dry and you have no guarantee you can see with your eyes that anything will be there tomorrow. Would you put some aside?',
        'Keep your first answer. We will come back to the same tent twice. The second time, a different answer will make sense.'),
      journey('exodus',2,'Read the water stops','Find Elim. Count the springs and palms in the report. Now move to Rephidim and read the opening line about the next shortage.','A place with twelve springs gives way, after more traveling, to a place with no water to drink. A map point can suggest a permanent supply. The camp has to move.'),
      scripture('Exodus 16:2–5',['pots of meat','ate our fill','enough for that day','sixth day']),
      practice('Check the memory of Egypt','Exodus 2:23–25','Compare what the travelers remember about food with what the narrator told us about work. Can both things be true?',
        'The people remember bread and meat. The narrator has already told us of groaning under the burden of slavery.',
        'We have too little information to reconstruct a menu for every family. We can see exactly which parts of the memory are attractive in a hungry moment.',
        'In the story the answer includes food. The seriousness of the need and the selectiveness of the memory can both be heard.'),
      heading('A morning experiment','Exodus 16'),
      observe('Look down at the ground','Exodus 16:14–15','Find a comparison that helps you picture the food, the first question about it and the answer Moses gives.',[
        ['as fine as frost','A familiar layer on the ground helps a listener picture something the people have never seen.'],
        ['What is it','The question belongs to the people looking at it. Later we learn the name they give it.'],
        ['the bread','Moses tells them what it will mean for their hunger.']
      ],'Move to verse thirty-one. The description gains a color, a comparison with a seed and a taste.'),
      scripture('Exodus 16:16–18',['an omer for each person','no excess','no shortfall'],'An omer measures dry goods. We can solve the problem in the story without knowing its modern equivalent.'),
      decision('Pack the first basket','There are four people in the tent. It is an ordinary morning. Which plan follows the instructions?',[
        ['Collect four omers for today','Exodus 16:16','An omer for each person accounts for everyone in the tent. Verse eighteen describes the outcome in terms of enough to eat.'],
        ['Have each person collect four omers','Exodus 16:17–18','That would multiply a household allowance by the number of people again. Check what unit the instruction gives for each person.'],
        ['Store a full extra day in case nothing comes','Exodus 16:19–20','A few people try a version of this. Smell becomes part of the lesson the next morning.']
      ],'One remarkable thing about the report is what goes unmeasured. We hear no competition over who gathered fastest. The test at the end is whether anyone came up short.'),
      heading('Change one condition','The sixth day'),
      decision('Pack the second basket','The same four people wake on the sixth day. They want to eat tomorrow too. Which plan fits now?',[
        ['Four omers today, another four tomorrow','Exodus 16:25–27','A group goes out looking on the seventh day and finds nothing. Yesterday’s successful routine fails.'],
        ['Eight omers today, with half prepared for tomorrow','Exodus 16:22–24','Two omers per person bring you to eight. What remains for morning stays good this time.'],
        ['Eight omers a day for every day of the week','Exodus 16:29–30','The double gift has a specific purpose. It makes the day of rest possible.']
      ],'You just made opposite decisions about keeping food overnight. The timing and the purpose changed the meaning of the act.'),
      text('There is an old rhythm behind this strange week. Read the closing lines of the creation account in [[Genesis 2:1–3]]. God finishes work and rests. In Exodus a people with recent experience of a relentlessly fixed quota learn to stop before they arrive at a mountain or see a tablet of stone.',
        'Who would have paid the price for a day off in the brick yards? Think back to the foremen standing in front of Pharaoh. Then listen for the people included in the command about rest.'),
      compare('Two reasons to stop',['A pattern of creation','Exodus 20:8–11'],['A memory of slavery','Deuteronomy 5:14–15'],[
        ['your manservant or maidservant','your manservant or maidservant','Both instructions go beyond the person who can afford a holiday.'],
        ['in six days the LORD made','you were a slave','One account points to the Maker’s week. The other turns the hearer back toward Egypt.'],
        ['the foreigner within your gates','the foreigner within your gates','A person living among the people is included in the shared rest.']
      ],'Try giving each reason to a former slave who now employs another person. What does each reason ask of the employer?'),
      practice('A different kind of overload','Exodus 18:13–23','Find out who is wearing out when Moses tries to answer every dispute by himself. How does the proposed solution help more than one person?',
        'Jethro sees the people standing around one man from morning to evening. He predicts exhaustion for the people as well as for Moses.',
        'Suitable people can share responsibility for ordinary cases. Moses keeps the difficult ones. Relief for a leader also shortens the wait for a neighbor.'),
      callout('Save one exception','In [[Exodus 16:32–34]] a portion of manna really is kept for the future. This time the purpose is to let later generations see how the community was fed.','insight'),
      quiz(
        ['Which measure matters on an ordinary day?',['An omer for every tent','An omer for each person','An omer for each leader'],1,'The instruction counts people inside the tent.'],
        ['What changes on the sixth day?',['The people return to the river','The bread can no longer be cooked','Twice the usual amount is gathered'],2,'The extra portion provides for the next day.'],
        ['Which account explicitly recalls slavery as a reason for rest?',['Deuteronomy 5','Genesis 2','Exodus 18'],0,'Deuteronomy tells the hearer to remember being a slave in Egypt.'],
        ['Who stands to benefit from Jethro’s proposal?',['The leader alone','The leader and the waiting people','The elders of Egypt'],1,'Jethro sees a workload that will exhaust both sides.']
      ),
      reflect('Write one sentence describing the difference between a quota in Egypt and a measure of manna. How does each way of counting affect the least powerful person in the group?')
    ]),

    lesson('dwelling','Who Will Live Next Door?','Exodus 40:34–35','Follow two collections of gold at Sinai and discover why the last scene takes place at a door.','tabernacle','fire',15,[
      text('Here is a small experiment for the last leg of our trip. Imagine the book of Exodus ended as soon as the sea closed. Roll the credits as Miriam starts to dance. What would we know by then? A people have escaped. A pursuing army has gone down. The promise to get the people out has been kept.',
        'Now count the chapters you would lose. More than half the book lies ahead at that point. One of the longest sections describes people making things. Why would a story about getting out spend so much time on moving in?'),
      journey('exodus',4,'Return to the mountain','Read the invitation at the last stop. Go back to the call in Exodus three and look for the sign Moses was promised.','A mountain once occupied by a man and some sheep now has a whole people camped in front of it. The people are about to hear what kind of community they might become.'),
      observe('Listen for the destination','Exodus 19:4–6','Find how the people were carried, where they were brought and the role they are invited to take up.',[
        ['eagles’ wings','The compressed image gives a new way to remember the long walk.'],
        ['to Myself','The answer to “where?” is a person. A map of the journey can take us only so far.'],
        ['a kingdom of priests','The calling is offered to the people as a whole. The same speech mentions all the nations and the whole earth.']
      ],'Which movement comes first in the speech? The LORD reminds the people of what has already been done before asking for their obedience.'),
      scripture('Exodus 20:1–3',['who brought you out','the house of slavery','before Me']),
      text('A little word like “who” carries a history into the room. The speaker identifies himself by the rescue before giving the first command. The people who hear the words are standing outside Egypt already.',
        'The chapters that follow concern altars, labor, injuries, loans, animals and the treatment of people who arrive from somewhere else. They include laws about enslaved people that many readers find deeply troubling. Trace the tension between the memory of being slaves and the kinds of power that persist inside this community. [[Exodus 21:1–11]] and [[Exodus 23:9]] are two places to start.'),
      practice('Find the surprising meal','Exodus 24:8–11','Look for a covenant, a description of something underfoot and two ordinary verbs at the very end.',
        'Moses speaks of covenant blood. A group goes up the mountain, including seventy elders.',
        'The description lingers on something like sapphire pavement. The narrator says they see the God of Israel and tells us very little about what God looks like.',
        'The last activities are eating and drinking. Remember the meal eaten in haste behind closed doors. This meal happens on the mountain.'),
      heading('Look for the gold','Two building projects'),
      compare('What are they making?',['Instructions above','Exodus 25:2–9'],['A demand below','Exodus 32:1–4'],[
        ['gold','gold','The precious material appears in both projects. Material alone cannot settle what kind of act we are watching.'],
        ['make a sanctuary','make us gods','Look at who requests each object and whose instructions guide the makers.'],
        ['dwell among them','go before us','The people below are afraid they have lost their guide. Above them, a place for presence is already being planned.']
      ],'The reader has access to both conversations. The people waiting below have only the evidence of a delayed return.'),
      decision('Choose a caption for the calf','Your caption must explain why the crowd turns to Aaron and why the description of the sanctuary comes first.',[
        ['They have run out of raw materials','Exodus 32:2–4','The jewelry is close at hand. It is the missing leader who occupies their first speech.'],
        ['They want to choose how presence will travel with them','Exodus 32:1','They ask for something to go before them when Moses is delayed. The reader has just heard a different provision for the journey.'],
        ['They are carrying out the instructions to Bezalel','Exodus 31:1–11','Read the actual list of things entrusted to the craftsmen. Aaron’s calf has no place on it.']
      ],'Continue past the calf to the broken tablets, the deaths in the camp and the difficult work of intercession. The narrative gives the breach consequences that last beyond the scene of construction.'),
      scripture('Exodus 33:14–16',['My Presence','give you rest','do not lead us up','unless You go with us']),
      text('Would the land be enough if God sent someone else to lead them there? Moses says he would rather stay where he is. At the bush God promised to be with one frightened messenger. Listen to how insistently Moses uses a plural now. Your people and I. With us.',
        'The renewal of the covenant fills chapter thirty-four. The return to building instructions after that upheaval can feel repetitive. Read a few of the repeated lines as evidence. What was in doubt a moment ago can now be done.'),
      arrange('Follow the second collection','Place these four moments in the order of the book.',[
        ['Artisans receive a calling','Exodus 31:1–6','The work of designing and making is associated with the Spirit of God.'],
        ['A leader asks for company','Exodus 33:15–16','After the breach, Moses pleads for God to go with the people.'],
        ['Skilled hands bring thread','Exodus 35:25–26','Women bring the yarn and linen they have spun.'],
        ['Someone calls a halt','Exodus 36:5–7','There is more than enough. The people are asked to stop bringing materials.']
      ],'At the start of the book nobody could bring enough bricks. Near the end, the workers themselves say that they have enough for the work.'),
      gallery('tabernacle','One last evening in camp','Small tents surround a linen enclosure in a valley. A bright cloud rises above the central tent.','Use the painting to find three questions the ending answers.',[
        [73,53,'Who can go in?','Exodus 40:34–35','Even Moses cannot enter when the cloud settles and the glory fills the tent. Read the first words of Leviticus to find out where the next voice comes from.'],
        [77,18,'Who sets the pace?','Exodus 40:36–37','The movement of the cloud determines whether the people leave or stay.'],
        [48,62,'Who can see?','Exodus 40:38','The final sentence gives the whole house of Israel a view. Daylight and darkness both have a sign.']
      ],'The painting imagines a layout. The final verses give us a rhythm for the journeys that remain.'),
      callout('The last word goes on the road','Read [[Exodus 40:38]] and then [[Leviticus 1:1]]. A book about departure ends with a dwelling. A book about approaching God begins with a voice from inside it.','key'),
      quiz(
        ['Where does the speech in chapter nineteen say God has brought the people?',['To the palace','To an Egyptian store city','To himself'],2,'The image of eagles’ wings leads to a personal destination.'],
        ['What do the two projects share?',['A demand from the crowd','Gold offered by the people','A calf at the center'],1,'Compare the materials listed in chapter twenty-five with the jewelry Aaron receives.'],
        ['Who says the second collection can stop?',['The people doing the work','The king of Egypt','The departing travelers'],0,'The artisans report an abundance of materials.'],
        ['What stops Moses at the tent?',['He cannot find the camp','The people have taken the tent down','The glory of the LORD fills it'],2,'The cloud settles over the tent before the last description of the journey.']
      ),
      reflect('Imagine a friend has read only up to the song at the sea. Give them two sentences about why the rest of Exodus matters. Include one detail from the brick yard and one from the camp.')
    ])
  ]
};
