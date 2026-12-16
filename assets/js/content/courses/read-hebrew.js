import {text,heading,scripture,callout,word,trace,practice,observe,evidence,decision,arrange,journey,voices,gallery,steps,thread,compare,cards,timeline,layers,quiz,reflect,lesson} from '../workshop.js';

export default {

  id:'read-hebrew',title:'First Steps in Biblical Hebrew',
  subtitle:'Begin on the right. Find light in Genesis, hear a child answer in the dark and catch a word that almost slips past in Ruth.',
  description:'An introduction for people who have never read the Hebrew alphabet. Learn to follow a line, compare the shapes of words and use an interlinear with care. Each of eight small investigations starts with a question you can check in the text. The goal is to recognize a few forms and ask better questions about a translation.',
  level:'Foundations',art:'scrolls',glyph:'quill',color:'gold',
  outcomes:[
    'Follow the reading direction and recognize the same written form twice',
    'Use a transliteration, a short gloss and a dictionary entry for different purposes',
    'Recognize how an attached piece can change the shape of a Hebrew word',
    'Check the force of a familiar expression in a conversation',
    'Make a short comparison of two translations and defend it with a detail from the passage'
  ],
  lessons:[
    lesson('light','Begin on the Right','Genesis 1:3','One line. Six pieces. See how far you can get before you open a dictionary.','first-light','light',10,[
      text('Someone has covered nearly every word on a page and left two little windows. In one you can see God commanding the light to appear. In the other you can see what happens next. How much Hebrew would you need to tell if the same word appears in both windows?',
        'You could start with a pencil and a good eye. By the end of this lesson you will be able to make a modest claim about a sentence in Hebrew and point to the pieces that support it. Leave the problem of translating the whole sentence for another day.'),
      scripture('Genesis 1:3',['Let there be light','and there was light'],'Let the last two phrases make a pair.'),
      steps('Get your bearings',[
        ['Direction','Begin at the right edge of a Hebrew line. Work toward the left. When you get to the end, drop down to the right edge of the next line. The small verse number marks your starting point. The English instructions still run from left to right.'],
        ['Letters','The large forms are Hebrew letters. Many of the tiny marks alongside them help you read vowels. For this first search, compare the big shapes and then the little details. The short line joining two printed words does not need a box of its own.'],
        ['A second script','Romanized shows a way to write the sounds using familiar letters. Your eyes run left to right inside each of these smaller labels. Follow the Hebrew order from one box to the next.']
      ]),
      trace('A word in two windows','Genesis 1:3','H0216','Look at the example in the colored band. Find a copy within the speech and another after it. Try Letters first. Switch to Romanized for a clue.','The same little word for light closes the command and the result. The narrator lets the word we have just heard in God’s speech appear again, on the other side of the boundary between speech and event.'),
      text('A moment ago you did three different things. You noticed an exact repetition. You used an English Bible to locate a boundary between speakers. Then you asked about the effect of putting those two occurrences so close together. The third step is interpretation. A careful reader can always go back and check the steps that came before it.'),
      heading('The word picks up a passenger','Second pass'),
      trace('Follow light into the next line','Genesis 1:4','H0216','Start with the end of the word. The beginning, on the right, has changed. Turn on Glosses and see which little English word has joined the label.','Both examples now mean “the light.” A form of the Hebrew article is attached at the beginning. The English word “the” needs a space in our writing. A Hebrew reader can find that information inside the same written unit as light.'),
      callout('Three aids with three jobs','A <strong>transliteration</strong> shows a spelling in another script. A <strong>gloss</strong> gives a short pointer to meaning. A <strong>translation</strong> gives you a reading of the sentence. One may help you check another. A row of glosses alone can sound very strange as an English sentence.','key'),
      practice('Check the handoff','Genesis 1:3–5','Read the three verses out loud. Who uses the word “light” first? Who tells us that it is good? Who supplies a name for it?',
        'God commands. The narrator reports what appears and tells us how God sees it. God then calls the light day.',
        'Try a second reading. Pause after the command, the report and the naming. A tiny repeated word helps you follow a series of quite different actions.'),
      text('There is one more change in the last line. You can find it before you know what the extra letters mean. Look for a familiar ending in a new place. A pencil on a printed page would be enough for that much. The word tags let you test your hunch.'),
      trace('An unfamiliar beginning','Genesis 1:5','H0216','Find the form associated with the name “day.” Check the nearby word for darkness. Look for a similarity in the way the two phrases begin.','The naming construction uses a small piece before each of the two things being named. English can say “called the light day” without translating each piece separately.'),
      cards('Teach a friend the controls',[
        ['I want to know if the shapes match.','Choose Letters. Begin on the right for Hebrew.','Genesis 1:3'],
        ['I want to follow the sounds in familiar letters.','Choose Romanized. Conventions for the spelling can differ from book to book.','Genesis 1:4'],
        ['I want to hear what the sentence means.','Read the whole verse in a translation. Check it against the details you found in the boxes.','Genesis 1:5']
      ]),
      quiz(
        ['Where do you start the next line of Hebrew?',['At its left edge','At its right edge','At the longest word'],1,'Lines go from right to left, top to bottom.'],
        ['What happens to the word for light between verses three and four?',['It picks up a form of the article','It changes to a new word for darkness','It occurs only in the English translation'],0,'In verse four, “the” is represented by a small addition at the beginning of the word.'],
        ['Which claim would take more evidence than we have collected?',['There is a repeated form','The story moves from command to result','Every use of light in Hebrew refers to this event'],2,'We have studied one short scene. Another writer may use the same word in a different way.']
      ),
      reflect('Write a one-sentence observation you could show someone who has never read Hebrew. Then add a question about the effect of that repetition on a listener.')
    ]),
    lesson('land','Leave Your Land for a Land','Genesis 12:1','Use a map, two English nouns and the bookends of a single Hebrew word to follow Abram.','road','dust',11,[
      text('Fold a page in half. On one side write the name of a place you once left. On the other put the name of the place where you arrived. Now imagine you had been able to fill in only the first half when you set out.',
        'Abram hears a call with a very full description of what he must leave. The destination gets a different kind of description. Notice what the speaker knows and what the traveler still has to take on trust.'),
      scripture('Genesis 12:1',['your country','the land I will show you'],'Two ends of one journey.'),
      decision('What would you print twice?','You have a narrow column for an English translation. Which line would you draft first?',[
        ['“Leave your land … go to the land”','Genesis 12:1','You gain an echo. The same noun holds the two halves of the sentence together. A reader may begin to wonder what will make the second place home.'],
        ['“Leave your country … go to the land”','Genesis 12:1','You help an English speaker hear the familiarity of the place Abram knows. You also leave room for the new place to be less defined. The echo is harder to catch.'],
        ['“Leave your farm … go to your new farm”','Genesis 12:1','That would be surprisingly specific. The line gives us a household and a land. It supplies no boundaries for a farm at either end.']
      ],'Translation involves a series of choices about what an English reader most needs to hear. Sometimes a note can carry the echo the main line gives up.'),
      trace('Find both ends','Genesis 12:1','H0776G','Turn on Glosses. One box mentions land near the instruction to go. Find the other near the destination. Compare the beginnings and endings of the two forms.','The first gloss breaks into “from,” “land” and “your.” A single written word can carry all three. The other form has the article we met with light. Both link to the same dictionary entry.'),
      steps('Take the first word apart',[
        ['At the beginning','The front of the form, on the right, gives the idea “from.” In this line it is part of an instruction to go away from a place.'],
        ['In the middle','The noun carries the idea of land. A change in vowels or the shape of an ending can make a familiar word hard to recognize. Check the linked entry to confirm your guess.'],
        ['At the end','The ending tells us whose country it is. A piece attached at the end of a word is called a suffix. English normally says “your” before the noun.']
      ]),
      text('The little pieces account for a great deal of the difference between the two shapes. Even your English decision about word order is part of reading. If you spoke the first gloss straight across as “from land your,” a friend would probably understand you and still ask for a smoother sentence.'),
      journey('promise',2,'Supply a name for the blank','Follow the route to the stop near Shechem. When does the story supply the name Canaan? Who is already present in the land?','By the time we reach the oak, an unnamed destination has a name and inhabitants. The promise to Abram’s offspring is made in a place where others are already living.'),
      trace('One place from two angles','Genesis 12:6–7','H0776G','Try Romanized. Locate the matching forms that describe where someone is. Find the shorter form inside the promise.','Two forms with the same beginning describe Abram passing through the land and the Canaanites being in the land. God then speaks of “this land.” The story has put the traveler, the inhabitants and the promise on the same ground.'),
      compare('How much space does the word cover?',['The beginning','Genesis 1:1'],['An arrival','Genesis 12:5'],[
        ['the earth','the land of Canaan','One English rendering takes in the world under the heavens. The other describes a particular destination. The shared entry for land allows both uses.']
      ],'A list of meanings is a set of possibilities. The surrounding words help us decide which one fits. Try putting “the land of Canaan” into the first line of Genesis and hear how much you would have added.'),
      practice('Renew the experiment','Genesis 13:14–15','Sketch the view from the place where Abram stands. Give a reason for drawing a landscape instead of a globe. What does God ask him to do?',
        'The speech directs his eyes in four directions from where he is standing. “All the land that you see” connects the promise to that view.',
        'The repetition has grown. A place he left, a place he reached and a place he can see each give the noun a slightly different job.'),
      callout('An honest footnote','Try this short note under the first verse. “The Hebrew uses the same noun for the country Abram leaves and the land he is to see.” It reports something specific, leaves the choice of English visible and gives the reader a way back to the sentence.','context'),
      quiz(
        ['How does the first land word carry the idea of “your”?',['By a separate name for Abram','By its position after the verb alone','By an attached ending'],2,'That ending is a suffix.'],
        ['Which pair shares a dictionary entry in the call?',['Country and land','Household and land','Kindred and show'],0,'The English varies the noun across the two halves of the call.'],
        ['What helps you decide how much land is meant in the arrival scene?',['The length of the word','The name Canaan and the places around it','The order of definitions in a dictionary'],1,'The geography of the journey narrows the sense.']
      ),
      reflect('Draft your own rendering of the two ends of the call. Add a note explaining one thing your English makes easy to hear and one detail a reader might miss.')
    ]),
    lesson('good','Good for What?','Genesis 2:9','Find the same spelling doing two jobs in the garden. Learn when to question a search result.','orchard','garden',10,[
      text('An apple might be good for a pie. A child may be learning the difference between good and evil. If a dictionary gave you a list of every sentence in which I used “good,” how would you sort the pile?',
        'Genesis puts two such uses very close together. We will take an English word we recognize, then look at the choices a human editor has already made behind the buttons in a word study.'),
      observe('Read the garden inventory','Genesis 2:9','Select one phrase about the appearance of the trees, one about their use and one about knowledge.',[
        ['pleasing to the eye','A tree can be a delight to look at. The sentence credits the growth of these trees to the LORD God.'],
        ['good for food','These words say something about the use of the trees. “For food” makes the kind of goodness quite specific.'],
        ['knowledge of good and evil','Good is now paired with its opposite inside the name of a tree. We have stopped listing the qualities of edible fruit.']
      ],'In one verse an English reader can hear two uses already. Take that observation with you into the Hebrew.'),
      trace('The form beside food','Genesis 2:9','H2896A','Use Glosses. Two boxes contain a form of “good.” Tap both. Which one belongs to the entry in the band? Look at the last letter of its reference number.','The form with “and” at the front describes the trees as good for food. In this index it is grouped under an adjective. The second “good” belongs to a different subdivision of the same number.'),
      trace('The form beside evil','Genesis 2:9','H2896B','Now start near the end of the verse. Find the entry paired with evil. Look back at the earlier occurrence and mentally set aside the small addition for “and.”','The core spelling is the same. In this pair the editor has grouped “good” with noun uses. The letter at the end of the dictionary code helps distinguish the groups. You will search a different set of verses if you open this entry.'),
      callout('Who supplied the numbers?','The codes belong to modern reference tools. They do not form part of the Hebrew sentence. Dividing a list into finer groups takes judgment. A grammatical tag, a dictionary classification and your reading of the sentence can sometimes point in different directions.','caution'),
      text('Suppose a friend opens the first entry, sees only one of these occurrences and concludes that the verse contains only one possible echo of the word. You can now show your friend how to check. Read the whole line, inspect the other entry and explain how the two expressions function. That is a much better argument than pointing to a total in a chart.'),
      heading('Read the neighbors','A second experiment'),
      trace('An enthusiastic verdict','Genesis 1:31','H2896A','Try Letters. Find the short familiar form near the middle. Inspect the word immediately after it, to its left, to see how strongly the verdict is expressed.','The next word intensifies the evaluation. God looks over all that He has made. The translation gives us “very good.”'),
      trace('An unexpected verdict','Genesis 2:18','H2896A','Look near the beginning of the speech. Which short word comes just before this occurrence of good?','A negative word on the right changes what we hear. The focus is the man being alone. A reader who collects the word good while skipping its neighbor will reverse the point of the line.'),
      evidence('How wide is the criticism?','Genesis 2:18','Test three summaries against this one verse. Notice exactly what the negative statement describes.',[
        ['God addresses the man’s being alone.','stated','The first sentence names that condition directly.'],
        ['The man asks for help before God speaks.','open','We are given the words of the LORD God here. This verse gives us no request from the man.'],
        ['God declares that being alone is good for this man.','out','The small negative word rules that reading out.']
      ],'It is possible to give the same care to the extent of a claim as to the spelling of a word.'),
      compare('What has changed in the next scene?',['The gift','Genesis 2:9'],['The reach','Genesis 3:6'],[
        ['good for food','good for food','An attractive description from the garden inventory returns as the woman considers a particular tree.'],
        ['pleasing to the eye','pleasing to the eyes','The eye is again involved. In the second passage we follow the evaluation through to an action.']
      ],'Read the command in [[Genesis 2:16–17]] between these two lines. The relation of the tree to the command matters even when the fruit looks desirable.'),
      practice('Report a result that can be checked','Genesis 2:9','Make a short index card for the two uses of good in this verse. Write a short phrase beside each and give a reason for keeping both on your card.',
        '“Good for food” describes a quality. “Good and evil” names a pair within the expression about knowledge. The visible echo is worth recording even when an index separates the entries.'),
      quiz(
        ['Which detail explains the difference between the two English uses in the garden inventory?',['The length of the verse','The words beside each occurrence','A number printed in the margin'],1,'The phrases about food and evil give the word different jobs.'],
        ['What does a final letter on a dictionary code indicate in this activity?',['An editorial subdivision','A sound at the end of the Hebrew word','The first letter of the translator’s name'],0,'The code is a modern convention.'],
        ['Which item changes the verdict about being alone?',['The word for man','The title of God','The short negative before good'],2,'Searching for the adjective alone could miss the force of the sentence.']
      ),
      reflect('If a search gave you a surprising count for a familiar word, which two things would you check before sharing the number? Use the garden example in your answer.')
    ]),
    lesson('here','Two Ways to Say Here','Genesis 22:7','Follow a father’s answer across a difficult story, then turn toward a bush in the wilderness.','fire','fire',11,[
      text('A child calls from the next room. You answer, “I’m here.” The child calls again. This time you put down what you are holding, cross the room and answer, “I’m here.” On a recording the sentences might sound identical. From inside the room they are different experiences.',
        'We are going to listen closely to an answer that turns up three times in a deeply troubling scene. The story includes a command that puts a child in danger. We will keep the child’s voice in the conversation as we go.'),
      scripture('Genesis 22:1–2',['tested Abraham','Here I am'],'The narrator supplies information before Abraham knows what God will ask.'),
      trace('Notice the last box','Genesis 22:1','H2009','Start at the right and follow the verse all the way through Abraham’s reply. Look for the single form that carries his whole answer.','The dictionary form draws attention to something. In the reply an ending brings the speaker himself into view. The result sounds roughly like “hineni.” English can express the reply in three words.'),
      text('A literal pointer such as “look” or “behold” can help us recognize a family resemblance among forms. You would need more information to make that pointer sound like a natural reply to a person who has just called your name.'),
      scripture('Genesis 22:7–8',['Here I am, my son','The fire and the wood are here'],'Let the two voices have different rhythms.'),
      trace('An answer and an inventory','Genesis 22:7','H2009','Find two related pointers. Which one includes the speaker? Which one brings the objects Isaac can see into the conversation?','Abraham answers his son with the longer form. Isaac uses a shorter one before mentioning the fire and the wood. English uses “here” in both places. The first points to a person responding, the second to things present in the scene.'),
      practice('Take Isaac seriously','Genesis 22:7–8','Say Isaac’s question using only the things he names. Now read Abraham’s answer. Which part of the inventory does the answer address? What does the narrator say about the next stretch of the walk?',
        'Isaac knows that the fire and the wood are present and the lamb is missing. Abraham says God will provide. The next line has them walking on together.',
        'The reader knows more about the danger than Isaac has said. Hearing the boy ask his question makes the cost of that difference hard to ignore.'),
      trace('An interruption','Genesis 22:11','H2009','Try Letters alone. Find the same reply you met at the start. What did the caller do twice immediately before Abraham answered?','The call doubles Abraham’s name. A reply already addressed to God and to Isaac comes a third time. The angel is about to tell Abraham to stop.'),
      scripture('Genesis 22:12–13',[],'Let the interruption and the provision stand together.'),
      arrange('Keep the three replies distinct','Set each exchange in the order of the story. Use the identity of the caller as your guide.',[
        ['God begins the test','Genesis 22:1','The first answer comes before the content of the command.'],
        ['A son addresses his father','Genesis 22:7','Abraham includes the words “my son.” The boy has a question.'],
        ['A messenger calls from heaven','Genesis 22:11','The doubled name signals an urgent interruption. Hearing this call preserves the life of the boy.']
      ],'The same reply keeps a relationship open to more than one voice. A dictionary by itself cannot tell us how each moment feels.'),
      compare('A second doubled name',['On the mountain','Genesis 22:11'],['At the bush','Exodus 3:4'],[
        ['Abraham, Abraham','Moses, Moses','The speaker repeats a name in both scenes.'],
        ['Here I am','Here I am','Each person answers. What follows in one story interrupts an action. What follows in the other begins a much longer conversation.']
      ],'Moses is listening before he knows about Pharaoh. Follow the story to his first objection.'),
      evidence('Does an answer settle everything?','Exodus 3:10–12','Test each statement against the exchange that follows the call at the bush.',[
        ['Moses asks who he is to go to Pharaoh.','stated','The question follows the commission immediately.'],
        ['God withdraws the commission at this point.','out','God promises to be with Moses and talks about what will happen after the people leave.'],
        ['Moses already knows how every difficulty will be resolved.','open','The text supplies a question, a promise and a sign. We have no complete picture of what he expects.']
      ],'An answer to a call can begin a hard conversation. We would do a disservice to Moses if we let a single reply speak for every turn that follows.'),
      quiz(
        ['Who uses the shorter pointer when naming things that are present?',['Isaac','Abraham','The angel'],0,'The boy lists the fire and wood before asking about the lamb.'],
        ['What helps the longer form refer to the person answering?',['A second verse number','A repeated name inside the word','An attached ending'],2,'The longer reply points to the speaker.'],
        ['What happens immediately after the third reply by Abraham?',['Isaac asks his question','The messenger tells him to stop','The journey begins'],1,'Knowing the speaker and the next line helps us hear the urgency of this exchange.']
      ),
      reflect('Write three short stage directions for Abraham’s identical reply. Mark which details come from the text and which are choices you made as a reader.')
    ]),
    lesson('hear','Who Is Listening?','Deuteronomy 6:4','Read an invitation to Israel, then lean close to hear a boy answer in the dark.','lamps','fire',11,[
      text('A teacher has just finished explaining how to get home before the road floods. The students begin talking about their evening plans. The teacher asks, “Did you hear me?” One of the students replies, “Every word.” You probably want to know which road they take.',
        '“Hear” can invite a response. Today we will put three scenes side by side and pay attention to the kind of response each invites. We will also try a risky claim about the Hebrew word and see if it survives the third scene.'),
      scripture('Deuteronomy 6:3–5',['Hear, O Israel','all your heart'],'Make a small pause each time the call begins again.'),
      trace('Find the opening beat','Deuteronomy 6:3–4','H8085G','Start on the right of each verse. Each starts with a call to Israel. Locate the two forms that belong to our word. Is the second longer or shorter?','The shorter form at the beginning of verse four is often written “Shema.” That opening word gives a beloved Jewish prayer its name. The command addresses Israel directly.'),
      text('In one verse the call is followed by instructions about observing the commands. In the next, what Israel hears is a declaration about the LORD. Listen to the next few lines as a description of the life that might grow out of hearing this.'),
      observe('Where does the teaching live?','Deuteronomy 6:6–7','Find the place the words are to be kept, the people who are to be taught and two different positions the teacher might be in.',[
        ['upon your hearts','The speaker begins with the people who receive these words.'],
        ['your children','A new generation enters the picture.'],
        ['sit at home','There is a stationary, ordinary place for the conversation.'],
        ['walk along the road','The instruction can go with a family on the move.']
      ],'The pair at the end of the verse extends the picture across the day, from lying down to getting up.'),
      heading('A voice someone almost misses','Shiloh at night'),
      scripture('1 Samuel 3:4–8',[],'Count how often Samuel crosses the room to the wrong person.'),
      trace('The lesson and the reply','1 Samuel 3:9–10','H8085G','Follow Eli’s instruction and Samuel’s reply. Use Glosses if you need them. Can you identify the same listening form in the two lines?','In the first line an older man gives a boy the words to say. In the second the boy uses them. The simple repetition of the form for listening connects a lesson with its first use.'),
      compare('Check an apparent quotation',['Eli’s instruction','1 Samuel 3:9'],['The boy’s reply','1 Samuel 3:10'],[
        ['Speak, LORD','Speak','In this text the reply is a little shorter. Samuel leaves out the direct address that followed “Speak” in Eli’s instruction.'],
        ['Your servant is listening','Your servant is listening','This part of the instruction comes through intact.']
      ],'We can hear the difference. An explanation of Samuel’s motive for the shorter wording would need evidence beyond the change itself.'),
      practice('What did hearing cost?','1 Samuel 3:15–18','Keep reading through the morning. Describe something Samuel does with the message, then something he feels about doing it.',
        'The boy is afraid to tell the vision. When Eli presses him he reports everything. The words went to a particular listener who mattered to Samuel.',
        'His answer in the night opens into a difficult responsibility when the doors open in the morning.'),
      text('Now try a strong rule. Suppose someone tells you that whenever this Hebrew verb occurs, it must mean that the hearer has obeyed. Think of a scene in which people hear clearly and respond in another way.'),
      trace('Test the rule in Eden','Genesis 3:8','H8085G','Find the form associated with the voice in the garden. Read the rest of the line in English and name the action that follows the sound.','The man and his wife hear and hide. The scene describes an awareness of sound. We would need a great many additions to make the word here say that they carried out a command.'),
      callout('Listen to the whole exchange','A call can ask for attentive obedience. A report of hearing can tell us a sound reached someone. Use the surrounding speech and the next action to explain what hearing involves each time.','key'),
      quiz(
        ['What gives the Shema its familiar name?',['A place on the road','The opening command to hear','The number of people present'],1,'The opening word in Deuteronomy six, verse four gives the prayer its name.'],
        ['Which phrase is shared by Eli’s proposed answer and Samuel’s reply?',['Your servant is listening','I did not call','Here I am, my son'],0,'The shared wording lets the reader hear Samuel putting his lesson into practice.'],
        ['What does the garden scene show about a dictionary rule?',['Hiding always means listening','A word can have only one English translation','The surrounding action matters for its sense'],2,'The couple hear a sound and hide. Hearing can be reported without implying obedience.']
      ),
      reflect('Imagine Eli explaining to a friend how he knew Samuel had listened. Give him two lines, one from the night and one from the morning. What could the second line add?')
    ]),
    lesson('return','Which Way Is Back?','Ruth 1:10','Draw two arrows on a map. Listen to the travelers use the same verb for opposite journeys.','harvest','dust',13,[
      text('The train doors open. A traveler steps out and says, “It feels good to be back.” Her friend, arriving beside her for the first time, has been saying all week, “We’re going back.” The friend has begun using her traveling companion’s map of the world.',
        'Keep that possibility in mind on the road between Moab and Judah. We are going to follow a Hebrew verb that keeps changing direction depending on who is talking.'),
      journey('ruth',1,'Draw your first arrow','Find Bethlehem and Moab. Point from the place where Naomi has been living toward the place where she once lived with her family. Now reverse the arrow. Whose family might be waiting on the other end?','Moab has been a place of refuge and loss for Naomi. For the women who married her sons, it is the land of their own people. A route on the map helps us hear the stakes of a conversation.'),
      scripture('Ruth 1:6–8',['the road leading back','Go back'],'Read both phrases and point to a different end of the road each time.'),
      trace('The narrator hands over the verb','Ruth 1:7–8','H7725G','Look for a form in each verse. You may want the glosses for the second one. At what point does the direction of the journey change?','The narrator has the travelers setting out toward Judah. Naomi then urges each daughter to go to her mother’s home. The verb for returning can describe the first trip and the one she now proposes.'),
      text('Notice the changing shape of a verb. English can use a very similar form in “to return,” “we will return” and “return!” In Hebrew a change at the beginning or the end can give a clue to who is involved. You can learn to see that something has changed before you can give a complete account of the grammar.'),
      trace('The daughters answer','Ruth 1:10–11','H7725G','Use the two verse numbers to mark a change of speaker. Find the return that includes a group of speakers. Then find the instruction addressed to the daughters.','The women speak together of what “we” will do. Naomi replies by addressing them. The daughters want to go with her to her people. Naomi has a different home in view for them.'),
      decision('Write the daughters’ line','You are preparing the conversation for a small reading group. Which wording will you give the two women?',[
        ['“We will return with you”','Ruth 1:10','The repeated verb is audible. Your group may ask the very good question of how the women can speak of going back to Naomi’s people.'],
        ['“We will go with you”','Ruth 1:10','The destination is easier for a new reader to understand. You might need to point out the shared verb in a discussion afterward.'],
        ['“We will follow you to the place where we were born”','Ruth 1:10','That would supply a biographical detail the verse leaves unsaid. The women call the destination “your people.”']
      ],'One way to value a translation is to notice which questions it lets the reader ask.'),
      voices('Play the woman who wants them to turn around','moab','Ruth 1:6–19','Naomi','Take Naomi’s part. Give a pause to each proposal to go home. Listen for the moment when the daughters stop speaking as a pair.','Both women weep. One kisses Naomi and one holds on to her. The dialogue narrows from two daughters to one, and the traveler who stays begins to use the language of belonging.'),
      trace('Three forms near Bethlehem','Ruth 1:21–22','H7725G','Use the dictionary tag to check forms that look very different. Find the one about being brought back. Then look for two forms in the narrator’s description of the arrival.','Naomi says that the LORD brought her back. In the next verse the Hebrew uses the language of returning twice. The English line about Naomi returning with Ruth can carry the arrival in one verb.'),
      callout('One return, two lives','Translators make decisions about how the second description of returning relates to the women named in the sentence. There is room to explore that question. The story clearly identifies Ruth as a Moabite even as it describes her arrival beside Naomi.','context'),
      practice('Check Ruth’s own point of departure','Ruth 2:10–12','How does Boaz describe the journey? Find the phrase that makes the conversation about going back sound especially striking.',
        'He mentions her father and mother, the land of her birth and a people she did not know before. Ruth has crossed a real boundary in coming with Naomi.',
        'Hold the two descriptions together. A return for one traveler can be an arrival among strangers for another.'),
      quiz(
        ['Which fact makes “back” point in two directions?',['The map has two north arrows','The women have different places of origin','There are two towns named Bethlehem in this story'],1,'For Naomi the road leads to Judah. The mothers of the daughters belong to the life in Moab.'],
        ['What changes between verses ten and eleven?',['The speakers and the forms of the verb','The season of the harvest','The country the women are standing in'],0,'The daughters speak about what they will do, then Naomi addresses them.'],
        ['What does Boaz add to our understanding of the arrival?',['Ruth already owned the field','Naomi made the trip alone','Ruth had left the land of her birth'],2,'He speaks of her coming to people she had not known.']
      ),
      reflect('Retell the arrival at Bethlehem in one sentence from each woman’s point of view. Which verb did you choose for each of them, and why?')
    ]),
    lesson('peace','A Question on the Road','2 Kings 4:26','A woman in a desperate hurry answers three questions with one Hebrew word. What can the answer tell us?','hillside','mountain',11,[
      text('Someone at the door asks, “How are you?” On a difficult day you may give a short, ordinary answer just to get through the door. In the next room you find the friend you came to see. What you say there could take an hour.',
        'Today’s story includes the death of a child and the grief of his mother. We will use two conversations to study a word often translated “peace.” Pay attention to who gets the longer answer.'),
      word('H7965I','You may know shalom as a greeting. Today look for questions about how someone is doing. This entry groups uses connected with well-being.'),
      scripture('Genesis 43:27–28',['well','still alive'],'Listen to Joseph ask after the father he has been separated from.'),
      trace('A family inquiry','Genesis 43:27–28','H7965I','Look for the word in a report of Joseph’s greeting, in a direct question and in his brothers’ reply. Compare the first letter on the right in each form.','The word helps carry a whole exchange. It appears in a report of the men’s welfare, in the inquiry about their father and in the answer. The translators have several natural ways to put these questions to an English listener.'),
      text('The brothers supply an extra piece of information. They say their father is still alive. Joseph has asked for that detail directly. Remember the combination of a question about well-being with a question about life itself.'),
      heading('At another door','The Shunammite woman'),
      scripture('2 Kings 4:18–24',['she shut the door','Everything is all right'],'The audience has been told what has happened to the boy. Notice what the woman chooses to say aloud.'),
      trace('One word to a husband','2 Kings 4:23','H7965I','Find the last word of the line. Work out how much of the English answer it carries. Does the husband’s question ask specifically about the child?','One word carries the brief reply. Her husband has asked about the timing of a visit. The woman has already asked for the means to make that trip quickly.'),
      trace('Three questions and a reply','2 Kings 4:26','H7965I','Find the three matching shapes at the openings of the questions. Look for the shorter shape that follows them. What is the last subject of the inquiries?','The questions move from the woman to her husband to her child. A small question marker precedes the word in each inquiry. The woman gives the same single word we heard earlier.'),
      callout('A familiar shape can do a new job','We saw an added letter at the start of “the light.” Here the beginning of the question also has an added letter. Looking at a single large letter can be misleading. The vowel marks and the way the sentence works give you more to go on.','caution'),
      evidence('Who understands the situation?','2 Kings 4:27–28','Concentrate on what happens when she finally reaches Elisha. Separate an observation about her distress from a theory about her plan.',[
        ['Elisha recognizes that the woman is deeply distressed.','stated','He names her distress as he tells Gehazi to leave her alone.'],
        ['Elisha says the LORD already revealed the cause to him.','out','He says the matter has been hidden from him.'],
        ['The woman planned her exact words to the servant before she set out.','open','Her haste and her short answers are on the page. A rehearsal of the exchange is beyond what we are told.']
      ],'A conventional answer can leave a great deal unsaid. The woman’s grasp on Elisha’s feet and her questions to him belong in our reading of the conversation.'),
      practice('Read the final gestures','2 Kings 4:32–37','Follow the doorway, the bed and the woman’s position at Elisha’s feet. Find one movement near the end that echoes what she did at the beginning.',
        'Earlier she had lifted the boy onto the bed and shut the door. Elisha now shuts the door and prays. After the boy opens his eyes, his mother bows at Elisha’s feet and picks up her son.',
        'The reader hears very little from her in this closing scene. A sequence of actions tells us how much has changed.'),
      decision('Choose a reader’s note','What could you safely put below the one-word reply to the messenger?',[
        ['“She feels no grief.”','2 Kings 4:27','The next exchange gives strong evidence of distress. A short answer cannot bear this reading.'],
        ['“The questions and the answer repeat the same word for well-being.”','2 Kings 4:26','The wording supports this observation. It invites a reader to ask how the exchange works in the story.'],
        ['“She knows in detail what will happen in the house.”','2 Kings 4:28','A reader might wonder what she hopes for. The story leaves a great deal about her expectations unspoken.']
      ],'A good note can protect a question that the story leaves open.'),
      quiz(
        ['What extra question does Joseph ask about his father?',['Whether he is still alive','Whether he is coming that day','Whether he has spoken to Pharaoh'],0,'The earlier conversation states the question and the answer directly.'],
        ['How many times does the entry appear in the verse with three inquiries?',['Two','Three','Four'],2,'The answer adds one more occurrence.'],
        ['What is the best evidence of the woman’s distress?',['The length of a dictionary entry','Her actions and Elisha’s words at the mountain','The season of the year'],1,'The narrative gives us evidence that a short reply alone could hide.']
      ),
      reflect('Write two sentences about the mother’s answer. Keep the first sentence to an observation about the words. Let the second be a careful question about why she might have answered that way.')
    ]),
    lesson('refrain','A Line You Can Take Home','Psalm 136:1','Recognize the refrain of a psalm, check the translation and carry one word back to the road out of Moab.','lyre','stars',14,[
      text('Sit among a group of people who know the chorus of a song you have never heard. At first your lips move a little late. By the third verse you might be able to come in on time. Now imagine trying that with a song whose language you have only begun to explore.',
        'Your final project will be a short reading for someone else. Choose a few lines, show them how a word works, and let them join you. We will practice with one of the most generous refrains in the Psalms.'),
      scripture('Psalm 136:1–3',['His loving devotion endures forever'],'Read the changing line softly and the recurring line at full voice.'),
      trace('Catch the last word','Psalm 136:1–3','H2617A','Begin with Letters. Compare the last box of each verse with the dictionary form. Then turn on Romanized. Where has an extra sound appeared?','The word often written “chesed” has a different shape in the refrain. The sound at the end points to the one whose loving devotion the singers celebrate. English puts “His” at the front of the phrase.'),
      steps('Build a note from three observations',[
        ['Position','The word we are following comes last in each Hebrew line. A reader can anticipate its arrival. The translation moves the phrase about loving devotion toward the beginning of the response.'],
        ['Ownership','The ending helps answer the question “Whose?” Think back to Abram leaving his land. A small piece at the end of a word can do work that English gives to a separate word.'],
        ['Duration','Look at the word just before it. The line brings this devotion together with the idea of forever. The English verb “endures” makes the relation easy to hear.']
      ]),
      trace('Find it with the ending removed','Ruth 1:8','H2617A','Go back to Naomi and the two women. Match the dictionary form and find the comparison Naomi makes in her blessing.','Naomi asks the LORD to show the women loving devotion as they have shown it to those who died and to her. Her words give us a way to imagine this quality in the conduct of a family.'),
      compare('Compare two English choices',['A shepherd song','Psalm 23:6'],['A song of thanks','Psalm 136:1'],[
        ['mercy','loving devotion','An English reader can miss the shared word. The shepherd song pairs it with goodness, while the response in the song of thanks gives it a line of its own.']
      ],'Read the two lines again with the English choices exchanged. Which association becomes easier to notice? Which familiar rhythm do you lose?'),
      trace('Check the claim yourself','Psalm 23:6','H2617A','Find the word that follows goodness. Look for the small addition at the beginning that joins the pair. Check that its entry matches the one in the refrain.','The addition links two companions on the road. The English reads “goodness and mercy.” Our word is the second of them. The picture of following belongs to the surrounding line.'),
      text('There is an important limit here. A word that helps describe care in a family, mercy on a journey and devotion across generations can carry a strong connection among these scenes. The connection you notice does not prove that one writer was directly quoting another. Let the reader see how you got there.'),
      heading('Take the response','A complete performance'),
      voices('Under every line','response','Psalm 136','Response','Read the response yourself, or listen to the two parts. Notice where it becomes hard to repeat. Near the end, listen for a shift to “us” and then to every creature.','The singers remember creation, the rescue of Israel, violence against enemies, their own need and the feeding of living things. The same answer is placed under all of it. A difficult line deserves time even when a congregation already knows what to say next.'),
      evidence('Listen to the last turn','Psalm 136:23–26','Use the closing lines to check the scope of a few possible notes.',[
        ['The singers speak about being remembered in their low condition.','stated','The first line of this section shifts into the first person plural.'],
        ['The precise year of the rescue is supplied here.','open','The singers speak of enemies without dating their experience in these lines.'],
        ['The line about food limits the gift to the singers.','out','The English line extends the gift to every creature.']
      ],'The final invitation to give thanks comes after a very wide description of who receives food.'),
      trace('One last search without hints','Psalm 136:24–26','H2617A','Choose Letters. Work from the right of each verse to the left. Find all three endings and predict the English refrain before you turn on any hints.','The same ending survives a change in line length, subject matter and the form of the opening statement. You now have a short piece of real Hebrew you can recognize at sight in this song.'),
      practice('Make a two-minute lesson','Psalm 136:1–3','Choose a second translation in the reader and set it beside the first. Copy its exact wording for the response. Underline the expression it uses for the word we followed. Add one sentence about the ending on the Hebrew word and another about the effect of the repetition.',
        'A useful demonstration would first let your listener say the response. Then show the matching shapes at the end of each Hebrew verse. Finally, read a second English version and ask which part they now hear differently.',
        'Give both translations by name. Your listener should be able to repeat the experiment without taking your word for the result.'),
      quiz(
        ['What does the ending on the repeated word help signal?',['The number of verses','Whose devotion is in view','The name of the singer'],1,'The ending helps give us the sense of “His” in the response.'],
        ['How can you check that mercy and loving devotion represent the same entry here?',['Count letters in English','Assume both songs have the same writer','Inspect the tagged forms in each passage'],2,'The two occurrences are linked to the same entry. The surrounding lines show how each is used.'],
        ['Which claim fits the evidence you collected?',['The same entry contributes to more than one English expression','Every Hebrew noun needs two English words','The forms always have identical spelling'],0,'Recognizing different forms and listening to their context have been the work of this course.']
      ),
      reflect('Write your short lesson here. Give the reader one thing to look at, one line to say, one comparison to check and one question you still have about the song.')
    ])
  ]
};
