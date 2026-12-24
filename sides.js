'use strict';
// The neighbors: two-part side stories. need is how many main missions come first. film plays before; the last step is usually a scene.
// They use the same steps as missions.js. night, storm and power set the sky.
const tales=[
 {id:'bell1',who:'bell',part:1,title:'Table six',district:'Midtown',need:1,start:[0,-50],night:.6,
  brief:'Three orders have vanished off the back of the scooter. Mr. Bell is going to need to sit down.',hint:'Follow the soup.',
  steps:[
   {kind:'search',title:'Follow the soup',spots:[[2.5,-38,'Skyhook','A drip. Wonton broth. Still warm.'],[-2.5,-22,'Skyhook','Small footprints. Very small footprints. Oh no.'],[12,-4,'Skyhook','A chopstick, on a fire escape. They climbed this? With soup?']],say:[['Mr. Bell','Find it, Sam! I am not angry! I am extremely angry!']]},
   {kind:'go',title:'Catch the soup thief',to:[[15,-15],[15,15],[30,30]],clock:42,say:[['Dario','I’m not stopping! It’s for my neighbors!'],['Skyhook','I’m not chasing you! I’m just very quickly behind you!']]},
   {kind:'fight',title:'Get away from the kid',at:[30,30],crew:['scout','scout','shooter'],victim:true,say:[['Skyhook','Four of you, for one bag of soup? Who hurt you?'],['Dario','They take a toll on the stairs. Every floor.']]},
   {kind:'go',title:'Deliver to the ninth floor',to:[[45,45],[45,15],[75,15]],people:true,clock:46,say:[['Mrs. Okafor','Oh, lovely. Is there chili oil? You’re an angel. Mind the geraniums.']]},
   {kind:'scene',name:'bell1b'}],
  end:'There is a new line on the board at Bell’s. It says “Alder and Seventh, nine floors, no charge.” He’s spelled your name wrong on the delivery slip. He has always spelled it right before.'},
 {id:'bell2',who:'bell',part:2,title:'The other kitchen',district:'Midtown',need:6,start:[-20,-60],night:.9,
  brief:'Mr. Bell fed the harbor families for free when the yard shut, and borrowed to do it. The man he owes has sent people to take the shop tonight.',hint:'Stay inside the ring. The lunch rush is coming to help.',
  steps:[
   {kind:'fight',title:'Closing time',at:[0,-60],crew:['guard','scout','scout'],say:[['Skyhook','Sorry, folks, kitchen’s closed. Try the hospital.'],['Mr. Bell','Not the window! Anything but the window!']]},
   {kind:'hold',title:'Hold the shop',at:[0,-60],time:30,crews:[['scout','bomber'],['shooter','guard'],['bulwark','scout']],say:[['Mr. Bell','I have a ladle! I am not afraid to use it!'],['Dario','The whole building’s coming down. Everybody from nine. Mrs. Okafor’s got a frying pan.']]},
   {kind:'chase',title:'Stop the man in the nice coat',at:[30,-30],stages:[['dodge','Hang on!'],['fight','Smash the roof!'],['fight','Take the ledger!'],['swing','Rope the wheels!']],say:[['Skyhook','He’s got the shop’s papers! He’s got a really nice car, too. Had.']]},
   {kind:'go',title:'Pass the hat',to:[[-15,-15],[-45,-15],[-60,0]],people:true,clock:48,say:[['Rivet','Word’s out. The old yard’s chipping in. Don’t say who told you.','rivet','a'],['Inez','The harbor families are leaving envelopes. Go and collect them!']]},
   {kind:'scene',name:'bell2b'}],
  end:'The deed is in a frame now, next to the menu. The back door of Bell’s Noodles has a new sign on it, hand-lettered. It says “Open. Always. Do not knock.”'},
 {id:'jo1',who:'jo',part:1,title:'Alder Street',district:'East Heights',need:3,start:[45,-90],night:.25,
  brief:'Walter Calloway spent forty years stringing the city’s lines, and he signed every bracket. Nana Jo has never seen one. They’re all three hundred feet up.',hint:'The brackets are on rooftops. Take your time with this one.',
  steps:[
   {kind:'search',title:'Find Walter’s marks',spots:[[45,-52,'Skyhook','“W.C. 1981.” There’s a tiny drawing of a goat.'],[75,-40,'Skyhook','“W.C. 1990. Jo is right about the gutters.”'],[52,-20,'Skyhook','“W.C. 1998.” And under it, “If you can hear it, it’s yours.”']],say:[['Skyhook','Okay, Grandad. Where’d you put them?']]},
   {kind:'fight',title:'Leave that alone',at:[45,-15],crew:['scout','guard','scout'],say:[['Skyhook','You’re stripping copper off my grandad’s line. I’m going to need you to put it back. Neatly.']]},
   {kind:'work',title:'Mend the line',at:[45,-15],stages:[['swing','Pull it tight!'],['fight','Seat the clamp!'],['dodge','It’s live!'],['fight','Tie it off!']],say:[['Inez','Who taught you that knot? That’s a lineman’s knot. Nobody ties that anymore.']]},
   {kind:'hold',title:'Test the line',at:[45,-15],time:24,crews:[['scout','shooter'],['guard','scout']],say:[['Inez','It’s holding. Forty years old, and it’s holding. Give it a minute under load.'],['Nana Jo','Sam? The kitchen light’s stopped flickering. It’s flickered since 1998.']]},
   {kind:'go',title:'One more bracket',to:[[75,-15],[75,15],[60,30]],say:[['Skyhook','There’s another one. Way over there. He really did sign all of them, didn’t he?']]},
   {kind:'scene',name:'jo1b'}],
  end:'She’s put the photographs on the fridge, under the magnet from the seaside. She has started leaving the fire escape window open when it rains. She says it’s for the cat. There is no cat.'},
 {id:'jo2',who:'jo',part:2,title:'Walt’s last line',district:'Midtown',need:8,start:[-60,-60],night:.95,storm:.9,
  brief:'Nana’s wrist is mending, and so is a story she’s told wrong for twenty years. Somewhere on Alder there’s a line clip with a dent in it the shape of a bus.',hint:'Holding still can be the hardest part.',
  steps:[
   {kind:'go',title:'Go back to Alder Street',to:[[-45,-45],[-15,-45]],say:[['Nana Jo','It’d be on the old bracket, by the corner. If nobody’s had it for scrap.']]},
   {kind:'search',title:'Find the clip',spots:[[-8,-52,'Skyhook','Paint. Bus paint. It really was right here.'],[-22,-38,'Skyhook','A brass plate, all green. “Thirty-one people. W. Calloway.” No one’s polished it. I’ll polish it.']]},
   {kind:'fight',title:'Not tonight',at:[-15,-45],crew:['bulwark','shooter','scout'],say:[['Skyhook','Of all the roofs in the city. Really? REALLY?']]},
   {kind:'work',title:'Hold the line',at:[-15,-45],lift:true,stages:[['fight','It’s coming down!'],['swing','Brace!'],['fight','Hold it!'],['dodge','Your arms!'],['fight','Hold it!'],['swing','Now. Hook it!']],say:[['Inez','The mast’s going! There’s a night bus right underneath you!'],['Skyhook','Of course there is.'],['Nana Jo','Eleven minutes, he held it. You only need the one, love.']]},
   {kind:'go',title:'Get the bus clear',to:[[0,-30],[30,-30],[30,0]],people:true,clock:44},
   {kind:'scene',name:'jo2b'}],
  end:'The clip is on your belt. It’s heavier than it looks. The brass plate on the corner of Alder has been polished, and under Walter’s name somebody has scratched a very small goat.'},
 {id:'pike1',who:'pike',part:1,title:'Off the record',district:'East Heights',need:4,start:[30,-60],night:.85,power:0,
  brief:'Vera Pike is meeting a source on a dark roof, by herself, after telling the whole radio band exactly where. She did not ask for help. She was very clear about that.',hint:'Keep your distance from the car, or her source will run.',
  steps:[
   {kind:'tail',title:'Shadow her taxi',at:[60,-30],time:26,say:[['Vera Pike','If anyone in a yellow coat is listening, I am perfectly fine.'],['Skyhook','She’s waving out of the window. She’s waving a map.']]},
   {kind:'go',title:'Get to the meeting',to:[[45,15]],clock:26,say:[['Vera Pike','You’re not my source. You’re much too large to be my source.']]},
   {kind:'fight',title:'Interrupt the interview',at:[45,15],crew:['guard','shooter','bomber'],victim:true,say:[['Vera Pike','And how do you spell that? “Aaargh”? Two As or three?']]},
   {kind:'search',title:'Find what the source left',spots:[[38,22,'Vera Pike','A bank slip. Crown’s name. Rivet’s. The radio woman’s.'],[52,8,'Vera Pike','All paid on the same morning. From one account.'],[52,22,'Vera Pike','The signature’s been dead for three years.']]},
   {kind:'scene',name:'pike1b'}],
  end:'Page one the next day says SOURCES CLOSE TO THIS REPORTER. There’s a drawing of you. It’s not flattering, but the cape is good. You don’t have a cape. She knows you don’t have a cape.'},
 {id:'pike2',who:'pike',part:2,title:'The passer-by',district:'Midtown',need:10,start:[-30,-60],night:.8,
  brief:'Vera has reopened the substation file. She is looking for two people nobody ever found. She’s already found one of them. She just hasn’t said it out loud.',hint:'Answer her however you like. She already knows more than she says.',
  steps:[
   {kind:'scene',name:'pike2x'},
   {kind:'go',title:'Get to the archive first',to:[[-15,-15],[15,-15],[45,-15]],clock:40,say:[['Vera Pike','The Conductor’s people want my file. They’re at the archive now. Either of us could be faster.']]},
   {kind:'fight',title:'Save the file',at:[45,-15],crew:['bulwark','scout','shooter','bomber'],say:[['Skyhook','You’re burning a library? What did a library ever do to you?']]},
   {kind:'work',title:'Put out the fire',at:[45,-15],stages:[['fight','Break the glass!'],['swing','Drag the hose!'],['dodge','Backdraft!'],['fight','Shut the vent!']]},
   {kind:'hold',title:'Keep them off the roof',at:[45,-15],time:26,crews:[['shooter','scout'],['bulwark','scout'],['bomber','guard']],say:[['Vera Pike','I’m still in the stacks! I’m not leaving without M through P!']]},
   {kind:'choice',id:'pike',who:'Vera Pike',ask:'The file is singed, but it’s all there. Vera turns to the last page. Under PASSER-BY it says “courier, orange jacket.” She takes off her glasses. “I’m going to ask you once,” she says, “and I’ll believe whatever you tell me.”',
    a:['“It was me.”','...Thank you. That took you three years. It took me longer.'],b:['“I can’t say.”','No. I expect you can’t. Come inside, you’re dripping.']},
   {kind:'scene',name:'pike2b'}],
  end:'The column does not run. There’s a blank box on page two where it should have been, and under it, in small type: “This space is reserved for an apology. The writer is still working on it.”'},
 {id:'inez1',who:'inez',part:1,title:'The chair',district:'West Harbor',need:5,start:[-60,-75],night:.5,
  brief:'Somebody has robbed the workshop, and left behind everything that was worth money. They only took what belonged to Tomás Vale.',hint:'Follow the van, but not too closely.',
  steps:[
   {kind:'search',title:'Look around the workshop',spots:[[-68,-52,'Inez','The window was opened, not broken. He had a key.'],[-52,-38,'Inez','They passed four thousand in copper to take a mug and a soldering iron.'],[-68,-38,'Inez','A tuning fork. That is not mine. Why is there a tuning fork?']]},
   {kind:'tail',title:'Follow the van',at:[-90,-30],time:26,say:[['Inez','That is my dolly on the roof. That is my GOOD dolly.']]},
   {kind:'chase',title:'Get the toolbox back',at:[-60,0],stages:[['swing','Swing around!'],['fight','Smash the roof!'],['dodge','Flying wrench!'],['fight','Grab the box!'],['swing','Rope the wheels!']]},
   {kind:'fight',title:'Return to sender',at:[-60,30],crew:['guard','shooter','scout'],say:[['Skyhook','Which one of you took the mug? I’m not angry. I’m disappointed. I’m a bit angry.']]},
   {kind:'scene',name:'inez1b'}],
  end:'The iron is back on its hook. The chair is back at the bench. Inez says it’s only because the floor looks strange without it. She has set out two cups, and then put one away again.'},
 {id:'inez2',who:'inez',part:2,title:'Three missed calls',district:'West Harbor',need:11,start:[-90,-60],night:1,storm:.3,
  brief:'Before she faces Tomás Vale, Inez needs one thing from the old telephone exchange. She won’t say what. She’s asked you to come in case she can’t read it.',hint:'She is talking about herself. Let her.',
  steps:[
   {kind:'work',title:'Wake the old exchange',at:[-75,-45],stages:[['fight','Kick the breaker!'],['swing','Reel in the line!'],['dodge','Sparks!'],['swing','Patch it through!']],say:[['Inez','Every call in the harbor went through here. It kept a list. It has been keeping it all this time.']]},
   {kind:'hold',title:'Let the tape print',at:[-75,-45],time:28,crews:[['shade','shade'],['drone','drone'],['bulwark','shade']],say:[['Conductor','Leave it, Inez. You won’t like the second page.'],['Inez','He’s on the line. He’s been on the line the whole time. Do not let them near that printer!']]},
   {kind:'go',title:'Bring her the pages',to:[[-60,-30],[-45,15],[-60,30]],clock:40,say:[['Inez','Don’t read it. Or read it. No. Don’t.']]},
   {kind:'fight',title:'Give her a minute',at:[-60,30],crew:['bulwark','bomber','guard','shooter'],say:[['Skyhook','She’s READING. Do you MIND?']]},
   {kind:'scene',name:'inez2b'}],
  end:'She’s folded draft ten into her tool belt. She’s stopped rehearsing. “I thought I needed to know what to say,” she tells you. “I think I only need to be the one who comes up the stairs.”'},
 {id:'echo1',who:'echo',part:1,title:'How to be a person',district:'Midtown',need:8,start:[-30,-45],night:0,join:true,
  brief:'Echo has been told to have a hobby, a favorite food, and a Saturday. She has made a list. She’d like a second opinion.',hint:'No one is trying to beat her today. Enjoy it.',
  steps:[
   {kind:'go',title:'Race her to the good bench',to:[[-15,-15],[15,15],[45,15]],clock:46,join:true,say:[['Echo','This is a race. For fun. I’m told the fun is not optional.'],['Skyhook','Who told you that?'],['Echo','Your grandmother.']]},
   {kind:'search',title:'Find the dog',join:true,spots:[[38,-8,'Echo','Paw prints. Forty-one of them. He’s favoring the left.'],[52,-22,'Echo','He’s eaten part of a sofa. I respect that.'],[38,-22,'Echo','I can hear him. He sounds how I used to sound.']],say:[['Mrs. Okafor','He’s called Biscuit, dear. He’s very old and very stupid. He got out on the roof.']]},
   {kind:'fight',title:'Unhand the dog',at:[60,0],crew:['scout','guard','scout'],join:true,say:[['Echo','They are being unkind to a dog.'],['Skyhook','Echo, remember, we don’t—'],['Echo','I will be gentle. I will be SO gentle.']]},
   {kind:'tail',title:'Follow the wrong van',at:[90,0],time:20,join:true,say:[['Echo','He jumped into a van. It says FISH.'],['Skyhook','He’s not stupid, then.']]},
   {kind:'go',title:'Bring Biscuit home',to:[[60,30],[45,15],[45,45]],join:true,people:true,say:[['Echo','He is heavier than he looks. He is asleep. I didn’t know you could be this asleep.']]},
   {kind:'hold',title:'Sit with him a while',at:[45,45],time:18,join:true,crews:[['drone','drone']],say:[['Mrs. Okafor','He likes you, dear. He doesn’t like anyone. He bit the mayor.']]},
   {kind:'scene',name:'echo1b'}],
  end:'She has crossed three things off the list. Hobby: dogs. Favorite food: “the bowl.” Saturday: yes. At the bottom she’s added a fourth, in very small writing. “Friend,” with a question mark. You cross out the question mark.'},
 {id:'echo2',who:'echo',part:2,title:'The name',district:'East Heights',need:10,start:[15,-45],night:1,join:true,
  brief:'There’s a hospital record from the night of the substation fire. A girl, about fourteen, brought in with smoke in her lungs. Nobody ever came to ask about her. Echo thinks it might be her.',hint:'She asked you to come so she wouldn’t have to read it alone.',
  steps:[
   {kind:'search',title:'Find the ward',join:true,spots:[[52,-52,'Echo','That bell. That’s the bell on the tape.'],[38,-38,'Echo','I was on this side. There was a window, and a pigeon with one foot.'],[52,-38,'Echo','Records. Basement. It’s locked. Is it bad if I—never mind, it’s open.']]},
   {kind:'fight',title:'He sent himself',at:[45,-45],crew:['shade','shade','shade','shade'],join:true,say:[['Conductor','You won’t like who you were, Echo. She was so frightened.'],['Echo','I know. I remember that part.']]},
   {kind:'hold',title:'Let her read',at:[45,-45],time:26,join:true,crews:[['shade','drone'],['shade','shade'],['bulwark','shade']],say:[['Echo','It’s two pages. I read slowly when it’s about me.'],['Skyhook','Take your time. I’ve got the door.']]},
   {kind:'choice',id:'name',who:'Echo',ask:'She’s holding a small paper wristband. There’s a name on it. “Wren,” she reads. “That’s a bird, isn’t it?” She turns it over a few times. “I don’t have to choose now. But I think I’d like to. Which one would you pick, if you were me?”',
    a:['“You’ve made Echo yours.”','I have, haven’t I. He only made it up. I’m the one who did all the work.'],b:['“Wren was here first.”','Wren was here first. Hello, Wren. ...Nobody’s said that in a while.']},
   {kind:'scene',name:'echo2b'}],
  end:'The wristband is on her wrist, over the glove. On the line that says NEXT OF KIN, where it was blank for three years, somebody has written a phone number. It’s the noodle shop.'}
];
comics.pike2x=[
 ['news/two/two','Vera Pike','Sit. No, stand, you’ll drip on the Sunday edition.'],
 ['news/two/face','Vera Pike','I need a fast person tonight, and the only one I know is you.']];
// Who they are to Sam, what finishing their story earns, and how things stand.
const people={
 bell:{name:'Mr. Bell',role:'Your boss, on and off',perk:['Broth in the blood','+1 max health in every mode'],
  mood:['“You are late.”','He saves you the burnt dumplings. He knows you like them.','He’s never said he knows. The delivery slips just say “yellow.”']},
 jo:{name:'Nana Jo',role:'Your grandmother',perk:['Walter’s clip','Start every mission with half your Focus'],
  mood:['She worries. She does it beautifully.','She’s started leaving the window open.','“You wear it. And you come home.”']},
 pike:{name:'Vera Pike',role:'Editor, The Evening Ledger',perk:['Good press','+25% rep in free roam'],
  mood:['Her headlines have made you cry twice.','She calls you “a source close to this reporter.”','She’s still working on that apology. Hers, not yours.']},
 inez:{name:'Inez',role:'The voice in your ear',perk:['A full second','Button prompts give you 25% more time'],
  mood:['She fixes things. You break things.','She’s put a second cup on the bench.','She’s the one who comes up the stairs.']},
 echo:{name:'Echo',role:'Used to be your enemy',perk:['Both of us','Echo hits twice as hard at your side'],
  mood:['She’s watched you for four hundred hours.','She has a Saturday now.','She knows her name. She knows yours, too.']}
};
const chapterAt=i=>i<100?episodes[i]:tales[i-100];
// The casebook: what Sam knows so far. Each entry appears after a mission, and some are answered later.
const casebook=[
 [1,'Who told them about the grid?','A map in Inez’s own handwriting, in the hands of a harbor crew. She never drew it for them.',10,'Tomás Vale taught her that handwriting.'],
 [2,'Who is the client?','Pays in advance. Never gives a name. Knocks on the table, three at a time.',10,'The client is the Conductor. The Conductor is Vale.'],
 [4,'Why does he knock?','Sideband says he knocks, and then he counts. She couldn’t say what he was counting.',11,'He is counting how long it takes for someone to come.'],
 [6,'Whose name was first in the book?','Crown was only the third payment. The first name is a bank account that belongs to a dead man.',10,'It was Vale’s own.'],
 [7,'Who is Echo?','She’s been filming me for a year. She has a picture of a birthday cake with no name on it.',12,'The kid who went through the cable duct.'],
 [9,'What happens at zero?','“That’s when you find out who’s coming.” He has counted down from nine every night for three years.',12,'Everyone. Everyone came.'],
 [11,'Who called it in?','A kid, from the payphone across the street. The receiver is still off the hook.',12,'Echo did. And then she went in and got him.'],
 [1,'Who walked past the door?','I did.',11,'I said it out loud.']
];
