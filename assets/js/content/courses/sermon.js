import {text,heading,scripture,callout,word,practice,observe,decision,arrange,journey,gallery,steps,thread,compare,cards,timeline,layers,quiz,reflect,lesson} from '../workshop.js';

export default {

  id:'sermon',title:'On the Mountain with Jesus',book:'mat',
  subtitle:'Read the Sermon on the Mount as one speech',
  description:'Take a seat among the listeners in Matthew 5 to 7. Hear how a blessing becomes a challenge, test the difference between a lamp and a performance, and walk through two houses after a storm.',
  color:'teal',glyph:'mountain',level:'Foundations',art:'hillside',
  outcomes:[
    'Follow a change of audience through the Beatitudes',
    'Read the six examples alongside the Law and the Prophets',
    'Explain how two instructions about being seen can belong together',
    'Trace the movement of the Lord’s Prayer from heaven to the dinner table',
    'Test an interpretation of the sermon against its final story'
  ],
  lessons:[
    lesson('a-seat','Who Gets a Seat?','Matt 5:3–10','Trace a change from the people Jesus describes to the people he addresses.','hillside','mountain',10,[
      text('Suppose you arrived just as the teaching ended. People are getting to their feet, looking for their children and brushing the dust from their clothes. You ask two questions. What did he say? Who was he talking to?',
        'A fisherman says, “He was teaching his disciples.” A woman from across the river says, “I heard the whole thing. He was talking to me.” You get to interview Matthew. Read his opening camera directions, then skip to the closing shot. How much of each answer can you confirm?'),
      compare('Two views of the same gathering',['The opening','Matt 5:1–2'],['The ending','Matt 7:28–29'],[
        ['the crowds','the crowds','The group Jesus sees at the start is still listening at the end.'],
        ['His disciples came to Him','the crowds were astonished','One group comes toward the teacher. The closing reaction reaches beyond this inner circle.'],
        ['teach them','His teaching','A single act of teaching holds three chapters together. Let the last lines help you hear the first.']
      ],'Matthew leaves room for both a close circle of disciples and a much larger audience.'),
      gallery('hillside','Choose your listening place','Listeners sit on a slope above a lake while a teacher addresses them.','An imagined hillside. Move through the scene to find three clues Matthew actually supplies.',[
        [52,45,'Across the water','Matt 4:25','The crowds come from a remarkable sweep of places, including the other side of the Jordan. The verse gives you a region of movement, without naming this hill.'],
        [85,50,'A seated teacher','Matt 5:1','Jesus goes up the mountain, then sits down. Picture how differently the scene feels if you imagine him shouting from a summit.'],
        [66,65,'Moving closer','Matt 5:1–2','Matthew draws attention to the disciples coming to Jesus. The painting invents their clothes and where they sit.']
      ],'Use an illustration to start a question. Give the text the last word about what happened.'),
      heading('Eight lines with matching edges','Listen for time'),
      scripture('Matt 5:3–10',['theirs is the kingdom of heaven','will be comforted','will inherit','will see'],'Read each line as two breaths. Stop briefly at the word “for.”'),
      text('If someone had asked for your guess at the first line of a speech about living well, would you have begun with the poor in spirit? The first people Jesus names are able to bring very little to the occasion. One group is in mourning. Another is hungry enough for justice that Jesus can practically hear their stomachs growl.',
        'Read the second breath of each line. The reason these people can be called blessed often lies ahead of them. Someone is going to comfort, fill and show mercy. The grammar gives us a way to speak about a person’s future without asking them to pretend to feel happy today.'),
      word('G3107','This is the word introducing the Beatitudes. Try hearing the line in [[Matt 5:4]] as an announcement made about people who are grieving. What would go wrong if you read it as an order to cheer up?'),
      observe('Frame the promises','Matt 5:3–10','Find the first and last groups in this set of eight. Then look for the promise they share.',[
        ['poor in spirit','The first group receives a promise stated in the present.'],
        ['persecuted because of righteousness','The eighth group is also described by something costly. Pay attention to the reason for that cost.'],
        ['theirs is the kingdom of heaven','The same words occur at the two edges. Inside this frame are six promises about what will happen.']
      ],'Cover the frame and read the middle promises on their own. Then put it back. What does the frame tell you about the kingdom?'),
      thread('Two earlier voices in the crowd',[
        ['A song for the patient','Ps 37:7–11','In a song about watching people get ahead by doing wrong, the meek inherit the land. Notice the advice in the lines before the promise.'],
        ['A voice for mourners','Isa 61:1–3','Comfort arrives in a scene of public grief. The picture gives the mourners clothes to replace their ashes.'],
        ['The words meet on a hillside','Matt 5:4–5','The two lines now stand next to each other. What might each group hear if they knew the longer passages?']
      ]),
      text('You can hear a promise from a safe distance. You can even admire it. Imagine sitting on this hill quietly deciding which of your neighbors is meek. Suddenly the teacher looks straight in your direction. Listen for a small change that will keep going through the next several scenes.'),
      practice('Find the moment you enter the sentence','Matt 5:10–16','Count the second-person words in verses ten and eleven. Then follow that new form of address through the salt, the city and the lamp.',
        'Verse ten still speaks about people in the third person. Verse eleven repeatedly addresses you. The accusation is false and it comes because of Jesus. The details matter.',
        'The people described as salt and light have just heard what it could cost to be associated with this teacher. The light reaches the whole house. At the end of verse sixteen, follow the praise all the way to its destination.'),
      decision('A caption for the doorway','Your class has room to write one line above a sketch of the house in verse fifteen. Which detail would you defend?',[
        ['A light to attract admiration','Matt 5:16','People do see good deeds. Read the last four words of the sentence to find out whom they praise.'],
        ['A light for everyone inside','Matt 5:15','The lamp is put where everyone in the house can benefit. This is an unusually exact detail about who receives its light.'],
        ['A safe place to escape notice','Matt 5:14','That may sound appealing after hearing about insults. It is difficult to hide the city Jesus describes.']
      ],'Save your caption. In the next chapter Jesus will warn his listeners about doing things in public.'),
      quiz(
        ['Who approaches Jesus after he sits down?',['The scribes alone','The disciples','A delegation from Jerusalem'],1,'The disciples come near. The crowds are present too.'],
        ['Which promise frames the first eight blessings?',['They will inherit the earth','They will be called sons of God','The kingdom of heaven is theirs'],2,'It appears in verses three and ten, in the present tense.'],
        ['Where does the speech move into direct address?',['Blessed are you','Blessed are the meek','Blessed are the merciful'],0,'Verse eleven draws the hearers directly into the cost of following Jesus.'],
        ['What does the lamp do?',['It lights a road','It lights the entire house','It marks a place for one disciple'],1,'The detail about everyone in the house turns the lamp into an image of a shared benefit.']
      ),
      reflect('Which blessing would you most want to hear twice? Write the reason Jesus gives for it, then one honest question you would ask from your seat on the hillside.')
    ]),

    lesson('leave-the-gift','Leave the Gift There','Matt 5:23–24','Watch a commandment reshape an ordinary conversation before it reaches a courtroom.','temple','city',11,[
      text('Imagine a film in which the camera stays fixed on one object. A gift lies in front of the altar. Someone has carried it here, carefully set it down and walked away. People keep passing. The camera waits.',
        'How long can you stand the silence before you want to follow the person who left it? Jesus tells a very short story in which something terribly important happens off camera. To find out what the absent person is doing, we need to back up six verses.'),
      scripture('Matt 5:17–20',['the Law or the Prophets','fulfill','practices and teaches','your righteousness'],'Read this as the introduction to a series of examples. Which words lead you to expect continuity? Which raise a new question?'),
      word('G4137','Matthew has already used this verb when he connects an event in the life of Jesus with something spoken earlier. Try [[Matt 2:14–15]]. In the sermon Jesus uses it for his own relationship to the Law and the Prophets. Keep listening for the kind of fulfillment he has in mind.'),
      text('There is a puzzle in this introduction. Jesus makes a strong claim about keeping even a small commandment. He also expects a kind of righteousness his listeners could miss even with the help of expert teachers. The next six examples are an invitation to watch him interpret.',
        'Circle every place where Jesus reports what his listeners have heard. Draw a line underneath his response. Sometimes the earlier words are a direct command. Sometimes a command arrives with an explanation attached. You can check an example against the book of Exodus yourself.'),
      compare('How much is quotation?',['At Sinai','Ex 20:13–14'],['On the hillside','Matt 5:21–22'],[
        ['murder','murder','The command is recognizable even though these two English sentences begin differently.'],
        ['You shall not murder','subject to judgment','The line about judgment follows the command in Matthew. The short command in Exodus ends after the word for murder.']
      ],'Keep the command and its explanation distinct. Jesus uses the same language of judgment as he moves to the treatment of a brother.'),
      observe('Whose memory matters?','Matt 5:23–24','Find the interruption, the direction of the grievance and the action that takes priority.',[
        ['there remember','The place where you remember is the altar itself. In the middle of worship, an ordinary memory counts.'],
        ['your brother has something against you','The grievance belongs to the other person. This is a challenging reversal if you were imagining the person who makes you angry.'],
        ['First go','The first movement is away from the altar. Notice the intention to come back.']
      ],'The unattended gift gives the relationship a place in the picture even while we cannot see it.'),
      arrange('Cut the scene together','Rebuild the order Jesus gives. Imagine the gap between the last two actions.',[
        ['Arrive with your gift','Matt 5:23','The act of worship is underway.'],
        ['Remember a grievance','Matt 5:23','Nothing in the scene suggests that the other person had to ask again.'],
        ['Leave the offering in place','Matt 5:24','A real interruption gives you time to do something.'],
        ['Go to your brother','Matt 5:24','Reconciliation calls for more than an adjustment of mood.'],
        ['Return and offer the gift','Matt 5:24','The act of worship has a future on the other side of this interruption.']
      ],'If you start the story at the altar and end it there, the most demanding action occupies the middle.'),
      text('Now change locations. Two opponents are on their way to court. In both scenes there is a window in which to act. At the altar, you can leave your gift. On the road, you can still talk to your opponent. By the time the judge hands someone over to the officer, control is changing hands.',
        'It is easy to describe these examples as a move from external action to the heart. Follow the feet and you can see a second movement. A change in how I regard someone sends me out of the building to meet them.'),
      thread('Try the method on three more examples',[
        ['The direction of a look','Matt 5:27–30','Listen for the purpose of the look and whose eye is named. The startling picture places responsibility on the person doing the looking. Jesus uses extreme language here. No one should injure their body to obey this image.'],
        ['A piece of paper','Matt 5:31–32','A certificate enters the conversation. The response asks what becomes of the woman who was sent away. For the longer exchange about marriage, read Matthew nineteen.'],
        ['The value of a word','Matt 5:33–37','Hear how many things a speaker can invoke to make a vow impressive. In the closing sentence Jesus takes you back to the shortest words you use.']
      ]),
      callout('Read with care','Christians differ on the application of the divorce sayings. Read [[Matt 19:3–9]] and [[1 Cor 7:10–16]] alongside this passage. A short exercise cannot decide someone’s safety or circumstances. No one should use these lines to pressure someone to remain in danger.','key'),
      decision('A promise to meet at noon','You agreed to help a friend move. A better invitation arrives. Which question gets closest to the last example?',[
        ['Which impressive thing did I swear by?','Matt 5:34–36','The list is remarkable. Yet every item gives Jesus a reason to question the speaker’s power over what they invoke.'],
        ['Was anyone else there to hear me?','Matt 5:37','The closing line puts weight on the answer you gave. A witness never enters the scene.'],
        ['How much can my friend rely on my yes?','Matt 5:37','A plain answer should carry weight. Across these examples, someone else must live with the consequences of what I do.']
      ],'Bring that friend into the frame. What happens at noon if the ordinary word “yes” cannot be trusted?'),
      practice('Make a two-column sketch','Matt 5:21–26','Put the altar on one side of the page and the courtroom on the other. Under each, write the last moment when there is still time to act.',
        'The worshipper can interrupt the offering to seek reconciliation. The opponents can still reach agreement on the way.',
        'The images make urgency visible. They leave open what the other person will do. You can seek repair without assuming that you control the response.'),
      quiz(
        ['What verb does Jesus use to describe his purpose toward the Law and the Prophets?',['Fulfill','Forget','Shorten'],0,'Verse seventeen gives us the verb before any of the examples.'],
        ['Who has a grievance in the altar scene?',['The priest','A brother has something against the worshipper','A judge'],1,'Remembering the other person’s grievance is enough to interrupt the offering.'],
        ['What connects the altar and the road to court?',['A dispute about a gift','The same two named brothers','An opportunity to act while there is time'],2,'The images share urgency even though the locations and outcomes differ.'],
        ['Where does the example about oaths end?',['In the temple','With ordinary yes and no','With a written agreement'],1,'The conclusion brings the reliability of everyday speech into focus.']
      ),
      reflect('Describe one scene from this lesson using only physical actions. Then name the relationship that gives those actions their meaning.')
    ]),

    lesson('weather','Whose Field Gets the Rain?','Matt 5:44–45','Compare an enemy on the road, an enemy in prayer and two fields under one sky.','harvest','light',10,[
      text('There are two fields on either side of a low stone wall. One belongs to someone who fed you during a difficult winter. The other belongs to someone who lied about you in front of the whole village. You can see the rain coming over the ridge. Where would you like it to fall?',
        'Keep the wall in the picture. We are about to follow two of the most demanding examples Jesus gives. At the very end he will turn our attention to the weather.'),
      heading('Check the quotation','A reading experiment'),
      scripture('Matt 5:38–42',['Eye for eye','your cloak as well','two miles'],'Watch for a change in the way the quantities work.'),
      compare('An eye for an eye',['A case involving injury','Ex 21:22–25'],['A series of encounters','Matt 5:38–41'],[
        ['eye for eye','Eye for eye','The older line occurs in a legal case about injury and responsibility. The words Matthew gives us are recognizable.'],
        ['hand for hand','your cloak as well','One image describes a correspondence. In the lawsuit Jesus imagines, the second garment takes the response beyond the original claim.'],
        ['foot for foot','two miles','Listen to the change in the arithmetic. What began as one matched to one ends as two given for one demanded.']
      ],'The legal setting matters. A rule for settling a case and the question of what I will do when wronged occupy different positions in the scene.'),
      arrange('Reconstruct the encounters','Move through the examples in the order you hear them. Notice what changes hands.',[
        ['An insult to the face','Matt 5:39','The response interrupts an expected return blow.'],
        ['A lawsuit over clothing','Matt 5:40','The other garment enters the scene voluntarily.'],
        ['A demanded mile','Matt 5:41','An action that begins under compulsion continues past the stated demand.'],
        ['A request for help','Matt 5:42','The series ends with an opportunity to give or lend. Listen for the change from force to asking.']
      ],'The images span quite different circumstances. Try to describe what they share without treating every person in them as equally hostile.'),
      text('Some readers emphasize a refusal to retaliate. Others notice the unexpected initiative of someone who can choose a response the other person did not foresee. Look again at the verbs Jesus gives the listener. The person being addressed still has agency.',
        'There is also an important limit on how we use these scenes. Pay attention to the direction of the speech. Jesus addresses a potential recipient of harm. Someone doing harm gets no permission here to demand another opportunity. Seeking safety, protection and help is entirely appropriate.'),
      heading('A surprising second half','Open the source'),
      practice('Find the sentence that is missing','Lev 19:17–18','Read both halves of the saying Jesus reports in Matthew five, verse forty-three. Which half do you actually find in these two lines of Leviticus? What do the surrounding lines say about a grudge?',
        'You can find the command to love your neighbor as yourself. The instruction to hate an enemy is absent. The lines around the command forbid nursing hatred and seeking revenge.',
        'Now turn to verse thirty-four of the same chapter. A foreigner living among the people also receives the instruction’s protection. Check what memory is meant to make that possible.'),
      thread('The enemy and the exhausted animal',[
        ['The animal wanders off','Ex 23:4','You know whose animal this is. You also know that the owner is your enemy. The instruction gives you a task.'],
        ['The load is too heavy','Ex 23:5','This time the owner is someone who hates you. Imagine having to work side by side long enough to get the animal upright.'],
        ['The persecutor enters a prayer','Matt 5:43–44','Jesus takes the question into the place where a person speaks to God. Try to name the person each passage brings to mind.']
      ]),
      observe('Which boundary does the weather cross?','Matt 5:44–47','Find the action directed toward a persecutor, a gift shared across a moral boundary and a social habit that might stay inside a group.',[
        ['pray for those who persecute you','The persecutor becomes someone the listener is asked to bring before God.'],
        ['sends rain on the righteous and the unrighteous','The rain falls on both sides of our stone wall. The verse still distinguishes right from wrong.'],
        ['greet only your brothers','A very ordinary gesture can draw a line around a group. Listen to the little word “only.”']
      ],'Go back to verse nine. Where have you already heard a blessing about a family resemblance?'),
      decision('A town wakes up after rain','Which photograph would you put alongside Jesus’ explanation of love for enemies?',[
        ['Two fields glistening on either side of the wall','Matt 5:45','The same giver provides rain to people whose conduct differs. That is the feature of the landscape Jesus points out.'],
        ['A wall that has fallen down','Matt 5:45','A powerful image of peace. The line about rain actually allows you to see the distinction between the recipients while they share a gift.'],
        ['A dry field waiting for its owner to apologize','Matt 5:44–45','The story you would be telling adds a condition to the weather. Try finding that condition in the verse.']
      ],'Analogies have limits. This one asks where the rain falls. It leaves many other questions about the two neighbors open.'),
      text('The final sentence in chapter five can feel like standing at the foot of a cliff. Read the word “therefore” slowly. It sends us back to the picture of a Father whose generosity reaches beyond the circle of those who respond well to it.',
        'Interpreters discuss the full reach of the word translated “perfect.” Before trying to answer every question about perfection, ask a smaller one. What kind of love would still be incomplete according to the two questions just asked?'),
      scripture('Matt 5:46–48',['those who love you','only your brothers','therefore'],'Let the two questions supply the immediate context for the last sentence.'),
      quiz(
        ['Where does the matching language in Exodus appear?',['A harvest song','A legal case','A blessing on travelers'],1,'The passage considers responsibility when people are injured.'],
        ['What instruction appears in Leviticus nineteen?',['Hate your enemy','Help only those who repay you','Love your neighbor as yourself'],2,'The instruction to hate an enemy is absent. The passage also warns against carrying a grudge.'],
        ['What does Jesus explicitly ask listeners to do for those who persecute them?',['Pray for them','Deny the harm','Approve their conduct'],0,'Verse forty-four names prayer as a concrete practice.'],
        ['Which habit does Jesus use to examine the limits of a circle?',['Eating bread','Greeting only members of your own group','Traveling on foot'],1,'A common greeting makes the boundaries of our affection visible.']
      ),
      reflect('Sketch the two fields after the rain. Where would your own instinct put the boundary of generosity, and which line in the text presses on that instinct?')
    ]),

    lesson('shut-the-door','A Lamp and a Closed Door','Matt 6:9–13','Put two sayings about visibility side by side, then pray a plural prayer in a private room.','feast','fire',12,[
      text('There is a lamp on a stand in chapter five. Please leave it there. Sixteen verses into that chapter, Jesus wants other people to see something. By the beginning of chapter six, being seen seems to have become a problem.',
        'Before you try to smooth out the tension, give each instruction a fair chance to trouble you. A friend has offered to pay for groceries for a family down the street. Should she tell anyone? Try to build the strongest case on each side.'),
      compare('Who receives the attention?',['Light in the house','Matt 5:15–16'],['A warning','Matt 6:1–2'],[
        ['before men','before men','The setting overlaps. Other people are present in both sentences.'],
        ['they may see your good deeds','to be seen by them','Listen carefully to the purpose of each action.'],
        ['glorify your Father in heaven','to be honored by men','Follow the honor to its destination. One sentence ends with attention on the Father. The other follows attention back to the giver.']
      ],'You can see a helpful act and still miss the point of the act. The intention and the outcome both deserve a look.'),
      layers('Three rehearsals of one pattern',[
        ['Giving','Matt 6:2–4','A trumpet would gather a crowd. Jesus asks for a privacy so deep that one hand could keep a secret from the other.'],
        ['Praying','Matt 6:5–6','The imagined location changes from a street corner to an inner room. There is still someone to speak to.'],
        ['Fasting','Matt 6:16–18','A face can advertise an invisible practice. Ordinary washing and care can take down the advertisement.']
      ],'stack','The pattern makes what comes between prayer and fasting stand out. Jesus slows down to give us words to say.'),
      observe('Who sees through the door?','Matt 6:5–6','Locate a visible setting, the physical action that changes the audience and the unexpected person who can still see.',[
        ['on the street corners','A street corner is an effective place to collect an audience. The sentence also tells you why these particular people like it.'],
        ['shut your door','The action can change what the person praying has to think about.'],
        ['your Father, who sees','The language of seeing stays in the scene after the other people have gone.']
      ],'Try to remember the sound of this closing line. You will hear it again at the end of the section on fasting.'),
      scripture('Matt 6:7–8',['many words','before you ask'],'If the listener already knows, what kind of conversation is possible?'),
      text('The criticism here has a reason attached. These speakers think the quantity of words will cause them to be heard. The next sentence gives a radically different picture of the one hearing the prayer. He knows the need before it is put into words.',
        'Watch what happens next. Jesus still teaches his listeners how to ask. It is possible to speak out of need without having to explain everything to get someone’s attention. In the next reading, listen for how quickly the prayer changes scale.'),
      heading('From heaven to a loaf','Read out loud'),
      scripture('Matt 6:9–13',['Our Father','Your kingdom','Your will','Give us','our debts','deliver us'],'Read it once as a person alone in a room. A second time, imagine the room full of people you know.'),
      arrange('Build the movement of the prayer','Place the requests in the order Matthew gives them. Notice where the pronouns change.',[
        ['The Father’s name','Matt 6:9','The opening words locate the speaker in a family. The first request concerns the name of the Father.'],
        ['The kingdom and the will of God','Matt 6:10','Heaven and earth fit inside a sentence.'],
        ['Bread for today','Matt 6:11','The next line brings an immediate need to the table.'],
        ['Debts and debtors','Matt 6:12','The speaker is both someone who needs forgiveness and someone with the power to forgive.'],
        ['Danger and deliverance','Matt 6:13','The voice in the prayer continues to speak for a group.']
      ],'The turn to our needs happens without a change of address. The Father whose will concerns the whole earth is asked for a meal.'),
      practice('A plural prayer in a quiet room','Matt 6:9–13','Try substituting “I,” “me” and “my” for every plural pronoun that refers to the people praying. Read the original again. Which people return when you put the plural back?',
        'The opening word is already shared. Bread, the need for forgiveness and the plea for protection belong to more people than the one person behind the closed door.',
        'Try looking back at the family who needed groceries. Can the person who offered to pay and the family receiving the food use the same words to ask for bread?'),
      thread('The line that gets a second hearing',[
        ['Inside the prayer','Matt 6:12','Listen for the comparison between receiving forgiveness and extending it.'],
        ['Outside the prayer','Matt 6:14–15','Jesus returns to this request immediately. Here he speaks directly to the listeners and uses the language of trespasses.'],
        ['Much later in Matthew','Matt 18:23–35','An enormous debt is released. A second encounter tests what the release has meant to the servant. Read the two encounters together.']
      ]),
      decision('Return to the grocery question','Which change in the situation would make you most interested in asking your friend about chapter six?',[
        ['She tells a neighbor where to deliver the food','Matt 5:15–16','Practical cooperation can be visible. You would need to learn more about what the visibility is for.'],
        ['She will help only if her name appears in the neighborhood newsletter','Matt 6:1–2','The condition gives you evidence about the reward she hopes to receive. Ask what would happen if the newsletter never appeared.'],
        ['She has to ask a store employee for help','Matt 6:3–4','The image of two hands presses toward discretion. It would take a further argument to turn it into a ban on asking for help.']
      ],'Use these questions first on your own motives. The sermon will soon ask how well we can see the lives of others.'),
      callout('A small practice','Try an act of kindness that leaves the recipient free to enjoy it without having to praise you. Protect their privacy as carefully as your own.'),
      quiz(
        ['What distinguishes the ends of the two sayings about visibility?',['Who receives the honor','How expensive the gift is','How many observers are present'],0,'One ends with glory going to the Father. The other describes someone seeking praise.'],
        ['Which practice receives an extended example?',['Fasting','Prayer','Giving'],1,'Between the repeated patterns for prayer and fasting comes a model prayer.'],
        ['What makes the prayer communal even behind a closed door?',['A required audience','A list of names','The words our, us and we'],2,'The person praying speaks about needs held in common.'],
        ['Which request does Jesus immediately return to?',['Bread','Forgiveness','Deliverance'],1,'Verses fourteen and fifteen return to human forgiveness and the forgiveness of the Father.']
      ),
      reflect('Write a one-sentence request that could be spoken both by you and by the person on the other side of an act of generosity. What changed as you tried to use the word “our”?')
    ]),

    lesson('today','A Field Guide to Today','Matt 6:33–34','Observe the birds, the flowers and a quiet word that connects worry with treasure.','galilee','garden',10,[
      text('Take a minute to look out a window. Pick one ordinary thing that is alive and moving. A bird on a wire will do. What would you have to notice about that bird to make it a teacher?',
        'Jesus gives his listeners two small field assignments. In the middle of a speech on righteousness, he asks people to look at birds and consider flowers. Resist the temptation to skip straight to the flowers. First we need to find out what brought us outside.'),
      observe('An inventory of losses','Matt 6:19–21','Find one living threat to property, one human threat and the particular part of a person drawn after their treasure.',[
        ['moth','A very small creature can get into something we have carefully put away. Picture a chest of fine clothing.'],
        ['thieves','An intentional act of taking belongs on the same list as the slower processes of decay.'],
        ['your heart','Listen for the order of the two things in verse twenty-one. Where you put a treasure has implications for where your heart will be.']
      ],'Most of us can list things we would be sad to lose. The final line asks where we have put our heart.'),
      layers('Three ways to draw a divided life',[
        ['Two places to keep treasure','Matt 6:19–21','Draw two chests. Which one can a thief reach? Add a small heart to your picture. Where does it go?'],
        ['Two ways to see','Matt 6:22–23','Imagine the eye as a lamp that affects the whole body. What happens to the rest of the picture if the lamp goes dark?'],
        ['Two people giving orders','Matt 6:24','Supply two voices and give them competing instructions. The last line finally names the two possible masters.']
      ],'stack','Three sets of images offer a way into a question about allegiance. The last picture gives money the voice of someone who expects to be obeyed.'),
      scripture('Matt 6:24–26',['God and money','Therefore','Look at the birds'],'Pause at the first word of verse twenty-five. Read the previous sentence again before going on.'),
      text('The hinge is easy to miss. Modern headings sometimes give the passage about worry a fresh start on the page. Read straight across the heading and you can hear a connection. What could make money such a persuasive master? Consider the entirely reasonable questions of where your next meal and your children’s clothing will come from.',
        'The hillside teacher does something tender here. People worried about ordinary needs are invited to look at ordinary creatures. You do not need to visit a palace to conduct the experiment. Soon the teacher will bring a famous king out to the field for comparison.'),
      compare('Two field assignments',['Food','Matt 6:26–27'],['Clothing','Matt 6:28–30'],[
        ['Look at the birds','Consider how the lilies','The audience gets something specific to observe before drawing a conclusion.'],
        ['sow or reap or gather','labor or spin','Listen for the three farming verbs and the two verbs associated with work and making clothing. These creatures live without performing those human tasks.'],
        ['much more valuable','much more clothe you','Both questions ask the listener to move from the treatment of one creature to confidence about another.']
      ],'Which half of the analogy would you miss if you only read the line about birds?'),
      practice('How long does the exhibit last?','Matt 6:28–30','Draw a line from a king to a flower. Mark which one wins the comparison about clothing. Then write down what happens to the grass the following day.',
        'Even Solomon in his glory loses the comparison with a single flower. Try reading the description of his wealth in First Kings ten for the force of that comparison.',
        'The grass is here today and fuel tomorrow. A brief life can still receive extravagant care. The argument gains force precisely because the grass does not last.'),
      decision('Does the bird teach a ban on work?','A student proposes that looking at the birds means a farmer should stop sowing. Which question helps you evaluate the proposal?',[
        ['What color is the bird?','Matt 6:26','This would make a good observation outside. The sentence gives you no particular species or color to use in an argument.'],
        ['Which activity is the listener actually told to stop?','Matt 6:25–27','The repeated concern is worry. The difference between human farming and the life of a bird gives the illustration its force.'],
        ['Did Solomon have a garden?','Matt 6:29','You could investigate this elsewhere. In this line the comparison concerns the splendor of clothing.']
      ],'It helps to distinguish what a picture asks us to notice from every other thing that happens to be true of the picture.'),
      thread('What the Father already knows',[
        ['Before the first request','Matt 6:8','The one hearing prayer already knows the need. Watch what Jesus still invites the listener to ask for.'],
        ['A loaf in a prayer','Matt 6:11','The adequate time horizon for this request is one day.'],
        ['After the field trip','Matt 6:31–33','The needs appear in anxious questions about food, drink and clothing. Once again the teacher says the Father knows. Then he names what to seek first.'],
        ['At the end of the day','Matt 6:34','The closing line acknowledges real trouble. Try reading it in the voice of someone taking a heavy parcel from your arms.']
      ]),
      text('The request for a loaf and the invitation to look at birds belong to the same chapter. Put the two together when you think about hunger. Asking for bread makes sense because the need matters. Giving to people in need was also on the agenda at the beginning of the chapter.',
        'If you are reading with someone anxious about food, consider which part of this chapter addresses the person who has enough to share. A field trip is a poor substitute for a meal.'),
      cards('Three questions to take outside',[
        ['What moves toward the treasure?','The heart. The location of what I keep shapes the direction of my concern.','Matt 6:21'],
        ['Which two masters are named?','God and money. The sentence before the teaching on worry concerns divided service.','Matt 6:24'],
        ['How many days of trouble are assigned to today?','Today has enough of its own. Tomorrow gets its own day.','Matt 6:34']
      ]),
      quiz(
        ['What connects the passage about worry to the two masters?',['A change of speaker','A story about a farm','The word “therefore”'],2,'The opening word asks us to hear what follows in light of the previous argument.'],
        ['With whom does Jesus compare the flowers?',['Solomon','Moses','A disciple'],0,'A king in his glory is compared with a single flower.'],
        ['Which need appears both in the model prayer and in the questions about worry?',['A new home','Food','A longer life'],1,'The request for daily bread and the question about eating belong to one chapter.'],
        ['What does the final line say about trouble today?',['There is already enough','It only exists tomorrow','It proves that the field trip failed'],0,'The invitation to leave tomorrow alone acknowledges the actual weight of today.']
      ),
      reflect('Return to the living thing you noticed at the start. Write one accurate sentence about it, one question it raises for you, and one sentence from the sermon you want to remember today.')
    ]),

    lesson('measure','A Speck, a Beam and a Loaf','Matt 7:12','Use the objects in Matthew 7 to learn how a listener changes places with a neighbor.','scroll','scroll',10,[
      text('Your friend has something in her eye. You offer to help. There is just one problem. A piece of timber the size of a roof beam is sticking out of your own face.',
        'Take a moment to let the absurdity register. How close could you get to your friend before the beam got in the way? Where would you put your hands? Some of the sharpest teaching in this speech arrives in a picture you can barely draw with a straight face.'),
      scripture('Matt 7:1–5',['the measure you use','your own eye','First','then you will see clearly'],'Listen for the direction in which an action travels and the direction in which it comes back.'),
      observe('Follow the offer of help','Matt 7:3–5','Locate the two pieces of material and the condition that changes the helper’s ability to see.',[
        ['speck in your brother’s eye','The speck exists. The brother could genuinely benefit from assistance.'],
        ['beam in your own eye','The comparison of sizes gives away an astonishing failure of perception.'],
        ['First take the beam out','The sequence asks the would-be helper to begin with a demanding task close to home.']
      ],'Look at the last half of verse five. What could the helper eventually see clearly enough to do?'),
      text('You may have heard the opening three words of verse one used to end a difficult conversation. Stay for the entire picture. The conversation can continue, but the order of attention has been reversed. The person eager to correct a tiny fault needs to take a much larger fault seriously first.',
        'Here is another reason to keep reading. A few lines later the listener will have to think carefully about how to give something valuable. Toward the end of the chapter the audience receives a warning about false prophets. You will need discernment to do either of those things.'),
      decision('The difficult line about pearls','Read verse six and choose the claim that would require the least extra information.',[
        ['We are given a list of people who can never change','Matt 7:6','There are no names in the picture. Turning it into a permanent label for particular neighbors goes beyond the information in the line.'],
        ['Something valuable can be offered where it will be destroyed','Matt 7:6','The image describes trampling and danger to the giver. Readers debate which situations Jesus especially has in mind. This is a detail you can see before settling that debate.'],
        ['The pearls were stolen','Matt 7:6','You would have to supply an earlier scene to tell that story. The warning concerns what happens when the pearls are cast.']
      ],'A difficult verse gives you a chance to keep a careful boundary between an observation and an interpretation.'),
      heading('The child’s seat at the table','A change in perspective'),
      arrange('Three small acts','Rebuild the sequence of verbs. Imagine the distance from the thing desired getting shorter with each action.',[
        ['Ask','Matt 7:7','A person voices a need.'],
        ['Seek','Matt 7:7','Now picture the same person moving through a space to look for something.'],
        ['Knock','Matt 7:7','At a closed door the next movement belongs to someone on the other side.']
      ],'Read verse eight and listen to the same three actions come around again. The change of distance is a way to imagine them. The order is in the words.'),
      compare('Two requests for bread',['In the private room','Matt 6:9–11'],['Around the table','Matt 7:9–11'],[
        ['Our Father','your Father in heaven','The relationship used to address God comes back as the reason to trust the giver.'],
        ['daily bread','asks for bread','Bread is something people actually need and know how to recognize.'],
        ['Give us','give good things','In the prayer we speak from the position of a child. In the questions we also imagine being a parent.']
      ],'Try the comparison twice. First imagine being hungry. Then imagine holding a stone in one hand and a loaf in the other.'),
      practice('What does the word “good” do?','Matt 7:7–11','List the gifts requested and the proposed substitutes. Then read the last sentence as if the adjective before “things” were missing. What would change?',
        'Bread and fish are the requests. A stone and a snake make the contrast sharp. The questions expect the listener to reject giving a harmful or useless substitute to a child.',
        'The closing promise describes good gifts. The picture gives us a way to reason about the giver’s character. It leaves real questions about particular unanswered prayers. The passage gives us no grounds for blaming the person who asked.'),
      text('Now the speech turns a person around again. You have been asking. You have imagined being asked. You have even decided which of two objects you would hand across a table. The sentence that follows asks you to carry that double perspective into everything you do.',
        'Notice the direction of the verb. You can spend an entire afternoon avoiding harm to a hungry person without handing them the loaf. What changes if you take seriously the positive action in the next sentence?'),
      scripture('Matt 7:12',['do to others','as you would have them do to you','the Law and the Prophets'],'Read the last expression and remember where you have heard it before in this speech.'),
      thread('A wide frame',[
        ['Near the beginning','Matt 5:17','Jesus names the Law and the Prophets as he explains why he has come.'],
        ['Inside the frame','Matt 5:23–24','Picture the worshipper remembering what someone else has against him. How might taking the other person’s position change the next step?'],
        ['Near the end','Matt 7:12','The Law and the Prophets return in a sentence about how to treat someone else. The speech still has a final challenge to give.']
      ]),
      quiz(
        ['Which word keeps the speck illustration from ending too soon?',['First','Speck','Brother'],0,'The word “first” points to a sequence that includes the possibility of helping later.'],
        ['Which object is proposed instead of a loaf?',['A coin','A stone','A pearl'],1,'The question about bread and a stone asks the listener to respond as a parent.'],
        ['What is the final description of the Father’s gifts?',['Expensive','Immediate','Good'],2,'The adjective is important when we read the earlier invitation to ask.'],
        ['Which earlier expression returns in verse twelve?',['A light on a stand','The Law and the Prophets','Salt of the earth'],1,'The phrasing recalls the introduction to the long middle section of the teaching.']
      ),
      reflect('Think of a conversation in which you wanted to correct someone. What would you notice if you drew the scene from their seat? Write a question you could ask before offering advice.')
    ]),

    lesson('after-the-storm','The Morning After the Storm','Matt 7:24–27','Interview the two builders and put your own hearing of the speech to the test.','storm','waters',11,[
      text('Your assignment is to inspect two houses. You can ask each builder three questions. You can walk around the building and listen to the people inside. There is one catch. You have to file your report the evening before the storm arrives.',
        'What would you look for? Keep your three questions nearby. In a few minutes you will meet two builders who have more in common than you might remember. On the way to their houses there is a gate, an orchard and a group of people giving a very confident account of their work.'),
      layers('Four pictures at the exit',[
        ['Gates and roads','Matt 7:13–14','A small beginning might lead to life. Look at the destinations before you use the size of the crowd to choose a road.'],
        ['Wolves and fruit','Matt 7:15–20','A disguise makes a first impression unreliable. A question about fruit invites a different kind of attention.'],
        ['An impressive account','Matt 7:21–23','People speak directly to Jesus. Their list of accomplishments sounds persuasive until you hear the response.'],
        ['Two houses','Matt 7:24–27','A listener can hear the entire speech and still have a crucial decision to make.']
      ],'stack','Ask what could mislead an observer in each picture. A large crowd, a soft coat, a remarkable story and a completed house all make strong first impressions.'),
      observe('When should you inspect the tree?','Matt 7:15–20','Find the initial disguise, the proposed test and one impossible harvest.',[
        ['sheep’s clothing','The teacher introduces the possibility of a misleading appearance.'],
        ['by their fruit','The test is repeated. Look at both ends of the example about trees.'],
        ['grapes gathered from thornbushes','The question asks the listener to use knowledge of ordinary plants. A harvest tells you something about the source.']
      ],'Go back to the first five verses of this chapter. How could someone use this test while taking the warning about their own eyesight seriously?'),
      scripture('Matt 7:21–23',['Lord, Lord','does the will','in Your name'],'Listen for a phrase the speakers use three times in their own defense.'),
      text('The people in this exchange sound familiar with the language of faith. They can address Jesus directly and describe extraordinary activity. The question that governs the exchange appears before the list. It has to do with doing the will of the Father.',
        'Try hearing the Lord’s Prayer again at this point. The listeners have already been given words that ask for the Father’s will to be done on earth. Now the person praying discovers that the request reaches all the way into their own life.'),
      compare('A request and a test',['In prayer','Matt 6:9–10'],['At the close','Matt 7:21'],[
        ['Our Father in heaven','My Father in heaven','Notice how the form of address changes when Jesus describes the Father to his listeners.'],
        ['Your will be done','does the will','A request made in the inner room meets a question about the actions of a person who addresses Jesus as Lord.'],
        ['Your kingdom come','enter the kingdom of heaven','Both passages make the kingdom more immediate than a distant point on a calendar.']
      ],'Read the first line of the building story now. Its opening word connects it to the warning we just heard.'),
      heading('File your inspection report','Read the fine print'),
      compare('Two reports of the same weather',['House on rock','Matt 7:24–25'],['House on sand','Matt 7:26–27'],[
        ['hears these words of Mine','hears these words of Mine','Both builders had the same opportunity to listen. Hearing alone will fail as a test in our report.'],
        ['acts on them','does not act on them','This is the difference Jesus gives before describing either foundation.'],
        ['The rain fell','The rain fell','The storms begin in the same words. A foundation makes a difference to the outcome. It offers no exemption from the weather.'],
        ['it did not fall','it fell','Now the result is easy to see. On the evening before, you would have needed to ask about the foundation.']
      ],'Count how much of the second account repeats the first one. A few changed words carry the weight of the story.'),
      decision('Choose the strongest interview question','You have one minute with each builder. What could you learn before the rain comes?',[
        ['Did you listen to the whole sermon?','Matt 7:24–27','Both people heard the words. A perfect attendance record would leave your question unanswered.'],
        ['Do you expect a storm this year?','Matt 7:25–27','The weather comes to both houses. The story never reports what either builder predicted.'],
        ['Which thing did you do because of what you heard?','Matt 7:24–26','This question follows the contrast Jesus himself supplies. Ask for a particular example before you file the report.']
      ],'Look back at your original list. Was one of your questions already close to this one?'),
      practice('Return to the crowd','Matt 7:28–29','Underline the response Matthew records. Circle the reason he supplies. Can you tell from these two verses which foundation every person in the crowd chose?',
        'The crowds are astonished. Matthew connects their astonishment with the authority of the teacher.',
        'The question about action remains open. At the end of the story a reader can share the crowd’s astonishment and still have a question to answer.'),
      thread('Three possible foundations to inspect this week',[
        ['A promise','Matt 5:37','Choose a plain yes you recently gave. What specific action will make the word reliable to someone else?'],
        ['A quiet gift','Matt 6:3–4','Choose a form of help that makes the recipient’s need more important than your reputation. How will you know they actually want it?'],
        ['A different seat','Matt 7:12','Before one decision, sit in the other person’s place. What would you be grateful for someone to do for you?']
      ]),
      text('Put down the clipboard. On this final walk through the teaching, the inspector has become a builder. You have heard the blessings, passed the altar, opened a door, looked at birds and held a loaf. Choose one detail small enough to act on and large enough to matter to somebody.'),
      quiz(
        ['What makes the first impression of a false prophet unreliable?',['A disguise','A small audience','A difficult journey'],0,'Sheep’s clothing conceals a very different reality. The teacher points to fruit as a test.'],
        ['Which request from the model prayer echoes in the warning?',['Bread for today','The Father’s will being done','Deliverance from evil'],1,'The prayer and the warning both speak of doing the will of the Father.'],
        ['Which detail distinguishes the two builders?',['The length of the storm','The number of words heard','Acting on what they heard'],2,'The two reports share the hearing and the weather. Their responses and foundations differ.'],
        ['What does Matthew tell us about the crowds?',['They were astonished at the teaching','They all acted immediately','They asked for more instructions'],0,'Their astonishment and the authority of the teacher receive the final emphasis.']
      ),
      reflect('Finish your own inspection report in two sentences. Which words of Jesus have you heard most clearly on this hill? What action could someone else observe in the next seven days?')
    ])
  ]
};
