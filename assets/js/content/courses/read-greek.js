import {text,heading,scripture,callout,word,trace,practice,observe,evidence,decision,arrange,journey,voices,gallery,steps,thread,compare,cards,timeline,layers,quiz,reflect,lesson} from '../workshop.js';

export default {

  id:'read-greek',title:'First Steps in New Testament Greek',
  subtitle:'Find a repeated word in John, listen for the pace of Mark and work out who gets an invitation to rejoice.',
  description:'Start with the Greek on the page. These eight workshops teach you to recognize recurring words, use grammatical clues and ask which features of a sentence an English translation brings out. Each investigation ends with a claim you can test. You can begin without knowing the alphabet.',
  color:'sky',glyph:'eye',level:'Foundations',art:'scroll',
  outcomes:[
    'Follow a line of Greek and locate an occurrence using a transliteration',
    'Distinguish an entry in a dictionary from the form in a sentence',
    'Use endings and short grammatical descriptions to compare the roles of words',
    'Recognize a repeated expression across a longer scene',
    'Prepare a study of a short passage and explain the limits of the evidence'
  ],
  lessons:[
    lesson('word','The Same Five Letters','John 1:1','Find a word three times. See what happens when the last phrase changes its order.','dawn','light',11,[
      text('A musician can teach you to hear a theme before you learn the names of any notes. A reader can learn to see a repeated word before learning a whole writing system. We will start with a sentence many people know by heart. Listen for the moment when you think you already know what you are going to see.',
        'A little Greek can make you a more curious reader. We will practice keeping the size of a claim in proportion to the size of a discovery. That takes more discipline than memorizing a list.'),
      scripture('John 1:1',['the Word'],'Read the sentence three times. Give a different part the strongest stress each time.'),
      steps('Three tools within reach',[
        ['Letters','Greek runs from left to right. Compare the large shapes first. Small marks over some letters can mark stress or give information about the way a word begins. A comma and a period can sit in the same box as a word.'],
        ['Romanized','This gives us the spelling in a second script. It is a way to follow the word with familiar letters. People who teach Greek use several systems for representing and pronouncing it.'],
        ['Glosses','A small English label helps you recognize a word in this setting. Read the whole sentence in a translation before you decide how its parts go together.']
      ]),
      trace('Find the Word','John 1:1','G3056','Choose Letters. Match the example in the band three times. Ignore punctuation. Notice which match comes at the very end of the line.','Each occurrence has five letters. The first looks a little like a sloping tent. The two round letters in positions two and four are the same. The last, a final sigma, has a curve that reaches down. The last word in this Greek line is the Word.'),
      text('Try giving the five letters names. From left to right they are lambda, omicron, gamma, omicron and sigma. The spelling in familiar letters is logos. The small mark above the first omicron indicates an accent. English capitalization in “the Word” helps a reader follow the figure John is describing. The boxes here show the same small letters each time.'),
      practice('Check your prediction','John 1:1','Which word finishes the English line in this translation? Did you expect the same word to appear last in Greek? Say the final English clause aloud.',
        'The English line ends in “God.” The Greek line ends in the form you just found for “Word.” A translator can preserve what a sentence says while moving some of its parts.'),
      trace('Locate the other repeated sound','John 1:1','G1510','Turn on Glosses. Follow each occurrence of “was.” The word in this line looks different from the dictionary form. Where does the last “was” fall in relation to the last “Word”?','The last “was” comes before the final expression for “the Word.” You are seeing how sentence order can differ. English “was” also looks quite different from the dictionary heading “be.”'),
      callout('A limit to the experiment','It takes grammar to explain how subject and description relate in the final clause. Moving the English labels into Greek order cannot by itself settle that question. Today you can show a difference of order and identify a repetition. Both are real discoveries.','caution'),
      heading('A return after thirteen verses','The prologue'),
      trace('Recognize an old friend','John 1:14','G3056','Hide the smaller labels. Find the same form near the beginning of the verse. Now read what the sentence says happened to the Word.','The familiar expression returns just before the statement that the Word became flesh. A repeated form lets us connect the opening with a line about dwelling among people.'),
      compare('Which verbs carry the story?',['At the start','John 1:1'],['Among us','John 1:14'],[
        ['the Word','The Word','The same expression holds the two statements together.'],
        ['was','became','One line speaks of the beginning. The other describes an event in relation to people who say they have seen glory.']
      ],'There is more to learn from the sentences between these two. Ask how life, light, witness and reception prepare you to hear the line about flesh.'),
      trace('One more form in an unexpected place','John 4:50','G3056','Try Glosses. Find the word the father trusts as he sets off for home. Compare its ending with the one you saw at the beginning of the book.','Here the word is a statement Jesus makes about the man’s son. The entry is the same, the ending has changed, and we have a quite different use in the story.'),
      quiz(
        ['Which letter occurs twice in the form for Word at the start of John?',['Sigma','Gamma','Omicron'],2,'You saw the same rounded shape in the second and fourth positions.'],
        ['Which word comes last in the Greek opening line?',['Word','Beginning','God'],0,'English places God last in this translation.'],
        ['What does the official trust when he departs in chapter four?',['The distance to his house','What Jesus has said to him','A written dictionary'],1,'The shared entry helps us compare two uses. The story identifies what the spoken word concerns.']
      ),
      reflect('Describe one thing you expected to see in John’s first line and one detail that surprised you. End with a question you would ask a teacher of Greek.')
    ]),
    lesson('gospel','An Ending with a Job','Mark 1:14','Read the opening of Mark like a typesetter. Catch three endings on a single noun.','galilee','dawn',11,[
      text('Imagine that you are setting the type for a new edition of Mark. You copied a long word from the first line, saved it and pasted it into two more sentences on the same page. The proofreader circles both new copies in red. What could be wrong with a word you know you copied perfectly?',
        'Today we will watch the ending of a noun tell us something about the work it does. You can begin with an English example. We say “she invited him” and “he invited her.” Change the jobs and our pronouns change shape, too.'),
      scripture('Mark 1:1',['the beginning of the gospel'],'Read the title slowly. Which words belong together?'),
      trace('Begin with the title','Mark 1:1','G2098','Find the noun behind “gospel.” Check the final two letters against the heading in the colored band. Look at the little word just before it.','The noun is in a form called the genitive. Here it is connected to “beginning.” English uses the word “of” to help us hear the connection. The article before the noun also has a form that belongs with it.'),
      callout('Case','A <strong>case</strong> is a grammatical form that can signal a noun’s relationship to other parts of a sentence. A case name gives you a clue. A complete reading needs the rest of the expression.','key'),
      text('The first people we meet in the narrative include a preacher in the wilderness and a man arriving from Nazareth. A voice speaks from the heavens. We next hear about a time of testing and then an arrest. When our noun comes back into view, who will be speaking?'),
      scripture('Mark 1:14–15',['the gospel of God','believe in the gospel'],'Notice the change from the narrator to the words of Jesus.'),
      trace('Two more jobs','Mark 1:14–15','G2098','Select each occurrence. Read the grammar line beneath the words. Which comes after a verb about proclaiming? Which belongs with the little expression translated “in”?','The first is accusative here. It tells what Jesus proclaimed. The second is dative, following the preposition rendered “in.” The endings of the noun and of the article change together.'),
      cards('Reconstruct the proofreader’s notes',[
        ['What begins?','The beginning of the gospel. Look for a genitive in the title.','Mark 1:1'],
        ['What does Jesus proclaim?','The gospel. It is the object of proclaiming, marked here by the accusative.','Mark 1:14'],
        ['What are the hearers invited to believe in?','The gospel. Look for a dative in the prepositional phrase.','Mark 1:15']
      ]),
      practice('Listen for content','Mark 1:14–15','Translate “gospel” into the familiar expression “good news” in your head. Which statements in the speech help you explain why this announcement calls for a response?',
        'Jesus says the time is fulfilled and the kingdom of God is near. His listeners are told to repent and believe. The sentences around the word let us say more about this particular announcement than the label alone could tell us.'),
      heading('One problem for the typesetter','A later page'),
      trace('When the same ending comes back','Mark 14:9','G2098','The word in this line looks very much like the form for the thing proclaimed in chapter one. Check its grammar. What does the English line say happens to the gospel?','Here it is nominative. The gospel is preached. In the earlier scene Jesus proclaimed the gospel. The same written ending on this particular noun can serve either job. You need the verb and the rest of the sentence to decide.'),
      compare('Put the speaker back in view',['In Galilee','Mark 1:14'],['At Bethany','Mark 14:8–9'],[
        ['proclaimed the gospel','the gospel is preached','An active report with a named speaker becomes a statement that leaves room for many people to preach.']
      ],'The later statement also promises something about a woman whose costly action has met criticism. A grammatical comparison has brought us into the question of whose story gets told.'),
      evidence('A memory travels with the news','Mark 14:8–9','Distinguish what Jesus says about the woman from details you may recall from elsewhere.',[
        ['He connects her action with His burial.','stated','He says she has anointed His body in advance.'],
        ['The woman knew how many people would remember her.','open','Jesus speaks about her future memory. Her own expectations remain outside these lines.'],
        ['Jesus wants her action forgotten when the gospel goes out.','out','He explicitly says it will be told in memory of her.']
      ],'A case label can help us follow the sentence. Stopping at the label would leave out the woman.'),
      quiz(
        ['Which form goes with “beginning” in the title?',['Dative','Genitive','Accusative'],1,'The phrase is “the beginning of the gospel.”'],
        ['Which part of the line in Galilee tells you what Jesus proclaimed?',['The noun in the accusative','The name of the region','The report of the arrest'],0,'The gospel is the content of the proclamation.'],
        ['Why would matching the last letters alone fail in the later scene?',['The noun disappears','The story changes language','Two cases share that written form'],2,'This neuter noun has matching nominative and accusative forms. The sentence supplies the distinction.']
      ),
      reflect('Explain to the typesetter why two copies needed changes, then give one reason you would still read the sentence after checking the ending.')
    ]),
    lesson('pace','How Fast Is Mark?','Mark 1:18','Give the first chapter a beat. See how one tiny word can pull the listener through five changes of scene.','nets','waters',11,[
      text('Give a child a story with a word that comes around often. Agree on a signal. Each time it turns up, the child taps the table once. The game can change what both of you hear. A familiar sentence becomes part of a pattern.',
        'Mark gives us an excellent word for this experiment. The English translation has enough variety to hide some of the beats. We will practice hearing the pattern and deciding what the rhythm does.'),
      journey('lake',1,'Stand at the water','Find the lakeshore and the next stop at Capernaum. Follow the movement from one group of fishermen to the next. Which two brothers are already at work when Jesus sees them?','Simon and Andrew are casting. Farther on, James and John are mending nets. Two calls are made close together, and Mark’s language encourages us to compare them.'),
      observe('Give the English a pulse','Mark 1:18–21','Select the three expressions that make something happen quickly. Find the action each expression goes with.',[
        ['at once','Simon and Andrew leave their nets and follow.'],
        ['Immediately','This time the word describes the call Jesus gives the other two brothers.'],
        ['right away','The scene moves to the synagogue on the Sabbath.']
      ],'A reader can easily hear how promptly the first fishermen respond, then assume the second expression describes precisely the same action. Check the subject each time.'),
      trace('Two beats on the shore','Mark 1:18–20','G2112','Choose Romanized. Look near the start of the first and last verses for matching short forms. Compare what you see with the longer spelling in the band.','The two boxes show the same short form. This index groups it under a longer adverb meaning “immediately.” In the first line the fishermen act. In the second Jesus calls.'),
      callout('Read the entry and the line','An index may gather related spellings and forms under one heading. Check the large letters in the actual verse before saying exactly which form a writer repeats. Here the shorter form is often written “euthus.”','context'),
      trace('A third beat indoors','Mark 1:21','G2112','Find the same short form again. Which place comes into view as the verse continues?','The word appears again in the transition to the synagogue. We are now inside a teaching scene. An adverb can help carry us across a change of setting.'),
      text('Make three beats. Put a pause after each. After the first, say “they left.” After the second, say “He called.” After the third, say “He entered.” Your ear now has a sketch of how the narrative moves. Next we will bring that sketch inside a house.'),
      trace('News travels quickly','Mark 1:28–30','G2112','Try Letters. Locate the familiar shape once in each verse. Tap an unfamiliar form along the way to see what it contributes.','One occurrence travels with the news, the next with a move from the synagogue to a home, and the next with a report about someone who is ill. The action has gone from a whole region to one bed.'),
      compare('Listen for a change of scale',['Through Galilee','Mark 1:28'],['Inside a house','Mark 1:30–31'],[
        ['quickly','promptly','The same little word can describe the spread of a report through a region and the telling of one person’s need.']
      ],'When Jesus reaches her, the sentence slows enough to let us see Him take her hand and help her up.'),
      heading('Try to disprove a slogan','Early morning'),
      evidence('Does everyone hurry all the time?','Mark 1:35–39','Use this change of scene to test a sweeping description of the whole chapter.',[
        ['Jesus withdraws to pray before daylight.','stated','The narrator gives us both the time and the reason for going out.'],
        ['Jesus stays in the same town for the rest of this passage.','out','He proposes a visit to neighboring towns and then travels through Galilee.'],
        ['The prayer lasts exactly one hour.','open','We can locate it in the early morning. No duration is recorded here.']
      ],'A recurring word gives the chapter momentum. A fresh scene can still make room for a withdrawal and a change of direction.'),
      practice('Run the listening game','Mark 1:28–31','Read the passage using the translation’s own words. Read it again substituting “immediately” at each beat you found. Which reading sounds more urgent? Which one is easier to follow aloud?',
        'The translation uses “quickly,” “as soon as” and “promptly.” The varied English often sounds more natural. The repeated version lets a listener hear the common pulse.',
        'Neither experiment requires you to claim that every event lasted only seconds. A way of joining scenes can shape a listener’s experience of time.'),
      quiz(
        ['What happens immediately in the second call story?',['Jesus calls James and John','The men reach a new country','A crowd builds a synagogue'],0,'The second expression of speed attaches to the call.'],
        ['What does the repeated form help connect in verses twenty-eight through thirty?',['A gate and a temple','A regional report and a need in one house','Two identical fishing scenes'],1,'The news spreads, the group leaves the synagogue, and someone reports a fever.'],
        ['What could a careful reader conclude about the timing?',['Every action lasts a minute','The narrative has no pauses','The wording creates a sense of momentum'],2,'A repeated adverb helps set a pace without giving a stopwatch measurement.']
      ),
      reflect('Write three lines about the journey from the lake to the house. Begin each with the same short expression. Then vary the expression and explain which version you prefer to hear.')
    ]),
    lesson('found','Found It!','Luke 15:9','A sheep and a coin are missing. Match the verbs in the two searches, then follow one of them into a family argument.','shepherd','garden',12,[
      text('Think about a time you went through every pocket looking for a missing key. What did you do when you found it? Did you simply put it away? Did you tell someone? Did you gather every person living on your street to hear about it?',
        'Jesus tells two very short stories in which the people who finish a search begin making invitations. The second story has a great deal in common with the first. Greek will give us a way to see just how closely the stories move together.'),
      scripture('Luke 15:1–3',[],'Name the people who draw near and the people who complain. Keep both audiences within earshot.'),
      trace('Follow the shepherd','Luke 15:4–6','G2147','Find a form of the verb for finding in each verse. Start with Glosses if the heading seems unfamiliar. At which occurrence does the man begin speaking for himself?','The search has a goal, the man reaches it and the discovery becomes his news. The third occurrence is in the first person. The finder can now say “I have found.”'),
      steps('Read three different shapes',[
        ['Until he finds it','We are looking ahead to the goal of the search. At this point the story still has us out in the open, looking for a missing animal.'],
        ['Having found it','A participle is a form of a verb that can describe a person as doing something. Here it connects the discovery to the action of lifting the animal onto the man’s shoulders.'],
        ['I have found','This form lets the searcher tell his own story. His friends and neighbors hear about a loss and a discovery in the same sentence.']
      ]),
      trace('Turn on the lamp','Luke 15:8–9','G2147','Find the same three turns in the woman’s search. Which form changes most visibly when you compare it with the story about the sheep? Look closely at the middle one.','The middle form is a participle again. In the first story it is masculine, in this one feminine. The difference agrees with the person doing the finding. The other two forms match across the stories.'),
      compare('A speech the neighbors could learn',['On coming home','Luke 15:6'],['Inside the house','Luke 15:9'],[
        ['friends and neighbors','friends and neighbors','A discovery becomes an invitation.'],
        ['Rejoice with me','Rejoice with me','Each neighbor is asked to share in a joy that began with someone else’s recovery.'],
        ['my lost sheep','my lost coin','One object fits the shoulders of a shepherd. The other might fit in a closed hand.']
      ],'A listener who remembers the first speech can join the second almost to the very last word.'),
      voices('Give the two searches a rhythm','coin','Luke 15:1–10','Jesus','Try the part of the storyteller within the scene. Begin each question as a real question. Give the two invitations the same pace and change the last word clearly.','The stories are told to people who have just heard a complaint about whom Jesus receives at a meal. Try hearing the invitation to the neighbors as a question for that group.'),
      heading('At the edge of a party','The third story'),
      scripture('Luke 15:22–24',['lost and is found'],'There is another celebration. Listen for a change in who speaks about the discovery.'),
      trace('Change the focus of the verb','Luke 15:24','G2147','Select the word corresponding to “is found.” Look for “passive” in the grammar line. Who is the subject of the sentence?','The father speaks about his son. In the earlier speeches the subject was the finder saying “I.” In this line the one who was lost has become the subject of the statement about being found.'),
      text('In an active statement someone might say “I found the key.” In a passive version the key can move to center stage. “The key was found.” A passive form can leave the finder unnamed. When the story is about a person, that change of focus is worth lingering over.'),
      trace('A second audience for the line','Luke 15:32','G2147','Find the same passive form near the end of the last verse. Check what the father calls the person who has been found this time.','The first description was “this son of mine.” In the words addressed to the older son, the father says “this brother of yours.” The declaration about being found now carries a direct appeal to a family relationship.'),
      practice('Wait at the door','Luke 15:28–32','What does the older son do when he hears the news? Does the story give us his final answer to the father? Listen again to what both groups of neighbors were asked to do.',
        'The older son is angry and refuses to enter. The father goes out to him. The last words belong to the father, leaving us with the question of the older son’s response.',
        'A listener can recognize an invitation to rejoice even while wondering how hard it would be to accept it.'),
      quiz(
        ['Which moment uses a first-person form in both short stories?',['The invitation after the discovery','The original loss','The explanation about heaven'],0,'Both finders tell the neighbors “I have found.”'],
        ['Why does the participle have a different ending in the second story?',['Coins have different values','The second story happens later','It agrees with the woman doing the finding'],2,'The participle describes the finder in each case.'],
        ['What does the father’s change from son to brother do?',['It introduces another missing person','It places the returned son in relation to the listener','It moves the story back to the pasture'],1,'The father asks the older son to consider someone he calls his brother.']
      ),
      reflect('Write the father’s last invitation in your own words. Which detail from the first two stories would you bring into a conversation with the older son?')
    ]),
    lesson('slow','A Word with Three Addresses','James 1:19','Check every occurrence of a short adjective in this New Testament index. See how the same quality can earn praise and criticism.','mirror','scroll',11,[
      text('A friend at the table says, “I try to be slow.” That could be welcome news if the friend has a temper. If the smoke alarm has just gone off, you might have other hopes. “Slow” is a description that invites a question. Slow to do what?',
        'Today we have a rare opportunity to finish a small word study in a single sitting. The adjective we are looking for occurs just three times in this Greek New Testament index. We can read all three in their settings.'),
      scripture('James 1:19–20',['quick to listen','slow to speak','slow to anger'],'Try the line aloud with a beat on each word that tells us how fast to go.'),
      trace('Two brakes in one sentence','James 1:19','G1021','Find a pair of identical forms. For each one, look at the little word immediately to its right. Does the same little word follow the earlier expression for quick?','The same connector follows quick and both instances of slow. English represents the rhythm with “quick to,” “slow to” and “slow to.” The repeated structure makes it easier to hear the one change of speed.'),
      word('G1021','Look for three occurrences on the chart. Two of them share an address in James. A count of occurrences can be larger than the number of distinct verses where a reader can find them.'),
      steps('Make a table with three columns',[
        ['The instruction','Write down the word that sets the pace. In this sentence you will have one entry for quick and two for slow.'],
        ['The activity','Add listening, speaking and anger in the order James gives them. Read from the first column into the second so that each pace has an object.'],
        ['The reason','Leave room for an explanation. The very next verse takes up the last item in the series. Notice which connection the author makes explicit.']
      ]),
      trace('Follow the last noun','James 1:19–20','G3709','Look at the end of the first verse and the beginning of the next. Which letters change at the end of the repeated noun?','The line about being slow to anger ends with a form in the accusative. The next begins with a form in the nominative. Anger becomes the thing James is going to make a statement about.'),
      practice('Read the explanation backwards','James 1:19–20','Read the statement about human anger first. Then supply the instruction it supports. What might you lose if you took only the line about being slow to speak?',
        'James says human anger does not produce the righteousness God desires. The statement gives weight to the call to be slow to anger.',
        'Advice about keeping quiet by itself could miss the positive direction of the passage. The first instruction also asks for a readiness to hear.'),
      heading('The third occurrence','A road outside Jerusalem'),
      trace('An unwelcome kind of slowness','Luke 24:25','G1021','Follow the changed ending on the adjective. The grammar line now says plural. Which people have been addressed? What are they slow to do?','Jesus speaks to two travelers. The adjective describes them in relation to believing what the prophets have said. James encouraged restraint in speaking. On this road a kind of slowness receives a rebuke.'),
      compare('What follows the adjective?',['A letter','James 1:19'],['A conversation','Luke 24:25'],[
        ['slow to speak','slow are your hearts to believe','The activity changes. That change makes a rule such as “slowness is always good” impossible to sustain.']
      ],'An adjective can describe a pace without deciding for us whether the pace is appropriate.'),
      evidence('Stay for the rest of the walk','Luke 24:25–27','Judge the claims with the next two verses in view. How does Jesus respond to the slowness He has named?',[
        ['He raises the question of suffering before glory.','stated','His next question puts those events in sequence.'],
        ['He refuses to give them any explanation.','out','The account describes Him explaining the Scriptures.'],
        ['We have the full list of every passage He discussed.','out','The summary gives us Moses and the Prophets and a wide sweep of Scripture. It offers no complete list.'],
        ['One traveler understood the explanation faster than the other.','open','The two travelers are addressed together. No comparison of their speed appears.']
      ],'The story gives us a teacher who continues talking with the people who have been slow to believe.'),
      callout('A completed search still has limits','Three occurrences of one adjective in this index make a manageable project. A study of patience, anger or belief would have to include many other words and scenes. Define the question before you report what you have finished.','key'),
      quiz(
        ['How many distinct verses hold the three occurrences we studied?',['One','Two','Three'],1,'James contains two in one verse and Luke contains one in another.'],
        ['Which word from the end of the instruction becomes the subject of an explanation?',['Quick','Speak','Anger'],2,'The noun changes its form and its job as the sentence continues.'],
        ['What decides whether slowness is welcomed in the passages?',['What people are slow to do','The length of the word','The position of the book in the Bible'],0,'Speech, anger and belief give the adjective very different settings.']
      ),
      reflect('Choose a quality people often praise. Write two short sentences in which the quality has different effects. Which words around it did the most work?')
    ]),
    lesson('joy','Rejoice, All of You','Philippians 4:4','Find a command hiding in plain sight. Ask how many people are supposed to hear it.','gathering','dawn',10,[
      text('A conductor lifts one hand, meets the eyes of a singer and says, “Come in here.” The other singers wait. The conductor repeats the words while looking around the whole choir, and the room fills with music. In English you often need to see the gesture to work out who is being asked to sing.',
        'A letter can address a group with a verb that carries a clue to the number of listeners. Today a very short line from Philippians lets us see it twice.'),
      scripture('Philippians 4:4',['Rejoice'],'First say it to one friend. Then imagine a full room listening to the letter.'),
      trace('The same invitation twice','Philippians 4:4','G5463','Choose Letters. Match the first and last words, allowing for a capital at the start of the sentence. Tap either match and find the words imperative and plural.','The form addresses more than one person. A writer can use an imperative to urge a group to do something. The English command “rejoice” could be spoken to one person or a whole room. Here a Greek ending helps us picture the room.'),
      cards('Read the grammar line in small pieces',[
        ['Second person','The speaker is addressing someone. Imagine the word “you.”','Philippians 4:4'],
        ['Plural','More than one person is included in that address. Try saying “all of you.”','Philippians 4:4'],
        ['Imperative','Read it as a call to do something. The speaker is asking the listeners to respond.','Philippians 4:4']
      ]),
      text('Adding “all of you” to our rehearsal makes the number of listeners audible in English. You have supplied those words to bring out a feature of the Greek verb. They are a reading aid. Keep a distinction between your rehearsal and the wording of the Bible you are quoting.'),
      practice('Who else is in the room?','Philippians 4:1–5','Make a list of people mentioned before the repeated invitation. Who is asked for help? How might the plural command sound to a group in which two people have been urged to agree?',
        'Paul speaks with affection to the whole group. He names Euodia and Syntyche, asks a trusted companion to help and mentions fellow workers. Both women have worked beside him for the gospel.',
        'When we hear “rejoice” after those lines, the request has a community around it. Any account of what the disagreement involved would go beyond what these lines tell us.'),
      trace('Find an earlier rehearsal','Philippians 3:1','G5463','Locate the same form before a line about writing the same things again. What reason does the writer give for repeating himself?','Paul describes repetition as a safeguard for the recipients. The opening invitation of this chapter prepares us to hear the doubled command a little later.'),
      compare('What stays the same?',['An earlier page','Philippians 3:1'],['The repeated line','Philippians 4:4'],[
        ['rejoice in the Lord','Rejoice in the Lord','The invitation has a setting in both lines.'],
        ['the same things to you again','I will say it again','The writer draws attention to his own willingness to repeat an instruction.']
      ],'The later line adds “always.” A small comparison can make a familiar emphasis stand out again.'),
      heading('Hear both sides of the exchange','The writer joins in'),
      trace('The speaker changes','Philippians 2:17–18','G5463','Select the two forms of our verb. There are also longer relatives nearby. Check the labels before deciding which ones belong to this entry.','The first form speaks about the writer himself. The second addresses the listeners. The longer related verbs express rejoicing with someone. A group is being invited into a joy the writer says he shares.'),
      scripture('Philippians 2:17–18',['I am glad','you too should be glad'],'Read both clauses as a conversation. Give the first to the writer and the second to a friend bringing the letter.'),
      decision('Carry a line to a friend','A friend has just received difficult news. Before you choose what to say, read one more sentence from Paul in [[Romans 12:15]]. What would you let that line add?',[
        ['Make room for shared grief','Romans 12:15','The second half of the line makes weeping with another person a genuine expression of fellowship.'],
        ['Assume tears mean failure','Philippians 3:18','The writer of these invitations to joy can also speak of his own tears.'],
        ['Ask what kind of company would help','Romans 12:15','A real conversation lets you learn whether a friend wants to celebrate, grieve or simply have company. This is an application you might make from the instruction.']
      ],'A plural invitation is worth hearing alongside other ways a community is called to accompany one another.'),
      quiz(
        ['Which detail tells you more than one person is addressed?',['The plural form','A capital letter','The English exclamation mark'],0,'The Greek form marks a plural address.'],
        ['Why does the earlier page mention repeating things?',['The writer lost his first copy','He sees it as a safeguard for the readers','He wants to keep the letter short'],1,'The reason is given just after the invitation to rejoice.'],
        ['What do the two short forms in chapter two let us hear?',['Two different towns','A change of destination','A movement from the writer to the listeners'],2,'Paul says he is glad and invites them to be glad with him.']
      ),
      reflect('Write the repeated invitation as a line to be read aloud to a whole community. Then add a stage direction that makes room for someone who arrived in grief.')
    ]),
    lesson('love','An Entry for Love','1 John 4:7','Sort a family of related words in a letter. Then take a closer look at a familiar line from a wedding reading.','courtyard','garden',11,[
      text('On a table are three cards. One says “beloved,” another “love one another” and the third “love comes from God.” Your task is to file these in a dictionary. Would you put them all on one page? What could you find more easily if you made three entries?',
        'Greek gives us the chance to do both kinds of work. We can hear an echo among several expressions and we can keep the pieces distinct. Try the experiment with the opening of a paragraph in First John.'),
      scripture('1 John 4:7–8',['Beloved','let us love one another','God is love'],'Listen to the first sound, then the invitation and finally the statement about God.'),
      trace('Find the noun','1 John 4:7–8','G0026','Choose Romanized. Several words start with similar letters. Look for a noun near a statement about where love comes from and a noun near the end of the second verse.','The noun appears once in each verse. In one sentence we hear where love comes from. In the other we hear the statement “God is love.” The echoes around these nouns belong to other entries.'),
      trace('Find the verb','1 John 4:7–8','G0025','Start again with the same two verses. Find the invitation to love and the forms describing a person who loves or fails to love.','This time the search returns three forms. The opening appeal includes the speaker in the call to love one another. The other two forms describe people by their relation to that action.'),
      word('G0026','This is the noun we found twice. Open the entry and compare some of its settings. What kind of details would you need before you could describe love as it is pictured in this letter?'),
      text('There is another related word at the very beginning. It is a way of addressing the people who receive the letter. The English “Beloved” lets us hear the connection to the command that follows. The people asked to love are themselves addressed as loved.'),
      observe('How does the letter make love visible?','1 John 4:9–10','Look for the person who acts, what He sends, the life intended for others and the direction in which love begins.',[
        ['God sent','God is the subject of the action in the explanation.'],
        ['His one and only Son','The explanation names someone sent into the world.'],
        ['that we might live through Him','The intended effect concerns the lives of those addressed.'],
        ['He loved us','The next line locates the initiative in God.']
      ],'The writer can give an account of love by telling us who did what for whom. That story has more shape than a single English equivalent in an index.'),
      heading('A second count','A letter to Corinth'),
      scripture('1 Corinthians 13:4',['Love is patient','love is kind'],'How many times do you hear the noun in this English line?'),
      trace('Count the printed nouns','1 Corinthians 13:4','G0026','Choose Letters. Find every full form of the noun in the displayed Greek line. Compare your total with the English count.','There are three printed occurrences here. The English translation gives us two explicit uses of “love” and continues with “it.” The reader still knows the subject of the later statements.'),
      callout('A count needs an address','Say which passage and which edition you counted. A translator can repeat a noun, supply a pronoun or let a verb carry an understood subject. Editions can also differ in the wording of a line. A count in the displayed text is a checkable claim.','caution'),
      compare('Put the descriptions in conversation',['A direction','1 John 4:7'],['A portrait','1 Corinthians 13:4'],[
        ['love one another','Love is patient','One letter names the people toward whom an action is directed. The other gives a description that could be observed in how one person treats another.'],
        ['love comes from God','love is kind','A statement about the source of love and a description of its conduct answer different questions.']
      ],'Try giving an example of patience in a setting where a person has a good reason to be frustrated. Then ask what the opening address in First John might add to that setting.'),
      practice('Test an impressive gift','1 Corinthians 13:1–3','List three impressive things the speaker imagines doing. What is still possible in each imaginary situation? Which result would surprise you most?',
        'The speaker can imagine extraordinary speech, insight, faith and costly giving alongside an absence of love. Even a large public act leaves the question of love open.',
        'Read the next few lines to look for kinds of conduct a crowd might never applaud.'),
      quiz(
        ['How many entries did we distinguish at the beginning of First John’s appeal?',['Three, for an address, a verb and a noun','One for every verse','Only one for the entire family'],0,'The words are related and do different work.'],
        ['What makes the description of love concrete in the next lines?',['The shapes of the letters','An account of God sending His Son','The total number of words'],1,'The writer tells us what God did and for whom.'],
        ['Why can a translation have a different count of the noun?',['English has no nouns','Every repeated word disappears','A pronoun can keep the same subject in view'],2,'The English line in Corinthians uses “it” as the description continues.']
      ),
      reflect('Make a three-line note for a friend. Begin with how the readers are addressed, continue with the action they are invited to take and finish with the account of love the writer gives.')
    ]),
    lesson('believe','The Reader Enters the Story','John 20:31','Build a word study of your own. Follow a verb from a father on the road to a locked room and beyond the page.','tomb','dawn',12,[
      text('A man walks home because of something Jesus has said. A disciple steps inside an empty tomb. A second disciple, absent at a crucial moment, wants to see for himself. Then a writer turns to the people holding the book.',
        'For your last investigation you will follow a verb across four scenes in John. Keep a small record of each discovery. Give yourself room for a form on the page, its English rendering, the person involved and one question.'),
      scripture('John 4:50–53',['took Jesus at His word','his household believed'],'Start on familiar ground. You have seen the noun in the father’s first response.'),
      trace('Find a belief hidden in English','John 4:50','G4100','Choose Glosses. Find the action the man takes in response to Jesus’ word. Then hide the labels and draw the ending of the form in your notes.','The translation says the man took Jesus at His word. The verb behind this expression belongs to the entry for believing or trusting. A search for the exact English word “believed” could miss this occurrence.'),
      trace('Look inside the tomb','John 20:8','G4100','Try Letters alone. Look for the shape you just drew. Locate it in relation to the word for seeing.','The same form comes at the end of this verse. The disciple sees and believes. The next line will place a limit on what we should assume about the disciples’ understanding at this point.'),
      evidence('What has been understood?','John 20:8–9','Read both verses closely. If someone tells you the disciple now understands everything, what can you check?',[
        ['The other disciple enters the tomb.','stated','He arrived first and then went in.'],
        ['The disciples already understand from Scripture that Jesus must rise.','out','The next verse explicitly says they did not yet understand this.'],
        ['The writer tells us every thought the disciple has at that instant.','out','The line reports seeing and believing, followed by a qualification. An exhaustive account of his thoughts is absent.'],
        ['The disciple repeats a particular psalm to himself inside the tomb.','open','The passage gives us no account of a private recitation.']
      ],'The short line about belief and the next sentence both belong in the study. Keep them together.'),
      heading('A person who was away','The locked room'),
      observe('Track the witnesses','John 20:24–26','Mark the absence, the report, Thomas’s condition for believing and the new circumstance when the disciples meet again.',[
        ['was not with the disciples','Thomas has missed an encounter the others can describe.'],
        ['We have seen the Lord','They give a first-person report.'],
        ['Unless I see the nail marks','Thomas states what he wants to see for himself.'],
        ['Thomas was with them','The narrator quietly reverses the earlier description.']
      ],'The story brings together the words of witnesses and the problem of being absent when something happened.'),
      scripture('John 20:27–29',['My Lord and my God','those who have not seen'],'Listen for a change from the person in front of Jesus to people outside the room.'),
      trace('Two forms and two audiences','John 20:29','G4100','Find the two forms of believing. Inspect the one connected to “you” and the one that describes a group. Who is in a position to see?','The first form addresses Thomas directly in the singular. The second is a plural participle. The blessing describes people who have believed without seeing. Readers who have received someone else’s testimony can recognize their own situation here.'),
      trace('Now find the readers','John 20:31','G4100','Find another pair of forms. Look at the grammar of the first one. Is the writer addressing a single person? What does the second occurrence lead toward?','The first form addresses readers in the plural. The second brings believing into relation with having life in the name of Jesus. A letter at the end of a form can help us hear the change from one disciple to many readers.'),
      compare('The reach of a written sign',['The reply to Thomas','John 20:29'],['The writer’s purpose','John 20:30–31'],[
        ['have not seen','are written','The people outside the room have a way to encounter a selection of the signs.'],
        ['have believed','may believe','The reply and the statement of purpose share language about believing. The final line adds an explicit statement about who Jesus is.']
      ],'The writer acknowledges selection. We have a reason to ask what these particular signs have been chosen to show.'),
      practice('Build a note another person can check','John 20:30–31','Set two translations beside each other in the reader. Copy their wording for the two verbs about believing. Then add the earlier example about the man going home. What would your search have missed if you had searched only one English form?',
        'A good note gives the translation names, the verses, a word or phrase from each and the question you used to connect them. Show how the father’s response becomes visible when you use the Greek entry.',
        'Keep the claim small enough to test. You have looked at several scenes in one book. Another investigation could ask how a different writer uses the same verb.'),
      cards('Take the method with you',[
        ['One spelling, one meaning?','Check the sentence and the person doing the action. An identical form can occur in very different scenes.','John 4:50'],
        ['One entry, one spelling?','Compare the two forms associated with the reply to Thomas. A single entry can gather several forms.','John 20:29'],
        ['One English search, every occurrence?','Try a search by entry, then read each result in context. Look for places where a whole expression carries the sense.','John 20:31']
      ]),
      quiz(
        ['Which English expression contains the verb we followed in the father’s story?',['Took Jesus at His word','Was still on the way','Inquired as to the hour'],0,'The phrase describes the father’s trust before the report from home.'],
        ['Where does the writer give us a limit to the disciples’ understanding?',['At the wedding in Cana','In the verse after the disciple enters the tomb','Only in the last sentence of the book'],1,'The statement about Scripture comes immediately after the report of seeing and believing.'],
        ['What brings the readers into the study at the end?',['A list of all the towns','A date in the margin','A plural address and a purpose for writing'],2,'The signs have been written for people to believe and have life.']
      ),
      reflect('Write your finished note for someone who has never studied Greek. Give the person a verse to open, a form to find and a question they could answer from the next line. What would you want to study with them next?')
    ])
  ]
};
