import {text,heading,scripture,callout,word,practice,observe,evidence,decision,arrange,journey,voices,gallery,steps,thread,compare,cards,timeline,layers,quiz,reflect,lesson} from '../workshop.js';

export default {

  id:'emmaus',book:'luk',title:'The Road to Emmaus',
  subtitle:'Spend one day in Luke 24. Walk out with two disappointed friends and find out what brings them back.',
  description:'A slow reading of the story behind the name Emmaus. Pick up the trail of the women from Galilee, take a part in the conversation, follow the map and gather at a lamplit table. Learn to hear an echo, test a proposed connection and tell the story in a voice of your own.',
  level:'Foundations',color:'gold',glyph:'path',art:'bread',
  outcomes:[
    'Trace the chain of witnesses from the burial to the evening in Jerusalem',
    'Hear how a story changes when the listener already knows the ending',
    'Connect the hope of the travelers with the opening scenes of Luke',
    'Distinguish the claims of the Gospel from possible echoes in other passages',
    'Trace three openings in the Greek text and the return to Jerusalem',
    'Tell the story in three minutes using details you can locate on the page'
  ],
  lessons:[
    lesson('morning','What the Women Remember','Luke 24:8',"Why did the first witnesses bring spices to a tomb that was already empty?",'tomb','dawn',11,[
      text("The road to Emmaus begins at a grave in Jerusalem. Jesus was executed by the Romans on a Friday. Women who had followed him from Galilee watched a man named Joseph lay his body in a rock tomb. They went home to prepare burial spices and rested on the Sabbath, the weekly day of rest.",
        "At dawn on the first day of the week, they returned to finish what they had begun. Luke tells us what the women saw, then what they remembered. Both matter when two travelers later try to explain why they have lost hope."),
      scripture('Luke 23:49',['the women','from Galilee','watching'],'Take your place with the people standing at a distance. Before turning to the next scene, ask how long some of these witnesses have been traveling with Jesus.'),
      practice('Find two familiar names','Luke 8:1–3','Go back to the time when Jesus was traveling from place to place. List the named women. How are these travelers contributing to the journey?',
        'Mary Magdalene, Joanna and Susanna are named alongside others. Luke mentions both healing and the material support the women give out of their own resources.',
        'Keep the list. Soon Luke will give us names again. Compare only the people he actually names in both places.'),
      thread('Carry one object across the break',[
        ['The burial','Luke 23:50–54','A council member acts. What does Luke tell us about the tomb before anyone looks into it on the first day of the week?'],
        ['An interval','Luke 23:55–56','The women see where and how the body is placed. Which work can they do now and which part must wait?'],
        ['An arrival','Luke 24:1–3','Notice what they bring back. If this were the first time we had heard about the women, what information about them would be missing?']
      ]),
      observe('The first explanation','Luke 24:4–8','Look for a question about a search, a place where words were spoken earlier and the women’s response.',[
        ['Why do you look for the living among the dead','The visitors in radiant clothing ask the women to reconsider the kind of place where a living person might be found.'],
        ['while He was still in Galilee','A long journey has intervened. What might the women have heard before they saw anything that happened in Jerusalem?'],
        ['they remembered His words','The answer takes place inside the listeners before it becomes a report to anyone else. Which of your three headings does it belong under?']
      ],'Draw a line back from the empty place to the words that the two speakers ask the women to remember. Keep the direction of that line in mind.'),
      compare('A saying on either side of the journey',['Before Jerusalem','Luke 9:21–22'],['At the tomb','Luke 24:6–8'],[
        ['The Son of Man','The Son of Man','Who spoke the words the first time? Who is reporting them now?'],
        ['must','must','How much does the little word about necessity ask the listener to take in?'],
        ['on the third day','on the third day','The phrase that once pointed forward is now being heard on the very day in question.']
      ],'The two passages have different details. A shared sequence can matter even when the wording of a remembered saying varies.'),
      heading('The message reaches the house','A second surprise'),
      evidence('Who believes whom?','Luke 24:9–12','Imagine the only account that survived was this paragraph. Decide which parts of a report you could publish with confidence.',[
        ['More women are involved than the three named here.','stated','Luke explicitly includes the other women with them. Compare the names with your first list.'],
        ['The Eleven immediately agree that the women are right.','out','The report sounds like nonsense to those who hear it. Let that reaction stand long enough to feel its force.'],
        ['Peter runs back because he has privately worked out the whole explanation.','open','We see him run, bend down and look. What thoughts led him to set out are left to the reader.']
      ],'Find the thing that Peter sees and the word describing him as he leaves. Has seeing taken him as far as remembering took the women?'),
      practice('Three sentences for a voice message','Luke 24:1–12','Tell a listener what the women found, what they were told and how their news was received. Make a separate sentence for each. Check your wording against the paragraph.',
        'Finding the stone rolled away and finding no body belong to the first sentence. The explanation that Jesus has risen comes from the two speakers.',
        'In the last sentence keep the initial rejection and the sight of Peter running together. A reluctant audience need not bring the story to a stop.'),
      text('Fold the page and take it with you. The travelers we are about to meet have heard a version of this report. Listen for the part of it they find hardest to carry.'),
      quiz(
        ['Which names appear in both lists of women?',['Susanna and Joanna','Mary Magdalene and Joanna','Mary the mother of James and Susanna'],1,'Mary Magdalene and Joanna appear in both passages. Both lists leave room for others.'],
        ['What are the women asked to remember?',['Words spoken in Galilee','The name of the council member','A route through the city'],0,'The speakers take the women back to what Jesus told them before the journey reached Jerusalem.'],
        ['What is Peter doing as he leaves the tomb in this account?',['Teaching the others','Preparing spices','Wondering what has happened'],2,'Luke gives us a runner who has seen the linen cloths and still has a question.']
      ),
      reflect('Choose a detail you might once have skipped. How would the story of the morning change if Luke had left it out?')
    ]),
    lesson('stranger','The Only One Who Doesn’t Know','Luke 24:18',"One traveler thinks the stranger knows nothing. Luke has already told us who knows the most.",'road','dust',13,[
      text("Two of Jesus’ followers are leaving Jerusalem on the day the women found the tomb empty. They are headed for Emmaus, a village that Luke places about seven miles away in most surviving copies of his Gospel. The report from the tomb has reached them. They are still trying to make sense of it.",
        "Luke names the person who joins them long before the travelers recognize him. So when Cleopas asks how a visitor could know so little about what happened in Jerusalem, we hear the question twice. We hear what Cleopas means and what he would mean if he could see who was beside him."),
      scripture('Luke 24:13–16',['That same day','two of them','Jesus Himself','their eyes'],'How many lines does Luke let us spend with the newcomer before telling us who He is? Whose recognition will have to wait?'),
      journey('emmaus',0,'Put a finger on the point of departure','Find Jerusalem and the village. Follow the line out and look for the length of the walk in Luke’s account. Use the village marker in the full atlas to compare possible sites.',
        'Identifying the exact site of Emmaus remains difficult. The direction of travel within the story is clear. These two are going away from the place where the others have heard the report.'),
      gallery('road','Three backs on the path','Three travelers in earth colors walk beneath an olive tree toward a village on a sunlit ridge','The artist lets us approach from behind. Find one feature in the painting that the opening verses never describe.',[
        [18,37,'A place for the reader','Luke 24:13–14','The tree makes shade for a viewer. If you were following the travelers, how much of the conversation would you need to hear to catch its subject?'],
        [46,79,'Space beside them','Luke 24:15','A third person has been able to come alongside. What are the friends doing as He reaches them?'],
        [71,61,'A group of three','Luke 24:16','The artist gives each traveler a face turned away from us. Luke names the newcomer and just one of the two others. What do we actually know about the second companion?'],
        [88,36,'Still some way to go','Luke 24:28–29','In the painting the day is already far along. Which later line in the story might have suggested this color of light?']
      ],'You can let an artist make a choice about a companion’s appearance without making that choice part of your account of the text.'),
      observe('Where the feet stop','Luke 24:17–19','Find the movement that ceases, the name we learn and a question short enough to ask with a single breath.',[
        ['They stood still','The question has an effect on the bodies of the people walking. Luke also tells us what someone can see on their faces.'],
        ['Cleopas','We have a name to put on the next question. Try it in a tone of surprise, then try it in a tone of weariness.'],
        ['What things','The person at the center of the events invites the others to tell Him what has happened. How much room will He give their reply?']
      ],'Pause after the question. Let the first full sentence of their answer come out as slowly as you think a person grieving a friend might say it.'),
      heading('Read it with other voices','A scene for the ear'),
      voices('Stand in for Cleopas','road','Luke 24:13–35','Cleopas','Try the part of Cleopas. The other voices will leave the question to you. Listen to the answer and stay for the rest of the walk. If you prefer, hear every part first.',
        'The script gives the shared replies to a part called the travelers. Luke gives no separate name to the other companion. What difference did it make to speak the surprised question yourself?'),
      callout('One name changes the question','Readers sometimes call this effect dramatic irony. We know something a character has yet to discover. The person Cleopas takes for a singularly uninformed visitor is the very person about whom the two friends are going to tell the story.'),
      decision('Try three seats in the audience','Which version of the exchange would you most like to hear again? Take that seat first and then try the others.',[
        ['A person who just joined the crowd','Luke 24:17–18','Begin with the faces and the astonished question. Which recent events might be so widely known that a visitor could be expected to have heard?'],
        ['A reader from the beginning','Luke 24:15–16','Go back two verses. What do you want to tell Cleopas? Why might the story be worth hearing to the end even when you know the name?'],
        ['A guest at the evening table','Luke 24:30–32','Look backward after recognition. What does the later conversation tell you about the earlier one that even the reader first missed?']
      ],'The passage invites us to know more than the walkers at one moment and then learn from their memories at another.'),
      practice('A traveler missing from another group','Luke 2:43–47','Near the beginning of Luke, members of a family leave Jerusalem thinking Jesus is with them. Put that situation next to the one on the Emmaus road. What has been reversed?',
        'In the earlier story they assume He is with them and discover He remained behind. Here He walks with two people who cannot recognize Him.',
        'Both stories give the reader information before the travelers get it. Look for a return to Jerusalem and for questions in each. You can enjoy the parallel even while keeping the two journeys distinct.'),
      quiz(
        ['Who identifies the new traveler for us?',['The narrator','Cleopas','A passerby from the village'],0,'Luke identifies Jesus as He approaches. Recognition for the companions comes later.'],
        ['What happens immediately after the first question?',['They run home','They stop walking','They share bread'],1,'The text draws attention to stillness and to the expression on their faces.'],
        ['What remains open in this account?',['The city they have left','The identity of the newcomer','The name of the other companion'],2,'Only Cleopas is named among the two who set out for Emmaus.']
      ),
      reflect('Write one line about the moment the friends stand still from the point of view of Cleopas. Then write a second line from the point of view of someone reading the Gospel. What can only the second person say so far?')
    ]),
    lesson('hope','We Were Hoping','Luke 24:21',"What did the travelers expect Jesus to do for Israel, and why did the cross seem to rule it out?",'temple','city',11,[
      text("The stranger on the road has asked why these two people are so sad. Cleopas and his companion tell him about a prophet whose words and actions carried authority. Then they explain what they had wanted from him. They had hoped he would redeem Israel.",
        "For listeners who know Israel’s story, redemption has a history. God brought a people out of slavery in Egypt. In a land now ruled by Rome, the public execution of a hoped-for deliverer looks like a terrible ending. Notice where the travelers put their hope in relation to the reports about an empty tomb."),
      arrange('Rebuild their reply','Set the parts in the order the travelers give them. Keep their description of Jesus separate from what they say they wanted.',[
        ['A prophet in word and deed','Luke 24:19','Listen to the people in whose presence this description of Jesus holds good.'],
        ['A sentence of death','Luke 24:20','The companions name leaders and an outcome. How does that outcome affect the description you just heard?'],
        ['A hope for Israel','Luke 24:21','For a moment the story turns inward. Find the word that means more than one person had shared this hope.'],
        ['News from the women','Luke 24:22–23','The empty place is part of the message. What else do the companions say the women heard?'],
        ['A visit to check','Luke 24:24','The companions say what the visitors found and end with the person they did not see.']
      ],'Notice where they put the day count. The same count appears in what the women have just been asked to remember.'),
      scripture('Luke 24:19–21',['powerful in speech and action','But we were hoping','redeem Israel','the third day'],'What is the difference between the word they confidently use to describe Jesus and the task they were hoping He would accomplish?'),
      word('G1679','The word for hoping can carry the sense of expectation. The form in the travelers’ reply lets us hear an expectation they had been living with. The whole conversation will tell us more about what happened to it than a single verb can.'),
      word('G3084','A verb for redeeming can describe setting someone free at a cost. Before supplying your own picture of freedom, listen for what people near the beginning of this Gospel longed to be free from and free to do.'),
      heading('The people who were waiting','Back to the opening scenes'),
      observe('A song in the household of a priest','Luke 1:68–75','Find a word from the road, the name of a remembered king and a purpose for deliverance.',[
        ['redeemed His people','Listen to how Zechariah sings about God visiting His people. Is the song only about what has happened to one family?'],
        ['David','The singer brings an earlier royal house into the story. Whose promise does he go on to remember?'],
        ['serve Him without fear','Freedom has a purpose. How long does the singer expect this service to last?']
      ],'The song gives one account of Israel’s hope inside this Gospel. Let it give weight to the line about redemption before you hurry past it.'),
      thread('Two people waiting at the temple',[
        ['A promise','Luke 2:25–26','What is Simeon waiting for? Name the person who connected his own lifetime with the arrival he expects.'],
        ['A child in his arms','Luke 2:28–32','Follow the phrases about sight. How many peoples can you hear in his account of salvation?'],
        ['A ready audience','Luke 2:36–38','Anna gives thanks and speaks about the child. What hope does Luke use to identify the audience she finds?']
      ]),
      compare('One hope heard twice',['Anna’s audience','Luke 2:38'],['On the road','Luke 24:21'],[
        ['waiting','were hoping','What would be the effect of putting both groups in the same room?'],
        ['redemption of Jerusalem','redeem Israel','Listen for a city in one account and a people in the other. What common future might these speakers be longing for?']
      ],'We have reason to hear the hope on the road as part of a much longer story. How far does the travelers’ own wording allow us to go in filling in the details?'),
      evidence('A careful account of disappointed hope','Luke 24:19–24','Imagine you are introducing the travelers to someone who will interview them. Separate a question worth asking from an answer they have given.',[
        ['They thought Jesus had been powerful in action as well as speech.','stated','Both belong to their description of the prophet.'],
        ['They had worked out a detailed plan for a new government.','open','They name a hope for Israel. They do not tell the stranger what every part of it looked like.'],
        ['They have heard nothing about a report that Jesus is alive.','out','They put the news of life on the lips of the angels in the women’s account.']
      ],'A person can repeat astonishing news and still speak of a hope in the past tense. How do you hear the last sentence of the reply now?'),
      practice('The question survives','Acts 1:6–8','Move just a few pages beyond the Gospel. Which question is put to Jesus? What part of the answer concerns time, and what part concerns the work the listeners will do?',
        'There is still a question about restoration for Israel. Jesus distinguishes what the Father decides about the times from the power the disciples will receive.',
        'Mark the first city in the answer. We are going to hear it again when we return to the room in Luke.'),
      quiz(
        ['Where does the hope come in the travelers’ account?',['After the report of the women','Before any description of Jesus','Between the death sentence and the report of the women'],2,'Their hope follows the account of death and precedes the news from the tomb.'],
        ['Why does Zechariah want freedom from hostile hands?',['To serve without fear','To stay in the temple all night','To travel alone'],0,'The song goes on to describe service in holiness and righteousness.'],
        ['Who speaks to people waiting for the redemption of Jerusalem?',['A messenger from Emmaus','Anna','The Roman governor'],1,'The prophetess speaks about the child to people whose waiting Luke names.']
      ),
      reflect('Imagine the stranger asked, “What would redemption have looked like to you?” Collect two phrases from Luke’s opening chapters that might help the travelers answer. Label the rest of your imagined reply as your own.'),
    ]),
    lesson('scrolls','The Missing Reading List','Luke 24:27',"Luke says Jesus explained the Scriptures. Which passages can we actually identify?",'scrolls','scroll',12,[
      text("The two travelers have just given Jesus their account of his own death. For them, the cross ended a promising story. Jesus asks a question that turns their account around. What if suffering belonged in the story of God’s anointed king all along?",
        "He begins with Moses and the prophets, a way of referring to Israel’s sacred writings. Luke tells us the scope of the lesson and what it concerned. He leaves out the list of passages. That gap gives us a useful way to test our reading. Which connections does Luke make elsewhere, and which ones are our own suggestions?"),
      observe('The scale of an answer','Luke 24:25–27','Find the word describing the speed of belief, the order of two events in a question and the place where the explanation begins.',[
        ['how slow are your hearts','What do the travelers already know? What might be slow even in people who remember a great deal?'],
        ['suffer these things and then to enter His glory','The order matters. The travelers have been talking as though death had interrupted the hope they shared. Where does suffering belong in this question?'],
        ['beginning with Moses','Find the groups of writings named next. How much ground can a narrator cover in one sentence?']
      ],'Draw a line under the little word “all” wherever it occurs. How much of the problem is described as a difficulty with believing the whole account?'),
      word('G1329','The verb used for the explanation can describe interpreting. Elsewhere in the New Testament it can be used in connection with making speech intelligible to other listeners. Here the words are familiar enough to have been read before. What needs to be made clear about them?'),
      compare('An earlier journey to the same city',['Going up','Luke 18:31–34'],['Walking away','Luke 24:25–27'],[
        ['the prophets have written','the prophets have spoken','Both scenes ask listeners to fit recent or coming events into an older story.'],
        ['will rise again','enter His glory','Which part of the first prediction might help us hear what follows suffering?'],
        ['did not understand','how slow are your hearts','One scene names a failure to grasp what was said. In the other Jesus asks about the difficulty of believing.']
      ],'An explanation on the road may return listeners to something they heard earlier without understanding it at the time.'),
      heading('Three degrees of confidence','Try a reading workshop'),
      evidence('What does the narrator actually report?','Luke 24:25–27','Test three entries from an imaginary notebook. Decide how much the verses require you to accept.',[
        ['Jesus explains things written about Himself.','stated','The last words of the passage identify the subject of the explanation.'],
        ['Jesus pauses over the fifty-third chapter of Isaiah.','open','We can make a case for reading that passage alongside this scene. The road account gives no individual selection from Isaiah.'],
        ['Jesus rules out suffering as a part of the Messiah’s story.','out','The question places suffering on the way to glory.']
      ],'Give the middle statement its proper status. Something unreported can still be worth investigating. What evidence elsewhere in Luke could make the proposed reading especially valuable?'),
      practice('Find a line with an address','Luke 22:37','Here Jesus does quote a particular line. Find the matching words in [[Isaiah 53:11–12]]. Write down both the quoted phrase and the surrounding statements about other people.',
        'The line concerns being counted with transgressors. In Isaiah the closing lines also speak of bearing sin and interceding. In Luke, Jesus applies the quoted words to Himself.',
        'You can now explain why you brought Isaiah to this conversation. You can even point to Jesus using the line, just a little earlier in the Gospel.'),
      thread('Two readers in the next book',[
        ['A passenger with a scroll','Acts 8:30–33','Listen for words from Isaiah again. Where is this reader sitting when a question about understanding reaches him?'],
        ['An invitation to explain','Acts 8:34–35','What does the passenger want to know about the speaker in the poem? How does Philip begin his answer?'],
        ['A public speech','Acts 2:25–28','Turn back to Peter quoting a psalm. Which hope in the quotation has to do with what happens to a body?'],
        ['An application','Acts 2:29–33','How does Peter use the fact that David has died? Find the statement about witnesses near the end.']
      ]),
      decision('Mark a margin beside verse twenty-seven','Pick the note you would most want to leave for the next reader. Then decide whether it needs a reference, a question mark or both.',[
        ['“Jesus cites Isaiah here.”','Luke 22:37','Move the confident statement beside the place where the line is quoted. Here on the road you could write an invitation to compare the two accounts.'],
        ['“Could Psalm sixteen help me hear this?”','Acts 2:25–31','Compare [[Psalm 16:8–11]]. Peter’s use of these lines gives a reason for bringing them into a discussion of resurrection.'],
        ['“Watch for a longer list of writings.”','Luke 24:44–45','The evening conversation gives us three names for groups of writings. Find the one that makes the connection to a psalm especially interesting.']
      ],'Good notes help a second reader see where the evidence came from and where a proposal still needs testing.'),
      text('Keep your imaginary traveler’s sheet. At the top write the question about suffering and glory. Under it write the passages you have good reason to read alongside the question, with a line explaining how you chose each one.'),
      quiz(
        ['Where does Luke say the explanation begins?',['With a list of kings','With Moses and all the Prophets','With the women’s names'],1,'The description names Moses and all the Prophets, and then speaks of all the Scriptures.'],
        ['Which claim has a direct quotation to support it?',['Jesus applies the line about transgressors to Himself in Luke twenty-two','Cleopas owned a scroll of Isaiah','Peter accompanied the two friends'],0,'The earlier chapter gives both the line and the application.'],
        ['Why visit Acts two in this workshop?',['To calculate the length of the walk','To identify the village','To hear Peter connect a psalm with resurrection'],2,'Peter supplies an example of bringing a particular earlier passage to the question of Jesus rising.']
      ),
      reflect('Choose one earlier passage and give two reasons for reading it alongside the road story. Then add a line telling a reader exactly where your confidence ends.')
    ]),
    lesson('table','When the Guest Gives the Bread','Luke 24:30',"Two people invite a stranger in. By supper he is the one handing them bread.",'bread','light',12,[
      text("The travelers reach Emmaus near evening. They have heard a stranger explain why the Messiah would suffer. They still have no idea that they have been talking with Jesus. He appears ready to walk on, so they urge him to stay.",
        "Their invitation matters because the next discovery comes at a meal. The person who arrived as a guest takes the bread and distributes it. Luke has described those hands at work before. Set the verbs from this supper beside two earlier meals and listen for what the travelers might recognize."),
      observe('Two movements toward a house','Luke 24:28–30','Find the appearance that prompts an invitation, a reason for making it and the first thing the guest takes at the table.',[
        ['He seemed to be going farther','Luke chooses a word about how something looks. What questions does that leave open about the traveler’s intention?'],
        ['it is nearly evening','The travelers can give a good reason to stop walking. Keep hold of that reason when they make their next decision.'],
        ['He took bread','The one urged to come in now begins giving something to the people who invited Him. Which palm is up?']
      ],'We have no name for an owner of the house and no list of the other things on the table. Luke keeps the action close to a piece of bread.'),
      gallery('bread','The space between the pieces','By an oil lamp a bearded man breaks a round loaf for two companions. A road is visible through the doorway at dusk.','The painter holds a moment still for us. Follow the road in through the doorway. Then try describing the scene using only what Luke actually names.',[
        [33,48,'A road still visible','Luke 24:28','A curve in the hillside takes the eye away from the door. What might have happened if the two had simply said goodbye?'],
        [64,25,'A look of surprise','Luke 24:31','Can you put the surprise on a face without deciding which companion this is? The account speaks of both pairs of eyes together.'],
        [75,56,'One loaf becomes two pieces','Luke 24:30','The text gives us a sequence of actions. Which actions have happened before the instant shown here? Which is about to follow?'],
        [91,76,'An evening light','Luke 24:29','The lamp belongs to the painting. Find the line in the invitation that gave the painter a reason to light it.']
      ],'The picture gives us time to look. The next line in the story gives the two friends very little time at all.'),
      scripture('Luke 24:30–31',['took bread','spoke a blessing','broke it','gave it','they recognized Jesus'],'Read the verbs at the speed of the actions. How long does Jesus remain visible to people who know who is at their table?'),
      word('G2800','At the end of their report in [[Luke 24:35]] the companions use a noun for the breaking of bread. Find the same noun in [[Acts 2:42]]. What can an action become when a community gives it a place among the things it does together?'),
      heading('A memory at a meal','Three settings for a sequence'),
      compare('Many guests and a very small table',['A crowd','Luke 9:16'],['The village','Luke 24:30'],[
        ['Taking','took bread','In one scene the exact quantity matters. What does the village account let us count?'],
        ['spoke a blessing','spoke a blessing','An otherwise physical sequence includes speech. Are the words of the blessing supplied?'],
        ['broke them','broke it','In both accounts the food passes through someone’s hands.'],
        ['gave them to the disciples','gave it to them','Look for the extra step between the hands of Jesus and the people in the larger gathering.']
      ],'The first meal involves a distribution through the disciples. The friends at Emmaus receive the bread from the guest Himself. What other meal might a reader remember?'),
      practice('A meal before the arrest','Luke 22:14–20','Underline the actions with the bread. Which words make a connection to Jesus’ body? Which instruction points beyond the meal? Look for a cup as well.',
        'The actions of taking, giving thanks, breaking and giving are accompanied by words about a body given for others and by an instruction about remembrance.',
        'At Emmaus Luke has again described bread in familiar hands. The account there gives neither the words about the body nor a scene with a cup. Mark both the resemblance and the difference.'),
      callout('Leave a place for another reader','Some Christian readers hear a strong connection to the Lord’s Supper here. Others place the emphasis on recognizing Jesus through a familiar act of hospitality. A comparison can show why readers hear these connections. It can also show which details belong to which meal.'),
      decision('Where did the recognition begin?','Choose a moment at which you might pause a reading. Decide which kind of knowledge the friends have at that point.',[
        ['While the Scriptures are being opened','Luke 24:32','We have their memory of a burning heart. They will describe that feeling only after they have recognized Jesus.'],
        ['When they urge Him to stay','Luke 24:28–29','We hear a strong invitation. Do the words of welcome require the hosts to know the identity of the guest?'],
        ['When the bread is broken','Luke 24:33–35','This is the action the two travelers name in their report. Compare the order of recognition and disappearance in the earlier account.']
      ],'Feeling, welcoming and recognizing can be connected without being identical. What would the story lose if we compressed them into one moment?'),
      quiz(
        ['What reason do the travelers give for staying?',['The village has no other road','The day is nearly over','A crowd is waiting'],1,'They name the approaching evening and the end of the day.'],
        ['Which action follows the blessing in the village account?',['Breaking the bread','Washing the guests’ feet','Pouring a cup'],0,'The order is taking, blessing, breaking and giving.'],
        ['Which detail belongs specifically to the meal in chapter twenty-two?',['Someone takes bread','Jesus gives something','An instruction to do this in remembrance'],2,'The instruction accompanies the words about His body before the arrest.']
      ),
      reflect('Describe the painting in two sentences. Now remove every detail you learned only from the artist. Which changes brought you closer to Luke’s particular interests?')
    ]),
    lesson('open','Eyes, Scriptures, Minds','Luke 24:32',"What do a pair of eyes, a collection of writings and a mind have in common?",'scroll','scroll',11,[
      text("Something odd happens at the Emmaus table. The travelers finally recognize Jesus just as he disappears from their sight. When they talk about it, they go back to something he did on the road, when they were still unable to recognize him.",
        "Luke wrote in Greek. He uses the same verb for what happens to their eyes and what Jesus did with the Scriptures. He will use it once more when the group gathers in Jerusalem. Tracking a verb through different sentences lets us see a connection even when a translator chooses a different English phrase."),
      observe('At the table and on the road','Luke 24:30–32','Find two openings and a question about something that was already happening before the meal.',[
        ['their eyes were opened','The companions receive the ability to recognize the person at the table. Which earlier description of their eyes does this reverse?'],
        ['our hearts burning','The friends are remembering a feeling together. Does the account of the walk mention that feeling when it happens?'],
        ['opened the Scriptures','In this case we know who was doing the opening. What did that person explain on the road?']
      ],'The order in which we learn about the openings differs from the order in which they happen. Try to set your first two objects down in both orders.'),
      compare('Match the two accounts of the eyes',['Along the way','Luke 24:15–16'],['At the meal','Luke 24:30–31'],[
        ['their eyes were kept','their eyes were opened','Have the companions decided for themselves when they will be able to see? Listen for what both expressions leave unnamed.'],
        ['recognizing Him','recognized Jesus','The object of recognition has been beside them since early in the walk. Has the reader needed to make the same discovery?']
      ],'You can form a view about who acted here. Give the wording its own place first, including the absence of a named agent in the clauses about their eyes.'),
      word('G1272','Follow the Greek verb for opening. Emmaus groups forms of a word under a common entry. An entry can bring an action that happened to someone and an action someone performed together in one list. The sentence will help you decide which is which.'),
      practice('Go looking for the third object','Luke 24:44–45','Read the two verses first. Then open the passage in the reader and use the interlinear view. Look up the word under “opened.” Check the entry against the card above.',
        'The object in the last occurrence is the minds of the listeners. The text tells us what the opening makes possible. Now name the subject of the verb.',
        'In the meal scene eyes are opened. In the memory of the road Jesus opens the Scriptures. In the room Jesus opens minds so the Scriptures can be understood. Try saying those clauses with one beat on each object.'),
      heading('A word and its neighbors','Using a search carefully'),
      layers('Three things to keep separate',[
        ['What is written','Luke 24:27','What memory of the conversation will connect with this part of the journey? Look for the word about explaining.'],
        ['What is felt','Luke 24:32','A particular group recalls a particular feeling. What does the sentence actually say about the role of that feeling?'],
        ['What is understood','Luke 24:45–47','What do the people in the room need to understand about suffering, life and what is to be proclaimed?']
      ],'stack','A search finds a word. The surrounding clauses let us ask about a person, an object and an effect. Those are the beginnings of an interpretation.'),
      practice('Try a passage where the English changes','Acts 17:1–3','Look at what Paul does with the Scriptures in the synagogue. Use the underlying word for explaining in verse three and compare it with the word card from Luke.',
        'The same Greek verb appears in this account. An English search for the letters in “open” can miss it when a translator chooses to describe what opening a text means.',
        'Now compare the content. What did Paul say had to happen to the Christ? Go back to the question in [[Luke 24:26]] and test how closely the two accounts match.'),
      evidence('A listener by a river','Acts 16:13–15','Try the verb once more in an account of Lydia. Pay attention to what the passage says about her heart.',[
        ['The Lord opens Lydia’s heart.','stated','Here the subject of the verb is named and the listener is identified.'],
        ['Lydia reports feeling exactly what the two travelers felt.','open','She listens and responds. The narrator gives us no description of a burning feeling by the river.'],
        ['She refuses to have the speakers as guests.','out','She urges them to come to her house. Follow the invitation to its result.']
      ],'A shared word can be a good reason to bring two stories into the same room. Then let the stories speak for themselves. The invitation to stay may give you a second reason to compare these two.'),
      cards('Check the three marks on your page',[
        ['Which opening is told first?','The opening of the eyes at the meal.','Luke 24:31'],
        ['Which opening happened first?','The opening of the Scriptures during the walk, remembered after recognition.','Luke 24:32'],
        ['Which opening is followed by a task for witnesses?','The opening of minds in the gathering at Jerusalem.','Luke 24:45–48']
      ]),
      quiz(
        ['Which two things are opened in adjacent verses?',['A house and a tomb','Eyes and Scriptures','Minds and gates'],1,'One line describes recognition and the next recalls the explanation on the road.'],
        ['Why can a search for an English word miss a connection?',['Every Greek word has only one translation','English has no verbs','One Greek verb can be translated in different ways'],2,'Opening the Scriptures can be expressed in English as explaining them.'],
        ['What else connects the two friends and Lydia?',['An invitation to stay','A journey to the same village','The same named companions'],0,'Both scenes include hospitality offered to people who have been speaking.']
      ),
      reflect('Draw three open doors and write the object of one verb over each. Under each door write one question the sentence answers and one question that it leaves open.')
    ]),
    lesson('return','The Second Walk','Luke 24:33',"Why walk back to Jerusalem on the very evening the travelers said it was too late to go on?",'gathering','city',11,[
      text("A few hours earlier these two followers of Jesus left Jerusalem with news they could barely believe. Then they recognized Jesus at supper in Emmaus. Before the day is over, they decide to make the journey in reverse.",
        "They expect to bring the others a story. When they reach the gathering, the others have news of their own about Simon, the disciple also called Peter. Pay attention to who gets to speak first. Luke is bringing several accounts of the same day together, and the next visitor will ask for something surprisingly ordinary to eat."),
      compare('Two decisions about the same evening',['A reason to stay','Luke 24:28–29'],['A reason to go','Luke 24:32–35'],[
        ['the day is almost over','that very hour','Could both statements be true at once? Imagine a change of intention taking place in the time between them.'],
        ['Stay with us','returned to Jerusalem','One decision concerns the welcome of a guest. The other brings a report to a gathering. What does each decision say about who else matters to the two friends?']
      ],'The first invitation brought Jesus to their table. The second journey brings what happened at the table into a room full of people.'),
      journey('emmaus',2,'Reverse the direction','Follow the way back to the city. Look again at the opening and closing readings on the map. What would you put in the speech bubbles on the outward walk and on the return?',
        'Luke gives us a long sample of what they discussed on the outward journey. The return is told in a few words. Resist supplying a conversation until you have noticed that difference.'),
      evidence('Who gets to speak first?','Luke 24:33–36','Assign the voices in this room before you begin to read aloud. Watch for a change of speaker in the middle.',[
        ['The gathered group already has news about Simon.','stated','The arrivals find the group gathered and saying that the Lord has risen and appeared to Simon.'],
        ['The two travelers are the first people in this room to have any news of Jesus rising.','out','Their account enters a conversation that has already begun. Look back also at the women’s report.'],
        ['The travelers describe every sentence Jesus spoke on the road.','open','We hear a summary of what they told. How long their report took and how much it included are left unsaid.']
      ],'Find where a new voice interrupts the descriptions. Who could have predicted how the listeners would respond to a greeting of peace?'),
      heading('A room full of trouble','Listen for the change of mood'),
      scripture('Luke 24:36–40',['Peace be with you','startled and frightened','My hands and My feet','Touch Me and see'],'Keep the greeting on one side of your page and the people’s response on the other. What do they think they have seen? What kind of evidence does Jesus invite them to consider?'),
      observe('A second meal','Luke 24:41–43','Find the surprising reason for continued disbelief, the question Jesus asks and the detail about who can watch Him eat.',[
        ['their joy and amazement','We heard disbelief earlier in response to the women. Which feelings are named alongside it now?'],
        ['anything here to eat','Imagine a moment spent searching the room for food. What sort of answer does the question call for?'],
        ['in front of them','The narrator keeps the people in the room in view. What will those people be in a position to tell someone else?']
      ],'Two small meals, two different actions. On which occasion are we explicitly told that Jesus eats? On which does He give the other diners something?'),
      practice('Set the two tables side by side','Luke 24:30–31','List only the objects and actions in these two verses. Now make a second list for the room in Jerusalem. Where would you put the word “recognition”? Where would you put “in front of them”?',
        'The first account focuses on giving bread and the opening of eyes. The narrative moves straight to the disappearance of the giver.',
        'In the second account the companions supply broiled fish. Jesus takes it and eats it where they can see. Both episodes ask readers to pay attention to what happens to food in a particular pair of hands.'),
      decision('Answer a listener’s question','Someone hears this part of the story and asks, “Did they believe yet?” Which answer would you give first?',[
        ['Listen to what they are saying','Luke 24:33–35','There is a strong declaration that the Lord has risen. What news about Simon belongs beside it?'],
        ['Watch the effect of His arrival','Luke 24:36–39','An explanation involving a spirit comes to mind for the people in the room. What do they need to look at?'],
        ['Listen to the narrator','Luke 24:40–43','The narrator can describe joy and disbelief together. Try a sentence that leaves room for both.']
      ],'Imagine asking the same question three times in a few minutes. The answer can change even when the people in the room have stayed the same.'),
      thread('Three memories to carry forward',[
        ['At the beginning of Acts','Acts 1:1–3','What does the writer say Jesus did after His suffering? Notice the span of time named here.'],
        ['At another table','Acts 10:39–43','When Peter describes the witnesses, which shared experience does he include? Look for the particular place of food and drink in this later telling.'],
        ['People from Galilee','Acts 13:30–33','In a synagogue, Paul names the people who saw Jesus over many days. Which earlier journey helps identify the witnesses?']
      ]),
      quiz(
        ['Which report greets the two friends in the city?',['An appearance to Simon','A new place to meet tomorrow','A message from the village'],0,'The gathered group is already speaking about what the Lord has done.'],
        ['What do the people first think they are seeing?',['A stranger asking directions','A child returning home','A spirit'],2,'Their fear and their explanation lead to the invitation to look and touch.'],
        ['Which action with food does Luke describe in Jerusalem?',['Jesus distributes loaves to a crowd','Jesus eats a piece of fish in view of the group','The women prepare spices'],1,'The group gives Him some fish and watches Him eat.']
      ),
      reflect('Tell the difference between the two meals to someone who has heard only one of them. Use a detail about what Jesus’ hands do in each place.')
    ]),
    lesson('witness','A Story That Starts Again','Luke 24:48',"How does the road to a small village lead to an invitation for every nation?",'city','dawn',12,[
      text("The two travelers have rejoined the disciples in Jerusalem. Jesus has shown the group his hands and feet and eaten in front of them. Now he returns to the subject he taught on the road, the relationship between his death, his resurrection and Israel’s Scriptures.",
        "There is a new piece this time. The people in this room will be witnesses. The message of forgiveness is to go out from the very city where Jesus was killed. Luke’s next book, Acts, will follow it from here. What must the group understand before anyone sets out?"),
      observe('A widening circle','Luke 24:44–49','Find the name of a collection of songs, the city that comes first in the directions and an instruction that sounds like a delay.',[
        ['the Psalms','Compare the groups of writings named on the road. What might this added name invite a reader to open?'],
        ['beginning in Jerusalem','Underline the destination in the same sentence. Consider the distance between one room and that destination.'],
        ['remain in the city','The travelers have already made one journey very quickly. Which gift must they now wait to receive?']
      ],'The sentence about witnesses is short enough to miss. Read it with the directions on either side. What have the people in this room seen and heard that they could tell?'),
      word('G3144','The word translated “witnesses” will come back in [[Acts 1:8]]. Find the same word in [[Acts 2:32]]. Who is using it there and what does he say the group has witnessed?'),
      compare('Directions at the seam of two books',['The Gospel','Luke 24:47–49'],['The next account','Acts 1:7–8'],[
        ['Jerusalem','Jerusalem','The place of return becomes a place to begin. Where does the second account take us next?'],
        ['witnesses','witnesses','At first the word is followed by what the listeners have witnessed. In Acts look at the word just before it.'],
        ['power from on high','receive power','What does the second account name more explicitly about the gift?']
      ],'The travelers went from one city to one village and back. Now imagine a series of much longer journeys, each involving someone who will have to be able to tell the story.'),
      practice('A blessing in progress','Luke 24:50–53','Look at the position of Jesus’ hands. Does the blessing end before the departure begins? Write down the place of departure, the place of return and the sound that fills the closing scene.',
        'The departure takes place while He is blessing them. He has led them out as far as Bethany. They go back to Jerusalem with joy.',
        'The final location is the temple. Read [[Luke 1:21–23]] where people waited for a priest who came out unable to speak. What kinds of speech and silence have framed this Gospel?'),
      callout('Keep the clocks distinct','Luke marks the walk to Emmaus as happening on the day the women went to the tomb. At the very end, the Gospel moves quickly from instruction to blessing. The opening of Acts speaks of appearances over forty days. Take care with the difference between consecutive sentences and a statement about elapsed time.'),
      heading('A three-minute telling','Try the work of a witness'),
      steps('Try one minute for each movement',[
        ['At the tomb','Introduce the women through one thing they have carried from home. Let listeners hear a question and a remembered promise. End this minute with the response of the people who hear their news.'],
        ['On the road','Let your listener know the newcomer’s name. Give the travelers their moment of stillness. Make room for their line about hope and the question about suffering and glory.'],
        ['At two tables','Watch what happens to the bread. Turn the travelers around and bring them back into a room that already has news. Leave time for the fish, the words about witnesses and the blessing.']
      ]),
      evidence('Check a draft before you tell it','Luke 24:44–53','A storyteller has sent in three possible closing lines. Test each sentence against the ending of Luke.',[
        ['“Everyone was sent away immediately in a different direction.”','out','The instruction is to remain in the city until the promised power comes.'],
        ['“They returned to Jerusalem with great joy.”','stated','The closing lines name both the city and the emotion.'],
        ['“Cleopas led the first song when they got back.”','open','We hear of continual praise in the temple. The ending names no individual to lead it.']
      ],'You can make a vivid telling with details that have support in the text. If you imagine a detail, give your audience a way to hear that you are imagining it.'),
      decision('Take a question from a listener','Pick the hardest question for your telling. Point the listener to a small part of the account, then ask what they notice there.',[
        ['“Why didn’t they just believe the women?”','Luke 24:9–12','The account describes an initial reaction. How much does Luke let us say about individual motives? What does Peter do?'],
        ['“Where exactly did they recognize Him?”','Luke 24:28–35','Distinguish a proposed address on a map from the action the two people name when they report what happened.'],
        ['“Why does Jerusalem keep coming up?”','Luke 24:46–53','Point to the movement into and out of the city and the assignment to begin there. Where do the characters find themselves at the end?']
      ],'An honest answer may include the limits of the account. The traveler who asked “What things?” gave other people room to tell what they understood.'),
      scripture('Acts 2:36–39',['what shall we do','forgiveness of your sins','the gift','all who are far off'],'Finish by listening to a crowd ask a question of its own. Which parts of the instruction in the room can you now hear in a public place?'),
      quiz(
        ['What do the witnesses have to wait for?',['A new list of roads','Power from on high','An invitation from the village'],1,'The Gospel asks them to wait in the city. Acts names the coming of the Holy Spirit.'],
        ['What is Jesus doing as He leaves?',['Blessing them','Drawing a map','Preparing a meal'],0,'The departure happens in the act of blessing.'],
        ['Which place brings the last sentence of Luke close to its opening scenes?',['A cave','A fishing boat','The temple'],2,'The book that began with a priest serving in the temple ends with people praising God there.']
      ),
      reflect('Write the opening and closing sentences of your three-minute telling. Share the middle aloud, even if your only listener today is you. What question would you like someone to ask when you finish?')
    ])
  ]
};
