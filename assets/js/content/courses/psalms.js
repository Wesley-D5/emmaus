import {text,heading,scripture,callout,word,practice,observe,decision,arrange,journey,lyre,gallery,steps,thread,compare,cards,timeline,layers,quiz,reflect,lesson} from '../workshop.js';

export default {

  id:'psalms',book:'psa',title:'The Songs We Carry',
  subtitle:'Take a six-string lyre into the Psalms. Give a question, a protest and a blessing a voice.',
  description:'Follow the sound of a footstep, a waterfall and a crowd coming through a gate. Eight listening workshops take you from the first word of Psalm 1 to the last breath of Psalm 150. Pluck a refrain, take a second part in a lament and put together a small collection for someone you know.',
  color:'sky',glyph:'harp',level:'Foundations',art:'lyre',
  outcomes:[
    'Hear a word connecting the first two psalms even when the translation changes',
    'Identify a speaker, an audience and the moment a song turns',
    'Read a lament alongside another person without rushing to supply an answer',
    'Use a map to interpret the water and mountains in three songs',
    'Compose a short refrain and explain how repeating it changes what you hear'
  ],
  lessons:[
    lesson('two-doors','The Person and the Crowd','Psalm 1:2','Listen through two doors. A reader is repeating a line in the first room. In the second, the whole world is doing it.','orchard','garden',12,[
      text('There is a song you know well enough to get badly wrong. Think of the one whose second line you misheard as a child. You can probably still sing your version at full volume. What has given those words such a long and comfortable life in your head?',
        'The book of Psalms is full of words people keep saying. Before you get to the first great cry for help, listen through two doors. In one room a single person is going over something day and night. Next door you can hear a crowd. They have a line to repeat too.'),
      scripture('Psalm 1:1–3',['walk','set foot','sit','day and night','in season'],'Find a place for your body in each line. Which position can you keep the longest?'),
      observe('Stay a little longer','Psalm 1:1','Touch the three sources of influence. Imagine how each one could gradually come to feel like home.',[
        ['counsel','Advice travels. You can take a suggestion with you long after the person who gave it has gone.'],
        ['path','A path records a habit in the landscape. Enough feet have done the same thing to make a line you can follow.'],
        ['seat','Now there is a place ready for you among people who make a practice of ridicule. Try hearing the last word of the verse from that chair.']
      ],'Is the singer describing three stages of decline or giving three views of the same danger? Both readings can explain the increasing stillness. The text never gives a timetable.'),
      text('Now watch the camera. It settles on a person who delights in an instruction. In the very next line we seem to have left people behind altogether. Stay with the tree. A tree is as fixed in its place as anyone in a chair. What matters about being planted here?',
        'Notice that the poet has drawn water into the picture. A second look reveals a time word. Fruit arrives in its season. Today you might stand under a very healthy tree and find nothing to pick.'),
      compare('What the roots can reach',['The song','Psalm 1:2–3'],['Another planting','Jeremiah 17:7–8'],[
        ['tree planted','tree planted','Both writers ask us to picture a tree someone has put in just the right spot.'],
        ['streams of water','waters','Jeremiah takes us below the surface. The roots move toward a supply they can reach.'],
        ['fruit','fruit','Jeremiah supplies a very hard year in which to look for it.']
      ],'One writer speaks of trust. The other gives us delight and meditation. Read the two side by side before deciding what it means to prosper.'),
      decision('Choose an ending for the picture','Which picture would you put opposite the tree if you were illustrating Psalm 1? Decide before you open the verse.',[
        ['Another tree in dry ground','Jeremiah 17:5–6','That would be a good way to illustrate the contrast in Jeremiah. His other plant has a place in the desert.'],
        ['A handful of husks blowing away','Psalm 1:4','This is the surprise in the psalm. The opposite of the tree has so little hold on the earth that a breath of wind can move it.'],
        ['A tree beside a growing river','Ezekiel 47:12','Here is another biblical landscape with lasting leaves and fruit. A whole river of trees extends the first image instead of opposing it.']
      ],'The next verse in the song says the wicked cannot stand. Try to make the chaff stand upright. The picture has already given your eyes a way to hear the sentence.'),
      heading('Through the other door','A change in volume'),
      scripture('Psalm 2:1–4',['nations','plot','Let us','laughs'],'One group has a plan. Someone else has heard it.'),
      word('H1897','Open the occurrences at [[Psalm 1:2]] and [[Psalm 2:1]]. In the first a person meditates. In the second the peoples plot. English gives us two different verbs here for forms of a single Hebrew verb. What each party spends time turning over makes all the difference.'),
      text('Give the rulers a voice. Let their sentence in verse three be something they know by heart and can say together. Now imagine being the one person in Psalm 1. What would it be like to keep a very different line going with that noise coming through the wall?',
        'A word can make a seam between songs. You can hear another seam in English by laying the very first line beside the very last.'),
      compare('Read around the edge',['The opening','Psalm 1:1'],['The close','Psalm 2:10–12'],[
        ['Blessed','Blessed','One person at the beginning becomes a whole company at the end.'],
        ['counsel','be wise','Even kings need to learn how to receive advice.']
      ],'Psalm 2 brings a king, a mountain and a fierce warning into the picture. The final line opens a door to anyone who takes refuge. Even the rulers have just been invited to consider their way.'),
      steps('Try a reading with three voices',[
        ['The reader','Say the opening blessing from [[Psalm 1:1]]. Keep the word for the happy person in your ear for the whole reading.'],
        ['The crowd','Give the rulers their one line in [[Psalm 2:3]]. Count the times they speak of themselves together.'],
        ['The warning','Begin again at [[Psalm 2:10]]. Read all the way to the end. Where does your voice soften, if it softens at all?']
      ]),
      practice('Let a third song interrupt','Psalm 3:1–6','Imagine someone closing the book after Psalm 2 and saying that anyone who takes refuge will obviously have an easy life. Read on and collect three details a reply would have to include.',
        'The heading places David on the run from his own son. A king can be in desperate need of shelter.',
        'Other people are already offering their interpretation of his chances. The speaker quotes them.',
        'The singer can sleep and wake in the middle of this. You can hear what taking refuge sounds like before the danger ends.'),
      quiz(
        ['What does Psalm 1 put opposite the planted tree?',['A closed gate','Chaff in the wind','A tree without leaves'],1,'Chaff has lost its hold on the ground. The next verse speaks of an inability to stand.'],
        ['Which pair uses forms of the same Hebrew verb?',['Meditates and plot','Walk and sit','Trusts and delights'],0,'The sound links a reader and a crowd. Their different objects of attention pull them apart.'],
        ['Which word gives the opening pair a frame?',['Wind','King','Blessed'],2,'The opening blessing of Psalm 1 returns in the final line of Psalm 2.']
      ),
      reflect('Choose a single line that you would like to give a home in your memory. Write it down and name one ordinary action, like putting the kettle on, that could bring it back tomorrow.')
    ]),

    lesson('sky','A Sky Full of Voices','Psalm 8:4','Take the lowest part in a choir that includes children, stars and a runner with a race to finish.','stars','stars',12,[
      text('Go to the end of Psalm 8. There is a whole sentence there you will soon know by heart. As an experiment, speak it quite softly, as if the person you are talking to is standing beside you in the dark.',
        'Now go back to the beginning. Who else has joined you by the time you get to the second verse? If you were recruiting singers for an occasion of great national importance, would these have been your first candidates?'),
      scripture('Psalm 8:1–2',['our Lord','children and infants','silence'],'The song opens with a sound you might need to lean closer to hear. Think of the noise it can stop.'),
      gallery('stars','Pick the scale of the picture','A solitary traveler under a sweep of stars','What would change if the traveler filled the frame? Visit three details, moving from the nearest to the farthest.',[
        [68,54,'One small watcher','Psalm 8:4','In this imagined night scene, a few brushstrokes are enough to show a human being. How much space does that same person occupy in the thought of the creator?'],
        [48,73,'Ridges on the horizon','Psalm 8:1','Find the place where the earth gives way to sky. The first line has already taken us across that boundary.'],
        [81,19,'A sweep of stars','Psalm 8:3','From here the stars seem beyond counting. The song imagines fingers putting them in place.']
      ],'The traveler is our invention. All the poet needs to give us is the act of looking up.'),
      text('The greater the stretch of sky you can see, the more reasonable the question becomes. Why would the maker of all that have someone as small as me on his mind? Try asking it aloud, and hold off on an answer until you have found three parts of the body in the next four verses.'),
      observe('Where does the work go?','Psalm 8:3–6','Find a body part in the making of the heavens, another in the making of the works, and a third beneath which those works are placed.',[
        ['fingers','A child can place a bead between two fingers. Imagine dealing with the moon that easily.'],
        ['hands','The maker still owns the work. Listen for the repeated word that addresses its owner directly.'],
        ['feet','These belong to the human being who looked so small a moment ago. Ask which creatures are about to be named.']
      ],'The question survives the answer. Let yourself be surprised that a creature made by those hands could be trusted with anything at all.'),
      compare('An older assignment',['A song at night','Psalm 8:6–8'],['The sixth day','Genesis 1:26–28'],[
        ['ruler','rule over','The authority is given by someone who was already there.'],
        ['birds of the air','birds of the air','An entire region of creation fits into a phrase.'],
        ['fish of the sea','fish of the sea','Follow the list in both directions. Genesis begins with the fish. The song takes us down to the paths below the water at the end.']
      ],'When the singer asks about a human being in the singular, remember the pair in Genesis. How large a group might be standing in this little patch of starlight?'),
      lyre('Give the sky a frame','Psalm 8:9','Play the rising and falling line. Speak the last verse over it. Return to the first verse and try the same tune with the same words. Let the middle of the song pass between the two performances.','1346-6431','Once you have heard the question about our size and the answer about our work, the same opening words may take more courage to sing. The frame is a way to hear what has happened to the singer.'),
      heading('Change the hour','A second sky'),
      scripture('Psalm 19:1–4',['pour forth speech','Without speech','their voice'],'The two statements about speech almost collide. Resist the urge to drop either one.'),
      decision('What would your soundtrack do?','You have been asked to score a film of these four verses. Try each choice against a line of the song.',[
        ['Bring in a great chorus','Psalm 19:1–2','Good for the sense of abundance in the first two verses. Now decide where the singers will take a breath.'],
        ['Cut to silence','Psalm 19:3','The absence of audible language gives the audience a moment to do what the poet is doing. Look up.'],
        ['Repeat one note, very far away','Psalm 19:4','A voice seems to arrive even at the ends of the world. Keep an eye on the tent now appearing in the sky.']
      ],'Each choice catches something. Try them in order. A paradox in a poem can be performed before you have found words to explain it.'),
      arrange('Run the course','Put the pictures back in the order the sun encounters them in Psalm 19.',[
        ['A tent in the sky','Psalm 19:4','The sun has been given somewhere to stay.'],
        ['A groom steps out','Psalm 19:5','The joy of a person stepping into the light becomes the sun’s own joy.'],
        ['A runner at the start','Psalm 19:5','The thrill of a race makes the movement across the sky feel effortless.'],
        ['Warmth everywhere','Psalm 19:6','The circuit is complete. Try finding a place the sun has missed.']
      ],'The comparisons change very fast. The race leaves us with another question. What else can reach places you thought were hidden?'),
      practice('Watch the light travel indoors','Psalm 19:7–14','Start at the eyes and follow the song into a person. Identify one thing they can see more clearly and one thing they cannot find without help.',
        'The commandments bring light to the eyes. In verse eleven a servant begins to describe the experience of being warned.',
        'In verse twelve the singer asks a question about recognizing mistakes and asks for cleansing even where the fault is hidden.',
        'The final request brings us to the mouth and the heart. The song that began with a sky full of speech ends with a human being wondering about the acceptability of a few words.'),
      callout('Another singer takes up Psalm 8','Open [[Hebrews 2:6–9]]. The writer quotes the astonished question, then admits how hard it is to see everything in its appointed place. Find the name that follows. The Christian reading here sees the human calling embodied in Jesus, whose path to a crown ran through death.','context'),
      quiz(
        ['Whose feet appear in Psalm 8:6?',['The human ruler’s','An enemy’s','A child’s in the choir'],0,'The works of God’s hands have been placed under human feet.'],
        ['What does the return of the first line do?',['Introduces a new speaker by name','Frames the question and the extraordinary answer','Changes the setting to a palace'],1,'We hear the same praise after thinking through a human task.'],
        ['Where does Psalm 19 finish?',['At the edge of the earth','At the finish of the race','With the words and thoughts of the singer'],2,'The heavens begin the song. A person asks about the acceptability of a very small voice at the end.']
      ),
      reflect('Write down something very large that you have looked at recently. Now write the name of one small thing you are responsible for today. What question would join those two lines?')
    ]),

    lesson('how-long','A Song Without a Sunrise','Psalm 88:13','Hold two endings next to one another and practice listening all the way through a lament.','cave','dust',12,[
      text('Imagine you have been trusted to choose the very last song for a gathering. Someone in the room has received wonderful news. Another person is waiting on an answer that was due three weeks ago. You know a little about each situation. What do you hope will happen to the second person during the last minute of music?',
        'Two songs in the Psalms give their singers words for a long wait. One seems to be turning a corner before we have even found a place to sit. The other keeps us there in the dark. Begin with the shorter one.'),
      scripture('Psalm 13:1–2',['How long','each day'],'Put a finger up each time the same question starts again.'),
      steps('Give the questions a direction',[
        ['Upward','The first two questions are about God. The speaker fears being forgotten and sees a face turned away. How would it feel to address the first question to a person who was still in the room?'],
        ['Inward','The third goes to the exhausting work going on inside. The singer gives sorrow a place and a schedule. Try resting for a beat after the word for each day.'],
        ['Outward','Someone else is in the picture. A third party seems to be gaining the upper hand. Think how the first three questions might sound if that person could hear them.']
      ]),
      observe('Listen for a change of grammar','Psalm 13:3–4','Find three things the singer asks God to do. Say them together without the intervening words.',[
        ['Consider me','The speaker has asked about a hidden face. Here is an appeal for attention.'],
        ['respond','The one asking all those questions would like to hear another voice.'],
        ['Give light to my eyes','Set this beside the danger of sleeping in death. It is a request to go on living.']
      ],'The repeated questions have given way to urgent commands. The singer even imagines what an enemy might say if nothing changes. There is more than one voice available in this short song.'),
      scripture('Psalm 13:5–6',['But','trusted','will sing'],'Can you find a report that the enemy has gone away? Mark what the singer does say has changed.'),
      text('The heart that carried sorrow now anticipates joy. Both lines are in the same song. We can work out the direction of the turn without being told how much time it took to get there. A small space on a printed page can hold a long time in a life.',
        'Turn to Psalm 88 and give the singer the same room. Imagine someone sliding this poem across a table and asking you to stay until you have read the whole thing.'),
      practice('Read with one finger on the clock','Psalm 88','Follow the time words from the first verse to the last. Which ones would ordinarily make you expect some relief? Ask what actually happens when morning comes.',
        'Day and night arrive together in the first verse. Calling out has become the steady rhythm of both.',
        'In verse nine there is a daily act of reaching out. Verse thirteen brings us to morning and another appeal for help.',
        'In verse seventeen the water seems to have surrounded the speaker all day. The clock moves. The trouble stays.'),
      heading('What remains possible','The second ending'),
      compare('A face turned away',['The opening appeal','Psalm 13:1'],['After morning comes','Psalm 88:13–14'],[
        ['hide Your face from me','hide Your face from me','The phrase travels almost unchanged into a very different part of the second song.'],
        ['How long','Why','A question about duration becomes a question about the reason for this experience.']
      ],'Look again at the first word of Psalm 88:13. A turn is beginning. The singer turns toward the one who seems to be turning away.'),
      decision('Where would you leave a silence?','Choose a point to pause during the reading of Psalm 88. Find the reason for your choice in the words around it.',[
        ['When the friends disappear','Psalm 88:8–9','The singer can still reach out with open hands. Imagine what those hands would meet if a friend were there.'],
        ['After the questions about the dead','Psalm 88:10–12','The singer is making a case for help while there is still time to speak of God’s faithful love. Give the questions their full weight.'],
        ['After the last word','Psalm 88:18','The language of companionship has survived the loss of companions. In this translation darkness itself has moved into the empty space.']
      ],'What might be lost if we used the ending of Psalm 13 to supply a final verse for Psalm 88? One gift of a collection is the chance to let each singer finish.'),
      callout('Permission to stop','You can leave this exercise here. If a line is very close to home, you can simply name it, sit with someone you trust, or come back to the next song another day.','context'),
      thread('Who else can ask why?',[
        ['A lone voice','Psalm 22:1–2','A speaker can say that God feels impossibly far away and still use the words for a personal bond twice in a row.'],
        ['A whole people','Psalm 44:23–26','A group asks about a hidden face and describes bodies pressed into the ground. Find the pronoun that would let a whole room say these lines together.'],
        ['A cry in the dark','Mark 15:33–37','Mark preserves the sound of Jesus crying out and gives its meaning. Return to the first stop. Listen for the exact question Jesus takes onto his lips.']
      ]),
      text('Go back to the gathering. The person with good news may have something valuable to do in the last minute. They might lend their voice to a line that belongs to someone else. They might also keep quiet while that person chooses the last word.'),
      quiz(
        ['How many times does the opening question about time begin in Psalm 13?',['Twice','Four times','Seven times'],1,'There are two appeals about God, one about the singer’s inner life and one about an enemy.'],
        ['What is happening on the morning of Psalm 88:13?',['A new friend arrives','The singer reports a cure','A prayer is offered again'],2,'The turn takes the speaker back to prayer. The question about rejection follows.'],
        ['Which detail belongs to Psalm 13 alone in this pair?',['An ending that anticipates singing','A question about a hidden face','A cry addressed to God'],0,'Both speak directly to God about a hidden face. Their final lines sound very different.']
      ),
      reflect('Write a one-sentence introduction you could give before reading Psalm 88 to a group. How could you let people know what to expect without deciding in advance how they should feel?')
    ]),

    lesson('guest','The Chair Beside You','Psalm 23:4','Change the direction of your chair when one small word changes. Then find out who is coming up behind you.','shepherd','dawn',11,[
      text('Pull up a second chair. Imagine someone you know well in that chair and a third person listening in from across the room. Begin to tell the friend across the room what the person beside you did for you yesterday. Now turn your face to the person beside you and keep talking.',
        'It would take only a word or two to tell a listener when you turned your head. In a very familiar psalm the turn happens in a place where you might especially want someone close.'),
      scripture('Psalm 23:1–3',['my shepherd','He makes','He leads','He restores','He guides'],'If you have heard these words many times, give yourself a new task. Count the actions that belong to the shepherd.'),
      gallery('shepherd','Try moving the flock','A shepherd near water with sheep under the long shadow of a tree','Imagine directing a flock from the shade to water. Visit three things a guide needs to pay attention to.',[
        [14,25,'A place to pause','Psalm 23:2','Our artist has supplied a tree. The song gives a pasture. Both invite you to imagine the work of bringing a moving group to rest.'],
        [87,80,'Where the water runs','Psalm 23:2','A route can look beautiful and be hopeless for thirsty animals. Find a second thing the shepherd has to provide.'],
        [56,66,'The last sheep','Psalm 23:3','Pick out the animal closest to you. How would you know even this one was on the right path? Read the next line as the voice of one small member of the flock.']
      ],'The people looking at this picture can see some distance ahead. A sheep among all those other sheep would have a very different view.'),
      observe('Find the turn of the head','Psalm 23:4','Tap the reason the speaker gives for courage. Then look for two things that belong to the person being addressed.',[
        ['You are with me','Here it is. The account given to a listener has become speech addressed to the shepherd. Say the line twice and make the turn in your chair.'],
        ['Your rod','The first possessive word keeps the new direction of the song. See if you can keep your eyes on the same person through the next verse.'],
        ['Your staff','Together the two objects are a comfort. The singer leaves us to imagine the particular action that would make them so.']
      ],'Even in the valley the speaker can say something in the present tense. The ground underfoot and the company on the road give two different kinds of information.'),
      lyre('Follow the bend','Psalm 23:4','Take the notes down into the valley. Leave a little space. Play them up again as you turn toward the second chair. Try saying the middle of verse four while you play.','6432-2346','The upward notes are a choice we made for this exercise. Try making a version that stays low all the way through. What do you hear about the shepherd’s presence when the tune takes longer to turn?'),
      scripture('Psalm 23:5–6',['a table','my enemies','my cup','follow me'],'Decide which item on this list would be hardest to explain to someone who thought we were still talking about livestock.'),
      decision('Who owns the scene now?','Pick the picture that best accounts for verse five. Give the other possibilities a hearing before you settle.',[
        ['A host receiving a guest','Psalm 23:5','A prepared table, an anointed head and a full cup fit a scene of welcome. The danger is still within sight of the meal.'],
        ['A shepherd providing for the flock','Psalm 23:1–3','This explains why there is enough. Could the song carry that expectation forward even as the scenery changes?'],
        ['A worshiper looking toward a sanctuary','Psalm 23:6','The last line places a house in view. Decide how early you began to imagine it and what details in verse five made it possible.']
      ],'One action holds the pictures together. Someone else has taken responsibility for what the speaker needs. Even while the company changes, the words addressed to that person stay direct.'),
      word('H7291','Look at the verb translated as following in [[Psalm 23:6]]. You can also meet this word in descriptions of pursuit. Try [[Psalm 7:1]]. Which people would you expect to be right behind the guest at the meal? Now name the two things that actually follow.'),
      text('We have moved from a person who knows where we should go to two companions who will keep coming after us. Try drawing the route in three strokes. Put the shepherd ahead, then beside the walker, then leave space for goodness and mercy behind. Add a small square for a house.',
        'A sketch like this is an interpretation. Which positions does the song tell you about directly? Which ones came from your own experience of walking with someone? Keep the distinction handy when you share the picture.'),
      thread('What makes a shepherd trustworthy?',[
        ['A king in training','Psalm 78:70–72','David comes from caring for sheep to caring for a people. Find the two parts of his body the poet uses to describe his qualifications.'],
        ['An indictment','Ezekiel 34:2–6','The shepherds have discovered a reliable source of food for themselves. Make a list of the ones they have left out.'],
        ['A promise','Ezekiel 34:11–16','God takes a series of duties into his own hands. Find a line you could put alongside the opening of Psalm 23.'],
        ['The arrival of a wolf','John 10:11–15','Jesus contrasts a hired worker with a shepherd who knows the sheep. A moment of danger makes visible who is willing to stay.']
      ]),
      practice('Walk into the house','Psalm 27:1–6','Read the first six verses and mark three details you could carry over from Psalm 23. Which one helps you picture the house at the end?',
        'There are enemies in view here too. The singer can even imagine a whole army camping nearby.',
        'The same desire to dwell in the house lasts for all the days of a life. The next line in Psalm 27 names the temple.',
        'Shelter, a song and an offering give this person activities to imagine inside that house. You may have pictured a different interior.'),
      quiz(
        ['Where does the singer first speak directly to the shepherd?',['Beside the water','In the valley','At the table'],1,'The shift to You happens in verse four, just when the speaker gives a reason for courage.'],
        ['Who can still see the prepared meal?',['The enemies','Only the shepherd','A group of musicians'],0,'The table is set in the presence of the speaker’s enemies.'],
        ['What comes after the speaker for a lifetime?',['A flock','A hired worker','Goodness and mercy'],2,'These two take the place in the sentence that a listener might have expected pursuers to occupy.']
      ),
      reflect('Draw the route in words. Write a sentence about the shepherd, one to the shepherd, and one about what follows you. Which sentence felt the most natural to say?')
    ]),

    lesson('thirst','The Song That Crossed a Page','Psalm 42:5','Carry a refrain over a chapter number, through a flood and all the way to an altar.','thirst','waters',13,[
      text('A person at the back of a room hears the beginning of a song and joins in without seeing the page. Then a new verse begins. The words are unfamiliar, so the person waits. What one sound tells them exactly when to come back in?',
        'Find that sound in Psalm 42. It comes twice in this song. If you are reading on a screen, keep the next chapter button within reach. We are going to see how far a refrain can travel.'),
      gallery('thirst','What the deer can reach','A deer lowers its nose to a thread of clear water beneath distant peaks','Look for a need, a supply and a distance. The artist has made one choice about the story that you may want to question.',[
        [77,39,'A thirsty creature','Psalm 42:1','There is an urgency to the first comparison. Try describing it with a movement of your own body before putting it into words.'],
        [56,84,'Enough to drink','Psalm 42:2','In the picture the water is close. In the song a question opens a space between the speaker and the one who is wanted.'],
        [54,17,'A long way off','Psalm 42:6','The song will name a land and some peaks. Our painting imagines a view and supplies its own light. The words give you the distance in another way.']
      ],'Imagine moving the stream to the very edge of the picture, beyond the reach of the animal. How would that change the first two lines?'),
      scripture('Psalm 42:1–4',['water','thirsts','tears','pour out','procession'],'Draw a line under every kind of liquid in these verses. The list will get considerably longer.'),
      arrange('Water keeps changing its job','Start with the need of an animal and end with a noise that could drown out the voice of the singer.',[
        ['A stream to drink from','Psalm 42:1–2','The image gives a physical intensity to the desire to be with God.'],
        ['A meal made of tears','Psalm 42:3','Water appears in the wrong place. There is enough of it to replace food day and night.'],
        ['A life poured out','Psalm 42:4','As the singer remembers a procession, the very self that longs for water becomes something that can be poured.'],
        ['A wave overhead','Psalm 42:7','Now there is far too much water. Notice who the singer says it belongs to.']
      ],'Repetition can give you several meanings for a single image. Which scene would be hardest to illustrate with a picture of a peaceful stream?'),
      journey('ascents',1,'Where the memory comes from','Move between the Jordan and Hermon. Read the verses from the map and let the noise of a waterfall enter your reading. Then locate Zion in the next song on the route.','A place the singer remembers and the place from which the singer remembers can be a long way apart. The words in Psalm 42 give us northern landmarks and a remembered house of worship. The map leaves the exact spot of the singer open.'),
      heading('Someone to talk to','An unexpected listener'),
      observe('Name the audience','Psalm 42:5–6','The same person seems able to sing three different parts. Find an address to the self, an instruction and a turn toward God.',[
        ['my soul?','The singer can step a little way outside the distress and ask a question of the one experiencing it.'],
        ['Put your hope in God','An instruction arrives before the feeling has changed. Watch what the very next verse will say about the soul.'],
        ['O my God','The direction has changed again. A person can address God with a report about the very discouragement they have just challenged.']
      ],'If you give the question and the answer to two different readers, let the first one stay in place. That voice will be needed again.'),
      lyre('Enter on the refrain','Psalm 42:11','Pluck the first three notes twice. Take the last four down to the low string. Read the question about the soul each time the high note comes back. Save the last few notes for the invitation to hope.','654-654-4321','In a room of people the refrain gives a place to anyone who has lost the thread. You can miss a whole stanza and still know where to put your voice.'),
      compare('Leave the next page attached',['The last line here','Psalm 42:11'],['The last line there','Psalm 43:5'],[
        ['Why are you downcast','Why are you downcast','The question begins in precisely the same way.'],
        ['I will yet praise Him','I will yet praise Him','The speaker is still looking forward to the sound of praise.'],
        ['my Savior and my God','my Savior and my God','These two endings agree closely in this edition. Compare the final words of the first refrain at [[Psalm 42:5]].']
      ],'The recurring lines give a reason to perform Psalms 42 and 43 together. Try reading straight through the number at the top of the second page.'),
      text('There is more evidence to test. The second time through Psalm 42, listen to the words the speaker chooses for a conversation with a rock. A few lines into Psalm 43 a question about walking in sorrow returns almost word for word. What new request follows it?'),
      scripture('Psalm 43:2–4',['light','truth','lead me','altar','harp'],'Two guides have arrived. Follow them as far as the instrument.'),
      practice('Make a little performance score','Psalm 43','Go back to Psalm 42 for the first two parts. Give each part a location and let the refrain close it. What is different about the last location?',
        'Verses one through five remember a crowd moving toward the house. A voice from outside keeps asking where God is.',
        'Verses six through eleven give us a mountain region and the force of waves. The question from outside comes back.',
        'Psalm 43 looks forward to being led to a mountain, to the altar and to playing a harp. A performer can let us hear both the hope of getting there and the question that still returns.'),
      callout('Leaving the numbers in place','You can hear the three movements together and still read Psalm 43 as a prayer with its own beginning. It opens like an appeal for a fair hearing. Try that shorter performance too. Which words become more prominent?','context'),
      quiz(
        ['What becomes food in the opening stanza?',['Tears','Honey','Grain left after harvest'],0,'The thirsty speaker has tears to eat both day and night.'],
        ['Who is asked why the soul is downcast?',['The people jeering','The leader of the procession','The singer’s own soul'],2,'The singer gives a question and an instruction to the self.'],
        ['What strengthens the case for performing these two psalms together?',['The numbers are the same','A refrain and another repeated question cross the boundary','Both end with a different place name'],1,'The question about walking in sorrow is repeated alongside the much longer refrain.']
      ),
      reflect('Choose one repeated line and write a direction for how to say it the first, second and third time. What has happened in the intervening lines to justify each change of voice?')
    ]),

    lesson('binding','When a Promise Meets the Dust','Psalm 89:49','Bind five little books into one. Stand at the seam where a broken crown meets a prayer of Moses.','ruins','city',14,[
      text('Pretend you have been given a great stack of loose sheets. You know the order of the songs, but all the dividers have gone missing. Someone has left a pencil note on the cover. Look for a blessing, then listen for a room full of people agreeing with it.',
        'We will spend this workshop putting four dividers back. One of them falls at an extraordinary point in a conversation about the reliability of God. Start by finding the ends of the sections.'),
      cards('Four places to tie a thread',[
        ['Find two matching words at the end of Psalm 41.','A blessing stretches from everlasting to everlasting. Then comes a double Amen.','Psalm 41:13'],
        ['Whose prayers have just ended?','A blessing and a double Amen are followed by a notice about the prayers of David. Look ahead to the heading of Psalm 86 before reading that notice as the last appearance of David anywhere in the Psalms.','Psalm 72:18–20'],
        ['Can a blessing fit into one short line?','Here it does. The same pair of words closes a very difficult song.','Psalm 89:52'],
        ['Who gets to say Amen this time?','All the people are invited in. A call to praise follows.','Psalm 106:48']
      ]),
      {type:'structure',title:'Five books on one shelf',parts:[
        {label:'Book one',range:'Psalms 1–41',text:'A pair of opening blessings gives way to the voice of a king in flight. Many headings here carry David’s name.'},
        {label:'Book two',range:'Psalms 42–72',text:'A deer at the water opens this section. A royal prayer and the notice about David close it.'},
        {label:'Book three',range:'Psalms 73–89',text:'Questions about fairness, disaster and the fate of a king become especially sharp. This is our section for the day.'},
        {label:'Book four',range:'Psalms 90–106',text:'A prayer linked with Moses comes first. Listen for songs here that announce the reign of the Lord.'},
        {label:'Book five',range:'Psalms 107–150',text:'Pilgrims travel and a great chorus grows. The very last song will recruit every breathing thing.'}
      ]},
      callout('How to use a divider','A blessing at the end is sometimes called a doxology. That means a short expression of praise. In the familiar five-book arrangement of the Psalms these endings help you see smaller collections within the whole. A divider is also a chance to set the last question on one side beside the first sentence on the other.','context'),
      heading('Enter book three','A person nearly loses their footing'),
      scripture('Psalm 73:1–3',['good','almost stumbled','envied'],'The first word of the claim about God carries a lot of confidence. Listen to what the singer has seen.'),
      observe('A case against a clean heart','Psalm 73:12–17','Find what is going well for someone else, how often the speaker suffers and the place the speaker goes next.',[
        ['increase their wealth','The speaker’s difficulty with wickedness is how well it seems to pay.'],
        ['every morning','This is a very different sort of regular income. The comparison makes the effort of keeping a clean heart feel pointless.'],
        ['God’s sanctuary','A change of location allows a longer look. The singer says something has come into view about the end of the story.']
      ],'Remember those nearly slipping feet. Open [[Psalm 73:18]]. Who is on slippery ground now?'),
      compare('What counts as good?',['The first claim','Psalm 73:1–2'],['The last claim','Psalm 73:26–28'],[
        ['good','good','At first a claim about God and a whole people. At the end something the singer can say from close by.'],
        ['heart','heart','Even a heart the singer has worked hard to keep pure can fail. Find what the last verses offer it.'],
        ['as for me','as for me','The voice that admitted almost slipping now speaks about being close enough to tell someone else what God has done.']
      ],'Notice how difficult it would be to reach that last sentence honestly by skipping the confession of envy.'),
      text('Book three closes with a different singer facing a public disaster. The scale has changed from one person losing their footing to a whole throne coming down. Here too we are going to hear what the singer believed before we see the problem.'),
      scripture('Psalm 89:1–4',['forever','faithfulness','covenant','throne'],'If time itself could keep a promise, how long would this one stand?'),
      decision('Choose a witness','Suppose you had to call a witness to the promise about David. Which object from the song would you call first? Read the testimony of each.',[
        ['The sun','Psalm 89:35–36','The endurance of the throne is compared with something the audience can expect to see each day.'],
        ['The moon','Psalm 89:37','Night has a witness of its own. The whole sky seems ready to support the promise.'],
        ['The crown','Psalm 89:38–39','This witness has landed in the dust. The poet can see evidence of rejection on the ground and evidence for a promise in the sky.']
      ],'Imagine a long pause between verses thirty-seven and thirty-eight. The speaker has held us inside the promise long enough to make the next sentence almost unbearable.'),
      practice('Read right over the binding','Psalm 89:46–52','Collect a question about time, one about human life and one about love. Turn to [[Psalm 90:1–6]]. Which words have followed you into the next book?',
        'The question about how long is followed by an appeal to remember how short one life is. A mortal cannot wait forever.',
        'The next song measures a thousand years from another perspective and then gives us grass that can wither in a day.',
        'The heading brings Moses into the room. A song about a dwelling place across the generations takes us back before the appointment of David.'),
      compare('A request survives the crossing',['A singer asks','Psalm 89:46–49'],['A people ask','Psalm 90:12–15'],[
        ['How long','How long','The new song still has room for the very old question.'],
        ['loving devotion','loving devotion','One speaker asks where it has gone. The next asks to be filled with it by morning.']
      ],'For your last line read [[Psalm 90:17]]. An appeal about what God will establish has come down to the work of ordinary hands. Hold that beside the throne in Psalm 89.'),
      quiz(
        ['What helps a reader recognize several of the seams?',['A list of instruments','A blessing followed by Amen','The same tune named five times'],1,'Compare the endings at Psalms 41, 72, 89 and 106.'],
        ['What nearly trips the speaker of Psalm 73?',['Envy of the apparently successful wicked','A disagreement about a tune','The loss of a crown'],0,'The singer has been watching other people prosper.'],
        ['Whose name is in the heading just beyond the end of book three?',['Asaph','David','Moses'],2,'Psalm 90 introduces a prayer of Moses after the trouble surrounding David’s throne.']
      ),
      reflect('Put a divider between two lines in your own notebook. On one side write a question from Psalm 89. On the other write a request from Psalm 90 that a person who still had that question might be able to make.')
    ]),

    lesson('uphill','Fifteen Steps to a Night Watch','Psalm 122:2','Take a small songbook on a walk from a place of conflict into a city where people are still awake.','gate','mountain',13,[
      text('Imagine arriving in a city after a long walk. You still have a phrase from home going round in your head. Somebody comes up beside you and starts saying it too. At what point do you realize the refrain you thought was yours belongs to a whole company of people?',
        'Tucked inside book five is a small songbook of its own. Start at Psalm 120. Keep a count of the headings about going up, or ascents. The fifteenth time you see that description, stop and look at the time of day.'),
      scripture('Psalm 120:5–7',['Meshech','Kedar','peace','war'],'Begin a journey with the experience of being unable to make peace where you are.'),
      journey('ascents',3,'Name two places in one breath','Travel between the tents of Kedar and the place labeled Meshech. Notice the scale and the degree of certainty recorded on the map. Can you think of a reason to name such distant places so close together?','This speaker can give a listener the feeling of being far from home with two names. We have very little information for reconstructing an itinerary. Treat the line as the beginning of a song.'),
      decision('Lift your eyes','Read the first question in Psalm 121. Imagine a traveler looking at the hills. Which way do you expect the answer to go?',[
        ['Help from somewhere on the ridge','Psalm 121:1','That is a possibility you can entertain while the question is still hanging. The verse gives us a direction of sight.'],
        ['Help from the maker of the hills','Psalm 121:2','The answer goes well beyond the nearest height. It names the maker of all the landscape we could possibly see.'],
        ['Help from a companion','Psalm 121:3–4','The next lines give a traveler words another person on the road could speak. Find the change from talking about myself to talking about you.']
      ],'Give the question and its first answer to a single traveler. Let a second reader begin in verse three. You can perform the change of pronouns even without knowing how many singers first used the song.'),
      word('H8104H','Count the forms of this word in [[Psalm 121:3–8]]. You should find six. In this English version you will hear a protector, a keeper and several different verbs for guarding someone. Read it again as if one repeated sound kept pace with the traveler.'),
      scripture('Psalm 122:1–4',['I was glad','Let us go','Our feet','tribes'],'A speaker, an invitation, several pairs of feet and a whole people. Listen for a growing crowd.'),
      compare('A word brought from home',['Where we began','Psalm 120:6–7'],['Inside the gates','Psalm 122:6–9'],[
        ['peace','peace','The first traveler could hardly get anyone to want it. Inside Jerusalem the company is invited to pray for it.'],
        ['when I speak','I will say','The effort to say something about peace begins again, this time for the sake of people the singer loves.']
      ],'The city still needs someone to speak for its peace. Reaching a destination has given the walker something to do.'),
      heading('Voices along the climb','Three small pauses'),
      arrange('Build the middle of the songbook','Imagine three slips of paper have fallen out. Use their numbers and pictures to put them back in order.',[
        ['A handful of seed','Psalm 126:5–6','Going out in tears and returning with armfuls of grain put two very different journeys in a single line.'],
        ['A watch for morning','Psalm 130:5–7','The wait sounds especially long because the line about the watchmen is said twice. An individual can now ask a whole people to hope.'],
        ['A child at rest','Psalm 131:1–3','A soul can be quieted like a weaned child with its mother. Again someone who speaks of an inner life can invite Israel to hope.']
      ],'Try singing the invitation to Israel twice, once after the watch and once after the child. How differently would you want to say it?'),
      observe('Watch what goes down','Psalm 133:1–3','In a song of going up, find the movement of oil, the place where the oil lands and the falling moisture from a mountain.',[
        ['running down','The phrase comes back before the liquid has finished its journey. Read it at the speed of a drop working its way through a beard.'],
        ['collar','The named priest is Aaron. The image has followed the oil all the way from his head to his clothes.'],
        ['dew of Hermon','A second mountain enters the poem. Return to the map to see how far this comparison travels to bring moisture to Zion.']
      ],'An experience of people living well together gets two images of richness flowing down. At the end the poem gives that richness a name and a source.'),
      journey('ascents',6,'Carry a drop between mountains','Start at Hermon and move to the last stop. In Psalm 42 we heard water thundering. What change in sound is necessary to sing Psalm 133?','A comparison can move a drop farther than any traveler can carry it. Imagine the blessing arriving as quietly as dew.'),
      lyre('Sing the direction of the drop','Psalm 133:3','Move from the high string down to the low one, leaving a beat between the two groups. Give the first group to the falling oil and the second to the dew. Then try the reverse.','654-321','The title suggests an ascent. The pictures have a downward motion. You have a choice about which of the two directions you want listeners to hear in your tune.'),
      practice('Who blesses whom?','Psalm 134','Give the first two verses to the group that has just arrived. Let the people already there answer with the last verse. Then swap roles. Which direction does the blessing travel each time?',
        'The first voice calls to people serving at night. Their hands can rise as they bless the Lord.',
        'The last verse asks the Lord to bless the person addressed. The blessing goes out from Zion.',
        'The maker of heaven and earth at the end has the same title as the source of help back in Psalm 121. A walker can take the phrase away again.'),
      quiz(
        ['How many Songs of Ascents are in the sequence from Psalm 120 through Psalm 134?',['Twelve','Fourteen','Fifteen'],2,'Count the two ends as well as all the songs in between.'],
        ['What movement links the oil and dew?',['They go down','They rise to heaven','They flow back into a vessel'],0,'Both pictures travel down in a song called an ascent.'],
        ['Which title for God connects the journey’s end with the question about help?',['King of the nations','Maker of heaven and earth','Judge of the gates'],1,'Compare Psalm 121:2 and Psalm 134:3.']
      ),
      reflect('Choose three stops for a walk you know. Match a phrase from these songs to each stop. Where would you want someone else to join you, and what line could they sing?')
    ]),

    lesson('every-breath','A Part for Every Breath','Psalm 150:6','Give a room one line to repeat, hang the instruments up for a moment and choose a last song.','lyre','light',13,[
      text('You are in charge of a choir of complete beginners. Some can read music. Some are still learning to read words. Several arrived late. What could you give them to do together in the next thirty seconds?',
        'Psalm 136 gives you one solution. Take the first part of each verse yourself. Ask everyone else to come in with the second part. If you are alone, use the voice of a storyteller for the opening and try a melody of your own for the reply.'),
      scripture('Psalm 136:1–4',['Give thanks','His loving devotion endures forever'],'How many different opening lines can the same answer serve?'),
      lyre('Make an answer a room can learn','Psalm 136:1','Learn the six notes. Use the middle strings to start and let the lowest note carry the end of the last word. A syllable can share a pitch with the one before it. Switch to Compose and make a second version someone could sing on the first try.','343-421','A response that comes back every few seconds lets people join in long before they have learned the whole story. Try your melody after two very different lines in the song. What do you have to change in your voice?'),
      arrange('Follow the changing half','Work with the opening lines for a moment. Put these events in the order in which the singers remember them.',[
        ['Lights in the sky','Psalm 136:7–9','One thought takes three verses to unfold. A chorus interrupts it twice before the moon has arrived.'],
        ['Israel leaves Egypt','Psalm 136:10–12','The song moves from a sky everyone shares to a particularly painful night in the history of two peoples.'],
        ['A way through the sea','Psalm 136:13–15','The journey through the water is told from the perspective of the people who got away.'],
        ['An inheritance','Psalm 136:21–22','The gift of land has its own place in the memory of Israel. Notice the battles that come just before it.'],
        ['Food for every creature','Psalm 136:25','The camera opens wide again. You can see the results of this line closer to home than the great events of the story.']
      ],'Take out the chorus and try to tell the story straight through. Put it back. The story now has a second voice interpreting every part as it happens.'),
      observe('Who is in the story now?','Psalm 136:22–25','Find a named people, a tiny word that draws the singers into the action and the largest company receiving a gift.',[
        ['Israel','The people have a name in the story and a particular relationship with the giver.'],
        ['us','The singers take the place of the people they have been singing about. Listen for the change in both verses where this word appears.'],
        ['every creature','A daily meal is placed in the same song as the departure from Egypt. The circle of recipients grows again.']
      ],'The room has been repeating a statement about enduring love. For a moment the whole room has also become part of the story.'),
      heading('When the music stops','Turn one page'),
      scripture('Psalm 137:1–4',['we sat and wept','hung our harps','our captors','How can we sing'],'Watch what happens to an invitation to sing when the people making the request have power over the singers.'),
      text('A moment ago you were trying to get everyone in the room to join in. The next song in the collection is about the experience of being told to perform a song of joy by the people responsible for your grief. Take your hand away from the instrument for a minute.',
        'The speakers remember a ruined city. At the far end of the poem their longing for repayment includes a terrible wish for violence against children. If you choose to read those lines, give yourself time. You can acknowledge what the speakers have suffered and grieve for the children their words bring into view.'),
      callout('Listen for who is speaking','The exiles quote their tormentors. They question how to sing, speak to Jerusalem, appeal to God and finally address Babylon. Track each change of audience in [[Psalm 137]]. A cry for revenge in the voice of a devastated people gives a reader a different responsibility from an instruction addressed to that reader.','caution'),
      decision('Who gets to choose a song?','Think about the room where you began this workshop. What might you offer someone whose harp is still hanging on the tree?',[
        ['A place to remember','Psalm 137:5–6','The right hand and the tongue are bound up with memory. The singer cares about what becomes of the city even in the act of speaking.'],
        ['Another person to take the line','Psalm 88:1–2','An earlier singer can supply the words for a day and a night of distress. Someone else could read them.'],
        ['A stretch of quiet','Psalm 62:5–8','A speaker can ask a soul to wait and invite a people to pour out their hearts within a few lines. Leave room for either response.']
      ],'A community with a large songbook has choices. Ask first which song this person wants, and whether they would like to hear one at all.'),
      thread('Fill the room gradually',[
        ['One life','Psalm 146:1–2','A singer calls on the soul again. How long will the singing last?'],
        ['A wounded city','Psalm 147:1–4','The builder of Jerusalem binds up wounds and counts the stars. Try holding those two scales together.'],
        ['Weather, animals, rulers and children','Psalm 148:7–13','Pick the most improbable member of this choir. Imagine the sound it could make.'],
        ['A gathering','Psalm 149:1–3','People gather around a new song. Movement and instruments come back into the picture.'],
        ['Anyone breathing','Psalm 150:6','The last invitation reaches all the way to the edge of the room. Notice the one qualification.']
      ]),
      practice('Stage the finale','Psalm 150','Find a location, a reason, a set of instruments and an invitation. Decide when each new group of performers should enter. Give the final line to someone who arrived just now.',
        'The opening takes us from a sanctuary to the heavens. Both are places where the invitation can be heard.',
        'The second verse gives actions and greatness as reasons for praise.',
        'Air, strings, percussion and dancing fill out the middle of the song. See whether you can perform the rhythm of the last instrument with your hands.',
        'A breath will do for the last line. Remember the mouths of the little children in Psalm 8. They were here almost from the beginning.'),
      quiz(
        ['What stays the same in every verse of Psalm 136?',['The event being remembered','The response about enduring love','The number of people mentioned'],1,'A changing account of creation, history and daily provision receives a repeated interpretation.'],
        ['Why does a demand for music sound different in Psalm 137?',['The request comes from captors','The singers are all beginners','The psalm gives a new tuning'],0,'People in forced displacement are being asked to entertain the people who torment them.'],
        ['What does the final line of the collection ask its singers to have?',['A harp','A place in a choir','Breath'],2,'Everything that has breath receives the invitation.']
      ),
      reflect('Make a collection of three songs for someone you know. Choose a beginning, a middle and an ending. Write a sentence explaining the order. If you made a refrain, decide where in that little book you want it to come back.')
    ])
  ]
};
