import {text,heading,scripture,callout,word,trace,practice,observe,evidence,decision,arrange,journey,lyre,voices,gallery,steps,thread,compare,cards,timeline,layers,quiz,reflect,lesson} from '../workshop.js';

export default {

  id:'david',book:'1sa',title:'David, Behind the Crown',
  subtitle:'Read the books of Samuel through the people closest to the king',
  description:'Listen for a missing brother. Play a tune for a troubled king. Carry a message no one wants to deliver. Read the rise and fall of David through the voices of friends, opponents, courtiers and children. Includes guided, optional readings about abuse of power and loss.',
  color:'ember',glyph:'crown',art:'lyre',level:'Intermediate',
  outcomes:[
    'Locate three anointings and two journeys across the Jordan',
    'Hear a song in its first setting and again in the mouth of a rival',
    'Weigh different readings of the promises made to David',
    'Read the stories of Bathsheba, Uriah and Tamar with attention to power and responsibility',
    'Give an account of David that makes room for both praise and protest'
  ],
  lessons:[
    lesson('missing','Somebody Is Missing','1 Samuel 16:7','Start at an uneasy family gathering. Meet a prophet who makes a mistake and a king who needs a musician.','shepherd','garden',10,[
      text('A nervous official is coming to your town to choose someone for a job nobody is allowed to talk about. You put out the good plates. You gather the family. Only when the visitor asks whether anyone else lives here do you remember the person you left outside to watch the animals.',
        'That is one way into David’s story. The good plates are a guess. The guest really does have to ask. Before we find out who has been left out, try to understand why the visitor feels so uneasy. The job is already taken.'),
      scripture('1 Samuel 16:1–4',['mourn for Saul','Fill your horn with oil','kill me','they trembled']),
      journey('david',0,'An arrival in Bethlehem','Go to the first stop. If a traveler standing at the edge of town asked why the elders tremble, how much of an answer could you give?','The elders have a question about peace. We know Samuel is afraid of the reigning king. The writer never says how much of the messenger’s business the townspeople understand. Try keeping separate columns for what we know and what people in the scene know.'),
      heading('A tall order','What the prophet sees'),
      compare('The mistake you can understand',['Saul’s public introduction','1 Samuel 10:23–24'],['Jesse’s first son','1 Samuel 16:6–7'],[
        ['a head taller','appearance or height','At the earlier gathering the crowd can see its king from several rows back. Now the same kind of advantage can mislead the prophet.'],
        ['the LORD has chosen','His anointed','Samuel has made a public announcement like this before. This time the first person he sees looks like an easy choice.'],
        ['Do you see','the LORD sees the heart','Try reading the first question aloud. Now imagine having to hear the reply in the second scene.']
      ],'The same man speaks at both gatherings. The correction comes to the person with long experience in the work. Think about a job you can do in your sleep. What are you likely to overlook?'),
      trace('How many times can you see?','1 Samuel 16:7','H7200G','Find the repeated Hebrew verb in the second half. Pay attention to who does the seeing each time.','The same act of looking keeps returning. Its limits depend on the one who looks. Before the chapter is over, a servant will tell the king what he has seen too.'),
      word('H3824','The heart here is the inner person. A claim about the reach of God’s sight is sometimes turned into a character reference for a boy the prophet has yet to meet. Hold that thought for a moment. What verdict on the boy’s heart does the verse actually offer?'),
      evidence('What do we know about the youngest?','1 Samuel 16:10–13','Try reading just these four verses before drawing on anything else you remember.',[
        ['The visitor postpones the meal until the youngest comes.','stated','Samuel gives a condition for sitting down to eat. Everyone waits.'],
        ['The writer says the chosen son looks ordinary.','out','Beautiful eyes and a handsome appearance get a mention even after the warning about appearances.'],
        ['Jesse left the youngest out because he despised him.','open','The boy has a job to do. We never hear the father explain why this son is still in the field.']
      ],'We finally hear the name David in the last verse of the reading. Listen for how many people have spoken before he has said a word.'),
      voices('Call for the shepherd','david-anoint','1 Samuel 16:1–13','Samuel','Take the part of Samuel. At what point would you stop trying to sound certain? Wait for the answer about the last son.','The prophet who arrived wondering how he would get out of this alive is the one who will now hold up the dinner. After a series of refusals, an instruction takes only a few words.'),
      heading('An unexpected employer','The other end of the chapter'),
      scripture('1 Samuel 16:13–16',['rushed upon David','departed from Saul','a spirit of distress','play the harp']),
      callout('A difficult line','The storyteller attributes Saul’s torment to a spirit from the Lord. Some translations call this an evil spirit. It is a disturbing way to speak about a king losing divine favor. A modern reader cannot diagnose Saul from these lines or use his story to decide why another person is suffering. Look closely at the practical help the people around him propose.'),
      voices('Audition for a royal household','david-strings','1 Samuel 16:14–23','One of the servants','You have one chance to recommend someone. Which quality belongs at the very start? Which detail do you save for the end?','A musical skill gets the recommendation started. The closing words about the presence of the Lord mean more to us than they could mean to someone who missed the family gathering. Try hearing that last phrase from the king’s side of the room.'),
      lyre('Take a turn at the strings','1 Samuel 16:23','Try this little falling line twice. On the second pass leave more silence between the two groups of notes. Imagine having to watch someone’s face while you played. How would you know when to stop?','6543-4321','This is a tune for the exercise. No melody is preserved in this scene. We do get a report of the listener’s response. For now, the new arrival makes the king’s life easier.'),
      practice('Open a file on David','1 Samuel 16:21–23','Write the name of the person who first asks Jesse to let David stay at court. Under it, put one sentence in the words of someone who knows only the last few verses.','A palace servant could say that His Majesty has found a musician whose work brings relief. The king would like him to stay.','Now return to the first verse. One guest at Jesse’s table could have supplied a very different job description. Keep the two side by side.'),
      quiz(
        ['Whose height might have prepared Samuel to make his first choice?',['Jesse’s','Saul’s','David’s'],1,'Saul stood out in the crowd when he was introduced as king.'],
        ['What is David doing when the family gathering begins?',['Tending sheep','Playing at court','Serving the meal'],0,'His father gives the answer when Samuel asks about the rest of the family.'],
        ['Who wants David to stay at the end of the chapter?',['Samuel','Eliab','Saul'],2,'The person he might one day replace has found relief in his music.']
      ),
      reflect('Choose someone at the gathering in Bethlehem. Write a sentence about David they can honestly say, then one thing you wish the narrator had let you ask them.')
    ]),
    lesson('chorus','The Song That Follows Him','1 Samuel 18:7–9','Meet the famous giant through the eyes of the big brother. Then listen as a two-line song walks across a border.','field','light',10,[
      text('Someone in a crowd starts a song about you. In the first line you sound magnificent. Then comes the second line. Another name. A number ten times bigger. Would you stay for the encore?',
        'Keep that problem in mind for Saul. First, go back to the day when a boy arrives in a valley with provisions from home. For once the advice to watch the little details is quite literal. One of the most famous scenes in the Bible begins with a question about cheese.'),
      journey('david',1,'An errand from home','Find the valley between the high country of Judah and the coastal plain. Read the father’s instructions. Who is to have the cheese, and what is supposed to come back?','The commander gets ten portions. Jesse wants some assurance about the welfare of his sons. The youngest leaves his flock with a keeper. An older brother is about to imply that he has failed to make proper arrangements.'),
      scripture('1 Samuel 17:23–26',['David also heard','great riches','Just who is this','the living God']),
      voices('Make a case against your brother','david-question','1 Samuel 17:26–32','Eliab','Try the part of the eldest son. Put the weight on the word few. Then try the same sentence as a genuine question from someone worried about the animals. Which reading fits the words that follow?','Eliab says he knows the state of his brother’s heart. Think about who was standing in front of Samuel when the prophet had to learn how little he knew about a human heart.'),
      evidence('Test the accusation','1 Samuel 17:26–31','Make a distinction between a motive, a spoken question and a course of action.',[
        ['David is curious enough to ask about the reward again.','stated','He turns away and asks another person. Making the boy immune to the attraction of a prize would cost us a detail.'],
        ['Eliab knows for certain why his brother came.','open','The elder brother claims to know a private motive. The reader heard a father give very practical instructions. The two could in principle coexist.'],
        ['The argument keeps the king from hearing what David says.','out','His words travel beyond the group and reach Saul.']
      ],'Let the young man be interested in more than one thing. His question about the living God deserves just as much attention as the interest he takes in the offer.'),
      heading('The height question','Two different kinds of measurement'),
      scripture('1 Samuel 17:4',['six cubits and a span']),
      callout('How tall was Goliath?','There is an ancient difference here. The traditional Hebrew text behind this reading gives six cubits and a span. An early Hebrew manuscript from the Dead Sea Scrolls and the Greek reading cited in the New American Bible notes give four cubits and a span. Even a perfect conversion to feet would leave us with a question about which reading to convert. Both scenes begin with an imposing champion.'),
      practice('Whose comparison counts?','1 Samuel 17:33–37','Read Saul’s objection and give it a fair hearing. What has he counted? What experience does David put on the other side? Who gets the last word?','Saul compares a boy to a man with professional experience going back to his own youth. David tells stories about protecting animals and being delivered from danger.','At the end Saul takes the language about the Lord and turns it into a wish for the young man. The conversation has moved from how long someone has been doing a job to who will be with him.'),
      observe('Find two audiences','1 Samuel 17:45–47','Locate the expression David uses for his authority and the two groups he expects to learn something.',[
        ['the name of the LORD of Hosts','The answer begins with whose name he brings into the encounter.'],
        ['the whole world','The first audience is as wide as he can make it. The claim concerns the presence of God in Israel.'],
        ['all those assembled here','The people standing within sight of the valley have their own lesson about how the Lord saves. That group includes the frightened people on David’s side.']
      ],'Read the last claim slowly. The people watching will have to decide who deserves the credit. Hold that thought while the celebrations start.'),
      voices('A very short solo','david-song','1 Samuel 18:5–9','The women','Try the song as one long compliment to two men coming home. Try it again as a comparison. What does the king add when he tells it back?','The singers give him thousands. He hears only thousands. Then he supplies a word for a prize that never appears in their line.'),
      lyre('Make the last note count','1 Samuel 18:7','Play these two phrases. Speak each name on the first note of a phrase. The second ends higher. Try a version that gives both names the very same tune.','1232-1235','A performance can suggest competition or shared celebration. The narrator tells us the women sound joyful. We get a very clear account of the king’s reaction, and considerably less information about their intentions.'),
      thread('How far can a song travel?',[
        ['A homecoming','1 Samuel 18:6–9','Women come to meet Saul, and a king begins to keep an eye on a possible rival.'],
        ['At Gath','1 Samuel 21:10–12','People at another court recognize a fugitive by the words of the song. This time David is the one who is afraid.'],
        ['Among the Philistine commanders','1 Samuel 29:3–5','A dispute about who can be trusted brings back the same two lines. The singer has no control over where they go.']
      ]),
      quiz(
        ['What did the narrator tell us before Eliab asks about the sheep?',['A keeper was left with them.','They were sold.','They followed David.'],0,'The errand begins with an ordinary precaution.'],
        ['Which detail varies among ancient witnesses to this story?',['The name of the valley','The champion’s height','The name of Jesse'],1,'There are two different numbers to reckon with before converting units.'],
        ['Which prize does Saul fear David will take?',['A portion of food','A palace invitation','The kingdom'],2,'He adds the fear of losing his kingdom to the numbers he heard.']
      ),
      reflect('Write two lines about the same success, one from the women’s point of view and one from Saul’s. How little would you have to change to make a celebration feel dangerous?')
    ]),
    lesson('chair','One Empty Chair','1 Samuel 20:14–17','Lay out the seats for a holiday meal. Work out why the son of the king would ever ask a fugitive to spare his life.','banquet','stars',9,[
      text('Put a small object in front of you for each person in the following scene. Four coins will do. One is Saul. One is his son Jonathan. One is the commander Abner. The last belongs to David. Lay them out the way the narrator describes the room. Move just one of them away.',
        'A missing guest once delayed dinner at Bethlehem. This empty place at the royal table is deliberate. It could cost someone his life.'),
      scripture('1 Samuel 20:24–27',['by the wall','opposite Jonathan','beside Abner','David’s place']),
      practice('Two evenings at the table','1 Samuel 20:24–27','Point to the person who occupies the king’s thoughts. On the first evening, what explanation does Saul have available? When does an explanation become a question for someone else?','Saul silently supplies a reason having to do with ritual purity. By the second day the place is still empty. This time the king asks his son for an explanation.','Imagine the same family meal without the sentence describing Saul’s thoughts. As a guest, you would know considerably less than you do as a reader. Move your pieces back in time and put the two younger men alone together.'),
      heading('Before the meal','The secret in the field'),
      compare('Two men sure of opposite things',['What David thinks','1 Samuel 20:1–3'],['How to find out','1 Samuel 20:5–7'],[
        ['What have I done','If your father misses me','The question behind this plan is about a threat to David’s life. Absence gives the friends something they can observe.'],
        ['without telling me','if he is enraged','Jonathan trusts the closeness of father and son. David suggests watching how that father responds under pressure.'],
        ['a step between me and death','you will know','One man’s conviction needs to become knowledge his friend can share.']
      ],'Their plan relies on a cover story about a family event in Bethlehem. That was also the town where a sacrifice provided Samuel with a safe reason to call on Jesse.'),
      voices('Listen for a change in the danger','david-seat','1 Samuel 20:1–17','Jonathan','Read the prince. Try making your opening lines as confident as possible. Notice when you find yourself asking for a guarantee about your own future.','It begins with the question of whether David will survive Saul. By the time Jonathan asks for continuing love toward his household, he can imagine a future in which David will decide whether Jonathan’s family survives.'),
      word('H2617A','Look at the request for loving devotion in this exchange. In a word study, keep the little phrase about the household close by. Jonathan is asking for something that can still be given to somebody else when he is no longer there.'),
      observe('How long must a promise last?','1 Samuel 20:13–17','Mark a comparison between two men, a reason for a promise and the group that will depend on it.',[
        ['just as He has been with my father','Jonathan can imagine the presence associated with his father’s rule resting on his friend.'],
        ['that I may not die','A prince can be in danger precisely because of whose son he is. The stakes have become personal.'],
        ['my household','A promise made by two friends might be tested by people who have yet to meet.']
      ],'Move Jonathan’s coin next to David’s. Then put it back in its place opposite Saul. Who is going to have to explain this choice?'),
      heading('After the king speaks','The other missing diner'),
      scripture('1 Samuel 20:30–34',['your kingship','What has he done','did not eat','he was grieved']),
      decision('Which detail would you put in the headline?','Try three reports about the same evening. Find one thing in each that the others leave out.',[
        ['A father urges a son to protect his future','1 Samuel 20:30–31','This gets the succession question right. It gives no idea of the degrading way Saul speaks to his son or the death he demands.'],
        ['A prince demands grounds for a sentence','1 Samuel 20:32–33','The son asks a real question. The danger of the answer gives him the knowledge he and David hoped to find without risking David’s life.'],
        ['A second diner misses a meal','1 Samuel 20:34','Move the second coin away. David stayed away by design. His friend leaves the meal in anger and grief.']
      ],'Compare Saul’s appeal to Jonathan’s future with Jonathan’s own way of making provision for his future. Whose promise does the prince now trust?'),
      thread('A friendship with a long memory',[
        ['Clothing from a prince','1 Samuel 18:1–4','Jonathan gives David his robe and personal belongings. The narrator names both a covenant and love. The gift has political resonance even though we hear no formal abdication.'],
        ['A farewell','1 Samuel 20:41–42','The account gives room to the grief of both men. The words spoken over their parting take in the next generation.'],
        ['A meeting in the wilderness','1 Samuel 23:16–18','Jonathan names the future he hopes for. Make a careful distinction between the place he expects David to occupy and the place he imagines beside him.']
      ]),
      quiz(
        ['Why does Saul say nothing on the first day?',['He is absent himself.','Jonathan asks for silence.','He has a possible explanation.'],2,'Saul thinks David may be ceremonially unclean.'],
        ['What does Saul believe David threatens?',['His son’s succession','His ability to travel','His seat by the wall'],0,'The king tries to persuade his son that David stands between him and kingship.'],
        ['Whose welfare does the promise include?',['Only the two speakers','Their descendants','Only Saul’s officers'],1,'The farewell explicitly carries the promise beyond the two speakers.']
      ),
      reflect('Leave one place at the table empty. What obligation to a person who is absent could still change the way you treat someone who is present?')
    ]),
    lesson('corner','The Corner of a Robe','1 Samuel 24:11–12','Hear two people use a single scrap of cloth to tell very different stories. Meet a traveler who sees danger in the future king.','cave','mountain',10,[
      text('If you were trying to convince someone that you had no wish to hurt them, would you start by showing how close you had come to doing it? A small scrap of fabric has a complicated job in this chapter.',
        'David has been running. Once the king and his men are on one side of a mountain and David is on the other. A report from the border interrupts the chase. The pursuer comes back. This time the distance between the two men shrinks to the width of a hand.'),
      scripture('1 Samuel 24:1–5',['three thousand','cave','corner of Saul’s robe','conscience']),
      evidence('Who says this is the day?','1 Samuel 24:4–7','Find the speaker before you decide what weight the words deserve.',[
        ['The men interpret the opportunity as a promise being fulfilled.','stated','They quote what they take to be the words of the Lord. David has a different conviction about what he can do.'],
        ['The narrator tells us when and where those very words first came to David.','open','The companions appeal to an earlier saying. The scene supplies no independent account of its delivery.'],
        ['David is comfortable with everything he has done.','out','Even the cut corner troubles him. His men will have a harder time than they expect getting his approval.']
      ],'Read the argument in the dark as a test of interpretation. The facts in front of the group are the same. One side sees permission. The other sees a boundary.'),
      word('H4886','The act that set David apart in Bethlehem is part of the reason he still treats Saul as someone set apart. A person can rightly be called the Lord’s anointed and still have a serious charge brought against him. Listen to the accusation David is willing to make in public.'),
      voices('Try to answer him','david-father','1 Samuel 24:8–22','Saul','Let the first question come out quietly enough that you can hear your own change of address. When do you begin to ask for something?','David has called the king his father. Now the king hears the voice of a son. The man who came looking for a fugitive asks that his own family be spared. Think back to the request Jonathan made earlier.'),
      observe('An argument you can hold','1 Samuel 24:11–12','Find the thing being offered in evidence, the harm avoided and the judge being appealed to.',[
        ['the corner of your robe','The cloth can establish how close he was. David adds a speech about what he refused to do.'],
        ['I did not kill you','The central piece of his defense is an event that did not happen. It takes some ingenuity to make an absence visible.'],
        ['May the LORD judge','David is asking for a judgment. He is also insisting that he will leave vengeance in other hands.']
      ],'The two men go separate ways at the end. Reconciliation, trust and living in the same place are three different questions. The last verse tells you where each man goes.'),
      heading('A dangerous change of part','The next chapter'),
      journey('david',2,'Find a prosperous household','Look south of Hebron for a town where sheep are being sheared. Count what belongs to Nabal. What do you know about his wife before she speaks?','This is Carmel in Judah, far from the northern mountain associated with Elijah. The husband has thousands of animals. The wife has the intelligence the household will soon need.'),
      compare('Listen for the word hand',['Outside the cave','1 Samuel 24:12–13'],['On the road','1 Samuel 25:26–28'],[
        ['may the LORD take vengeance','the LORD has held you back','What David was prepared to leave to the Lord is very much in doubt after a rich man insults his messengers. Abigail speaks as if the crisis has already been averted.'],
        ['my hand will never be against you','avenging yourself with your own hand','A confident speaker about self-restraint becomes a person who needs someone else to remind him of its value.']
      ],'Read the report of the young worker in chapter twenty-five, verses fourteen to seventeen. A remark about David’s men being a wall gives the protests of the visitors some weight. It does nothing to excuse a threat against a whole household.'),
      arrange('Put the intervention in order','Arrange these moments by the order in which the writer lets us see them.',[
        ['A man refuses a request for provisions','1 Samuel 25:10–11','Nabal will not give up food prepared for his shearers.'],
        ['A worker approaches a different member of the household','1 Samuel 25:14–17','The worker has decided that trying to talk to the master is useless.'],
        ['Donkeys are loaded','1 Samuel 25:18–19','The bread, figs and other supplies begin to answer the original request before David hears a word from Abigail.'],
        ['A future ruler is asked to imagine his conscience','1 Samuel 25:30–31','She takes him forward in time. How would the memory of this morning sit with him then?']
      ],'David has already responded in anger by the time the worker reports the danger. The account of his thoughts on the road makes the urgency of the errand unmistakable.'),
      voices('Say yes to the interruption','david-abigail','1 Samuel 25:23–35','David','Listen through Abigail’s long speech. When you answer, make a small pause each time you say the word blessed. How many different things do you name?','He blesses the God who sent her, her discernment and the woman herself. Returning to the language of restraint now involves admitting how close he came to breaking it.'),
      callout('Whose burden?','Abigail takes blame that the scene has laid elsewhere. Her words are a courageous response to a threat. The responsibility for making that threat and for calling it off belongs to David. No one facing danger owes an angry person a beautiful speech.'),
      quiz(
        ['Which object does David show Saul?',['A piece of a robe','A loaf of bread','A royal seal'],0,'It puts him close enough to have harmed Saul.'],
        ['Who says the opportunity in the cave fulfills an earlier saying?',['Abigail','Samuel','David’s companions'],2,'The people speaking have a particular interpretation of the opportunity.'],
        ['What does Abigail ask David to imagine?',['A better harvest','His future conscience','Moving to another country'],1,'She describes the weight of a memory he can still avoid acquiring.']
      ),
      reflect('Imagine Abigail has heard David’s speech at the cave. Which one sentence from it could she hand back to him on the road?')
    ]),
    lesson('share','Too Tired to Cross','1 Samuel 30:24','Divide a prize among six people. Change the story of where it came from and see what happens to the arithmetic.','ruins','dust',9,[
      text('You have six friends and twelve small loaves of bread. Four of the friends managed an exhausting trip to bring the loaves home. Two were too tired to make the last part of the journey and stayed with everyone’s belongings. What share should each person get?',
        'Do the arithmetic before you go on. For a second pass add one more detail. Earlier in the day all six had lost the people they love. How much weight does exhaustion carry now?'),
      journey('david',3,'Home to Ziklag','Locate the southern town where David has settled under Philistine protection. Look for a sentence that tells you something about the missing families before the returning men can know it.','The narrator tells us the captives are alive. The men see ruins and the absence of their families. The question of where to turn is about to become very personal for David.'),
      voices('Ask a question with no strength left','david-return','1 Samuel 30:1–8','David','All the men begin by weeping together. Listen to the moment when one of them has reason to fear the others. Read the two questions he asks after that.','The person people speak of stoning has also lost his family. One of the missing women is Abigail. Her story has moved on since the road where she persuaded David to spare a household.'),
      compare('Where strength comes from',['In the wilderness','1 Samuel 23:16–18'],['In the ruins','1 Samuel 30:4–6'],[
        ['Jonathan came to David','the people spoke of stoning him','Put a friend in the first scene and a grieving, angry group in the other. Try naming who you would hope to see arriving in the second.'],
        ['strengthened his hand in God','found strength in the LORD his God','In one scene help has a familiar face. At Ziklag you have to wait to learn the first thing David does with the strength he finds.']
      ],'Read a little past the second passage. The next person addressed is a priest. David asks for help in knowing which way to move.'),
      heading('An interruption on the road','Who gets fed?'),
      scripture('1 Samuel 30:9–12',['two hundred','an Egyptian','food','three days']),
      arrange('The first meal of the rescue','Put this encounter in sequence. Notice how late one piece of crucial information arrives.',[
        ['The search party divides','1 Samuel 30:9–10','Six hundred start. Four hundred can go on. The others are too exhausted to cross the brook.'],
        ['A stranger eats and drinks','1 Samuel 30:11–12','The writer names water, fig cake and raisins. Food appears before the man’s credentials.'],
        ['A story of abandonment','1 Samuel 30:13–14','The exhausted man belongs to an enemy household. His master left him behind when he became ill.'],
        ['A condition for helping','1 Samuel 30:15','The man asks for assurances about his own safety before he agrees to guide them.']
      ],'In another telling of this story someone might have asked the man what he could offer before giving him a meal. The order here makes a difference. Think about the importance of being useful to the people who are looking for your family.'),
      practice('Two groups have fallen behind','1 Samuel 30:13–15','Put the abandoned Egyptian and the exhausted group by the brook on separate sides of a page. How are their situations alike? What can you say about the reason each was left?','Each has reached a physical limit. The Egyptian names his illness as the reason his master abandoned him. The men by the brook will be there to meet their returning companions.','It is worth being precise about the difference between stopping to take charge of supplies and being left without adequate food and water. The rest of the chapter asks what obligations survive a separation.'),
      scripture('1 Samuel 30:18–22',['recovered everything','David’s plunder','did not go with us','wife and children']),
      observe('Change the owner of the prize','1 Samuel 30:23–25','Find the name David gives the group, the source he names for the goods and the phrase that makes the shares equal.',[
        ['My brothers','Listen for the way he addresses people whose suggestion he strongly opposes. Now ask who else might belong under that name.'],
        ['what the LORD has given us','The men describe what they recovered. David describes a gift and the protection without which nobody would have come back.'],
        ['They will share alike','The decision gives the people who stayed a place in what happened. The narrator carries that ruling into a later time.']
      ],'Try the bread problem again. Twelve divided among six gives each person two loaves. Would everyone have accepted that result if the men who went on had been the sole judges?'),
      decision('What kind of act comes next?','David sends part of what was recovered to the elders of Judah. See how much evidence you can gather for two readings of this gift.',[
        ['A return of hospitality','1 Samuel 30:26–31','Friends are named and the list ends with places where David and his men have traveled. There is a history between the sender and the recipients.'],
        ['An investment in the future','2 Samuel 2:1–4','The next book will show Judah welcoming him as king. A political reading asks what the recipients might remember about David when that moment arrives.']
      ],'The word friends is on the page. A calculation about future support is an inference. A generous act can matter politically even when we cannot reconstruct the giver’s private motives.'),
      quiz(
        ['How many of the six hundred continue the pursuit?',['Two hundred','Four hundred','All six hundred'],1,'Two hundred cannot cross the brook.'],
        ['When does the Egyptian receive food?',['Before he explains who he is','After agreeing to guide the party','After the families return'],0,'The order of the actions matters.'],
        ['How does David describe the recovered goods?',['A debt owed by Judah','His personal property','A gift from the Lord'],2,'His explanation of the source becomes part of the case for equal shares.']
      ),
      reflect('Put one of your twelve imaginary loaves in the hands of a person who stayed behind. What would the two men on either side of the brook each want the other to understand?')
    ]),
    lesson('bow','A Funeral Song for Two','2 Samuel 1:25–26','Set a refrain to music, trace its three appearances and hear the moment when public grief becomes an address to a friend.','hillside','stars',10,[
      text('Imagine being asked to speak at a funeral for two members of the same family. One was the friend you trusted with your life. The other had spent years trying to take it. People from every corner of the country will hear what you say. Some would like to know whether you expect to take the second man’s job.',
        'The account of Saul and Jonathan dying on Mount Gilboa comes at the close of First Samuel. In Second Samuel the news reaches David. He is still at Ziklag. Before considering his political prospects, listen to the sound of torn cloth.'),
      scripture('2 Samuel 1:11–12',['his own clothes','all the men','until evening','the house of Israel']),
      practice('Draw a widening circle','2 Samuel 1:11–12','Place David at the center. Move a finger outward when the verse adds someone who mourns. In a second color put down the names of those being mourned. Where do the two groups begin to overlap?','The people grieving include men who have been traveling with David. The grief extends from Saul and his son out toward a whole people. A military defeat has taken place, and the man through whom we hear about it has lost a friend.','The next song is to be taught to the sons of Judah. If you were one of those students, what would you learn to remember about the previous king?'),
      voices('Read the song for Judah','david-lament','2 Samuel 1:17–27','David','Try one reading of the whole lament without stopping. When the speaker finally addresses his friend, turn away from the imaginary audience and say the words to a single person.','You can feel the difference in the direction of the voice. Telling an audience where a friend has died is different from telling your friend that you miss him. Notice which words let you face the whole room again.'),
      layers('Listen for the returning line',[
        ['On the heights','2 Samuel 1:19','The first cry follows a line addressed to Israel. We have yet to hear either man named in the body of the song.'],
        ['In the thick of battle','2 Samuel 1:25','The cry returns after the call to Israel’s daughters. This time one man comes into view by name.'],
        ['The last breath','2 Samuel 1:27','After a direct address to Jonathan the cry sounds one more time. The poem ends in loss.']
      ],'stack','Compare the refrain to the song that once infuriated Saul. Here there is no ranking by numbers. The people who are gone belong in the same expression of grief.'),
      lyre('A tune that can come back','2 Samuel 1:19','Choose a short phrase from the recurring line and sing it to the falling notes. Now read the middle section of the poem and try the phrase once more.','6532-321','The tune is modern. The opportunity to return to the same words comes from the poem. After each new piece of information, try to hear the same line with the ears of someone who has just learned it.'),
      heading('What a singer asks of a city','Memory and selection'),
      compare('Two groups of women',['A celebration the singer dreads','2 Samuel 1:20'],['A response he asks for','2 Samuel 1:24'],[
        ['the daughters of the Philistines','daughters of Israel','Set the two groups on opposite sides of the poem. Think about the earlier song that crossed the border to Gath.'],
        ['rejoice','weep for Saul','The writer wants the news kept out of one city and wants it given full voice at home.']
      ],'No messenger could keep news of the victory out of Philistine towns for long. Grief sometimes asks for the impossible. In the next line even the weather on a mountain is asked to change.'),
      decision('What kind of portrait is this?','Compare two ways of accounting for the praise of Saul. Which phrases can each explain?',[
        ['A country needs language for a fallen king','2 Samuel 1:21–24','The poem gives a public audience images of speed, strength and gifts of beautiful clothing. It leaves out the pursuit of David. A eulogy is a very particular kind of portrait.'],
        ['A future king has reason to honor the old one','2 Samuel 2:4–7','When Judah anoints David, he also honors the people who buried Saul. A reader interested in how David wins trust will notice both gestures. The narrator gives us no private speech saying the grief is a performance.']
      ],'You can observe a public effect without claiming to know every motive. Think how difficult it would be to separate the grief of a person from the responsibilities of a leader in this particular room.'),
      trace('Two uses of love','2 Samuel 1:26','H0160','Find the repeated Hebrew noun. Which relationship is being described the first time? What comparison does the second appearance make possible?','The speaker puts his own experience of Jonathan’s extraordinary love into words. He gives us no explanation of the women he has in mind or the terms of the comparison.'),
      callout('Readers of the friendship','Many readers hear a covenant friendship in the idiom of family and brotherhood. Some hear a romantic dimension in the intensity and the comparison to the love of women. Others attend to the alliance between a prince and a future king. The books explicitly give us affection, a covenant, an anticipated change in rule and devastating loss. They do not describe a sexual encounter. Notice what any interpretation leaves out if it reduces the two men to political partners.'),
      journey('david',4,'The question after the funeral','Go to Hebron. Which community anoints David here? Look one stop ahead. Why is this movement to Hebron a beginning?','The king over Judah has years to wait before all the elders come. The space between two stops in the same town holds years of conflict. The lament has no stanza about any of that.'),
      quiz(
        ['Who is to be taught the song?',['The messengers from Gath','The sons of Judah','Only the priests'],1,'The introduction gives the lament an audience beyond the singer’s companions.'],
        ['What changes near the end?',['Jonathan is addressed directly.','Saul answers David.','A third king takes over.'],0,'The voice turns toward a friend after speaking to a people and a landscape.'],
        ['Who first anoints David at Hebron?',['The people of Gath','All the elders of Israel','The men of Judah'],2,'The broader recognition comes later in the same town.']
      ),
      reflect('If you were allowed to preserve just one line for a reader who had never heard of Jonathan, which line would you choose? What else would they need to hear before you trusted their portrait?')
    ]),
    lesson('window','Two Windows, One Woman','2 Samuel 6:16','Visit a street in Jerusalem, then walk upstairs. Try to describe one celebration as the king, a neighbor and a member of the previous royal family.','city','city',10,[
      text('Watch a parade at street level and you might come away describing the noise, the heat and the small child trying to see. Watch it from a high window and you might notice the gap between one group and the next. A film director has to decide when to leave the middle of the street and go upstairs.',
        'The parade in this chapter has a long history. So does the woman at the window. Begin with her.'),
      compare('What can a window do?',['A house under watch','1 Samuel 19:11–12'],['A royal procession','2 Samuel 6:16'],[
        ['David’s wife Michal','Saul’s daughter Michal','The same woman can be identified by either relationship. Listen to which one the narrator puts first at each appearance.'],
        ['from the window','from a window','At the earlier window someone gets away. The later window gives a person a line of sight.'],
        ['ran away and escaped','leaping and dancing','Both scenes give us a man in motion. Michal makes the first movement possible and reacts with contempt to the second.']
      ],'These are two different moments in two different places. Set them next to each other and a one-sentence description of this woman becomes hard to write.'),
      thread('Between the two views',[
        ['Love reported to a father','1 Samuel 18:20–21','We hear that Michal loves David and learn what her father plans to do with that information. He sees a way to trap someone.'],
        ['A marriage arranged in David’s absence','1 Samuel 25:44','Saul gives her to another man. The verse supplies the man’s name and home. Michal has no line to speak.'],
        ['A condition of negotiations','2 Samuel 3:13–16','David demands her return. We hear the grief of the husband who walks behind her. No one records her answer to the demand.']
      ]),
      journey('david',5,'Find the two ceremonies at Hebron','Compare two gatherings at the same map point. At the later one, what reasons do the tribes give for coming to this particular man?','Listen for family, past leadership and a word about shepherding. After all this time we are back with the job David was doing when Samuel first visited. A new center for the kingdom is coming into view.'),
      heading('Before the dancing','An interrupted procession'),
      scripture('2 Samuel 6:6–10',['the oxen had stumbled','David became angry','David feared','How can']),
      callout('The death of Uzzah','This is a hard scene. Uzzah takes hold of the ark as the animals stumble. The narrator connects his death with divine anger. David moves through anger and fear himself. Numbers 4:15 warns about touching holy things. In 1 Chronicles 15:11–15 David speaks about a failure to follow the prescribed way of carrying the ark. Those passages help us hear the ancient concern about holiness. They may leave us with questions about the cost to this man.'),
      arrange('How long does the street wait?','Arrange the moments between the first celebration and the arrival in the city.',[
        ['A new cart','2 Samuel 6:3–5','An impressive beginning includes all kinds of instruments.'],
        ['The question at the threshing floor','2 Samuel 6:6–9','A death changes the mood of the entire journey.'],
        ['Three months in another home','2 Samuel 6:10–11','During the wait the household of Obed-edom receives a blessing.'],
        ['Six paces','2 Samuel 6:12–13','Good news reaches the king. Notice how carefully the storyteller counts steps as the procession resumes.']
      ],'Try playing the word blessing over the chapter like a tune. First one house receives it. Then a people. Consider what happens when David takes that intention home.'),
      voices('Come out to meet the king','david-window','2 Samuel 6:12–23','Michal','Read your first line as generous praise. Try it again after hearing the next sentence. Which delivery sounds more at home in this exchange?','The way the king answers suggests he hears an insult. His reply about being chosen over her father is particularly sharp after a chapter that keeps calling her Saul’s daughter.'),
      observe('Who has gone home?','2 Samuel 6:18–20','Select the people David blesses, a gift everyone can carry and the group he hopes to bless next.',[
        ['he blessed the people','The act is performed in the name of the Lord.'],
        ['a loaf of bread','Gifts single out every man and woman within the crowd. Imagine how many accounts of the day go home with the food.'],
        ['to bless his own household','The narrator gives us an intention. Look for the report of its fulfillment. What comes in its place?']
      ],'The last encounter of the day concerns the people who were watching. We hear two members of the royal family say what the female servants might think. The servants themselves have no speaking part.'),
      evidence('What does the last line explain?','2 Samuel 6:20–23','Separate the end of an account from an explanation of why it ended that way.',[
        ['Michal criticizes the king’s public conduct.','stated','She focuses on how he appeared in the eyes of women of lower social rank.'],
        ['David agrees that the women will despise him.','out','He expects honor from the very people Michal mentions.'],
        ['The narrator gives a cause for Michal’s childlessness.','open','Some hear a divine judgment. Others see estrangement, or a comment on the future of Saul’s line. The last sentence reports a fact without giving its cause.']
      ],'A responsible caption can say whose daughter she is, what she saw and how she felt. It should not pretend the story takes us inside every year of her life.'),
      quiz(
        ['What did Michal once do at a window?',['Watch the siege of Jerusalem','Help David escape','Announce a wedding'],1,'She lowered him from the house when his life was in danger.'],
        ['What starts the procession moving again?',['News of a household being blessed','A message from Saul','A new chariot'],0,'David hears what has happened in the house of Obed-edom.'],
        ['What does the narrator say David was returning home to do?',['Punish an opponent','Collect supplies','Bless his household'],2,'The conversation that follows gives that purpose a painful edge.']
      ),
      reflect('Write a caption for the earlier window and one for the later window. How would the second caption change if it had to give fair space to the first?')
    ]),
    lesson('house','Who Will Build the House?','2 Samuel 7:11–13','Draw a palace, a tent and a family tree. A conversation between a king and a prophet gives each drawing a place.','palace','light',11,[
      text('Fold a piece of paper into three panels. In the first, draw the simplest house you can. Give it a solid roof. Put a tent in the second panel. In the third, draw a family tree with one name at the top and several empty circles underneath. Now give yourself a rule. Each time you hear the word house, touch the drawing that seems closest.',
        'The first time through you might think we could have done the whole exercise with just two pictures. Wait until Nathan has slept on his answer.'),
      scripture('2 Samuel 7:1–3',['settled into his palace','a house of cedar','a tent','Go and do']),
      voices('Advise the king twice','david-house','2 Samuel 7:1–17','Nathan','Say your first piece of advice as if you mean every word. Wait for the long speech in the night. What new message will you have to carry back?','A prophet has responded to a king with a reasonable judgment. Then he receives a word in the night. Watch the change between permission to carry out a project and a question about who has asked for one.'),
      observe('Take an inventory of the journey','2 Samuel 7:5–7','Find the proposed builder in a question, the dwelling that has traveled and the material God has never demanded.',[
        ['Are you the one','The first question puts the identity of the builder in doubt.'],
        ['moved about with a tent','The dwelling of the wilderness years could go with the people. Try to picture the work it would take to move the king’s palace.'],
        ['a house of cedar','David sees the difference between his roof and the ark’s covering. Here the Lord asks who ever instructed Israel’s leaders to change that arrangement.']
      ],'Listen to how much movement there is in the reply to someone who has just settled down. Even the word shepherd gives the people in charge a job associated with movement.'),
      heading('When to turn the page','The third drawing'),
      word('H1004M','A house can be the people who belong to a line of descent. In English a historian can speak about a royal house long after its palace has disappeared. Let the sentence tell you whether to imagine walls, a household or a dynasty. See what happens to the word between verses eleven and thirteen.'),
      compare('Trade places with the builder',['Before the message','2 Samuel 7:2–3'],['Inside the message','2 Samuel 7:11–13'],[
        ['a house of cedar','a house for you','Move your finger from the drawing with a roof to the one with the empty circles. One of them can have a descendant.'],
        ['Go and do','He will build','The question of a future building is still alive. The subject of the verb has changed.'],
        ['the ark of God','for My Name','David contrasts his own living conditions with the shelter for the ark. The later building is given a purpose in the language of God’s name.']
      ],'Try telling a friend the plot of this exchange without using the word house. You gain clarity. What happens to the surprise?'),
      arrange('Follow the promises','The message starts long before a son of David takes the throne. Put these elements in the order in which Nathan hears them.',[
        ['A pasture','2 Samuel 7:8','The ruler is reminded where he came from.'],
        ['A name','2 Samuel 7:9','Past companionship and deliverance lead into a promise about reputation.'],
        ['A place','2 Samuel 7:10','Move the focus to the people who will have a place to live. What kind of rest will matter to them?'],
        ['An heir','2 Samuel 7:11–13','The words carry beyond David’s own lifetime. A family can do what one person cannot.']
      ],'There are two beneficiaries on your page now. The promise about the family makes sense inside a promise about the future of a people.'),
      evidence('Can the next king do wrong?','2 Samuel 7:14–16','Look for what the parent and child language includes. Read through the word but before you decide.',[
        ['The possibility of wrongdoing is explicitly mentioned.','stated','The next line describes discipline.'],
        ['The promise gives every future king approval in advance.','out','The possibility of serious correction rules that out.'],
        ['Every heir will respond to discipline in the same way.','open','The speech does not give us the future responses of individual kings. There are long stories of those kings still to come.']
      ],'Put your finger back on the family tree. Ask which words an heir would most want to hear, and which words might be harder for that heir to hear.'),
      decision('Where would you look for the promise?','The Bible itself returns to the words in this chapter. Take three paths. What new question does each path raise?',[
        ['A king in a finished building','1 Kings 8:17–20','Solomon speaks at the temple and identifies himself as the son who carried out the project. Any reading that jumps over this speech misses an answer Kings gives us directly.'],
        ['A singer looking at a broken crown','Psalm 89:34–40','A song repeats the oath and then confronts the Lord with what looks like its failure. The promise becomes the reason for a protest. The question of an enduring dynasty is especially sharp after the loss of a throne.'],
        ['An announcement to Mary','Luke 1:30–33','Luke uses the language of David’s throne and a kingdom without end to tell a Christian reader what the birth of Jesus means. The Gospel reads the story across centuries. A reader of Samuel can recognize the immediate reference to a royal heir without sharing this later Christian conclusion.']
      ],'The first question concerns a building. The second concerns the persistence of an oath in the middle of disaster. The third concerns an enduring reign. Write one of those questions underneath each drawing.'),
      practice('A prayer with borrowed words','2 Samuel 7:25–29','Notice where David explains how he found the courage to pray. Select one expression from the message and find its echo in the prayer.','One starting point is the promise to establish a house. In the prayer David asks God to do what God has said. He uses the promise as a reason to speak.','We began with David comparing his living arrangements to a tent. At the end he is asking to receive something he could never have put up with cedar and a team of builders.'),
      quiz(
        ['What interrupts Nathan’s first advice?',['A royal decree','A word in the night','A military defeat'],1,'The prophet has another message to carry after dark.'],
        ['What does the promised house for David mean in its immediate context?',['A dynasty','A taller palace','A traveling tent'],0,'The next sentence speaks of a descendant after David dies.'],
        ['Who later speaks about completing the building?',['Saul','Samuel','Solomon'],2,'In Kings the son names his father’s intention and describes what he has built.']
      ),
      reflect('Write one version of the message that a builder could understand and another a grandchild could understand. How does the word house make it possible to tell both stories at once?')
    ]),
    lesson('guest','His Place at the Table','2 Samuel 9:7','Come back to a place once left empty. Follow a promise to the next generation and hear how two conflicting reports put it at risk.','banquet','garden',9,[
      text('One of the questions a new king might ask is who is still alive from the previous royal family. Imagine hearing a messenger ask that question at your door. Would you give a name? What else would you want to hear first?',
        'Sit with the first sentence of this chapter for a few moments. Cover the second half of the question with a hand. Try answering. Uncover the rest and try again.'),
      scripture('2 Samuel 9:1–3',['anyone left','for the sake of Jonathan','the kindness of God']),
      compare('A promise changes households',['A field outside a palace','1 Samuel 20:14–15'],['A question from a king','2 Samuel 9:1–3'],[
        ['my household','the house of Saul','Jonathan asked David to remember a family after death. The search opens with the former king’s whole household in view.'],
        ['loving devotion','kindness','The two expressions in English carry a shared Hebrew word. Decide which words from the first encounter help you hear what the second will require.']
      ],'If kindness sounds to you like an agreeable impulse, go back to the field. Jonathan cared enough about the future of his family to ask for a promise.'),
      trace('Look for a promise in a question','2 Samuel 9:1','H2617A','Find the word rendered kindness. Then read the reason for showing it aloud. Which of the two friends from the field will never sit at the table?','An act of loyalty to someone who has died can take the form of an invitation to a living person. Put a second circle below Jonathan on the family tree. It is time to give the circle a name.'),
      scripture('2 Samuel 4:4',['five years old','his nurse','Mephibosheth']),
      practice('Slow down at the name','2 Samuel 4:4','Read the sentence from the point of view of someone who has just heard of the deaths at Gilboa. What is happening around this child? What details of his life do we still have to learn?','His father and grandfather have died. His nurse is trying to flee with him. The fall the narrator remembers took place in the middle of that emergency.','His disability is one fact in a family history. In the chapter about a meal we will also meet a man with a household, property at stake and a son of his own. Make room in the circle for everything the narrator gives you.'),
      voices('When someone calls your name','david-guest','2 Samuel 9:1–13','Mephibosheth','Start with the first question of the scene still in mind. How much time would you leave after hearing the king speak your name? Which words imply that David can imagine what you fear?','The king asks him to set fear aside. It is an extraordinary thing to say to a man whose appearance at the palace was arranged by royal order. His next words name a dead friend, some land and a table.'),
      heading('Read the terms closely','An invitation with a property settlement'),
      observe('What will change tomorrow?','2 Samuel 9:7','Find the person behind the promise, what changes hands and the words that give the invitation a future.',[
        ['your father Jonathan','An absent man is the reason given for the arrangement.'],
        ['all the land','The offer covers the estate of Saul. The next part of the chapter will assign the labor needed to make land yield a living.'],
        ['always eat at my table','Read it as if you had arrived expecting a single meal. There is a lasting place inside a household.']
      ],'The account repeats the arrangement about food so often that it is easy to miss the land. It will matter enormously who has control over it.'),
      thread('Keep an eye on the family',[
        ['One generation earlier','1 Samuel 20:24–27','Jonathan once faced the angry question of why the son of Jesse was absent from Saul’s table.'],
        ['A changed seating order','2 Samuel 9:11–12','His own son now eats like a son of David. Here we learn of another generation in the person of Mica.'],
        ['Two kinds of belonging','2 Samuel 9:13','The guest eats at the palace and lives in Jerusalem. Think about both the security of such a place and the dependence that comes with it.']
      ]),
      decision('A case with two witnesses','During a later crisis David hears a damaging allegation. Hear both accounts before you decide what a responsible inquiry would require.',[
        ['Listen to Ziba','2 Samuel 16:1–4','He arrives with supplies while David is fleeing. He reports a plan to recover the old throne and receives the whole estate. Which person is missing from the hearing?'],
        ['Listen to Mephibosheth','2 Samuel 19:24–28','When David returns, the account describes signs of sustained grief. Mephibosheth says that the journey he wanted to make depended on a servant who deceived him. What can the king check independently?'],
        ['Listen to the judgment','2 Samuel 19:29–30','The king orders a division. Mephibosheth responds that Ziba can take everything now that David is home. How much does this exchange settle about what actually happened?']
      ],'Readers can give weight to the narrator’s description of the man who comes to meet David. They can also notice how much the other witness stood to gain. We are never taken back to watch the disputed departure for ourselves.'),
      quiz(
        ['What connects this chapter to the field in First Samuel?',['A debt for a horse','A promise to Jonathan','A request from Samuel'],1,'The reason David gives is the friend whose family he promised to remember.'],
        ['What accompanies the place at the table?',['The land belonging to Saul','A transfer of the crown','A trip to Bethlehem'],0,'The narrative goes into some detail about who will work the land.'],
        ['Who first explains the absence of Mephibosheth during the crisis?',['Mica','Jonathan','Ziba'],2,'The king hears the absent man’s own account much later.']
      ),
      reflect('You have the opportunity to ask the king one question before he makes his first decision about the land during the crisis. What do you want him to check?')
    ]),
    lesson('summons','Who Can Say No?','2 Samuel 11:27','Follow messages in and out of the palace. Ask who has power to send for someone, what the narrator says about Bathsheba and where responsibility lies.','gate','city',10,[
      callout('Before you listen','This lesson addresses sexual abuse of power and the killing of Uriah. The next one includes sexual violence within a family and the death of a child. You can go directly to the lesson called Two Runners at the Gate. The story there picks up as David leaves Jerusalem. You will not need to explain your choice.'),
      text('Imagine a city in which the person who sends you on an errand can also decide whether you keep your home, your livelihood or your life. He asks you to come over. How much can a person watching from a window learn about your wishes by seeing you arrive?',
        'This chapter begins with an absence and a flurry of instructions. It ends with a judgment. Pay attention to the names, the verbs and the parts of the story we are never invited to see.'),
      observe('The king stays home','2 Samuel 11:1','Mark the calendar, a decision and the person who stays behind.',[
        ['the time when kings march out','A sentence about a season gives us an expectation. The last part of the line will isolate one king.'],
        ['David sent out Joab','The king has the authority to move an entire army. One of the most important verbs in the story makes its entrance here.'],
        ['David remained in Jerusalem','Distance makes it possible for a letter to do something terrible later in the chapter. The king will still be held responsible.']
      ],'Read again for the contrast between where the army goes and where the story stays. What happens in the city will come to matter to people who are far away.'),
      scripture('2 Samuel 11:2–5',['roof of the palace','the wife of Uriah','sent messengers','I am pregnant']),
      trace('Follow the act of sending','2 Samuel 11:3–5','H7971G','Who has people at his disposal? Who sends a message when her circumstances change? Tap each appearance of the verb and take care over its subject.','David first sends to find out who the woman is. Having learned her name and whose wife she is, he sends people to get her. When Bathsheba sends word back to David, the message is only three words in this translation.'),
      evidence('Read the location carefully','2 Samuel 11:2–5','Decide which details come from the account and which ones someone has supplied in a retelling.',[
        ['The narrator locates David on the roof.','stated','The storyteller follows the king from his bed to the roof of the palace.'],
        ['David has no information about her marriage when he sends messengers to get her.','out','The answer to the first inquiry names her husband.'],
        ['Bathsheba chose a place where the king would see her.','open','The text gives no such intention. The location specified for the viewer is often assigned to the woman in paintings. There is no basis here for blaming her for being seen.']
      ],'Try describing the scene without supplying Bathsheba with a motivation. If you have to cross out the most dramatic part of a familiar retelling, notice where you learned it.'),
      heading('A summons in a royal city','What we can say'),
      callout('What kind of wrong?','The heading to Psalm 51 in this translation uses the language of adultery. Many interpreters also describe the encounter as royal coercion or rape. They attend to the vast difference in power, the order to bring Bathsheba and the Hebrew verb for taking. Others stress that the story gives no conversation between the two and leave the precise circumstances unstated. Silence supplies no evidence of consent. Where the writer finally assigns responsibility, the name given is David’s.'),
      word('H3947G','In verse four this common verb appears in the action rendered to get her. It can mean take, fetch or receive in different settings. A dictionary entry alone cannot decide the whole ethical question. Consider the power of the sender, the people he commands and the prophet’s later charge that he has taken another man’s wife.'),
      voices('The palace entrance','david-uriah','2 Samuel 11:6–13','Uriah','Read the reply to the king. Pay attention to the people and objects the speaker names before he says anything about himself. Where does Uriah imagine the people far away are sleeping?','The king repeatedly directs someone toward a comfortable house. Uriah speaks of the ark, the community and the absence of shelter. The narrator never tells us exactly what he suspects. We can hear the reasons he actually gives.'),
      practice('Who gets to answer?','2 Samuel 11:6–13','Count the attempts to get Uriah home. Make a second list of the words he gets to speak. Now remember the amount of direct speech we have heard from his wife.','David gives instructions, questions him, extends his stay and gets him drunk. Even after the second evening he sleeps with the servants.','Uriah has space for a full declaration of solidarity. From Bathsheba we have a report of a pregnancy. Counting the lines does not tell us what else either person thought or said. It does tell us where the narrator has chosen to let us listen.'),
      layers('Responsibility across a distance',[
        ['A letter','2 Samuel 11:14–15','The order goes out under the king’s authority. The messenger is the very man marked for death.'],
        ['A report','2 Samuel 11:16–17','Joab acts on the order. Uriah dies and so do other servants of David. Count them among the people who have been wronged even though the narrator withholds their names.'],
        ['A reply','2 Samuel 11:22–25','The king speaks as if death had fallen without discrimination. What does the reader know about the deliberate choice that shaped this report?'],
        ['A judgment','2 Samuel 11:26–27','Uriah’s wife mourns him. The chapter closes with an assessment of the thing David has done. The sender cannot move the responsibility to someone else by moving a message.']
      ],'stack','Review the chapter from the last sentence backward. Write the names of people who are absent each time someone else describes what has happened to them.'),
      compare('A different sender',['The opening of the crisis','2 Samuel 11:1'],['The opening of the response','2 Samuel 12:1'],[
        ['David sent','the LORD sent','A king has spent a chapter deciding where other people will go. Now someone is being sent to him.'],
        ['Joab','Nathan','One recipient was prepared to carry out David’s instructions. The next arrival brings a story that will ask the king to pronounce a judgment.']
      ],'Stop before the end of the story Nathan tells. If you were describing the king’s actions to a court, whom would you want to hear from before you finished?'),
      quiz(
        ['Whose location on a roof does the text specify?',['Uriah’s','David’s','Bathsheba’s'],1,'The storyteller follows David to the palace roof.'],
        ['Who carries the letter to Joab?',['Uriah','Nathan','A priest'],0,'Uriah is made the bearer of the order about his own death.'],
        ['Whose action is judged evil in the last sentence?',['The household’s','The messenger’s','David’s'],2,'The final sentence assigns responsibility to the king.']
      ),
      reflect('A storyteller has asked you to check a caption for this chapter. Which detail would you insist they include? Which unsupported detail would you ask them to leave out?')
    ]),
    lesson('lamb','The Verdict Comes Home','2 Samuel 12:7','Watch a judge become the person on trial. Listen for the words of a daughter whose case never receives a comparable hearing.','lamb','scroll',11,[
      callout('Before you listen','This chapter of the course includes the death of a child and the rape of Tamar by her half brother Amnon. You can pass over this lesson and continue at Two Runners at the Gate. The reading activities ask about the storyteller’s choices. No personal disclosure is needed.'),
      text('A judge can tell a great deal about what is happening in a city by listening to the cases people bring. A storyteller can learn a great deal about a judge by deciding which case to bring first. Nathan begins with a disagreement about what to serve for dinner.'),
      scripture('2 Samuel 12:1–4',['one small ewe lamb','like a daughter','a traveler','his guest']),
      practice('Count the places in the house','2 Samuel 12:1–4','Take a quick inventory. What do you know about the rich man’s possessions? What do you know about the places a single lamb occupies in the other man’s life?','The first account is a statement about numbers. For the second household you can draw the places where the lamb eats, drinks and sleeps. We even hear how the children grew up with it.','Most of us could calculate the price of another animal. Try calculating the price of the history Nathan has just described. Which part will David’s verdict be able to address?'),
      voices('A judge hears himself','david-lamb','2 Samuel 12:1–14','David','Read David’s verdict. Pay attention to how much shorter your next speech is. What was it about the rich man that you condemned?','The judge condemns a lack of pity. Nathan gives David the part of the rich man and begins a different inventory. This time the list of gifts is addressed to the person listening.'),
      observe('Three verbs in the accusation','2 Samuel 12:7–9','Find an act that made David king, a gift of royal responsibility and an act of taking.',[
        ['I anointed you','The account reaches back to a family gathering and a horn of oil. The grant of authority is part of the charge.'],
        ['I gave you the house of Israel and Judah','Both parts of a kingdom have been put in his care. The prophet keeps speaking of what the king received.'],
        ['took his wife','The charge names the person responsible. The story used an animal to reach a judge. The accusation concerns human beings.']
      ],'Look for the second person in the accusation about Uriah. A story that felt a safe distance away is now speaking directly to the person who passed judgment.'),
      compare('Confession and memory',['A very short speech','2 Samuel 12:13'],['A prayer with a heading','Psalm 51:1–4'],[
        ['I have sinned','have I sinned','The prayer gives a reader more language for the confession. Its heading invites us to put it beside the visit from Nathan.'],
        ['taken away your sin','blot out my transgressions','In Samuel a reply arrives immediately. The prayer dwells on what the speaker needs and asks to receive.']
      ],'The psalm speaks directly to God. If its language about God alone is used to erase harm to other people, read Nathan’s charge again. He has just named Uriah. The words in the heading are a reading instruction within the Psalter. They do not give us a transcript of the entire conversation in the palace.'),
      callout('About the child','The answer that David will live is followed by a terrible announcement about the child. The child becomes ill and dies. The narrator connects these events to judgment on the king. Many readers find the suffering of someone else for David’s act the hardest question here. The account offers no general rule by which to assign blame to a bereaved parent. Leave room for a question the story does not settle.'),
      heading('The case that goes unheard','Listen to Tamar'),
      text('David’s son Amnon pretends to be ill. After a request from Amnon, the king sends his daughter Tamar to prepare food for him. The narrator spends time on ordinary acts of care. The people in the room are sent away. When Amnon makes a sexual demand, Tamar refuses it. He ignores her and rapes her. She speaks again when he orders her out. Listen to what she says about the wrong.'),
      scripture('2 Samuel 13:12–13',['No, my brother','Do not humiliate me','disgraceful thing']),
      evidence('Whose judgment do we hear?','2 Samuel 13:12–16','Keep Tamar’s words in view. The narrator also gives an account of what Amnon refuses to do.',[
        ['Tamar clearly refuses.','stated','Her first word is no. She names the harm and the responsibility of the man who threatens her.'],
        ['Amnon listens when she objects a second time.','out','The refusal to listen is repeated. He bears responsibility for what he does.'],
        ['Tamar thought speaking to the king would certainly keep her safe.','open','We hear her propose going to the king. We cannot tell whether she expected help or was trying to buy time to get out of danger. Her refusal is clear in either case.']
      ],'Her appeal to the king is sometimes taken as evidence about what marriages Israel would have allowed. A desperate request in a dangerous room is a precarious foundation for a reconstruction of law.'),
      layers('Which actions follow the report?',[
        ['A public protest','2 Samuel 13:18–19','Tamar tears the robe that marked her place in the royal household. She goes out crying aloud. Her words and actions belong in an account of this family.'],
        ['A call for quiet','2 Samuel 13:20','Her brother Absalom takes her in and urges her to be silent for the time being. The narrator’s description of her life in his house gives the reader no easy resolution.'],
        ['Anger at court','2 Samuel 13:21–22','The king hears and is furious. In this reading the narrative does not follow that anger with a hearing or a sentence for Amnon.'],
        ['A brother’s revenge','2 Samuel 13:28–29','Absalom orders Amnon killed. This tells us what Absalom wanted done. There is no statement here of what Tamar wanted.']
      ],'stack','The man who immediately announced a sentence for the taking of a lamb now hears about harm done to his daughter. One way to read these chapters together is to ask where the judge has gone.'),
      practice('Give the right person the last word','2 Samuel 13:19–21','Someone describes the chapter as the beginning of the conflict between the king and his son. Write a second description that begins with Tamar’s name.','A sentence could begin with her public grief and the uncomfortable distance between the anger of the king and the action he takes. It could quote one of her own judgments about what happened.','Leave out speculation about how she should have acted. The storyteller has given us her refusal, the wrong done to her and the silencing that followed. Those are ample reasons to remember this chapter in her own right.'),
      quiz(
        ['What prompts David’s judgment in Nathan’s story?',['A stolen lamb and a lack of pity','A lost army','An unpaid building bill'],0,'The judge learns whose conduct he has condemned only after giving his verdict.'],
        ['Which psalm is linked to Nathan’s visit by its heading?',['Psalm 8','Psalm 23','Psalm 51'],2,'The heading places a prayer for mercy beside the prophet’s visit.'],
        ['What response of the king is actually reported in the reading about Tamar?',['He holds a public hearing.','He is furious.','He asks Nathan for a verdict.'],1,'A report of anger leaves open a painful question about justice.']
      ),
      reflect('What question about David as a judge has the writer left you with? You may also leave this space empty.')
    ]),
    lesson('runners','Two Runners at the Gate','2 Samuel 18:32–33','Walk out of Jerusalem with a foreigner, watch two runners come into view and ask what the words good news can possibly mean.','walls','city',11,[
      text('The person inside the gate knows how to read a runner. A man alone, moving fast. That must mean good news. A second man running alone. More good news. The watchman even thinks he knows the first man by the way he moves.',
        'Imagine how much trust you would put in a familiar stride if someone you loved had gone missing. We will return to this gate. For now we need to go to a different one and meet a man offering everyone who comes near a promise of justice.'),
      callout('If you are joining here','The king’s family has been devastated by harm done within it. His son Absalom arranged the killing of his half brother Amnon, fled the country and eventually returned. The last scene in chapter fourteen brings Absalom and his father face to face. Their meeting ends with a kiss. The next chapter gives a political use to that same gesture.'),
      observe('A morning at the gate','2 Samuel 15:2–6','Find the first question, an assurance and the narrator’s description of the result.',[
        ['What city are you from','The prince meets visitors from beyond the capital and begins with their home towns.'],
        ['your claims are good and right','Think about a case involving two people. What if both heard exactly this at the entrance to the city?'],
        ['stole the hearts','The narrator has a judgment about the work Absalom does each morning. We can see some of the appeal even as we hear that judgment.']
      ],'The prince promises that a person with a grievance will have someone to hear it. Which parts of the last few chapters would make that a particularly attractive promise in this kingdom?'),
      journey('flight',0,'Begin the flight','Start in Jerusalem. Keep a list of who is allowed to leave, who remains and who is given a chance to make the decision. Carry the list as far as the hill above the city.','The ten women who remain in charge of the palace will appear at the end of the route. Remember them even when the story moves to the river and beyond. A king’s decision about a household has consequences that will outlast the rebellion.'),
      voices('An offer of release','david-ittai','2 Samuel 15:13–26','Ittai','Wait for the king to name all the reasons you could stay. Read the answer. Which word would you emphasize if you had arrived in the country only yesterday?','The person who might appear to owe the least insists on sharing whatever life or death awaits the king. The last line about Ittai widens the scene to include the small children traveling with the group.'),
      compare('Two decisions at the edge of the city',['A man asked to go back','2 Samuel 15:19–22'],['An ark sent back','2 Samuel 15:24–26'],[
        ['Go back','Return the ark of God','The king tries to send both back to the city. Watch for different outcomes.'],
        ['I do not know where I am going','If I find favor','The king admits uncertainty in both exchanges. He cannot give the traveler an address. He cannot guarantee his own return.']
      ],'One reading sees trust in the refusal to treat the ark as a guarantee of success. Read a few verses farther. Priests returning to the city can also help a king stay informed. The narrative can accommodate a practical decision and a confession of dependence in the same scene.'),
      journey('flight',5,'Find food across the river','Follow the road toward Mahanaim. Read the list of supplies waiting there. How many of the people who bring them are introduced by a place as well as a name?','All three providers come with names and places. Anyone who has tried to feed a crowd will recognize the importance of the items in this list. The fate of an army hangs on what someone knows about hunger, thirst and exhaustion.'),
      heading('What the messenger knows','A race with two endings'),
      scripture('2 Samuel 18:5',['gently for my sake','all the people heard']),
      text('Absalom is killed despite the order. The soldiers who have protected David have won. A messenger has to tell the king. Try writing a single sentence that makes both facts unmistakable. Then compare it to what the two arriving men actually say.'),
      voices('Watch the road','david-runners','2 Samuel 18:24–33','The watchman','Give your reports without adding anything you cannot see. As you listen to David, pick out the point when he begins to supply his own interpretation of the news.','An observation about a runner becomes an announcement about the message in the mind of the man waiting. Long before anyone speaks to him about Absalom, David is arguing himself into hope.'),
      layers('Three reports of one victory',[
        ['The first arrival','2 Samuel 18:28–30','Ahimaaz begins with the welfare of the king and the defeat of the opposition. He gives a much less definite answer to the question about Absalom.'],
        ['The second arrival','2 Samuel 18:31–32','The Cushite also begins with victory. His wish for the fate of the king’s enemies conveys what David needs to know without directly announcing his son’s death.'],
        ['Inside the gate chamber','2 Samuel 18:33','The king keeps saying son. For this listener, the best news would have required the survival of the very person who wanted his throne.']
      ],'stack','Read the last sentence with the earlier lament for Jonathan in mind. For one loss we have a poem to teach a country. For another we have a father repeating himself as he walks.'),
      decision('Who needs a word from the king?','The commander Joab goes in to speak. Listen to both sides of the door before deciding what you would have asked of David.',[
        ['The people coming home quietly','2 Samuel 19:1–3','What should have been a day of public relief has become a day of shame for people who have saved the king’s life.'],
        ['A father with his face covered','2 Samuel 19:4','The report of what happened to one person takes up the whole field of vision. The same words come again.'],
        ['The commander who wants the king outside','2 Samuel 19:5–8','Joab demands a public word of comfort. Recall his own part in the death of Absalom in chapter eighteen before treating him as an impartial counselor.']
      ],'The king sits in the gate and the people come. The report that he has taken his place is allowed to stand without a speech. Is this how you expected a chapter about delivering news to end?'),
      quiz(
        ['Where does Absalom build support?',['At the road to the city gate','At the Jordan ford','Inside the king’s room'],0,'He intercepts people who are seeking a decision.'],
        ['Who insists on staying with the king?',['The first runner','Ittai','Absalom'],1,'The new arrival refuses a chance to turn back.'],
        ['Which question does David ask both messengers?',['Who ran first?','How many people returned?','Is Absalom all right?'],2,'A report of victory leaves the father’s question unanswered.']
      ),
      reflect('Put the watchman’s first report and the king’s first inference on separate lines. When did you last hear a fact and supply a whole story before the next sentence arrived?')
    ]),
    lesson('last','The Last Name on the List','2 Samuel 24:17','Take four final chapters apart and put them back together. Find a voice that was missing from a king’s song and see whose name appears after the last words of David.','dawn','dawn',11,[
      text('The last words of David are followed by another chapter in which David says a good many things. That ought to be a clue about the way the end of Samuel works. For the next few minutes let the table of contents be a question. If we could choose the last image of this king, which one would we put at the end?',
        'The writer gives us a whole group of scenes before the story of David’s old age continues in Kings. Try listening for pairs. Two accounts of a crisis that affects the land. Two collections of stories about warriors. Two pieces of poetry.'),
      layers('Fold four chapters down the middle',[
        ['A famine and a vigil','2 Samuel 21:1–14','The account begins with a question about three years of hunger and ends with a burial and an answer to prayers for the land. Hold on to that last phrase.'],
        ['The king’s companions','2 Samuel 21:15–22','Other men come to the rescue of an exhausted David. The king once famous for coming to the rescue needs help himself.'],
        ['A song of deliverance','2 Samuel 22:1–4','The opening looks all the way back to the danger from Saul. Notice how many things a singer can call the Lord in a few lines.'],
        ['An oracle about rule','2 Samuel 23:1–7','A man identified as a singer speaks again. This time he gives us a picture of what justice feels like.'],
        ['The king’s companions again','2 Samuel 23:8–12','A new set of exploits introduces a long list of men. Save the final name for a minute.'],
        ['A plague and an altar','2 Samuel 24:21–25','Here again the people suffer. Here again an account closes with an answer to prayer for the land.']
      ],'stack','Try the first and last together, then the second and fifth, then the two songs. This is a proposal about how these texts fit together. You can test it by looking for repeated words in each pair.'),
      heading('The voices at the center','Song and oracle'),
      compare('One song in two collections',['Near the end of Samuel','2 Samuel 22:1–4'],['In the Psalms','Psalm 18:1–3'],[
        ['the hand of Saul','the hand of Saul','Both introductions ask us to remember danger from the first king. One sits inside the long account of a life. The other gives a singer a setting.'],
        ['my rock, my fortress','my rock, my fortress','Words built for singing carry us back to places where someone might actually have taken shelter.'],
        ['I will call upon the LORD','I will call upon the LORD','Listen to the small line about loving the Lord near the start of the psalm. Try finding the same line in Samuel. Even near twins have differences.']
      ],'One reading of the title last words is that we are listening to a formal testimony, like a final statement a person leaves for others. The book can then give us other speeches without claiming this was the last sentence he uttered.'),
      voices('Give the oracle a voice','david-morning','2 Samuel 23:1–7','David','Read slowly through the titles. Wait for a picture from the natural world to replace them. What would someone who grows things know about this image?','After rain the light reaches what is growing in the ground. Imagine trying to explain to a child why someone might choose a patch of wet grass as a picture of good government. Start with what the light does for something smaller than itself.'),
      practice('Read one name more','2 Samuel 23:37–39','Start with the last line of the list. Before you read another chapter, name the person who would have good reason to ask whether this king always ruled with justice.','Uriah the Hittite comes last. In the middle of honoring the people on whom the king depended, the account preserves the name of a loyal man whose death the king arranged.','Someone could have finished the portrait with the poetry. The book we have makes it possible to read both the words about justice and the name Uriah on the same page. What does each do to the sound of the other?'),
      heading('The two ends of the fold','Whose land? Whose loss?'),
      scripture('2 Samuel 21:10–11',['Rizpah','until the rain','When David was told']),
      callout('The woman on the rock','In the famine account David hands over seven descendants of Saul for execution. Two are sons of Rizpah. She keeps watch over the bodies. Her long vigil comes to the king’s attention, and a burial follows that includes the bones of Saul and Jonathan. The account associates the crisis with a wrong done to the Gibeonites. It also makes us stay with a mother living through the cost of a settlement made by others.'),
      decision('What starts the census?','Read these accounts of the same decision. Try to state the difference precisely before offering a way to relate them.',[
        ['Read the first line in Samuel','2 Samuel 24:1','Divine anger against Israel opens the account. The writer describes the Lord stirring up David to count the people. The king later takes responsibility for what he did.'],
        ['Read the first line in Chronicles','1 Chronicles 21:1','This translation names Satan as the one inciting the king. Some readers see here a way of speaking about an adversary acting under divine permission. Others see a later writer deliberately relocating the immediate cause. Neither opening verse explains how to combine them.'],
        ['Listen to the king','2 Samuel 24:10','David describes his conduct as foolish and sinful. The account leaves room for debate about exactly what is wrong with this count. Joab has questioned its purpose. A general ban on counting people would be hard to square with the first chapter of Numbers.']
      ],'Try a short summary in three sentences. Give each account its own subject and verb. Use the third sentence for the question that stays with you.'),
      observe('A shepherd speaks again','2 Samuel 24:17','Find the person accepting blame, the question about the people and the family he names.',[
        ['I, the shepherd','Think back to the son missing when Samuel arrived. These words in the Berean Standard Bible make the image explicit.'],
        ['these sheep, what have they done','The people counted in an official report are now people whose suffering demands an explanation.'],
        ['my father’s house','The singer who celebrated a promise about his house now asks that it carry the burden.']
      ],'Hold the image of David looking after his father’s sheep beside the image of a king asking what the sheep have done. What has happened to your sense of the word shepherd?'),
      thread('Three gifts with a price',[
        ['Water brought from Bethlehem','2 Samuel 23:14–17','David pours out the water brought at risk to the lives of others. An ordinary longing from a person with power can cost other people dearly.'],
        ['An offer at a threshing floor','2 Samuel 24:21–24','David will not turn someone else’s gift into an offering that costs him nothing. He buys the floor and the oxen.'],
        ['A different ending in view','1 Chronicles 22:1','Chronicles takes the reader from the altar to the future temple. The question of a house that occupied David and Nathan will occupy the next generation.']
      ]),
      practice('Make your own last page','2 Samuel 24:25','Return to the notes you made about the young musician. Write four sentences now. Give one to someone he helped, one to someone who confronted him, one to someone he harmed and one to the writer of the last verse.','You could begin with Saul listening to music, Abigail offering counsel, Uriah at the palace and a land where a plague stops. There are many other possible sets of witnesses.','Read the four lines out loud. Leave the title until the end. If one of the voices sounds like an interruption, try keeping it precisely where it is.'),
      quiz(
        ['What do the accounts at the two ends of the proposed pattern share?',['A coronation','An answer to prayer for the land','A return to Gath'],1,'The accounts of famine and plague both close with this concern.'],
        ['Whose name concludes the list in chapter twenty-three?',['Uriah the Hittite','Absalom','Samuel'],0,'The final name brings the reader back to a loyal man’s death.'],
        ['Where does the narrative in Samuel stop?',['At the burial of David','At the coronation of Solomon','At an altar on a threshing floor'],2,'The account of David’s last years continues in Kings. Samuel ends with prayers for the land.']
      ),
      reflect('Give your four sentences a title. Put that title beside your first impressions of the boy who came in from the field. Whose voice changed the title most?')
    ])
  ]
};
