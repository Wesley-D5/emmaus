import {text,heading,scripture,callout,word,practice,observe,decision,arrange,journey,gallery,steps,thread,compare,cards,timeline,layers,quiz,reflect,lesson} from '../workshop.js';

export default {

  id:'acts',book:'act',title:'Acts on the Move',
  subtitle:'From a room in Jerusalem to a rented house in Rome',
  description:'Be the cartographer for a story that keeps changing direction. Hear Jerusalem in many languages, sit beside a reader of Isaiah, cross a disputed threshold and follow a prisoner through a storm. Trace every change of plan on the atlas.',
  color:'sky',glyph:'path',level:'Foundations',art:'pentecost',
  outcomes:[
    'Read the ending of Luke and the beginning of Acts as a handoff',
    'Find the pattern of Acts 1 on a map and spot where the story surprises us',
    'Compare the accounts of Peter’s visit and the debate it sparks',
    'Follow Paul and his coworkers across the eastern Mediterranean',
    'Retell the ending from the point of view of a host in Rome'
  ],
  lessons:[
    lesson('a-map','A Question of When and Where','Acts 1:8',"Jesus’ friends ask when God will restore Israel. Why does his answer start with a city?",'road','dawn',10,[
      text("Acts opens near Jerusalem. Jesus has risen from the dead. For forty days he has been talking with his followers about God’s kingdom. They have lived under Roman rule, and they want to know whether Israel is about to be restored. They ask him a question about time.",
        "Jesus answers with a promise about the Holy Spirit and a list of places. That list gives us a way to follow the whole book. Start a map with Jerusalem at the center. The first surprise is how long the travelers have to stay there."),
      heading('Find the earlier book','An opening that looks backward'),
      scripture('Acts 1:1–3',['first book','Theophilus','began','forty days'],'One of these words makes room for the possibility that something is still happening. Which would you choose?'),
      compare('Two dedications',['The Gospel','Luke 1:1–4'],['The sequel','Acts 1:1–2'],[
        ['Theophilus','Theophilus','Both openings address the same person. Try reading the name as if you were hearing the start of a second letter from a friend.'],
        ['account','first book','In the Gospel the author describes a writing project. The opening of Acts can now look back on a completed volume.']
      ],'The second book describes what Jesus began to do and teach. As you go along, notice whose name keeps turning up when people act.'),
      practice('Find a handoff','Luke 24:46–49','Imagine finishing the Gospel without knowing that Acts exists. Write down one instruction the disciples can carry out right away and one thing they have to wait for.',
        'They can stay in the city. The difficult part is that the message is supposed to go out to all nations. Waiting to receive power appears alongside an assignment that could keep them traveling for a lifetime.',
        'The opening of Acts returns us to that interval. Hearing the instruction twice helps explain why the story of a long journey can begin with a group staying where they are.'),
      scripture('Acts 1:6–11',['at this time','times or seasons','My witnesses','a cloud'],'Keep one finger on the question and another on the list of places.'),
      observe('What kind of answer does Jesus give?','Acts 1:6–8','Find a phrase about timing, a promised gift and the first place the people will bear witness.',[
        ['at this time','The question concerns the restoration of the kingdom to Israel and whether the time has arrived. We have just been told that Jesus spent days speaking about the kingdom.'],
        ['receive power','The answer makes a promise about what will enable the disciples to do their work.'],
        ['in Jerusalem','Their first place of work is a city they can reach on foot. The sentence will take them much farther.']
      ],'Make two headings on your paper. Put the question of timing under things they cannot settle. Put the places under things they have been told.'),
      word('G3144','A witness can speak about what that person has seen or knows. At the end of this chapter the group looks for someone who has been present through the ministry of Jesus and can bear witness to his resurrection.'),
      heading('A sketch that fits in your pocket','Four marks'),
      layers('Let the sentence widen',[
        ['A city','Acts 1:8','Write Jerusalem. It is the point of departure and a place the story will return to many times.'],
        ['A wider region','Acts 1:8','Write Judea around it. Imagine taking a message from the streets of a city to people living beyond it.'],
        ['A named neighbor','Acts 1:8','Write Samaria to the north. A neighbor can be close on a map and difficult to approach. Remember the village in Luke 9 that declined to welcome Jesus.'],
        ['An open edge','Acts 1:8','Draw an arrow toward the edge of the paper. The ends of the earth leave us without a single final address.']
      ],'rings','We have a sense of direction. We will have to read on to discover how the people get from one place to another.'),
      journey('witnesses',0,'A first look ahead','Find Jerusalem and Samaria. Follow the path to the coast and notice which city the line visits a second time.','The map previews a later section of Acts. A return to Jerusalem will be part of the movement of the story.'),
      decision('Where do you put the cloud?','You have a little space left on your page. What would an arrow pointing up tell you about the next thing the disciples do?',[
        ['They stay on the hill scanning the sky','Acts 1:10–11','They do look up. The two figures in white ask them about that very posture. The question interrupts a moment that might otherwise have lasted a long time.'],
        ['They set out immediately for distant countries','Acts 1:4–5','Their assignment is wide, but they are still waiting for a promise. A map of the destination cannot tell us when a journey begins.'],
        ['They walk back into Jerusalem','Acts 1:12–14','The next movement is back to the city. The named group meets with other people, including the women, Mary and Jesus’ brothers, and they devote themselves to prayer.']
      ],'Draw the cloud high on the page. Beneath it mark a short walk to a room where people are praying.'),
      text('Already the map needs more than miles. It needs time for waiting, people who can say what they have seen, and places the travelers visit twice. When the movement begins in the next chapter, listen for how many places can be present in one city.'),
      quiz(
        ['What name links the two openings?',['Theophilus','Matthias','Barnabas'],0,'Both works address Theophilus at the beginning.'],
        ['Which phrase in the answer leaves the boundary of the map open?',['The Mount of Olives','The ends of the earth','All Judea'],1,'The last part of the commission has no single destination named.'],
        ['Where do the disciples go after looking into the sky?',['To the court in Rome','To a village in Samaria','Back to Jerusalem'],2,'They return and pray as they wait for the promised gift.']
      ),
      reflect('Choose one person in the room in Acts 1:14. What could that person already testify to, and what might they still be waiting to understand? Mark any details you have imagined.')
    ]),

    lesson('many-hearers','The Festival Soundtrack','Acts 2:11',"What did the visiting crowd hear in Jerusalem, and how did they explain it?",'pentecost','fire',11,[
      text("The followers of Jesus have stayed in Jerusalem to wait for the Holy Spirit. Now it is Pentecost, a Jewish festival. Visitors have come from far beyond Judea. Their presence explains how a story that starts inside one house can reach people from so many places in a single morning.",
        "Listen to the change in point of view. First Luke tells us what the people inside the house experience. Out in the street the question is different. How can these visitors hear the wonders of God in the languages of home?"),
      heading('Inside the house','The first few seconds'),
      scripture('Acts 2:1–4',['a sound like','like flames of fire','each of them','as the Spirit enabled them'],'Count the comparisons. Which effect could you make with a microphone?'),
      gallery('pentecost','A room full of light','Figures beneath small flames in a room hung with pale cloth.','The painter has made choices about this room. Tap each detail and decide what you could have drawn from the account alone.',[
        [46,16,'The room','Acts 2:2','The sound fills the whole house. Try to imagine that in a room you know well. The writer gives us no floor plan and leaves the furnishings up to us.'],
        [85,32,'The flames','Acts 2:3','The description reaches for a comparison. We know what the sight resembled and how it separated. The precise color belongs to the artist.'],
        [70,47,'The speakers','Acts 2:4','Everyone present is filled. How would you show the difference between many people making noise and many people speaking intelligibly?']
      ],'Hold off on any music. Let the voices carry the next part of the scene.'),
      observe('Move a microphone into the street','Acts 2:5–8','Find a word about the listeners’ state of mind, a word telling you where the speakers come from and a phrase about the language each person hears.',[
        ['bewilderment','Understanding the words is the very thing that puzzles the listeners. They recognize something in a place where they did not expect to hear it.'],
        ['Galileans','The question connects these people with a particular region. On our map we can add a line from Galilee toward Jerusalem.'],
        ['his own language','Put the microphone beside one listener. Imagine picking your own childhood language out of a crowd around you.']
      ],'Try narrating this moment in a sentence that includes both clarity and confusion.'),
      practice('Turn the list into a panorama','Acts 2:9–11','Read the list slowly enough to let a different person step forward at each place name. Circle a place that will appear very late in the story.',
        'Even visitors from Rome are present in the sound of this chapter. Think of our arrow running off the edge of the page. People from many points along that line have already come toward Jerusalem.',
        'The list names Jews and converts to Judaism. We will need to remember that detail when Peter has to explain a visit to the house of a Roman officer.'),
      compare('Two gatherings and a language question',['A city under construction','Genesis 11:7–9'],['A festival in a city','Acts 2:6–8'],[
        ['understand','heard','In one story people lose the ability to follow one another’s speech. At the festival the crowd can follow the speakers.'],
        ['scattered','came together','Draw the motion in both scenes. One crowd disperses, the other gathers around a sound.']
      ],'Many readers hear an echo of Babel here. Test that reading carefully. The festival ends with many languages still in use. What has changed about the experience of difference?'),
      heading('Whose explanation gets a hearing?','A speech among many voices'),
      decision('Choose a line for the trailer','The crowd offers two reactions. Peter gives a longer explanation. Which sound would you leave ringing in the audience’s ears?',[
        ['A question','Acts 2:11–12','The listeners can tell us the subject of the speech. They hear the wonders of God proclaimed. Its significance is still open to them.'],
        ['A laugh','Acts 2:13–15','Some people offer a mocking explanation. Peter even brings the time of day into his response to them.'],
        ['A prophet','Acts 2:16–18','Peter finds a vocabulary for the event in Joel. Listen to the ages, social positions and genders included in the promise. Which person on your stage would hear a place for themselves?']
      ],'The crowd has given Peter a practical task. He must account for what all of them can witness, including the people who are laughing.'),
      scripture('Acts 2:32–33',['witnesses','the promised Holy Spirit','see and hear'],'Where do the witnesses place Jesus in their account of what is happening in front of everyone?'),
      arrange('Rebuild the speech in four pieces','Give each piece a job. Try saying the argument out loud before checking the order.',[
        ['Explain an alarming sound','Acts 2:14–18','Peter draws on a promise of the Spirit being poured out.'],
        ['Name a man the listeners know','Acts 2:22–24','The speech turns toward what happened to Jesus, from his public work to death and resurrection.'],
        ['Connect the witnesses to the crowd','Acts 2:32–33','What the witnesses say about Jesus is offered as an explanation for what the crowd can see and hear.'],
        ['Answer a new question','Acts 2:37–39','The listeners ask what to do. Peter speaks of repentance, baptism, forgiveness and a gift.']
      ],'Which of those steps would be hardest to follow if the sound at the beginning of the chapter were left out?'),
      text('Now let the volume come down. Take the microphone from the large gathering into a house. The last sounds in this account could be teaching, prayer, praise and the conversation of people passing bread to one another. We will follow a meal into the next lesson.'),
      quiz(
        ['Why are the listeners bewildered?',['They can hear their native languages','They have lost their way in the city','They all hear silence'],0,'The speakers are recognized as Galileans, yet each listener hears familiar speech.'],
        ['Which prophet does Peter name in explaining what is happening?',['Amos','Joel','Micah'],1,'Peter uses Joel’s language of the Spirit being poured out on people of different ages and positions.'],
        ['What question do listeners ask after hearing Peter?',['Where is the nearest harbor?','Which house belongs to David?','What shall we do?'],2,'The question about meaning has become a question about response.']
      ),
      reflect('Imagine the last sound before your film cuts to black. Write the line of dialogue or describe the ordinary noise you chose. Link it to one verse from Acts 2.')
    ]),
    lesson('the-table','Someone Missed a Meal','Acts 6:1',"A community shares its possessions. How can some of its widows still miss a meal?",'feast','city',12,[
      text("In the opening chapters of Acts, the believers in Jerusalem share food and sell property to help people in need. By chapter six the group has grown, and a complaint comes from its Greek-speaking members. Their widows are being overlooked when food is handed out each day.",
        "That detail puts a claim about generosity to the test. Who can tell whether the sharing is working? Watch who raises the problem, who gets to choose a response, and whose names we hear for the first time."),
      compare('What happens to possessions?',['A first glimpse','Acts 2:44–46'],['A closer look','Acts 4:32–35'],[
        ['shared','shared','Listen to how often a description of unity is followed by something a neighbor could actually receive.'],
        ['in need','as he had need','The measure in both summaries concerns what somebody lacks. To meet that measure, someone has to find out what the need is.']
      ],'Trace a coin from the sale of a property to its destination. How many hands would it pass through? The text describes some of those stages and leaves room for questions about the rest.'),
      practice('Two gifts at the same feet','Acts 4:36–5:4','Find the action Barnabas and Ananias have in common. What distinction does Peter draw that a person standing nearby might easily have missed?',
        'Each man brings money and places it at the feet of the apostles. Peter says the land belonged to Ananias and the proceeds were at his disposal. He identifies a lie to the Holy Spirit.',
        'The deaths that follow in chapter 5 make for difficult reading. Stay with the particulars before trying to explain them. What was known to the couple? What did Peter ask each of them? What did the witnesses fear?'),
      heading('Count again','A growing community'),
      scripture('Acts 6:1–4',['increasing in number','their widows','daily distribution','Spirit and wisdom'],'Listen for a sign of growth and a problem that becomes audible in the same sentence.'),
      observe('Who notices? Who decides?','Acts 6:1–3','Touch the people who complain, the people missing food, and the group summoned to help decide what happens next.',[
        ['Grecian Jews','The translation distinguishes two groups within the community of Jewish disciples. Other translations use terms that bring out differences in language or culture.'],
        ['their widows','The widow whose meal is missed has a need today. Our view of the earlier summary changes when we sit down beside her.'],
        ['all the disciples','The Twelve call together a larger group. The people gathered have a part in selecting those who will take responsibility.']
      ],'The account tells us what was happening. It leaves open whether a particular person chose to overlook somebody. Be careful about assigning a motive to a person the text never identifies.'),
      decision('Write the job description','A neighbor asks you to recommend a person for the seven. Which qualification can you point to in the instructions?',[
        ['Owns a house big enough for a crowd','Acts 6:2–3','A big room could be useful for a meal. Read the wording of the actual request again. Would that room tell the disciples how someone handles a dispute?'],
        ['Known for wisdom and full of the Spirit','Acts 6:3','The community is expected to be able to recognize these qualities. Imagine a week of small decisions about scarce food and conflicting reports. How might wisdom become visible?'],
        ['Has never spoken to a crowd','Acts 6:8–10','The account of Stephen that follows soon has him speaking in a dispute. The way the group organizes its work leaves more room than this qualification allows.']
      ],'Now compare the account of the selection in verses 5 and 6. Put Stephen and Philip next to your drawing of the table.'),
      scripture('Acts 6:5–7',['Stephen','Philip','laid their hands','Jerusalem'],'Read the first two names again. We will travel with both, in very different ways.'),
      heading('A speech full of places','Stephen'),
      text('Stephen is brought before the council. Witnesses make accusations about what he says concerning the holy place and the law. When the high priest asks whether the charges are true, Stephen begins a very long way from the court where he stands. Find Mesopotamia on the widest map you can imagine.'),
      thread('Listen for places where God acts',[
        ['Before the arrival','Acts 7:2–4','Stephen recalls God appearing to Abraham while Abraham was still far away. The first place in this defense is outside the land.'],
        ['Inside a foreign household','Acts 7:9–10','Joseph has been sold into Egypt. Stephen insists that God is with him there.'],
        ['On the ground beneath a shepherd','Acts 7:30–34','The encounter at a bush in the wilderness turns the ground where Moses stands into a holy place.'],
        ['Beyond any building','Acts 7:47–50','Stephen recalls the building of the house and then asks how any house can hold the one who made all these things.']
      ]),
      callout('Keep the speaker inside his story','Follow Stephen’s use of the word <em>our</em>. He speaks about ancestors he shares with his hearers. The sharp accusation at the end of this speech addresses a particular council in a dispute among Jews. Extending it to an entire people would erase the family connections in Stephen’s account.'),
      arrange('A change in the cast','Trace how the scene moves from a public hearing to roads out of the city.',[
        ['Stephen describes what he sees','Acts 7:55–56','As anger rises around him, Stephen looks up and speaks about Jesus.'],
        ['A young man watches over garments','Acts 7:57–58','As Stephen is taken outside and stoned, Saul enters the narrative by name.'],
        ['Friends mourn and houses become dangerous','Acts 8:1–3','Stephen is buried and mourned. Saul moves from approval of his death to dragging people away from their homes.'],
        ['Travelers speak along the way','Acts 8:4','People who have been scattered carry the message wherever they go.']
      ],'Mark the loss as well as the movement. People who have buried a friend will hear this part of the story differently from someone tracing a route on a page.'),
      journey('witnesses',1,'Where do the scattered go?','Find the two regions named in Acts 8:1. Trace back to the table you drew. Which people stay in the city?','The apostles remain in Jerusalem at this point. Philip will take us toward Samaria and then onto a road where one traveling reader has a question.'),
      quiz(
        ['What brings the problem with daily meals to light?',['An inspection of the temple','A complaint about overlooked widows','A shortage of coins in Rome'],1,'Members of the community speak up about their widows being passed over.'],
        ['Where does Stephen begin the story of Abraham?',['Mesopotamia','The temple courts','A ship off Cyprus'],0,'He takes his listeners back to an encounter before Abraham reached the land.'],
        ['Who is introduced beside the garments?',['Philip','Barnabas','Saul'],2,'That small detail prepares us to meet Saul again in the next chapter.']
      ),
      reflect('Return to the question of how you know everyone has enough. Write one question you could ask your own community that would make space for an overlooked person to speak.')
    ]),
    lesson('a-chariot','Read It With Me','Acts 8:35',"Two travelers meet over an unfinished question in the book of Isaiah.",'chariot','scroll',11,[
      text("After Stephen is killed, persecution scatters many of the believers from Jerusalem. Philip brings the news about Jesus to a city in Samaria. Then he is sent away from the crowds to the road that leads south toward Gaza.",
        "On that road an official returning from Jerusalem to Ethiopia is reading a scroll of Isaiah. He can read the words. He wants to know who the prophet is talking about. That question gives Philip a place to begin, and it gives us a way to study the conversation."),
      heading('Before anyone climbs aboard','From a crowd to a conversation'),
      scripture('Acts 8:4–8',['Philip','Samaria','undivided attention','great joy'],'Where have we seen this name before? What sound might carry from one street into the next?'),
      practice('What can money buy here?','Acts 8:14–24','Read Simon’s request as a proposed exchange. Make two columns. What would he give, and what would he get in return?',
        'Simon offers money in exchange for the power to give the Holy Spirit by laying on hands. Peter describes what Simon hopes to purchase as a gift of God. An earlier story also placed money near the apostles. The intentions of the giver mattered there as well.',
        'Keep Simon’s request in mind when we meet someone entrusted with a treasury. What will that person ask for?'),
      gallery('chariot','The invitation','An Ethiopian official has a scroll open as Philip approaches his chariot along a sunlit road.','Move from the open country toward the reader. Each stop puts another person in charge of the next movement.',[
        [34,57,'A road','Acts 8:26','The angel names a road from Jerusalem to Gaza. Draw the road, leaving room to mark a meeting somewhere along it. The precise stretch is a mystery.'],
        [56,33,'On foot','Acts 8:29–30','Philip is told to approach and stay near. He runs close enough to hear what someone is reading. Imagine doing that beside a moving vehicle.'],
        [82,22,'A traveler','Acts 8:27–28','The official has responsibilities for the queen’s treasury and has traveled to Jerusalem to worship. What part of that description would you have guessed from the illustration alone?'],
        [90,50,'The passage','Acts 8:30–31','The invitation to sit together comes from the reader. Make a space on the seat for the person who was running beside the chariot.']
      ],'From here the meeting has a shared focus. Both people can attend to the same piece of writing.'),
      observe('A question in each direction','Acts 8:30–31','Find the words that concern understanding, the help the traveler asks for and the change of position he makes possible.',[
        ['understand','The opening question assumes it is possible to read a passage out loud and still wonder what the words are doing.'],
        ['guides me','The official makes room for another reader. His question also gives Philip an idea of what kind of help would be welcome.'],
        ['sit with him','They are now in a position to keep reading together. Neither has to shout across a growing distance.']
      ],'Look back at your paper. Who asked the first question? Who asked the second?'),
      heading('A puzzle about a person','The open scroll'),
      compare('Read across the two accounts',['The passage in Isaiah','Isaiah 53:7–8'],['The words heard on the road','Acts 8:32–33'],[
        ['to the slaughter','to the slaughter','Look closely at the animal in the first comparison. The two descriptions use the same pair of animals in a different order in this translation.'],
        ['open His mouth','open His mouth','Both accounts ask us to consider a figure who stays silent under terrible treatment.'],
        ['His descendants','His descendants','The question reaches beyond this person’s own life. Write a question of your own beside it before you read on.']
      ],'You can see both the connection and the differences without resolving why each word appears as it does. Start with the images both readers have in front of them.'),
      scripture('Acts 8:34–35',['himself or someone else','this very Scripture','Jesus'],'Notice how much of the actual teaching we are allowed to hear.'),
      decision('Draw the boundary of a retelling','A friend wants the full conversation for a short play. What can you give a narrator with confidence?',[
        ['A precise list of every passage Philip explained','Acts 8:35','We have a starting point and a subject. You could imagine a path between them for a play, provided the audience knows which lines you have supplied.'],
        ['The question about the prophet and the subject of the reply','Acts 8:34–35','We hear the question in the traveler’s own speech. The account then summarizes what Philip shared about Jesus.'],
        ['The traveler remembers another promise in Isaiah','Isaiah 56:3–5','The promise to eunuchs and the word to a foreigner make a moving companion reading. Acts leaves us without a report of whether the traveler knew these lines.']
      ],'Listen to how much of the scene belongs to a reader whose personal name we never hear. He is entrusted with wealth, asks demanding questions and has authority to stop the chariot.'),
      practice('Find the last question','Acts 8:36–39','Circle the person who notices the water and the person who orders a halt. Decide where your actors would stand when the scene ends.',
        'The official spots water and asks what might prevent his baptism. Both people go down into the water. At the end the traveler is continuing his journey rejoicing, and Philip is suddenly gone.',
        'Some editions include a confession of faith in verse 37. Others pass from verse 36 to verse 38. Switch translations in the reader to compare. Keep the words you quote attached to the edition you read.'),
      thread('Two roads and a reading companion',[
        ['Outside Jerusalem','Luke 24:25–27','A stranger on the road to Emmaus helps travelers read Scripture in relation to what has happened to Jesus.'],
        ['Out of sight','Luke 24:30–32','The travelers recognize him at the table and then discover he has vanished. They remember the experience of having the Scriptures opened to them.'],
        ['Continuing on','Acts 8:39–40','On another road people have read together and parted abruptly. Take care with the differences. Here Philip is the companion who disappears, and we learn where he goes.']
      ]),
      text('Draw one line continuing away from the water. Mark the traveler’s joy beside it. Draw a second line along the coast toward Caesarea. That city will bring several travelers together in our next reading.'),
      quiz(
        ['How does Philip learn what the traveler is reading?',['He hears him read','He receives a list from the queen','He finds an abandoned scroll'],0,'Philip runs up and hears Isaiah being read.'],
        ['What does the official want to know about the prophet’s words?',['How much a scroll costs','Whom the prophet is describing','Where the paper came from'],1,'The question about identity is the starting point for the account of Jesus.'],
        ['Which detail belongs to the closing scene?',['Philip takes over the treasury','The chariot returns to Jerusalem','The traveler continues rejoicing'],2,'The two part company and the traveler goes on his way.']
      ),
      reflect('Choose a passage that has puzzled you recently. Write a question as precise as the official’s. How would you invite someone to sit beside you and explore it?')
    ]),
    lesson('two-doors','Two Doors to Knock On','Acts 10:28',"What makes a person hesitate at the door of a particular house?",'courtyard','light',12,[
      text("Saul has gone to Damascus to arrest followers of Jesus. After an encounter on the road leaves him blind, he waits in a house on Straight Street. The person sent to help him is Ananias, a disciple who has heard how dangerous Saul is.",
        "In the next chapter Peter faces a different threshold. Cornelius, a Roman army officer, has sent for him. Watch what each visitor says before going inside. Their reasons for hesitating tell us why these two meetings matter."),
      heading('Straight Street in Damascus','Ananias'),
      practice('Make a case for staying home','Acts 9:1–2','Put yourself in the place of a disciple in Damascus. Write down the specific authority Saul has sought and whom it might affect. What would worry you about the future of your household?',
        'Saul has asked for letters to synagogues so he can take followers of the Way back to Jerusalem in bonds. Men and women are in view. News of what he has done has traveled ahead of him.',
        'Now let the reader know one thing that Ananias may have yet to learn. On the journey Saul has met Jesus. By the time Saul reaches the city, he needs someone to lead him by the hand.'),
      scripture('Acts 9:10–15',['Ananias','Straight Street','harm','My chosen instrument'],'Try giving the objections as much time as the instructions when you read aloud.'),
      observe('The first words inside','Acts 9:17–18','Locate a word for a relationship, the name of the one who sent Ananias and one change in Saul’s body.',[
        ['Brother Saul','Try replacing the first word with a formal title. What becomes audible when you put the family word back?'],
        ['the Lord Jesus','The person Saul encountered on the road has also sent someone to the house. The two experiences come together in a sentence.'],
        ['his sight was restored','A man who had to be led into the city can see again. Notice the next action he takes.']
      ],'Draw a door in Damascus. Let the words of greeting stand just inside it.'),
      decision('How quickly does trust grow?','A person who has heard the story expects everyone to embrace Saul immediately. Where would you send them to test that expectation?',[
        ['To the people who hear him in Damascus','Acts 9:20–22','They are astonished. Their questions show how hard it is to fit this speaker together with the man whose reputation preceded him.'],
        ['To the disciples in Jerusalem','Acts 9:26–27','They are afraid. Barnabas has to take Saul to the apostles and tell what happened on the road and how Saul has spoken since.'],
        ['Back to the description of the first sales of land','Acts 4:36–37','The earlier passage helps us recognize Barnabas. We need the later one to see how he helps people who have reason to fear a newcomer.']
      ],'These different responses sit side by side in the same story. Ananias has received a specific instruction. A person who is afraid for their safety deserves to have that danger taken seriously.'),
      heading('The coast road','Peter'),
      journey('witnesses',3,'Wait on the rooftop','Trace Peter’s movement from Lydda to Joppa and then find Caesarea farther along the coast. Which way will the first group of travelers go?','The first people on this stretch come from Caesarea to find Peter. He heads back with them. Draw a pair of arrows pointing in opposite directions.'),
      arrange('Cut between two locations','Edit this sequence the way Acts tells it. Neither group of people can see what is happening in the other town.',[
        ['An officer sends for a visitor','Acts 10:1–8','Cornelius is a centurion who prays and gives generously. In a vision he is told how to find a man called Peter.'],
        ['A hungry man sees a sheet','Acts 10:9–16','Peter is on a rooftop at prayer. The vision brings up the question of what he may eat. The exchange comes three times.'],
        ['Someone arrives at the gate','Acts 10:17–20','While Peter is trying to understand, the travelers reach the house. The Spirit tells him to go with them.'],
        ['An overnight stay precedes the return','Acts 10:21–24','The travelers become guests in Joppa before Peter becomes a guest in Caesarea. Cornelius has invited relatives and close friends.']
      ],'The time Peter spends wondering is also time in which people are walking toward him. What might we miss if we cut straight from the vision to his explanation?'),
      gallery('courtyard','Standing face to face','Two men talk at an open door in the sunshine while a group looks on.','The artist shows both men standing. Find the brief exchange that makes this posture significant.',[
        [52,30,'The officer','Acts 10:24–25','Cornelius has already gathered an audience. When Peter enters, the officer falls at his feet.'],
        [74,35,'The visitor','Acts 10:26','Peter asks him to stand up and draws attention to what they have in common. Listen for how simply he says it.'],
        [91,42,'The gathering','Acts 10:27–29','Now Peter can say what he has come to understand about calling another person impure. A house full of listeners is waiting for what comes next.']
      ],'The sheet held animals. Listen to the way Peter applies what he has learned to human beings.'),
      compare('One event in two tellings',['The house in Caesarea','Acts 10:44–48'],['The report in Jerusalem','Acts 11:15–18'],[
        ['still speaking','began to speak','In one version we hear a long stretch of the speech. Peter’s compressed report brings out how little control he had over when the Spirit came.'],
        ['just as we have','just as He had fallen upon us','The comparison does real work in both accounts. Peter recognizes a gift because of what has already happened among his own people.'],
        ['withhold the water','hinder the work of God','At the house Peter asks a question about baptism. In Jerusalem he describes what it would mean to stand in the way.']
      ],'Look back to Acts 11:3 for the actual complaint. People are asking about a visit and a shared meal. How far back into the story does Peter travel to give an answer?'),
      text('Add a second door to the map. Put one sentence inside it that a visitor in Caesarea could tell someone in Jerusalem. Then trace a finger back along the coast. We will hear part of this account again when a larger group has to decide what to ask of new believers.'),
      quiz(
        ['Why does Ananias hesitate?',['He has heard of Saul’s actions against the disciples','He has lost the address','He has been asked to sail to Rome'],0,'Ananias knows about the harm Saul has done and his authority to arrest people.'],
        ['Who sends messengers to Joppa?',['Barnabas','Philip','Cornelius'],2,'Cornelius is told where to send for Peter.'],
        ['What comparison does Peter use when explaining his visit?',['Two houses were built on similar ground','They received the same gift as the first believers','Both groups had sold the same amount of property'],1,'The earlier gift of the Spirit becomes a point of recognition for Peter and his companions.']
      ),
      reflect('Write two lines of dialogue for a person returning from Caesarea. What could they say they personally witnessed? What would they have to attribute to Peter’s report?')
    ]),
    lesson('two-antiochs','An Envelope Addressed to Antioch','Acts 15:31',"Two cities share a name. Only one is waiting for a decision from Jerusalem.",'scrolls','scroll',11,[
      text("Acts follows Paul and Barnabas from Antioch in Syria to another Antioch near Pisidia. The first city is the community that sent them. The second is a stop on their journey. Mixing them up makes a later argument hard to follow.",
        "Back in the sending community, a question divides the believers. Must men from other nations be circumcised to belong? Trace who carries that question to Jerusalem and who brings the answer home."),
      heading('Find the right city','An older connection'),
      observe('Pick out the traveling verbs','Acts 11:22–26','Find a person sent from Jerusalem, the city where he looks for help and the stretch of time devoted to teaching.',[
        ['Barnabas','We have met him as a landowner with a gift and as the person who helped Saul meet the apostles. What does he see on arrival that gives him joy?'],
        ['Tarsus','Before a long stay in Antioch, Barnabas makes another trip. He is looking for a particular person.'],
        ['a full year','The story gives this period a few words. Imagine how many days of questions, meals and repeated explanations fit into that phrase.']
      ],'This is the city where the disciples are first called Christians in the narrative. Put a small house beside the name of this Antioch.'),
      scripture('Acts 13:1–4',['prophets and teachers','Barnabas and Saul','sent them off','Cyprus'],'Look for two ways of describing who sends these travelers.'),
      journey('paul',0,'Count the places called Antioch','Trace the trip from the first Antioch out to the island and back to the mainland. Then slide ahead to the other city of the same name. Which one would take a letter addressed to Pisidia?','The Antioch in Pisidia is a stop after Perga. The sending city is the Antioch in Syria. You can distinguish the two by their neighbors even if the map is folded over the label.'),
      practice('When does Saul become Paul?','Acts 13:6–13','Look for the exact way the writer brings in the name Paul. Find a verse in this scene where someone else also has more than one name.',
        'The writer says Saul was also called Paul. The sentence appears here on Cyprus. Check the encounter on the Damascus road in Acts 9. Does anyone give him a new name there?',
        'Bar-Jesus is also referred to as Elymas. Several people in Acts answer to more than one name. Sometimes a small phrase can keep a familiar retelling from running ahead of the text.'),
      timeline('What goes into the report?',[
        ['On the mainland','An invitation to speak','Acts 13:14–16','In the synagogue of the other Antioch the visitors are invited to offer a word of encouragement. Listen for the people Paul addresses as he begins.'],
        ['Farther inland','A crowd misunderstands','Acts 14:8–15','In Lystra a healing produces an attempt to offer sacrifices to the visitors. How would you retell this part of the journey to someone who expected only applause?'],
        ['On the return','A deliberate retracing','Acts 14:21–23','Paul and Barnabas go back through towns where they have faced danger. The account tells us what the people there stand to gain from a return visit.'],
        ['Back in Syria','An open door','Acts 14:26–28','The two gather the church and report what God has done. Their image of an open door leads straight into a question about entry.']
      ]),
      heading('Who must do what?','A meeting in Jerusalem'),
      scripture('Acts 15:1–2',['circumcised','cannot be saved','sharp debate','Jerusalem'],'Write out the claim in the first verse as accurately as you can. We will need to compare it with the final letter.'),
      arrange('Take the minutes','Give each speaker one sentence in the record of the meeting. Keep track of what each person brings as evidence.',[
        ['Peter recalls a gift','Acts 15:7–11','He reminds the group of Gentiles receiving the Spirit. Pay close attention to the order of the pronouns in his final sentence about grace.'],
        ['Barnabas and Paul describe events','Acts 15:12','The room falls silent while two travelers report signs and wonders among the Gentiles.'],
        ['James brings in the prophets','Acts 15:13–18','James relates what Simon has described to a passage about the restoration of David’s fallen tent and people from the nations seeking the Lord.'],
        ['James proposes writing','Acts 15:19–21','A judgment about the difficulty placed on people turning to God leads to a list of things the letter should ask them to avoid.']
      ],'In the margin mark three kinds of contribution. There is remembered experience, a report from a journey and an appeal to Scripture. Where does the room move toward action?'),
      compare('What changed between claim and letter?',['The dispute','Acts 15:1–2'],['The message','Acts 15:27–29'],[
        ['cannot be saved','not to burden you','Read the demands aloud and compare what is actually required. The proposed condition of circumcision has disappeared from the list.'],
        ['some men','Judas and Silas','In the opening we meet people from Judea. At the end we hear the names of two authorized to confirm the message in person.']
      ],'The letter still contains concrete requests. How would you summarize its contents without leaving either its freedom or its obligations out?'),
      decision('Address the envelope','Who should receive the letter, and how should it get there?',[
        ['The synagogue in Pisidian Antioch by an unnamed courier','Acts 13:14–15','That synagogue is where a public speech began. Look at the greeting of the letter itself for the intended audience.'],
        ['Gentile believers in Antioch, Syria and Cilicia with named messengers','Acts 15:22–23','The greeting tells you which Antioch to circle on the map. Two people will be able to confirm the decision in person alongside Barnabas and Paul.'],
        ['The officer in Caesarea by way of Peter','Acts 15:30–32','Peter’s experience matters to the meeting, but the letter reaches a congregation that gathers to hear it and rejoices at its encouragement.']
      ],'Seal the envelope. Place it beside the little house on your map.'),
      text('The chapter has one more difficult conversation. Paul and Barnabas disagree over taking John Mark along. After a meeting that produced a joint letter, these two end up traveling separately. Look at the last few lines of Acts 15 to see who sails toward Cyprus and who will accompany Paul on our next journey.'),
      quiz(
        ['Which city sent Barnabas and Saul?',['Antioch in Syria','Antioch in Pisidia','Lystra'],0,'The journey out to Cyprus begins with the sending community in Syrian Antioch.'],
        ['What does Peter recall in Jerusalem?',['The price of a field','The gift of the Spirit to Gentiles','A temple measurement'],1,'He returns to an experience his listeners have heard about before.'],
        ['Which two men are named to confirm the letter in person?',['Philip and Stephen','James and John','Judas and Silas'],2,'The letter explicitly tells the recipients who can repeat the decision to them.']
      ),
      reflect('Think of a person who missed the meeting. In three sentences tell them what the argument was, what evidence mattered and what the letter asked of the people receiving it.')
    ]),
    lesson('the-river','A River, a Prison and a Workshop','Acts 16:15',"Follow the change from “they” to “we” on the way to Philippi.",'river','waters',12,[
      text("Paul and his companions are traveling through Asia Minor. Twice, Acts says, they are prevented from taking a route they had in mind. At the coast Paul sees a man from Macedonia asking for help. Reaching him will mean crossing the sea.",
        "The narrator has been describing the travelers as they. At this point the word changes to we. Listen for it. Across the water, the first meeting Luke describes in Philippi will be with a group of women beside a river."),
      heading('A pronoun at the water’s edge','Troas'),
      scripture('Acts 16:6–10',['prevented','Bithynia','Troas','we got ready'],'Who has the vision? Who shares in the decision about what it means?'),
      practice('Read the change into a microphone','Acts 16:8–12','Read aloud once as printed. Read again with every first person plural turned into a third person plural. Does it change where you picture the storyteller standing?',
        'The new voice includes itself among the people who draw a conclusion and prepare to leave. You can point to this change in the wording even before deciding what it tells us about the author or the sources used in Acts.',
        'Some readers take these passages as signs that the writer personally traveled with Paul. Others think travel accounts have been incorporated into the larger narrative. What detail can readers of either view agree they have observed?'),
      journey('macedonia',0,'Plan a crossing','Move through the first four points of the journey. Say the names in order. Where do the travelers go once they reach Philippi on a Sabbath?','Keep the river on the outskirts of the city. If you only marked city centers, the first conversation here would be easy to miss.'),
      observe('Follow the host','Acts 16:13–15','Find Lydia’s occupation, what the Lord does and the invitation she extends after her baptism.',[
        ['dealer in purple cloth','The details of her trade and her connection with Thyatira give Lydia a life beyond the few minutes of this conversation. What goods do you picture when you hear her work described?'],
        ['opened her heart','The storyteller gives the Lord a role in the way she hears the message. Lydia’s next action will affect the rest of the group.'],
        ['stay at my house','She makes hospitality a test of whether the travelers recognize her as a believer. Notice who persuades whom in the last few words.']
      ],'If you were keeping an expense record for this journey, this conversation might be where you could put away the money for lodging.'),
      heading('Who profits?','Another working life'),
      scripture('Acts 16:16–19',['a slave girl','her masters','hope of making money'],'Compare who does the work and who gets paid with the arrangement in the previous scene.'),
      decision('Whose voice is missing at the end of this encounter?','Before following Paul and Silas into the marketplace, take a moment to ask what happens to the girl.',[
        ['We hear what she says as she follows','Acts 16:17–18','Her words are recorded. So are Paul’s response and the departure of the spirit. We have a glimpse of what took place over several days.'],
        ['We hear what the owners do next','Acts 16:19–21','Their source of income is gone. Watch the shift between the reason for their anger and the terms in which they bring a complaint before the authorities.'],
        ['We would need to ask about the rest of her life','Acts 16:22–24','The camera follows the two men to the magistrates and on to the prison. We are left without a report about the girl’s circumstances after the encounter.']
      ],'Put a question mark on your map. It is possible to care about someone beyond the point where a narrative stops following them.'),
      arrange('Midnight in Philippi','Trace the sounds in order from inside the prison to a household at a table.',[
        ['Songs reach other prisoners','Acts 16:25','Listen for who is awake. We hear prayer and singing before anything changes in the building.'],
        ['The foundations shake','Acts 16:26–28','Doors open. The jailer fears the prisoners have escaped. Paul’s shout gives him a reason to stop and look again.'],
        ['An urgent question gets a hearing','Acts 16:29–32','The jailer asks what he must do. The reply reaches beyond the man himself as the word is spoken to everyone in his house.'],
        ['Wounds are washed and a meal appears','Acts 16:33–34','A few hours earlier the jailer had secured these men in an inner cell. Now the storyteller has him tending their injuries and sharing his home.']
      ],'Tap back through the order. Which action would have been hardest to predict at the moment the two men arrived in the prison?'),
      compare('Two invitations in Philippi',['Lydia','Acts 16:14–15'],['The jailer','Acts 16:32–34'],[
        ['her household','his household','Both stories widen from one person to other people under the same roof. What information would you still need to know about either household?'],
        ['my house','his home','Lydia insists that the travelers stay. The jailer brings them inside and offers a meal. Those doorways matter to the survival of people far from home.']
      ],'At the end of the chapter the travelers visit Lydia again. Look in Acts 16:40 for a clue about who else is now there.'),
      heading('Listening in public','Athens and Corinth'),
      journey('macedonia',6,'Walk into the marketplace','Follow the next towns to Athens. Find the place where Paul waits for his companions. Read Acts 17:16–17 and name two settings in which he holds conversations.','From the marketplace the story moves toward a speech that begins with something Paul has seen on a walk through the city. Look for an altar and the words on it.'),
      cards('Which city would you visit to find this?',[
        ['People examining the Scriptures daily','In Berea the listeners test what they hear against Scripture. What might a second day of examination contribute?','Acts 17:10–12'],
        ['A speech that mentions an unknown god','In Athens Paul takes an inscription on an altar as a starting point. The reactions later in the speech range from ridicule to interest to belief.','Acts 17:22–23'],
        ['A workshop where travelers share a trade','In Corinth Paul meets Aquila and Priscilla. An order affecting Jews in Rome has helped bring them here. Look for what gives the three people a practical reason to work together.','Acts 18:1–4']
      ]),
      text('Keep the workshop in view. A little later Priscilla and Aquila take a gifted speaker aside to help him understand the way of God more accurately. On a page full of famous speeches, leave space for the smaller teaching scene in Acts 18:26.'),
      quiz(
        ['Where does the narrator begin speaking about what we decided?',['At the gathering in Jerusalem','Around the vision at Troas','At the prison door'],1,'The first person plural appears as the group prepares to leave for Macedonia.'],
        ['Which detail connects Lydia and the jailer?',['Both offer hospitality','Both sell purple cloth','Both are from Thyatira'],0,'Both households welcome the travelers in Philippi.'],
        ['What connects Paul with Aquila and Priscilla in Corinth?',['A common birthplace','Ownership of a ship','The work of making tents'],2,'They have a trade in common and work together.']
      ),
      reflect('Draw a map of Philippi with no streets. Label the places by the people you met there. Whose name do you wish the narrator had preserved?')
    ]),
    lesson('a-rented-house','A Rented House in Rome','Acts 28:31',"Paul arrives in Rome under guard. Why does Acts end with an open door?",'storm','waters',13,[
      text("Paul was arrested in Jerusalem. After hearings before Roman officials, he appealed to Caesar. That is why he boards a ship as a prisoner bound for Rome, and why a storm threatens more than his travel plans. Earlier in Acts, Jesus told Paul that he would bear witness in Rome.",
        "Keep that promise in mind as the ship breaks apart. Then notice how little Luke tells us about the outcome of the trial, and how much he tells us about the visitors Paul receives in his rented home."),
      heading('Three reasons to expect Rome','Intention, promise and appeal'),
      thread('Listen for the name of the city',[
        ['A plan','Acts 19:21','While still in Ephesus, Paul looks toward Macedonia, Achaia and Jerusalem. The sentence reaches beyond all three. Whose intention do you hear expressed?'],
        ['A word in the night','Acts 23:11','Paul is now in custody. The Lord stands near him and connects his testimony in Jerusalem with testimony in Rome. The destination remains even though traveling has become much harder.'],
        ['A formal appeal','Acts 25:10–12','Paul makes his appeal to Caesar. Listen to the way Festus repeats the name back to him. A decision by a Roman official now has a bearing on the route.']
      ]),
      practice('Mark the cost of going','Acts 20:33–38','Read the farewell to the elders from Ephesus. Find a reference to hands, one to faces and one to a ship. How would you tell the story with those three images?',
        'Paul points to the hands with which he has supported himself and others. His hearers grieve at the prospect of never seeing his face again. The last few steps of a journey together take them to the ship.',
        'A map gives a farewell no more space than an arrival. Write the name of a person you have seen off on a journey beside this point on your page.'),
      decision('What can we do with a warning?','A visitor borrows Paul’s belt and binds his own hands and feet. Listen to the different ways people respond to the same sign.',[
        ['Describe what Agabus says will happen','Acts 21:10–11','The sign concerns the man who owns the belt. Make a list of what it predicts. Look again for any instruction telling the owner which way to travel.'],
        ['Ask Paul to change course','Acts 21:12','The people around Paul draw a conclusion about what he should do. The voice that says we has joined the appeal. We can hear the fear among friends.'],
        ['Listen to Paul’s answer','Acts 21:13–14','Paul knows how the others feel and speaks of a breaking heart. He also names what he is prepared to face in Jerusalem.']
      ],'The scene gives us a warning and a disagreement about how to act on it. Keep those separate in your account of the journey.'),
      timeline('Before the ship sails',[
        ['Jerusalem','A crowd and an arrest','Acts 21:30–36','The commander arrives amid confusion about the cause of the outcry. Listen for what he tries to find out.'],
        ['Caesarea','Two years pass','Acts 24:24–27','A delay under Felix takes only a few lines to tell. Put a long mark on your page for time spent in custody.'],
        ['A hearing','A king weighs in','Acts 26:30–32','Listen to what Agrippa says after hearing Paul. His closing remark depends on a decision we heard earlier.'],
        ['Aboard ship','Other prisoners travel too','Acts 27:1–2','A centurion receives custody of Paul and others for the trip. Notice the return of the voice that includes itself in the journey.']
      ]),
      heading('Bread before daylight','A storm at sea'),
      journey('rome',3,'Look for shelter','Begin at Caesarea. Trace the trip as far as Fair Havens. Look along the coast of Crete for the line that takes the ship into a long stretch of open water.','The line is a sketch of a passage. In the middle of the account the people aboard have gone days without a sight of sun or stars. A line drawn afterward can make the course look far more certain than it felt.'),
      scripture('Acts 27:20–25',['neither sun nor stars','all hope','take courage','Caesar'],'What assurance can Paul offer? Check the limits of the promise. Does it cover the ship itself?'),
      observe('The last meal on board','Acts 27:33–37','Mark the length of the ordeal, the action that other people can imitate and the number of people now in the picture.',[
        ['fourteenth day','The teller of the story has been counting days. Imagine trying to eat on a moving deck when you still have no clear view of land.'],
        ['began to eat','Paul gives thanks and breaks bread in sight of others. Watch the change in their behavior after he takes the first bite.'],
        ['276','This number gives us a way to check the earlier promise. Keep it in mind as the ship begins to break apart.']
      ],'Follow the account through Acts 27:44. How many people reach shore?'),
      arrange('The final approach','Build the last stretch of your map from the actions of hosts.',[
        ['People build a fire in the rain','Acts 28:1–2','Malta gets a name once everyone is safe. The islanders appear first as people who recognize what wet and cold strangers need.'],
        ['A household welcomes the travelers','Acts 28:7–10','Publius hosts them for three days. The account of healing is followed by the provisions people supply for the next stage.'],
        ['Friends come out from Rome','Acts 28:14–15','Some believers travel out along the road to meet Paul. Pay attention to how their arrival affects him.'],
        ['A prisoner welcomes visitors','Acts 28:30–31','The guest becomes a host. People can now come to the place where he lives.']
      ],'A story that began with a group indoors comes to rest at a house. Our last view of it has people still coming through the door.'),
      compare('Read the first page beside the last',['Forty days','Acts 1:1–3'],['Two years','Acts 28:30–31'],[
        ['forty days','two full years','Both passages give us a span of time during which teaching takes place. How much of that teaching is written down for us?'],
        ['the kingdom of God','the kingdom of God','The subject of Jesus’ teaching in the opening appears again in the last sentence. This time the speaker is someone we had yet to meet on the first page.']
      ],'Look back at Acts 28:16 for the soldier who guards Paul. How can the last sentence speak of boldness and freedom while that detail is still fresh in our minds?'),
      text('Listen again at the door. The people inside have spent a whole day discussing Moses and the Prophets. Some have been persuaded. Others disagree. We learn that Paul keeps welcoming visitors, and then the book stops.',
        'Place Rome on your page. Try drawing a line under the part of the story Acts actually tells us about the appeal. Leave a little white space beyond it. What question would you have for the next visitor?'),
      quiz(
        ['Who confirms the destination after Paul appeals to Caesar?',['Barnabas','Festus','Lydia'],1,'Festus speaks after consulting his council.'],
        ['What happens to the people aboard the ship?',['Everyone reaches land safely','Only the officers reach Malta','The account ends before landfall'],0,'The final sentence of Acts 27 reports the safe arrival of all.'],
        ['Which subject links the first and last chapters?',['The sale of purple cloth','The price of a field','The kingdom of God'],2,'Jesus speaks of the kingdom in the opening. Paul proclaims it in the final sentence.']
      ),
      reflect('Tell Acts aloud using only your map. Include a meal, a return trip, a disagreement, a loss and an unexpected host. Which point on the map would you most like to visit again?')
    ])
  ]
};
