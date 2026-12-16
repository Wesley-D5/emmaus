import {text,heading,scripture,callout,word,practice,observe,decision,arrange,journey,gallery,steps,thread,compare,cards,timeline,layers,quiz,reflect,lesson} from '../workshop.js';

export default {

  id:'parables',book:'luk',title:'Inside the Parables',
  subtitle:'Tell the story twice. Sit somewhere different the second time.',
  description:'Hear a farmer from the shore, walk the dangerous road to Jericho, wait outside a party and stand at the back of a pay line. Practice noticing the small detail that changes a whole story.',
  color:'olive',glyph:'seed',level:'Foundations',art:'sower',
  outcomes:[
    'Identify the audience and the question surrounding a parable',
    'Distinguish details Jesus interprets from details we imagine',
    'Retell the same scene from two different positions',
    'Compare a story in two Gospels without losing what makes each telling distinctive',
    'Write an ending for an open scene and explain why the real one stops where it does'
  ],
  lessons:[
    lesson('listen','The Listener on the Shore','Mark 4:9','Walk around a field with four kinds of ground, then turn and face the people listening.','sower','garden',11,[
      text('Someone has lent you a boat. The water is moving gently under it. A crowd stretches along the shore so thickly that the speaker has borrowed your seat. Look at the people. Some are leaning forward. One is trying to settle a child. Behind them a few late arrivals are straining to hear.',
        'We made up the child and the late arrivals. Mark gives us the boat and the crowd. Keep that distinction in mind. A good story gives us room to imagine a scene, and a good reader can find the way back to the words on the page.'),
      heading('Where to put the camera','Beside the sea'),
      scripture('Mark 4:1–4',['beside the sea','along the shore','Listen','a farmer'],'The moment the teacher begins to speak, the view changes. How quickly can you move from a boat to a field?'),
      word('G3850','Mark uses this word for the story we are about to hear. A parable can be as brief as a comparison you could repeat in one breath. Some take long enough for several characters to come and go.'),
      gallery('sower','Follow a handful of seed','A farmer flings grain across sunlit furrows beside a path where birds are feeding.','Cover the explanation for a moment. Describe the difficulties a seed might face in each part of this picture.',[
        [51,85,'The footpath','Mark 4:4','Birds take the seed before we see any green growth. Tell this part in a single action word.'],
        [94,61,'The stones','Mark 4:5–6','Here we get a quick start. Imagine visiting at just the moment the shoots appear. What wrong conclusion could you draw about the harvest?'],
        [31,61,'The thorns','Mark 4:7','This time two things grow. The seed has company and the company turns out to matter.'],
        [58,59,'The furrow','Mark 4:8','The last part takes us all the way to harvest. There are several possible amounts of grain even on good soil.']
      ],'The painting lets us see all four places at once. A storyteller can control how long we wait before we hear about each one.'),
      arrange('Retell the season','Put the outcomes in the order the crowd hears them. Give each outcome a different amount of time.',[
        ['Gone before it starts','Mark 4:4','A bird can take a seed in a moment.'],
        ['Up quickly and then scorched','Mark 4:5–6','Sunlight reveals a problem under the ground.'],
        ['Growing with competition','Mark 4:7','The crop fails to materialize even though something is growing.'],
        ['A harvest of different sizes','Mark 4:8','The story reaches numbers that would mean something to a person hoping to feed a household.']
      ],'Can you tell the whole story to someone without using the word soil? Try it once before moving on.'),
      compare('Bookends around the field',['At the start','Mark 4:2–3'],['At the end','Mark 4:8–9'],[
        ['Listen','hear','The very first command makes the ear important. The story comes back to hearing just when we might expect the speaker to explain the harvest.']
      ],'Turn the camera back to the shore. A person can have heard every single detail about planting grain and still have a question.'),
      heading('When the crowd is gone','A second audience'),
      scripture('Mark 4:10–13',['the Twelve','those around Him','mystery','understand'],'Who is with Jesus when the question comes? Pay special attention to the people named alongside the Twelve.'),
      practice('Sit with the hard sentence','Isaiah 6:8–10','Read the words about hearing and seeing in Isaiah. Then return to Mark 4:11–12. What problem about hearing do the two passages hold in common?',
        'A person can be present and hear speech yet come away without understanding. Mark’s account raises a further difficulty. The saying about outsiders sounds like a warning about the very purpose of parables.',
        'Readers differ over how to understand the words about turning and forgiveness. Before settling the question, notice who needs an explanation in the next verse. Even the people close enough to ask have more work to do.'),
      observe('Which part of the comparison is explicit?','Mark 4:14–17','Select what the farmer sows, the initial response of some hearers and the pressure that exposes the shallowness of their roots.',[
        ['the word','We can put this connection in ink. Jesus identifies the thing sown in the first sentence of the explanation.'],
        ['with joy','The quick beginning on rocky ground has an emotional counterpart. A joyful beginning alone gives us very little information about what happens next.'],
        ['trouble or persecution','The explanation names pressures that come because of the word. Look back for the point in the field story when a plant first feels the heat.']
      ],'Distinguish this kind of connection from a detail you supply, like the color of the farmer’s clothes.'),
      decision('Which question does the explanation let you answer?','Three people return from the shore with different things on their minds. Choose one and find out what help the text offers.',[
        ['Was the farmer being careless?','Mark 4:3–8','The story tells us where the seeds fall. We would have to supply a motive or a judgment about farming skill.'],
        ['How can growth happen without a crop?','Mark 4:18–19','Worries, the lure of wealth and other desires crowd in. The comparison with two kinds of growth helps us picture pressure that develops over time.'],
        ['What explains the different amounts in the harvest?','Mark 4:20','There are different yields. The explanation holds them together under hearing, receiving and producing. We get no separate biography for each amount.']
      ],'In each lesson we will keep a little space for questions a story leaves open.'),
      text('The next time you hear this story, try sitting in the boat again. This time keep the faces on the shore in view. When the last words about hearing are spoken, whose face do you want to see?'),
      quiz(
        ['Which detail comes from our imagination at the beginning?',['The boat','A child being settled','The crowd on the shore'],1,'Mark describes the boat and the crowd. We supplied the child.'],
        ['What does Jesus explicitly say the farmer sows?',['The word','Four kinds of seed','A different crop each year'],0,'The first sentence of the explanation gives us this connection.'],
        ['Which outcome involves other things growing alongside the seed?',['The birds','The shallow ground','The thorns'],2,'The thorns grow up and choke the seedlings.']
      ),
      reflect('Choose one moment in the story that changed when you heard the explanation. Write the two versions side by side. Which detail will you listen for next time?')
    ]),
    lesson('it-grows','What Happened While You Slept?','Mark 4:27','Use a time lapse to read three tiny stories about the kingdom, then try the same experiment with a bowl of flour.','orchard','stars',10,[
      text('Imagine trying to film a seed growing in real time. You set the camera in place after breakfast. At lunch you come back to look at the footage. You have several hours of beautifully lit dirt.',
        'Try again with one picture each morning for a month. Now a few seconds of film can hold a change you could never have watched by standing still. Jesus tells a story that makes a similar choice about time.'),
      heading('Three pictures on a strip of film','A farmer’s schedule'),
      scripture('Mark 4:26–29',['scatters','sleeps and wakes','All by itself','as soon as'],'Circle every action performed by the farmer. On the second pass, find the actions with a different subject.'),
      layers('Who is doing the work?',[
        ['Hands in the field','Mark 4:26','A man scatters seed. For the first frame, try to catch the moment a seed leaves his fingertips. He has done something that makes a crop possible.'],
        ['A long stretch of nights','Mark 4:27','The man sleeps and wakes. The seed sprouts and grows. A few words about what the man knows place a limit on his understanding.'],
        ['A crop in stages','Mark 4:28','The earth produces a crop. Imagine trying to reverse the sequence from stalk to head to grain. Which part could you reasonably leave out?'],
        ['A tool in hand','Mark 4:29','Now the pace changes. The man acts as soon as the grain is ripe. The farmer has to be watching closely enough to recognize the moment.']
      ],'stack','Which frames could you illustrate without drawing the farmer at all? Which ones need his hands?'),
      decision('Choose a title for the short film','Try out each title by looking for a verse that helps it and a verse that makes it difficult.',[
        ['The farmer who did nothing','Mark 4:26–29','The man works at the beginning and at the end. It would take some very selective editing to make this title fit.'],
        ['How to make a seed sprout overnight','Mark 4:27','The story leaves the man puzzled about how growth happens. Our title promises an explanation the farmer never receives.'],
        ['A crop with a life of its own','Mark 4:28','The line about the earth producing a crop supports this title. Keep a shot of the farmer in the final scene so we remember his part too.']
      ],'The opening identifies the subject of the comparison as the kingdom of God. Take a moment to say which aspect of growth you think this little film helps us imagine.'),
      heading('A small beginning','Another seed'),
      scripture('Mark 4:30–32',['compare','mustard seed','great branches','nest in its shade'],'What is the smallest object you would need to draw? What is the last living thing to enter the picture?'),
      compare('Where did the birds go?',['At the beginning of the chapter','Mark 4:3–4'],['Near the end of the teaching','Mark 4:30–32'],[
        ['seed','seed','The first story follows seed to several destinations. The second focuses attention on one particular kind of seed.'],
        ['the birds','the birds','Try swapping the actions of the birds between these stories. A bird trying to nest on a bare path creates a very odd picture.']
      ],'One image can do different work in neighboring stories. Before carrying a meaning over from one to the next, ask what actually happens in this scene.'),
      practice('Draw the change in scale','Mark 4:31–32','Give yourself a rectangle the size of a postcard. Place a mustard seed on the left side and draw a branch that could offer a bird some shelter on the right. Could you show both at the same scale?',
        'The telling asks us to travel from the smallness of something being sown to the size of something capable of sheltering life. The garden supplies the comparison. Turning the story into a worldwide catalog of seeds would leave the birds waiting a long time.',
        'Mark has given us two different ways to speed up time. In the first story we can name the stages of growth. The second takes us from the beginning to the result in a few words.'),
      heading('Carry the camera indoors','A kitchen'),
      compare('Two storytellers keep a pair together',['A field and a kitchen','Matthew 13:31–33'],['A garden and a kitchen','Luke 13:18–21'],[
        ['kingdom of heaven','kingdom of God','Matthew and Luke give the opening comparison slightly different wording. Say each out loud and listen for the sound of the repeated question in Luke.'],
        ['his field','his garden','Imagine the difference in the two settings. Both accounts still take us from a seed to branches large enough to receive birds.'],
        ['three measures of flour','three measures of flour','The second story in each account begins with a woman working with leaven and a quantity of flour. Watch for the word that tells you when her story ends.']
      ],'Mark placed a story about a farmer sleeping next to the mustard seed. Here we hear about a woman mixing leaven. How does each neighbor shape what you notice about the seed?'),
      observe('When can the film stop?','Luke 13:20–21','Find the ingredient introduced into the flour, the action the woman takes and the phrase that sets the extent of the change.',[
        ['leaven','The small thing has to be introduced into something else. Try to imagine picking it back out of the mixture.'],
        ['mixed','The woman has an active role. She does something with the ingredient that makes a difference to the whole batch.'],
        ['all of it','The last words give the measure of completion. A single small corner of altered dough would leave this scene unfinished.']
      ],'One final picture is all you have left. Would you point the camera at the woman’s hands or the whole batch of dough?'),
      text('Place the three little films side by side. One takes us through days the farmer spends sleeping and waking. One changes the size of the thing we are looking at. One finishes when a change reaches the whole batch. All three invite us to imagine the kingdom through processes we can watch only in part.'),
      quiz(
        ['What does the farmer do when the grain is ripe?',['He starts sowing for the first time','He brings in the harvest','He takes a longer nap'],1,'The story moves quickly once the moment to harvest arrives.'],
        ['What are the birds doing in the mustard seed story?',['Finding a place to nest','Eating seed along a path','Carrying a scroll'],0,'The birds show what the branches are now able to offer.'],
        ['Which story follows the mustard seed in both Matthew and Luke?',['A missing coin','A man on a journey','A woman mixing leaven'],2,'The two accounts pair the seed with a change that reaches the entire batch.']
      ),
      reflect('Give the three short films one title that would work above all of them. Then write a title that belongs only to the story about the woman and the flour.')
    ]),
    lesson('the-road','Which Side of the Road?','Luke 10:36','Follow two questions about a neighbor and see what happens when the direction of a question changes.','neighbor','dust',12,[
      text('For the next few minutes, imagine you are the innkeeper. A stranger arrives with someone in terrible condition. The stranger spends the night looking after the injured man. In the morning there is money on your counter, a promise about future expenses and a decision to make.',
        'How much do you need to know about the injured man before you agree to care for him? Try to remember his name. His occupation. His hometown. When you find something you cannot remember, check whether the storyteller ever told you.'),
      heading('Back up to the question','Before the road'),
      scripture('Luke 10:25–28',['test Him','what must I do','How do you read it','Do this'],'Read the conversation with two voices. Which person supplies the language about a neighbor?'),
      practice('Build the answer from two places','Leviticus 19:17–18','Read this command beside Deuteronomy 6:4–5. Work out which part of the expert’s reply each passage helps you hear.',
        'The command to love God draws the whole person into view. The line about the neighbor comes in a setting that mentions hatred, a grudge and revenge. Try reading it after you picture an actual disagreement.',
        'Read a little farther in Leviticus 19 to verses 33 and 34. What additional question about love might the expert ask if you placed those lines in front of him?'),
      compare('Track the changing question',['The expert asks','Luke 10:28–29'],['Jesus asks','Luke 10:36–37'],[
        ['my neighbor','a neighbor to the man','Try pointing a finger as each question is asked. The first looks outward from the expert for someone who qualifies. The other asks which traveler acted as a neighbor to a person in need.'],
        ['Do this','do likewise','An instruction about action appears on both sides of the story. The expert has heard an example of what action might cost by the time he hears the second one.']
      ],'For the moment leave the answers covered. Try to tell the story in a way that would make the second question a natural one to ask.'),
      heading('A short journey interrupted','Between two places'),
      journey('neighbor',0,'Look down the road','Find Jerusalem and Jericho. Follow the line from the first city toward the second. Which stop on the actual journey of the injured man can you place with confidence?','We have a point of departure and an intended destination. We would have to guess the location of the attack and the inn. The later steps in the atlas leave the parable and trace a trip in the opposite direction.'),
      gallery('neighbor','At the bend','A man crouches beside another traveler to wrap his arm while an animal waits under the trees.','Touch the details of the illustration. Make two lists as you go, one for what Luke tells us and one for what the painter decided.',[
        [34,44,'A small figure','Luke 10:31–32','We hear that two people pass by. The artist has given a distant figure a particular pace and direction. Could you tell which person this is?'],
        [69,50,'The bandage','Luke 10:33–34','The care of wounds is part of the story. The choice of an injured arm is a way to picture it.'],
        [82,28,'An animal','Luke 10:34','Many of us remember a donkey. This translation simply describes the traveler putting the injured man on his own animal.'],
        [62,75,'The flask','Luke 10:34','We hear about oil and wine. We could supply several different containers for them.']
      ],'Try telling the whole scene once without adding anything about the thoughts of the people who pass by.'),
      decision('Why did they keep walking?','You are casting the parts of the priest and the Levite. An actor asks what motivation the text gives for crossing to the other side.',[
        ['They are afraid the robbers might return','Luke 10:30–31','The road has just been the scene of violence. Fear would be understandable. We have no direct report about what the priest fears.'],
        ['They have an urgent appointment','Luke 10:32','That could give an actor a way to play the role. Luke tells us about approaching, seeing and passing by without giving a schedule.'],
        ['We can stage the movement and leave the motive open','Luke 10:31–33','That choice keeps the repeated actions visible. It also makes the moment when Jesus names the Samaritan’s compassion stand out.']
      ],'Our own experience can give us reasons someone might pass by. Keep those possibilities distinct from the words the speaker puts into the story.'),
      observe('How far does compassion travel?','Luke 10:33–35','Find a feeling, a change in distance and a promise that extends past the end of this visit.',[
        ['compassion','For the third traveler we are given an inner response. What will show us what that response means?'],
        ['went to him','The difference becomes visible in the space between the two people. Try describing this moment without a single word about feelings.'],
        ['on my return','The account reaches ahead to a possible future bill and another meeting with the innkeeper. The cost has yet to be settled.']
      ],'Return to the counter where we began. What would you say if another guest asked what had happened?'),
      thread('Why might the identity of the traveler matter?',[
        ['A difficult reception','Luke 9:51–53','Earlier a Samaritan village declines to welcome Jesus because he is headed for Jerusalem. Keep the word village in view. A whole people could never be reduced to the choice of one village.'],
        ['A rebuke','Luke 9:54–55','James and John react fiercely. Jesus rebukes them. What expectations might this scene leave with a listener?'],
        ['A traveler with compassion','Luke 10:33','In the next chapter a Samaritan is the one who comes near and cares for the injured man. Hear both scenes before you use the familiar title of this parable.']
      ]),
      text('The expert answers the last question by naming an action. He identifies the neighbor through mercy. Jesus gives him the next line of his assignment. The reader is left to imagine what the expert does once he walks away.'),
      quiz(
        ['Who first brings the words about loving a neighbor into the conversation?',['The expert in the law','The innkeeper','One of the disciples'],0,'The expert gives an answer from the Law after Jesus asks how he reads it.'],
        ['What does Luke tell us about the priest and the Levite?',['Both were late for a meeting','Both saw the man and passed by','Both had lost their money'],1,'Their actions are described while their motives remain unstated.'],
        ['Which part of the promise looks beyond the next morning?',['The discovery of the wounded man','The first bandage','Payment for further expenses on return'],2,'The Samaritan anticipates costs that may come after he leaves.']
      ),
      reflect('Speak as the innkeeper for one minute. Then speak as the person who received help. What can each person say about the meaning of neighbor that the other might have missed?')
    ]),
    lesson('two-sons','The Music Outside the Door','Luke 15:32','Follow a repeated invitation from a pasture to a house. Decide where to stand when the story ends.','homecoming','dawn',12,[
      text('You arrive home from work. There is music coming from inside your house. You can hear feet moving in time. Someone has gone to considerable trouble and expense for this celebration, and nobody has told you about it.',
        'Stay here for a moment. A very familiar story sounds quite different from the other side of a door. Before we find out whose party it is, we need to hear two smaller stories that teach us what an invitation sounds like.'),
      heading('Who is eating with whom?','The listeners'),
      observe('Put two groups in the room','Luke 15:1–3','Find the people gathering close, the people who grumble and the ordinary action that appears in the complaint.',[
        ['tax collectors and sinners','This is how the first group is described. Look for the reason they are gathering around Jesus.'],
        ['Pharisees and scribes','The second group offers a judgment about what has been happening. Hear their exact words before trying to match them with anyone in the stories.'],
        ['eats with them','Eating together is part of the complaint. Remember that when we get to a table with food on it.']
      ],'Give the complaint a voice. Try it once with an angry edge and once in a tone of disappointment. Which parts of the next stories sound different when you change the delivery?'),
      compare('Two smaller stories',['A pasture','Luke 15:4–7'],['A house','Luke 15:8–10'],[
        ['a hundred sheep','ten silver coins','One out of a hundred. One out of ten. The missing item occupies a larger share of what the second person has.'],
        ['until he finds it','until she finds it','The terrain changes. The time limit on the search stays the same.'],
        ['Rejoice with me','Rejoice with me','The finder wants company. Imagine what it would sound like if one of the invited neighbors refused.']
      ],'Where does a search end? You could end these two accounts at the moment of recovery. Jesus gives each finder something to say afterward.'),
      practice('Read the first sentence of the long story slowly','Luke 15:11–13','Count the sons. Next, find exactly whom the father divides his property between. Only then follow the one who leaves.',
        'The first sentence gives us two sons. The younger makes the request and the father divides his property between them. The story has made a place for the older son long before we hear him speak.',
        'Imagine retelling the whole story with the opening changed to a man with one son. Where would you expect that version to finish?'),
      heading('The words he practices','A far country'),
      scripture('Luke 15:14–19',['severe famine','no one','hired servants','I will get up'],'How much of the speech begins with a comparison between food abroad and food at home?'),
      compare('A rehearsal and a performance',['In the distance','Luke 15:18–19'],['With his father','Luke 15:20–22'],[
        ['Father','Father','The word he plans to use for the person he has wronged is still available to him when he arrives.'],
        ['I have sinned','I have sinned','The son voices what he rehearsed about the wrong he has done.'],
        ['no longer worthy','no longer worthy','Read one sentence beyond these words on each side. Which request in the rehearsal do we never hear him make when he gets home?']
      ],'The story moves directly to the father’s instructions. An actor might have the father interrupt. A reader can say with confidence that the account leaves the last request unspoken.'),
      gallery('homecoming','Two moments in one frame','An older man reaches out to a returning son beside a glowing doorway. Another son stands apart.','This painting brings two times together. Tap the figures to reconstruct the order Luke gives them.',[
        [29,66,'A long way off','Luke 15:20','The father first spots his son in the distance. Which person covers the last stretch of ground at a run?'],
        [64,45,'An embrace','Luke 15:20–21','The father embraces and kisses his son before we hear the rehearsed words. Try reversing those actions and listen for the difference.'],
        [79,53,'The house','Luke 15:22–24','The father gives several orders. List the things someone has to fetch before the household can celebrate.'],
        [92,45,'A figure apart','Luke 15:25–28','When the older son approaches, the celebration is already underway. The picture lets us see him watching an earlier moment that Luke never says he witnessed.']
      ],'Imagine a second picture in which the father is outside with the other son. What would you keep the same?'),
      heading('What the older son calls him','Outside again'),
      arrange('Listen to the family words','The relationship between the two sons is described three times. Put the speakers in order.',[
        ['A servant reports the news','Luke 15:27','The servant names the returning person as the older son’s brother.'],
        ['The older son protests','Luke 15:29–30','The older son names the other man as this son of yours. He can describe the relationship to his father without naming his own.'],
        ['The father replies','Luke 15:31–32','The father calls the man outside his son and brings the word brother back into the conversation.']
      ],'Which of those words would you emphasize if you were reading the father’s last sentence?'),
      decision('Will he go inside?','A director wants one last shot after the father’s words. Test three possible endings.',[
        ['He steps through the door','Luke 15:31–32','The father gives him reasons to join in. A step over the threshold would answer a question the teller leaves open.'],
        ['He walks away into the dark','Luke 15:28–30','His anger is real and he refuses to go in. The story gives us the father’s reply after that refusal, leaving room for something to change.'],
        ['The picture fades on the invitation','Luke 15:1–2','This choice brings us back to a complaint about people eating together. The people hearing the story also have a response to make.']
      ],'Go back to the two small stories. We know how the finders feel about what they recovered. The longest story gives a voice to a person who cannot feel that joy yet.'),
      text('Let the music play a little longer. You have been waiting outside since the start of this lesson. What do you hear in it now that you know who was missing, who came home and who is still in the doorway?'),
      quiz(
        ['What complaint opens the chapter?',['Jesus welcomes sinners and eats with them','A shepherd has charged too much','Nobody has invited a musician'],0,'An argument about welcome and a shared meal surrounds the stories.'],
        ['What does each finder ask friends and neighbors to do?',['Help buy a new field','Count the coins again','Rejoice with the finder'],2,'Both smaller stories extend the joy beyond the person who found what was missing.'],
        ['Who speaks last in the story of the sons?',['The servant','The father','The older son'],1,'The father gives a reason to celebrate. We never hear the older son’s final answer.']
      ),
      reflect('Write a short invitation to the older son that takes his complaint seriously. Underline the words that come from Luke’s account. Leave the reply blank.')
    ]),
    lesson('the-ledger','The Sentence He Has Heard Before','Matthew 18:33','Compare two pleas word for word. Notice what happens when a person moves from one side of a debt to the other.','scroll','scroll',12,[
      text('An actor has a line to deliver twice. The first time he speaks it, his wife and children are in danger of being sold. The second time someone else is standing where he stood, saying almost the same words to him.',
        'Wait a moment. We have given the actor the wrong instruction. He only gets to say the line once. His second job is to listen. The question for us is whether the way he listens will change anything.'),
      heading('How many times?','Peter’s question'),
      scripture('Matthew 18:21–23',['how many times','seven times','settle accounts'],'Peter begins with a number. Jesus answers with another number. Notice what the king is doing in the very next sentence.'),
      practice('Find the earlier use of the word brother','Matthew 18:15–17','Look for the aim of the first conversation described here. If it goes well, what has the person who initiated it gained?',
        'The chapter has been discussing what to do when someone sins. Jesus makes room for naming a wrong and for involving other people when a hearing fails. In the first case, the possibility of regaining a brother gives a reason for going to him.',
        'Peter now asks about forgiving a brother who sins against him. How differently would that question sound if it came after a lesson about arithmetic instead of a conversation about a relationship?'),
      callout('Two ways of printing the number','You may know the reply as seventy times seven. The Berean Standard Bible here reads seventy-seven times. Try telling the story with either number in your opening. Does the king ever instruct his servants to keep a count of how many times they have forgiven someone?'),
      heading('Open the accounts','The master and the servant'),
      observe('One line in the ledger','Matthew 18:24–27','Find the size of the debt, the promise the man makes and the action that goes beyond what he asks.',[
        ['ten thousand talents','Hold on to the unit as well as the number. In this account a talent measures a quantity of wealth. It has nothing to do with a person’s musical gifts.'],
        ['pay back everything','The man asks for time and offers a promise that sounds different when you remember the narrator has just told us he cannot pay.'],
        ['forgave his debt','The master does more than extend a deadline. What would you write on the account now?']
      ],'Leave a blank line under the amount. We will need room for a second account with the positions reversed.'),
      compare('A change of roles',['The first plea','Matthew 18:25–27'],['The second plea','Matthew 18:28–30'],[
        ['fell on his knees','fell down','The bodies of the two people in need tell a similar story. Try reading both speeches from the same position in a room.'],
        ['Have patience with me','Have patience with me','An audience might be able to speak along the second time. Which person in the scene ought to recognize the line?'],
        ['released him','thrown into prison','Trace the different endings of the two conversations. The person who was given his freedom is now responsible for someone else losing theirs.']
      ],'The second amount is given in denarii. Subtracting one printed number from the other would be like subtracting a number of small coins from a weight of silver without asking what either is worth.'),
      decision('Freeze the story on the word patience','An editor can cut to one of three faces. What will the audience notice from each angle?',[
        ['The second debtor','Matthew 18:28–29','He has been grabbed and is in immediate danger. What reason could he have for hoping his plea will work?'],
        ['The first debtor','Matthew 18:26–28','The audience has just watched him in a similar position. We can feel the tension between the words we remember and what he does with his hands.'],
        ['The watching servants','Matthew 18:31','The private exchange has witnesses. The teller lets us hear their distress and see what they do with it.']
      ],'The witnesses return to the master. When the story gets there, listen for the reason the master gives for having canceled the first debt.'),
      scripture('Matthew 18:32–35',['I forgave','just as I had','from your heart'],'The ending is severe. Which sentence draws the comparison between the treatment received and the treatment given?'),
      practice('Try a shorter ending','Matthew 18:31–35','Stop at the question in verse 33. What point is the master making there? Now read the final two verses. How does the pressure on the listener change?',
        'The question makes mercy received the measure of what the servant should have done. The following lines describe punishment and address the hearers directly. The distance between a story about servants and Peter’s original question suddenly shrinks.',
        'A warning about forgiveness should never be used to force someone back into danger. Earlier in the chapter, wrongs can be named and other people can be called in. The story supplies no permission to harm a person who has already been hurt.'),
      heading('What the comparison asks','Another account of debt'),
      compare('Two different questions about money owed',['A question to Simon','Luke 7:41–43'],['A question to a servant','Matthew 18:32–33'],[
        ['forgave both','I forgave all','In the shorter story a lender releases two people. The longer story follows someone who is given an opportunity to do what the master did for him.'],
        ['love him more','had mercy','The questions direct our attention differently. One asks how a person might feel toward the lender. The other asks how a person treats a fellow servant.']
      ],'Keep the question attached to its story. The same image of canceled debt can help a listener think in more than one direction.'),
      text('In Matthew 6:12 Jesus teaches people to pray about debts and debtors in the same breath. Read the line aloud, once with a pause in the middle and once without. How much of the longer story can you hear inside that short request?'),
      quiz(
        ['What does the first servant ask the master for?',['Patience while he repays','A place at a feast','Permission to leave the country'],0,'He promises repayment. The master goes further and cancels the debt.'],
        ['What action brings the second encounter to the master’s attention?',['A messenger finds a lost letter','The other servants tell him','The debtor returns the money'],1,'The witnesses are distressed by what they see and report it.'],
        ['Which relationship is at the center of the master’s question?',['The lender and a rival king','The servant and a tax collector','The servant and his fellow servant'],2,'The master asks why mercy received failed to become mercy shown to someone else.']
      ),
      reflect('Write the repeated sentence in the middle of a page. Above it describe the first person who hears it. Below it describe the second. Where would you pause if you read this story to a group?')
    ]),
    lesson('a-denarius','Stand at the Back of the Line','Matthew 20:10','Keep a record of hours, promises and payments in a vineyard. Watch for a change in what the workers expect.','vineyard','dawn',10,[
      text('Take a small coin from a pocket or draw one on a scrap of paper. Write a sentence beside it describing what you would be willing to do in exchange for that amount. Now imagine you have finished the work and you are waiting in line to be paid.',
        'Before the coin reaches you, you see what the person ahead of you receives. Has the value of the coin changed? Has anything else changed?'),
      heading('A question on the previous page','First and last'),
      scripture('Matthew 19:27–30',['left everything','what then','first','last'],'Listen to Peter’s question. What does he hope to learn about the future of people who have already made sacrifices?'),
      compare('Two sides of a story',['The saying before it','Matthew 19:29–30'],['The saying after it','Matthew 20:15–16'],[
        ['first will be last','last will be first','The two sayings surround the parable. Say them without looking at the screen. Which word comes first each time?'],
        ['last will be first','first will be last','The same reversal now sounds different after we have watched people actually change places in a line.']
      ],'The chapter number can make us stop reading just as Jesus is about to tell a story. Try continuing directly from the saying into the first word of chapter 20.'),
      heading('Interview the workers','Morning to evening'),
      timeline('What did each group hear?',[
        ['Early','An agreed amount','Matthew 20:1–2','The first group hears a particular amount and accepts it. Write a denarius beside that group.'],
        ['Third hour','A promise about fairness','Matthew 20:3–5','A second group is told it will receive whatever is right. What number could you write here with confidence?'],
        ['Sixth and ninth hours','More trips out','Matthew 20:5','The story moves quickly through the next two trips. Picture workers in the field looking up each time a new group arrives.'],
        ['Eleventh hour','An answer in the marketplace','Matthew 20:6–7','The last people get a chance to explain why they have been standing there. Give them their own line in the record.']
      ]),
      practice('Test a guess about the late arrivals','Matthew 20:6–7','Imagine you heard someone say the final group had refused to work all day. Which part of the conversation would you bring to that person’s attention?',
        'Their explanation is that nobody has hired them. We have no account of earlier offers they turned down. What looks different about the day when you imagine spending it waiting to be chosen?',
        'We have heard the landowner’s question and the group’s reply. We have very little information about the lives they will return to when evening comes. Mark your guesses as guesses.'),
      scripture('Matthew 20:8–10',['his foreman','starting with the last','assumed','also received'],'Watch for the moment a new number appears in someone’s mind without being written into an agreement.'),
      decision('Try a different order of payment','You are the foreman. Imagine changing just one stage of the evening. Which version would give the first workers the best chance to make a comparison?',[
        ['Pay the early workers and send them home','Matthew 20:1–2','The agreed wage could be paid in full. The workers might leave before learning anything about the payments to those who came later.'],
        ['Begin with those who worked one hour','Matthew 20:8–10','This is the instruction the owner gives. The first group can watch the last receive their pay before making an assumption about their own.'],
        ['Hand everyone a sealed purse at once','Matthew 20:11–12','This would require inventing purses and a way for workers to find out what was inside each one. The story creates a moment of expectation with a much simpler device.']
      ],'A detail that looks like routine administration makes the central conversation possible.'),
      observe('Hear the grievance in their own words','Matthew 20:11–12','Find the length of the shortest shift, the word about the relative standing of the groups and a physical hardship.',[
        ['one hour','The earliest group is keeping track of the work the last group did.'],
        ['equal to us','Try stressing this phrase as you read the complaint. How would it sound if all the workers had gone home without seeing anyone else’s pay?'],
        ['scorching heat','The story gives us a reason to picture how the early workers feel at the end of the day. When did that heat make their work hardest?']
      ],'Hold on to the worn hands and the heat of the day when the owner starts to speak. Let each side get a full hearing.'),
      heading('An answer to one person','Friend'),
      practice('Give each question a job','Matthew 20:13–15','Sort the owner’s questions under three headings of your own. Which looks back to the morning? Which turns attention to what the worker sees in someone else’s hand?',
        'The first reaches back to an agreement. Another concerns the owner’s right to decide what to do with his own resources. The last considers whether someone else’s enjoyment of generosity can give rise to envy.',
        'Take your coin out again. Which of those questions could you answer by looking at the amount printed on it? Which would require looking at your own reaction?'),
      callout('An evening payment','In [[Deuteronomy 24:14–15]] a hired person’s need is the reason to pay before sunset. That is a helpful companion text for imagining what the evening might mean to a worker. In Matthew the opening tells us that the comparison concerns the kingdom of heaven. A whole wage policy would take more than this single story to establish.'),
      text('Go back to Peter’s question about the people who have left everything. Try reading the reply in Matthew 19 again after you have stood at both ends of the line. What comfort is there in the promise? What comparison might the last sentence keep a listener from making?'),
      quiz(
        ['Which group agrees on a particular amount before work?',['The first workers','The last workers','The people at the ninth hour'],0,'The agreement about a denarius is made early in the morning.'],
        ['What makes the first group expect more?',['A second promise from the landowner','A notice posted at the gate','Seeing what the last group receives'],2,'The order of payment gives them time to form a new expectation.'],
        ['Which words appear on both sides of the vineyard story?',['Road and inn','First and last','Cold and rain'],1,'Versions of the saying about first and last frame the account.']
      ),
      reflect('Write two short entries for the same evening. Start one with the person who waited all day for work and one with the person who worked in the heat. Which detail is hardest to hold in mind when you switch places?')
    ]),
    lesson('a-hearing','A Widow Asks for a Hearing','Luke 18:1','What if a storyteller tells you the point before he begins? Compare a judge who keeps refusing to listen with the God people pray to.','gate','city',11,[
      text('You have a case to bring before a judge. You go to the place where the judge hears cases. Nothing comes of it. You go again. You go home without an answer again. How many trips will a storyteller need to describe before you start to feel the weight of the wait?',
        'For our last lesson Luke tries something different. We already know why the story is being told before the first character appears. Keep that first sentence handy. We will need it at the end.'),
      heading('The introduction is part of the story','A clue up front'),
      scripture('Luke 18:1–3',['pray at all times','lose heart','neither feared God','kept appealing'],'Separate the purpose Luke gives us from the information we have about each character.'),
      practice('Mark the missing details','Luke 18:2–3','Draft a file for the widow’s case. Leave a blank wherever the story gives you too little information. What is the name of the town? Who is the other party? What outcome is she asking for?',
        'The account gives a type of place, a description of the judge and a repeated appeal for justice against an adversary. There is room to imagine a dispute over property or money. The details of a specific dispute stay off the page.',
        'If you were telling a story about a difficult legal question, you might need a great deal more information. What can you learn about persistence from the file as it stands?'),
      observe('Overhear the judge','Luke 18:4–5','Find how long the refusal lasts, whom the judge is talking to and the thing he wants to bring to an end.',[
        ['For a while','Try making the pause after this phrase twice as long as usual. Which character has to live through that pause?'],
        ['himself','We can hear his reasons. The widow inside the story may never learn what finally changed his mind.'],
        ['wearing me out','The judge is unusually frank about whose interests he has in mind. He wants relief from these repeated appeals.']
      ],'Imagine hearing only the ruling. Would you be able to tell from the outcome what sort of person this judge is?'),
      decision('Where should the comparison land?','The next words ask us to listen to this unjust judge. What might we do with his example?',[
        ['Copy the judge’s reason for granting the request','Luke 18:2–5','The opening has already described his indifference. Jesus calls attention to his injustice in the next sentence. We would need a strong reason to take him as an ideal.'],
        ['Ask what can be expected from someone who loves justice','Luke 18:6–8','Even a person with this judge’s character responds. The questions that follow invite a comparison with the response of God to people who cry out.'],
        ['Calculate a successful number of visits','Luke 18:1–3','We have the pattern of returning without a record of the number of visits. Luke’s introduction speaks to the risk of giving up.']
      ],'This comparison depends on a difference. The judge’s character helps us hear the force of the next question.'),
      heading('A second door that takes time to open','A friend at midnight'),
      compare('What do the two people need?',['Three loaves','Luke 11:5–8'],['A hearing','Luke 18:3–5'],[
        ['a friend','a widow','One story makes a relationship between friends central to the request. The other puts a widow before someone in authority.'],
        ['persistence','perpetual requests','Both accounts give us a reason the person being asked finally acts. Listen to how the explanations sound from inside the door or behind the desk.']
      ],'Go one step beyond the story of the loaves to Luke 11:9. What everyday actions become a vocabulary for prayer?'),
      thread('A question about time',[
        ['How long?','Psalm 13:1–2','An ancient prayer returns to the same question several times. Let each repetition take a full breath. What would be lost if we heard it only once?'],
        ['Day and night','Luke 18:7','The phrasing gives us a picture of people who keep calling out. Imagine hearing them in the dark as well as in daylight.'],
        ['When he comes','Luke 18:8','The final question concerns what the Son of Man will find. Where has our attention moved since the judge began speaking to himself?']
      ]),
      callout('When a reply takes a long time','The words about prompt justice can be difficult for people still waiting for wrongs to be put right. The story makes room for the experience of crying out day and night. It gives no timetable for the resolution of a particular loss or a reason to blame the person waiting.'),
      heading('One more turn','Two people at prayer'),
      practice('Try the method on a story we have not covered','Luke 18:9–14','Find the description of the audience before you read the prayers. Draw where the two people stand. Choose the moment that might surprise a listener. Then ask what happens to the people by the end.',
        'The introduction identifies people confident in their own righteousness who look down on others. A Pharisee and a tax collector both go to pray. One prayer even includes an assessment of the other person in the room.',
        'Jesus pronounces a judgment about who goes home justified. Try the difficult exercise of reading this without congratulating yourself on being unlike the person who compares himself with others.'),
      cards('Take these questions to another parable',[
        ['Who is within earshot?','A complaint about eating together prepares us to hear a story about a celebration. Look one or two sentences before a story begins.','Luke 15:1–3'],
        ['What is the order doing?','A sequence of payments lets people compare their wages. Imagine changing one part of the order and listening for what disappears.','Matthew 20:8–10'],
        ['Which questions are still open?','A question about faith remains hanging in the air. Try leaving it there for a few moments before supplying an answer.','Luke 18:8']
      ]),
      text('We began in a boat facing a crowd, with an instruction to listen. Here a person who has every reason to give up keeps asking to be heard. The next time you read a parable aloud, leave a little silence after the last sentence. Listen for the question that travels home with you.'),
      quiz(
        ['What purpose does Luke name at the start?',['Learning courtroom procedure','Praying without losing heart','Counting the widow’s visits'],1,'The introduction tells us what kind of difficulty this story addresses.'],
        ['What does the judge say to himself?',['He wants the repeated requests to stop','He has discovered new evidence','He has always respected everyone'],0,'His stated motive is relief from the widow’s persistence.'],
        ['What does the question at the end ask about?',['The name of the town','The value of the claim','Whether the Son of Man will find faith'],2,'The closing question turns toward the state of the people waiting.']
      ),
      reflect('Pick a parable you have heard many times. Use the three questions on the cards. What could you ask a group that would let a first-time listener make a discovery?')
    ])
  ]
};
