import {text,heading,scripture,callout,word,practice,observe,decision,arrange,journey,gallery,steps,thread,compare,cards,timeline,layers,quiz,reflect,lesson} from '../workshop.js';

export default {

  id:'tables',title:'At the Table with Jesus',book:'luk',
  subtitle:'Six visits to the kitchens, dining rooms and roads of Luke',
  description:'Follow the invitations in Luke’s Gospel. Sketch a seating plan, listen to the private thoughts of a host, work out what a tax collector offers to repay and learn to recognize a guest by the way he breaks bread.',
  color:'ember',glyph:'lamp',level:'Foundations',art:'feast',
  outcomes:[
    'Identify the host, guest and observer in a crowded scene',
    'Distinguish a narrator’s description from a character’s private opinion',
    'Connect the guest list at a dinner party to the parable told there',
    'Read a chapter break as part of a continuous journey',
    'Recognize four actions with bread across three scenes'
  ],
  lessons:[
    lesson('host','The Tax Collector Gives a Party','Luke 5:29','Count the invitations hiding in a few sentences about Levi.','feast','city',10,[
      text('A man closes up his place of business, walks away and throws a party for the stranger who called him out of his chair. At least that is what it looks like if you read the story quickly.',
        'Try slowing it down. At whose expense is the meal? Who else is there? If you could stand at the door with a guest list in your hand, which names could you actually write down? A lot happens in the space between a tax booth and a dining room.'),
      scripture('Luke 5:27–29',['sitting','got up','a great banquet','along with others'],'Move your finger every time a person changes position or a new person enters the scene.'),
      gallery('feast','Read the room','Bread, a lamp and figs stand in front of a crowded courtyard. An arched doorway opens to a dark lane.','Explore a possible setting for a meal. Separate the things the painter has imagined from what Luke describes.',[
        [29,49,'The threshold','Luke 5:27–28','We know where Levi was sitting and what he did when he heard the invitation. The story skips the walk to the house.'],
        [60,34,'Who is here?','Luke 5:29','A large crowd of tax collectors and other people are eating together. Luke tells you their occupation and gives no seating chart.'],
        [82,81,'What is for dinner?','Luke 5:29','Luke calls this a great banquet. We can imagine bread and fruit but we cannot recover the menu from this sentence.']
      ],'Look for what the storyteller spends words on. The identity of the diners gets far more attention than what they eat.'),
      observe('Who invites whom?','Luke 5:27–29','Find the first invitation, the response to it, and the person who becomes a host.',[
        ['Follow Me','The invitation comes from Jesus. At this point the person addressed is still sitting at work.'],
        ['left everything','Levi’s response sounds remarkably complete. Hold it beside the location of the next scene.'],
        ['Levi hosted','The man who responded to the first invitation can now make room for a crowd at his own house.']
      ],'Whatever leaving everything means here, the very next action involves using a house and a circle of acquaintances to welcome Jesus.'),
      text('Some questions have two answers because the action changes hands. Who brings whom into a new social world? Jesus calls Levi into the company of people following him. Levi brings Jesus into the company of people who work at tax booths.',
        'Now listen for another shift. Someone at the edge of the scene raises a question. Try to keep track of who hears it first and who answers it. If you are reading with someone, give the two parts to different voices.'),
      heading('Where does the complaint travel?','Cast the scene'),
      arrange('Pass the question along','Put the voices in order. Allow a moment of surprise when the reply comes.',[
        ['The Pharisees and their scribes complain','Luke 5:30','The concern is about eating and drinking with particular company.'],
        ['The disciples receive the question','Luke 5:30','Look for the small phrase that identifies the people being addressed.'],
        ['Jesus supplies an image','Luke 5:31','A doctor walks into a dinner story.'],
        ['Jesus names his purpose','Luke 5:32','Listen for the word “call” after the scene at the booth.']
      ],'A question directed to the disciples draws an answer from the person Levi has welcomed.'),
      compare('The sound of a call',['An invitation','Luke 5:27–28'],['An explanation','Luke 5:31–32'],[
        ['Follow Me','call','The scene at the booth gives a concrete example of the activity Jesus describes.'],
        ['a tax collector','sinners','The complaint has joined two groups in a single sentence. Pay attention to who uses which description.'],
        ['followed Him','repentance','A visible change of direction gives you something to picture when the answer names a change in life.']
      ],'Luke does not supply a list of Levi’s particular wrongs. A tax booth is a location. Let the character’s actions tell you what else you know.'),
      decision('Why does a doctor come to dinner?','Which feature of the comparison answers the complaint most directly?',[
        ['The doctor charges a fee','Luke 5:31','You have supplied something possible from outside the scene. The answer never mentions a bill.'],
        ['The doctor has a reason to be near a sick person','Luke 5:30–32','The company being criticized makes sense in light of the stated purpose. A doctor could hardly work from a place of permanent separation.'],
        ['All the guests have the same illness','Luke 5:31','The image invites a comparison. Diagnosing the guests would ask the picture to do a different job.']
      ],'Now read to the end of verse thirty-two. The image of the doctor is followed by a statement of purpose that includes repentance.'),
      thread('Luke has prepared us for a doctor',[
        ['A hand reaches out','Luke 5:12–13','A man asks whether Jesus is willing to make him clean. Notice how close the response brings the two of them.'],
        ['A dispute about forgiveness','Luke 5:18–21','A man arrives through a roof. The words Jesus speaks first provoke a question about the power to forgive.'],
        ['The man walks home','Luke 5:24–26','The question about forgiveness and the visible healing belong in a single story.'],
        ['A medical image at a banquet','Luke 5:31–32','The reader has already seen Jesus work among people who need help. Think about what those earlier scenes add to this reply.']
      ]),
      practice('One meal, two objections','Luke 5:30–35','Write the question in verse thirty as a question about company. Write the objection in verse thirty-three as a question about timing. Which new picture answers the second objection?',
        'The first question concerns who shares the meal. The second compares the disciples with people who fast frequently.',
        'A bridegroom and his guests enter the answer. The time of a celebration and the time of a painful absence call for different responses. The doctor and the bridegroom answer different objections.'),
      callout('A habit for the rest of Luke','Whenever you encounter a table, make a little list of the people around it. Add another line for whoever is observing or objecting. Watch how often that person receives an invitation to think again.'),
      quiz(
        ['What is Levi doing when Jesus sees him?',['Serving dinner','Sitting at the tax booth','Walking home'],1,'Luke gives us his occupation and his position before the invitation.'],
        ['Who hosts the banquet?',['Levi','A scribe','An unnamed disciple from the crowd'],0,'The person who responded to an invitation becomes a host.'],
        ['Who receives the complaint in verse thirty?',['The cook','Levi alone','The disciples'],2,'Jesus answers a question addressed to his disciples.'],
        ['Which image responds to a question about fasting?',['A roof','A bridegroom','A tax booth'],1,'The bridegroom gives a reason for the timing of a celebration.']
      ),
      reflect('Make two short guest lists. Whom did following Jesus bring into Levi’s life, and whom did Levi bring into the room with Jesus? What remains unknown about the people at the table?')
    ]),

    lesson('see-her','Do You See This Woman?','Luke 7:44','Listen to a thought no one says aloud and follow the direction of a question.','scroll','dust',11,[
      text('Set a place for a host who has a question he will never ask out loud. Set another for a guest who answers it anyway. Leave a little space behind the guest. The person who will change the conversation is standing there.',
        'Luke tells us more about what the host is thinking than we would know if we were in the room. That privilege can make a reader careless. Before interpreting a single motive, take inventory of the words you would be able to hear and the actions you could see.'),
      scripture('Luke 7:36–40',['invited Jesus','behind Him','to himself','Simon'],'Listen for the first time the host’s name is spoken. Who supplies it?'),
      arrange('A silent sequence','Rebuild the woman’s actions without adding a single line of dialogue.',[
        ['Bring a jar','Luke 7:37','The alabaster jar contains perfume. Luke tells us what she learned about the location of the meal.'],
        ['Stand behind Jesus weeping','Luke 7:38','The storyteller locates her near his feet.'],
        ['Wet and wipe his feet','Luke 7:38','Tears and hair become part of an action a person might otherwise perform with water and a towel.'],
        ['Kiss and anoint his feet','Luke 7:38','The perfume from the first line finally reaches its destination.']
      ],'A person can occupy the center of a scene without being given a speech. Pay attention to who gets to interpret her actions.'),
      decision('What can you put in a witness statement?','Imagine reporting only what a guest across the table could have seen or heard. Which sentence belongs?',[
        ['The woman brought perfume and touched Jesus’ feet','Luke 7:37–38','These are visible actions. The witness can also describe tears without having to explain their cause.'],
        ['The host privately doubted that Jesus could be a prophet','Luke 7:39','Luke lets the reader in on that thought. It would be difficult for a witness at the table to report a sentence Simon said to himself.'],
        ['The woman came from a particular occupation','Luke 7:37','The narrator describes her reputation in moral terms. The verse gives us neither a profession nor a personal name.']
      ],'Honor the limits of the description. Resist giving this unnamed woman an identity borrowed from another story.'),
      text('Simon imagines a test for a prophet. If this guest knew what kind of woman was touching him, what would Simon expect him to do? The reader has just been told what the host is thinking. Suddenly Jesus speaks to Simon as though a question were hanging in the air.',
        'A challenge about the guest’s knowledge becomes a test of the host’s judgment. Jesus invites Simon into a very short story. You can do the arithmetic alongside him.'),
      heading('Two balances become zero','Try the arithmetic'),
      observe('Who can pay?','Luke 7:41–43','Find the two amounts, the financial condition the debtors share and the act of the lender.',[
        ['five hundred denarii, and the other fifty','One debt is ten times as large as the other. The difference matters to the question at the end.'],
        ['unable to repay','The smaller debtor also needs help. Each debt is beyond the payer’s means.'],
        ['he forgave both','The lender takes the initiative. Each balance goes to zero.']
      ],'If you were keeping the accounts the two balances would now look identical. What difference would each debtor remember?'),
      cards('Listen to Simon think',[
        ['What must a prophet know, in Simon’s private test?','Who is touching him and what kind of person she is.','Luke 7:39'],
        ['Which debtor does Simon think will love more?','He cautiously chooses the person whose larger debt was forgiven. Listen to the words “I suppose.”','Luke 7:43'],
        ['How does Jesus assess his judgment?','He tells Simon he has judged correctly. Now the host will have to use that judgment in his own dining room.','Luke 7:43']
      ]),
      scripture('Luke 7:44–46',['turning toward the woman','He said to Simon','you did not','but she'],'Turn your head toward one person and direct your next words to another. Try the posture of this sentence.'),
      compare('What did Simon see?',['A thought at the table','Luke 7:39'],['A question at the table','Luke 7:44–46'],[
        ['saw this','Do you see this woman','Both lines involve sight. The question asks whether Simon has seen enough to understand the person.'],
        ['what kind of woman','she wet My feet with her tears','A general category gives way to a list of particular actions.'],
        ['who had invited Jesus','you did not give Me water','The man who offered an invitation is asked to notice the welcome someone else supplied.']
      ],'If you were drawing arrows, one would lead from Jesus’ face toward the woman and another from his voice toward Simon.'),
      text('The comparison unfolds in three pairs. Hear water beside tears, an absent greeting beside repeated kisses and oil for the head beside perfume for the feet. Simon has already supplied the principle that makes sense of a more extravagant response.',
        'Readers have wrestled with the exact relationship between forgiveness and love in verse forty-seven. Let the order of the small story guide the question. Ask what happens before the lender asks for anything, and what the two debtors have left to give. Then listen to the words Jesus speaks directly to the woman.'),
      practice('Give her the final line addressed to her','Luke 7:47–50','List the statements Jesus directs to the woman. In between, copy the question the others ask themselves. Which person receives a word of peace?',
        'Jesus announces forgiveness directly to her. The other guests turn the question of his identity over among themselves.',
        'The last address names her faith and sends her in peace. The story moves from one person’s private assessment of her to words that she can hear for herself.'),
      quiz(
        ['How does Luke tell us Simon’s first objection?',['Through a note','Through a private thought','Through a question to another guest'],1,'The narrator tells the reader what Simon says to himself.'],
        ['What do the debtors share?',['Neither can repay','They owe equal amounts','They have met Simon'],0,'The amounts differ, but both people need the lender to act.'],
        ['Toward whom does Jesus turn while asking Simon a question?',['The lender','The other guests','The woman'],2,'The direction of his gaze and the direction of his words differ.'],
        ['What does Jesus name in his final words to the woman?',['Her occupation','Her faith','The cost of the perfume'],1,'He speaks of her faith and sends her in peace.']
      ),
      reflect('Write three sentences about the woman that stay close to actions Luke actually describes. What difference does it make to begin with what she does?')
    ]),

    lesson('seats','Who Makes the Guest List?','Luke 14:13–14','Track a change of spectators and design a banquet for people who cannot return the invitation.','temple','city',11,[
      text('At one end of the table a group is carefully watching a guest. At the other end the guest is watching them. One side wants to know what he will do on the Sabbath. He has noticed something about the way they choose their seats.',
        'Welcome to a meal where an observer can quickly become part of the lesson. On your first reading, try to name the people in the actual room. On your second reading, make a separate list of the people in the stories told there.'),
      compare('The observer changes places',['Arriving','Luke 14:1–4'],['Finding a seat','Luke 14:7–9'],[
        ['watching Him closely','Jesus noticed','Luke tells us who is doing the looking in each scene.'],
        ['a leading Pharisee','the host','One is a real person at this meal. The other is the host inside a story about a wedding.'],
        ['they remained silent','Give this man your seat','There is an awkward silence in the room and an awkward instruction in the parable. What would you hear in each place?']
      ],'A man is healed in the opening scene. The storyteller keeps the interests of people beyond the socially powerful guests in view from the start.'),
      scripture('Luke 14:8–11',['place of honor','the last place','Friend','humbles himself'],'Listen to what the host has the power to change.'),
      decision('A strategy for applause?','One guest says, “I will take the last seat so that everyone notices when I am moved up.” What would you ask this guest to read next?',[
        ['Only the words about a better place','Luke 14:10','Those words explain the attraction of the strategy. The guest could repeat them and leave the plan intact.'],
        ['The sentence about exalting yourself','Luke 14:11','Is arranging your own public promotion a way of exalting yourself? The summary invites a deeper question about the strategy.'],
        ['A description of the house','Luke 14:1','The identity of the host matters. A more detailed floor plan would still leave the guest’s purpose untouched.']
      ],'It can be surprisingly easy to turn teaching about humility into another way to win a contest for status.'),
      text('Now watch the words that introduce verse twelve. A new person is being addressed. The guests can decide which place to occupy once they arrive. The host exercises a different kind of power much earlier, when he decides whose names will appear on the invitations.',
        'Draw one arrow for an invitation sent and a second arrow if a return invitation can be expected. Which of the two lists below will give you the biggest cluster of arrows pointing in both directions?'),
      observe('The host’s arithmetic','Luke 14:12–14','Look for an expected return, a group left out by that expectation and a much longer time horizon.',[
        ['invite you in return','A meal can function as one half of an exchange between people who can afford to entertain each other.'],
        ['the poor','The new list begins with people whose circumstances may make a return invitation difficult.'],
        ['at the resurrection of the righteous','The host is asked to imagine a reward that cannot be collected from someone sitting across the table.']
      ],'Keep the second guest list in your hand. You will hear something astonishingly close to it in a moment.'),
      heading('A feast within a feast','A new speaker'),
      scripture('Luke 14:15–17',['the feast in the kingdom of God','a great banquet','everything is now ready'],'Mark the last line spoken by someone at dinner and the first line spoken inside Jesus’ reply.'),
      arrange('The messenger’s evening','Follow the servant from one errand to another. Keep an eye on how much room is left.',[
        ['Call the people already invited','Luke 14:17','Food is ready. An earlier invitation has already gone out.'],
        ['Listen to excuses','Luke 14:18–20','A field, five yoke of oxen and a marriage enter the account. Listen to how the third reply differs from the other two.'],
        ['Bring people from the city','Luke 14:21','The servant is sent quickly into streets and alleys. Compare this list of people with the earlier advice to the host.'],
        ['Report the empty space','Luke 14:22','Even after this errand there is room. The servant tells the owner.'],
        ['Go out farther','Luke 14:23','Highways and hedges extend the search. The master wants a full house.']
      ],'The people who assume they can be elsewhere when the meal is ready are missing from the final gathering.'),
      compare('Two guest lists',['Advice to the host','Luke 14:13–14'],['Orders to a servant','Luke 14:21–22'],[
        ['the poor','the poor','The starting point of the invitation is repeated.'],
        ['the crippled','the crippled','Luke uses the same description twice. Think about practical access to the place where the feast is held.'],
        ['the lame, and the blind','the blind, and the lame','The last two descriptions switch order. The groups of guests remain recognizable.']
      ],'The repetition carries a teaching from a real dinner into the center of a parable about a banquet.'),
      text('A diner has spoken warmly about a future feast. Jesus answers with a story in which the hour for dinner arrives in the middle of everyday business. The reasons for staying away sound ordinary enough to put in a calendar. The effect of all three decisions is an empty place.',
        'Pay attention to who is asked to change. A guest can give up a claim to status. A host can give up the demand for a return. An invited person can decide whether to come when the meal is ready. One meal gives us all three positions to try.'),
      practice('Write an invitation that someone can use','Luke 14:12–14','Imagine organizing a real meal. Which conditions might quietly limit the invitation to people like you? Think about cost, transport, physical access, communication and whether someone feels obliged to bring a dish.',
        'Jesus names the ability to repay as a reason a host might choose familiar people. Naming a hidden requirement is a first step toward changing it.',
        'A useful invitation considers what the recipient wants. Ask people about access and preferences in a way that leaves them free to say yes or no.'),
      callout('Read the ending responsibly','The urgent command in [[Luke 14:23]] belongs to a servant inside a story. Read it alongside the desire for a full house. An invitation to a meal or to faith should never involve force.'),
      quiz(
        ['Who notices the guests choosing places?',['A servant','The man who was healed','Jesus'],2,'The one being watched at the beginning becomes an observer himself.'],
        ['To whom does Jesus turn in verse twelve?',['The host','An absent neighbor','A wedding guest inside the parable'],0,'He now addresses the person with power to decide the guest list.'],
        ['Which report prompts the final errand?',['The food is cold','There is still room','The oxen have arrived'],1,'The servant’s report about available space takes the invitation farther.'],
        ['What links the lesson for the host and the story of the feast?',['The same wedding date','A named owner','A nearly identical list of people to invite'],2,'The last two descriptions are reversed, but the groups remain the same.']
      ),
      reflect('Choose one role at this meal. As a guest, host or person receiving an invitation, what choice do you have that you had overlooked?')
    ]),

    lesson('jericho','The View from the Tree','Luke 19:5','Cross a chapter break into Jericho and follow the money after an unexpected invitation.','garden','garden',10,[
      text('There is a man in a tree and there is a man sitting in the dust. Neither can see what he wants to see. A crowd is passing through, and if it keeps moving at this speed the opportunity will be gone.',
        'If you learned the story of Zacchaeus as a child, you may remember the tree better than the road that leads to it. Today we will read right through a large number printed on the page. Start before the number nineteen. Keep going until you have heard two conversations about sight.'),
      compare('On either side of a chapter break',['Approaching Jericho','Luke 18:35–40'],['Entering Jericho','Luke 19:1–5'],[
        ['drew near to Jericho','entered Jericho','The journey continues across the chapter break. The place connects the scenes.'],
        ['a blind man','could not see over the crowd','The two men face quite different obstacles to seeing. Do not lose the difference while tracing the shared language.'],
        ['he cried out all the louder','ran on ahead','One uses his voice and one his legs. Both find a way to act when the crowd is in the way.'],
        ['Jesus stopped','He looked up','In each story Jesus interrupts the movement through the area to address a particular person.']
      ],'Make a simple map with one spot outside the city and another inside. These are relative locations. The text does not identify a particular tree for us to visit.'),
      observe('What does the crowd do?','Luke 18:38–43','Find the instruction from the people in front, the question Jesus asks and the noise the crowd makes at the end.',[
        ['to be silent','The people leading the way would prefer to hear less of this man.'],
        ['What do you want Me to do for you','The man is given the opportunity to describe his own desire. Hear his reply.'],
        ['gave praise to God','The final public response is very different from the attempt to quiet a voice at the beginning.']
      ],'Listen to the sound of this crowd. In the next scene the public response to an act of welcome sounds quite different.'),
      scripture('Luke 19:2–7',['very wealthy','to see who Jesus was','He looked up','today','began to grumble'],'Every time the direction of someone’s gaze changes, point in the new direction.'),
      text('A man wants to see who Jesus is. The first named person to look up and speak is Jesus. He knows the man’s name and asks him to come down quickly. Listen to the curious form of the invitation. A guest announces his own intention to stay at someone else’s house.',
        'Compare the haste in the invitation with the haste of the response. There is one word for the way Zacchaeus welcomes Jesus and another for the sound everyone else makes. Who seems to think a mistake has been made about the guest list?'),
      decision('What will the illustrator show?','You are sketching the next panel in this story. Which detail can you defend from Luke’s description alone?',[
        ['Zacchaeus setting down a particular dish','Luke 19:5–7','The language of staying and being a guest suggests hospitality. Luke never names a dish or even describes the eating of a meal here.'],
        ['Zacchaeus hurrying down with joy','Luke 19:6','His speed and his joyful welcome both appear. You can use them in the picture with confidence.'],
        ['The entire crowd welcoming the guest','Luke 19:7','The public reaction goes the other way. Compare what the crowd said after the first encounter near the city.']
      ],'A course on meals needs room for one invitation where the menu never arrives. The attention goes straight to the host’s possessions.'),
      heading('Two calculations','Read the offer carefully'),
      scripture('Luke 19:8–10',['half of my possessions','if I have cheated anyone','fourfold','this house'],'Which amounts could be calculated from the information in the story? Which amounts remain unknown?'),
      cards('Try some imaginary accounts',[
        ['If the possessions are worth two hundred coins, what is half?','One hundred coins would be designated for the poor. The numbers in this exercise are invented. Luke gives the fraction.','Luke 19:8'],
        ['If someone was cheated out of three coins, what is fourfold?','Twelve coins for that person. Keep this calculation separate from the fraction of the estate.','Luke 19:8'],
        ['Can we calculate how much Zacchaeus will have left?','No. We do not know the size of his holdings, the number of claims or how much each might involve.','Luke 19:8']
      ]),
      text('Readers differ about the force of the verbs in this speech. Some hear a pledge to change, while others hear a defense of what Zacchaeus already does. Compare the way several translations handle the words about giving and repaying. Pay attention to any words that make a time especially clear.',
        'There is plenty to learn before settling that question. Luke gives generosity and restitution different recipients. A gift to someone in need and a payment to someone who was wronged have different histories. The story brings both kinds of action into a conversation about salvation.'),
      thread('Listen to the word “today”',[
        ['A message to shepherds','Luke 2:10–11','A birth is announced as news for this very day.'],
        ['A reading in a synagogue','Luke 4:20–21','An audience hears that a line of Scripture has been fulfilled in their hearing.'],
        ['Under a tree','Luke 19:5','The announced visit has a time attached.'],
        ['At a house','Luke 19:9–10','Salvation is spoken of as arriving today. The house and the son of Abraham belong in the sentence together.']
      ]),
      practice('Who was seeking whom?','Luke 19:1–10','Copy the purpose of Zacchaeus in verse three. Beneath it, write the purpose of the Son of Man in verse ten. Try using those two lines as the opening and closing captions for your sketch.',
        'Zacchaeus is trying to see who Jesus is. His climb gives an elevated view to the man who started behind a crowd.',
        'The Son of Man describes his own mission in terms of seeking and saving the lost. A search by a man in a crowd has become part of a larger search.'),
      quiz(
        ['Which place connects the two encounters?',['Bethlehem','Jericho','Capernaum'],1,'Luke moves from approaching Jericho to entering it.'],
        ['Who first proposes the visit to the house?',['The crowd','Zacchaeus','Jesus'],2,'Jesus looks up and announces that he must stay there today.'],
        ['What does the fourfold payment address?',['A wrong done to a person','The cost of dinner','The value of the tree'],0,'The amount concerns anyone who has been cheated.'],
        ['What public response follows the welcome?',['Praise from everyone','Grumbling','Silence'],1,'The contrast with the previous scene is especially striking across the chapter break.']
      ),
      reflect('Retell the walk through Jericho in six sentences. Give equal space to the man beside the road and the man in the tree. What do you notice by putting them together?')
    ]),

    lesson('hands','Whose Hands Hold the Bread?','Luke 22:19','Trace a loaf through a crowd and watch an argument about greatness break out around the table.','hillside','mountain',11,[
      text('Suppose you have been asked to carry lunch into a field. There are twelve of you to do the carrying, and the people in the grass stretch out farther than you can count. Your entire supply fits easily into a pair of hands.',
        'Luke has a way of making the person who notices a problem part of the way an answer arrives. Follow the food this time. Whose hands hold it at the beginning? Whose hands pass it on? What are those hands carrying when the sun goes down?'),
      scripture('Luke 9:12–15',['Dismiss the crowd','You give them something to eat','five loaves','about fifty'],'Put the two proposals for feeding the people in your own words. Who has the next task in each one?'),
      decision('Make a plan before the meal','You are one of the Twelve as the light begins to fade. Which part of your first proposal shows that you have noticed something important?',[
        ['There is a real need for food and lodging','Luke 9:12','The Twelve see the time, the location and the needs of the people. Their concern makes sense. The next instruction gives them an unexpected role.'],
        ['Everyone already has a place in a group','Luke 9:14–15','The smaller groups come after Jesus speaks. The seating arrangement belongs to the response.'],
        ['The leftovers must be collected','Luke 9:17','That will become a real task. Imagine trying to explain it to someone who has just counted the loaves.']
      ],'The surprise works because the initial concern is reasonable. Keep the dwindling light and the remote place in your account.'),
      arrange('Slow down the handoff','Arrange the actions with the food. Where do the disciples become responsible for the next movement?',[
        ['Take the food','Luke 9:16','Five loaves and two fish appear together in the hands of Jesus.'],
        ['Look up and speak a blessing','Luke 9:16','For a moment the line of sight goes upward.'],
        ['Break the food','Luke 9:16','The intact loaves are now in pieces that can be shared.'],
        ['Give it to the disciples','Luke 9:16','They have a job to do before the food reaches the crowd.'],
        ['Set it before the people','Luke 9:16–17','The first proposal involved sending the people away. The Twelve now have a way to serve them where they are.']
      ],'Try remembering four actions at the center of this scene. Take, bless, break and give. We will hear a related sequence at another meal.'),
      text('The next sentence reports satisfaction and an unusual problem of abundance. Twelve basketfuls remain. Try to tell the story using only the quantities Luke gives you. Let the tension between five loaves, thousands of people and twelve baskets do its work.',
        'Now travel to Jerusalem. A great deal has happened between these two meals. In the new scene there is a room and the time has been carefully arranged. The number of people is much smaller. The words spoken over the bread are about to become much more personal.'),
      heading('A meal between two times','Listen for the future'),
      observe('When does this meal belong?','Luke 22:14–18','Find the name of the meal, the event Jesus expects soon and a future he describes twice.',[
        ['this Passover','The meal comes with the memory of a people rescued from slavery. Read Exodus twelve to hear the story attached to that memory.'],
        ['before My suffering','Jesus locates his desire to eat with the apostles in relation to what lies immediately ahead.'],
        ['the kingdom of God','Listen for the two lines that look forward. Even in the shadow of suffering there is a larger horizon.']
      ],'The same table can hold an old memory, an approaching loss and a future expectation.'),
      compare('Watch the hands again',['In the open','Luke 9:16–17'],['At Passover','Luke 22:19–20'],[
        ['Taking the five loaves','He took the bread','Food is gathered into the hands of Jesus at both meals.'],
        ['spoke a blessing','gave thanks','The words differ. In each line an act of speech comes before the breaking.'],
        ['broke them','broke it','The action is visible from the other side of the table.'],
        ['gave them to the disciples','gave it to them','The earlier scene follows the disciples into the crowd. The later line pauses over the meaning of the gift.']
      ],'A repeated action can carry a new sentence. Listen carefully for the words that make this gift personal.'),
      scripture('Luke 22:19–20',['given for you','remembrance of Me','new covenant','poured out for you'],'Mark the two phrases that identify the beneficiaries of the actions.'),
      thread('Memory and promise at one table',[
        ['A child asks a question','Ex 12:24–27','A household explains a practice by telling the story of a rescue in Egypt. What will the next generation remember?'],
        ['A promise to two houses','Jer 31:31–34','The prophet names Israel and Judah and speaks of a new covenant. Listen for the place where the law will be written and the promise about sin.'],
        ['A cup after supper','Luke 22:20','The language of a new covenant appears in a sentence about what is given for the people hearing it.']
      ]),
      callout('A shared starting place','Christian traditions describe what happens at the Lord’s Supper in different ways. Start by listing the actions Jesus performs, the words he speaks and the future he names. Those are shared materials for a larger conversation.'),
      text('If a storyteller planned to give the disciples a flattering portrait, this would be a lovely place to end the evening. Instead, Luke reports a dispute about who among them deserves the highest standing. The question of greatness comes to the table almost as soon as the bread.',
        'Here is a chance to use what we learned at the house of the leading Pharisee. The arrangement of a room tells you something about the order people expect. Where do you look for the person with standing? Whose work might disappear from your picture?'),
      practice('Find the missing person in the seating plan','Luke 22:24–27','Sketch one person reclining and another serving. Which position would the audience usually associate with greatness according to Jesus’ question? Where does Jesus put himself?',
        'The question expects the person reclining to have the greater standing. It gives the listener a familiar way to picture rank.',
        'Jesus identifies himself with the one who serves. Think back to his hands holding the bread and to the task he gave the Twelve on the hillside.'),
      quiz(
        ['What does Jesus ask the disciples to do in the remote place?',['Send everyone away','Go back to the boat','Give the people something to eat'],2,'The task comes back to the people who raised the concern.'],
        ['Which sequence appears at both meals?',['Taking, blessing or thanking, breaking and giving','Traveling, buying, storing and selling','Taking seats in groups of fifty'],0,'The two scenes have a recognizable sequence with a variation in the words spoken.'],
        ['Which earlier prophet speaks of a new covenant?',['Amos','Jeremiah','Jonah'],1,'Jeremiah thirty-one names Israel and Judah in the promise.'],
        ['What position does Jesus take in his reply about greatness?',['The servant’s place','The highest seat','The seat beside the door'],0,'His reply places him among them as one who serves.']
      ),
      reflect('Choose a meal you know well. Whose hands make it possible? Write a short account of the meal that gives the person serving as much attention as the people seated.')
    ]),

    lesson('stay','Stay with Us','Luke 24:30–32','Travel both ways on the Emmaus road and listen for the guest who acts like a host.','road','dawn',11,[
      text('It is almost evening. Two people have reached the place where they mean to stay. The person who joined them on the road gives every appearance of going farther. There is time to say one thing before the traveler disappears around a bend.',
        'Think of the invitations we have heard so far. One man left his work and gave a party. Another doubted his guest in the privacy of his own thoughts. A tax collector looked down from a tree to discover that he would have company. What could a pair of disappointed travelers possibly offer?'),
      journey('emmaus',1,'Look back toward Jerusalem','Trace the outward journey first. Then select the village to see proposed locations. Which details of the return trip could you tell someone even if you could never settle the exact site?','Luke tells us the direction, the time of day and the urgency of the return. The map gives possible settings for the walk.'),
      compare('The reader has a head start',['On the road','Luke 24:13–17'],['At the table','Luke 24:28–31'],[
        ['Jesus Himself','they recognized Jesus','Luke tells readers the identity of the stranger before either traveler recognizes him.'],
        ['their eyes were kept','their eyes were opened','The repeated mention of their eyes brackets the conversation and the beginning of the meal.'],
        ['walked along with them','reclining at the table with them','The location changes. The companionship continues into the house.']
      ],'Try listening to the story as though you know who the stranger is. Then try hearing it with only the information the two walkers have.'),
      scripture('Luke 24:18–24',['Cleopas','we were hoping','some of our women','Him they did not see'],'Listen to the past tense of a hope and the last thing the travelers say they have heard.'),
      text('Luke lets the walkers tell the guest about his own death. Their account includes the public events, the report from the women and a visit to an empty tomb. A great deal of information is already available to them. The sadness on their faces is also real.',
        'The reply takes them back through Scripture. We might love to have a list of the individual passages used on this walk. Luke gives the starting point, the breadth of the explanation and a question that holds it together. Test the difference between what Luke gives us and what we might supply.'),
      decision('A caption for the road','Which sentence could you print beneath the map using only verses twenty-five through twenty-seven?',[
        ['The first quotation was from Genesis three','Luke 24:27','You might explore that connection in a separate study. Luke never identifies the first verse quoted.'],
        ['The travelers heard a reading of Scripture centered on suffering and glory','Luke 24:25–27','The question about what the Christ must undergo is followed by an explanation beginning with Moses and the Prophets.'],
        ['The travelers interrupted the lesson and went straight home','Luke 24:28–29','The movement toward a village continues. At the point of possible separation the two press the stranger to stay.']
      ],'An honest map can leave one kind of information open while giving another kind with confidence. The same is true of a lesson about this conversation.'),
      heading('A guest takes the bread','Look for the sequence'),
      observe('The invitation changes hands','Luke 24:28–31','Find the words of welcome, the first act with bread and the moment recognition arrives.',[
        ['Stay with us','The pair take the initiative. Their reason has to do with the disappearing daylight.'],
        ['He took bread','The traveler who was asked to stay now performs the actions at the center of the meal.'],
        ['their eyes were opened','The account places recognition just after a familiar sequence of actions. The travelers will soon tell the story themselves.']
      ],'Which earlier meals come to mind before you open the next comparison?'),
      thread('A memory carried by the hands',[
        ['Thousands outdoors','Luke 9:16','Jesus takes the food, speaks a blessing, breaks it and gives it to the disciples. The disciples carry it farther.'],
        ['Passover with the apostles','Luke 22:19','He takes bread, gives thanks, breaks it and gives it to them, with words about remembrance.'],
        ['Two companions at evening','Luke 24:30','Hear the familiar actions again. The return of a pattern can work on a reader’s memory as well as on the people in the room.']
      ]),
      practice('Reverse the direction of the journey','Luke 24:31–35','Circle the time when the two leave. Go back to verse twenty-nine and underline the reason they thought the stranger should stay. Which circumstance has changed? Which has stayed the same?',
        'The day is still drawing to a close. If anything, the reason for staying indoors has grown stronger. Yet the travelers get up that very hour.',
        'They now have something to tell the others. When they arrive they also receive news. Give both reports a place in your account of the evening.'),
      cards('Three things opened in a single chapter',[
        ['At the table','Their eyes are opened and they recognize Jesus.','Luke 24:31'],
        ['On the road, as they recall it','The two remember how he opened the Scriptures to them.','Luke 24:32'],
        ['Among the larger group','He opens their minds to understand the Scriptures.','Luke 24:45']
      ]),
      text('There is one more piece of food. While the travelers are telling the story, Jesus stands among the others. They are frightened. He shows them his hands and feet and asks for something to eat. Someone gives him broiled fish.',
        'The action moves in a new direction. This time Luke follows the food all the way to the moment Jesus eats it in front of them. What question in the room does the act of eating help to answer?'),
      scripture('Luke 24:37–43',['a spirit','My hands and My feet','a piece of broiled fish','in front of them'],'Finish the course by following a small piece of food into the hands of the risen guest.'),
      quiz(
        ['Who learns the stranger’s identity first?',['The innkeeper','The reader','Cleopas'],1,'Luke names Jesus on the road before the companions recognize him.'],
        ['What reason do the travelers give for inviting the stranger to stay?',['The day is almost over','A crowd is waiting','They have found the tomb'],0,'The approaching evening makes the invitation urgent.'],
        ['How do the two describe the moment of recognition?',['A question in Jerusalem','A view of the village','The breaking of the bread'],2,'Their own report at the end of the journey highlights the bread.'],
        ['What does Jesus eat before the larger gathering?',['Figs','Broiled fish','A loaf from the hillside'],1,'Luke records the food and the act of eating in front of people who fear they have seen a spirit.']
      ),
      reflect('Set a place in your memory for one person from these six lessons. Which detail about their welcome, their question or their response to a guest would you like to carry into your next meal?')
    ])
  ]
};
